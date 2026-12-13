"""
Async Gmail SMTP mailer for Contact Station inquiries.
Runs SMTP handshakes on a background thread (via transaction.on_commit) so POST /api/contact/
responds immediately, and records delivery status (email_sent / email_error) in Django Admin.
"""
import logging
import threading
from django.conf import settings
from django.core.mail import EmailMessage
from django.db import OperationalError, close_old_connections, transaction

logger = logging.getLogger(__name__)


def _sanitize_header(value: str) -> str:
    """Prevent CRLF email header injection."""
    return " ".join((value or "").replace("\r", " ").replace("\n", " ").split())


def _deliver_contact_emails(message_id: int) -> None:
    close_old_connections()
    from .models import ContactMessage

    try:
        msg = ContactMessage.objects.get(pk=message_id)
    except (ContactMessage.DoesNotExist, OperationalError):
        return

    notify_to = getattr(settings, "CONTACT_NOTIFY_EMAIL", "").strip()
    from_email = getattr(settings, "DEFAULT_FROM_EMAIL", "").strip() or notify_to

    if not notify_to:
        msg.email_error = "CONTACT_NOTIFY_EMAIL is not configured."
        msg.save(update_fields=["email_error"])
        return

    safe_name = _sanitize_header(msg.name)
    safe_subject = _sanitize_header(msg.subject)
    safe_reply_to = _sanitize_header(msg.email)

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

    try:
        owner_mail = EmailMessage(
            subject=f"[Portfolio] {safe_subject} - {safe_name}",
            body=body,
            from_email=from_email,
            to=[notify_to],
            reply_to=[safe_reply_to] if safe_reply_to else None,
        )
        owner_mail.send(fail_silently=False)

        if getattr(settings, "CONTACT_SEND_AUTOREPLY", False) and safe_reply_to:
            receipt = EmailMessage(
                subject=f"Thanks for reaching out - {safe_subject}",
                body=(
                    f"Hi {safe_name},\n\n"
                    f"Thanks for your message. I've received it and will get back to you soon.\n\n"
                    f"Best,\n"
                    f"Ogunnowo Oludare (DarkSun2003)\n"
                ),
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
    """Dispatch SMTP delivery after DB commit (synchronously in test mode, async thread in runtime)."""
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
