"""
Async Google/Gmail Contact Mailer for DarkSun Studio.
Supports:
  1. Google Apps Script Gmail HTTPS Relay (GMAIL_WEBHOOK_URL + GMAIL_WEBHOOK_TOKEN) — sends directly
     from your own Gmail account over HTTPS port 443 (works on Render Free Tier where SMTP ports are blocked).
  2. Direct Google Gmail SMTP (EMAIL_HOST_USER + EMAIL_HOST_PASSWORD) — for local dev or servers with SMTP open.

Runs on a background thread (via transaction.on_commit) so POST /api/contact/ responds
immediately, and records delivery status (email_sent / email_error) in Django Admin.
"""
import json
import logging
import threading
import urllib.error
import urllib.request
from django.conf import settings
from django.core.mail import EmailMessage
from django.db import OperationalError, close_old_connections, transaction

logger = logging.getLogger(__name__)


def _sanitize_header(value: str) -> str:
    """Prevent CRLF email header injection."""
    return " ".join((value or "").replace("\r", " ").replace("\n", " ").split())


def _send_via_gmail_webhook(
    *, webhook_url: str, token: str, to_email: str, subject: str, body: str, reply_to: str = ""
) -> None:
    payload = {
        "token": token,
        "to": to_email,
        "subject": subject,
        "body": body,
        "replyTo": reply_to,
        "senderName": "DarkSun Studio",
    }
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        webhook_url,
        data=data,
        headers={"Content-Type": "application/json", "Accept": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            raw = resp.read().decode("utf-8", errors="replace").strip()
            if resp.status >= 400:
                raise RuntimeError(f"Gmail webhook HTTP {resp.status}: {raw[:160]}")
            if raw:
                try:
                    parsed = json.loads(raw)
                    if isinstance(parsed, dict) and not parsed.get("ok"):
                        raise RuntimeError(parsed.get("error") or f"Gmail webhook rejected: {raw[:160]}")
                except json.JSONDecodeError:
                    if "<html" in raw.lower():
                        raise RuntimeError(
                            "Gmail webhook returned HTML login page. Make sure Apps Script Web App access is set to 'Anyone'."
                        )
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="replace")[:180]
        raise RuntimeError(f"Gmail webhook HTTP {exc.code}: {err_body}") from exc


def _deliver_contact_emails(message_id: int) -> None:
    close_old_connections()
    from .models import ContactMessage

    try:
        msg = ContactMessage.objects.get(pk=message_id)
    except (ContactMessage.DoesNotExist, OperationalError):
        return

    notify_to = getattr(settings, "CONTACT_NOTIFY_EMAIL", "").strip()
    from_email = getattr(settings, "DEFAULT_FROM_EMAIL", "").strip() or notify_to
    webhook_url = getattr(settings, "GMAIL_WEBHOOK_URL", "").strip()
    webhook_token = getattr(settings, "GMAIL_WEBHOOK_TOKEN", "").strip()

    if not notify_to:
        msg.email_error = "CONTACT_NOTIFY_EMAIL is not configured."
        msg.save(update_fields=["email_error"])
        return

    safe_name = _sanitize_header(msg.name)
    safe_subject = _sanitize_header(msg.subject)
    safe_reply_to = _sanitize_header(msg.email)

    owner_subject = f"[Portfolio] {safe_subject} - {safe_name}"
    body = (
        f"New portfolio inquiry received via DarkSun Studio.\n\n"
        f"From: {safe_name}\n"
        f"Email: {safe_reply_to or 'Not provided'}\n"
        f"Subject: {safe_subject}\n"
        f"IP: {msg.ip_address or 'Unknown'}\n"
        f"Submitted: {msg.created_at.strftime('%Y-%m-%d %H:%M %Z')}\n"
        f"{'-' * 48}\n\n"
        f"{msg.message}\n"
    )
    receipt_subject = f"Thanks for reaching out - {safe_subject}"
    receipt_body = (
        f"Hi {safe_name},\n\n"
        f"Thanks for your message. I've received it and will get back to you soon.\n\n"
        f"Best,\n"
        f"Ogunnowo Oludare (DarkSun Studio)\n"
    )
    send_autoreply = bool(getattr(settings, "CONTACT_SEND_AUTOREPLY", False) and safe_reply_to)

    try:
        if webhook_url and webhook_token:
            _send_via_gmail_webhook(
                webhook_url=webhook_url,
                token=webhook_token,
                to_email=notify_to,
                subject=owner_subject,
                body=body,
                reply_to=safe_reply_to,
            )
            if send_autoreply:
                try:
                    _send_via_gmail_webhook(
                        webhook_url=webhook_url,
                        token=webhook_token,
                        to_email=safe_reply_to,
                        subject=receipt_subject,
                        body=receipt_body,
                        reply_to=notify_to,
                    )
                except Exception as auto_exc:
                    logger.info("Gmail webhook auto-reply skipped for #%s: %s", message_id, auto_exc)
        else:
            owner_mail = EmailMessage(
                subject=owner_subject,
                body=body,
                from_email=from_email,
                to=[notify_to],
                reply_to=[safe_reply_to] if safe_reply_to else None,
            )
            owner_mail.send(fail_silently=False)

            if send_autoreply:
                receipt = EmailMessage(
                    subject=receipt_subject,
                    body=receipt_body,
                    from_email=from_email,
                    to=[safe_reply_to],
                )
                receipt.send(fail_silently=True)

        msg.email_sent = True
        msg.email_error = ""
        msg.save(update_fields=["email_sent", "email_error"])
    except Exception as exc:
        logger.warning("Contact email delivery failed for #%s: %s", message_id, exc)
        try:
            msg.email_sent = False
            msg.email_error = str(exc)[:240]
            msg.save(update_fields=["email_sent", "email_error"])
        except OperationalError:
            pass
    finally:
        close_old_connections()


def dispatch_contact_email_async(message_id: int) -> None:
    """Dispatch email delivery after DB commit (synchronously in test mode, async thread in runtime)."""
    if getattr(settings, "CONTACT_EMAIL_SYNC", False):
        _deliver_contact_emails(message_id)
        return

    def _spawn():
        t = threading.Thread(
            target=_deliver_contact_emails,
            args=(message_id,),
            name=f"contact-mail-{message_id}",
            daemon=True,
        )
        t.start()

    transaction.on_commit(_spawn)
