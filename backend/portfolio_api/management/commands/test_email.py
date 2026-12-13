from django.conf import settings
from django.core.management.base import BaseCommand
from portfolio_api.mailer import send_via_gmail_webhook


class Command(BaseCommand):
    help = "Send a quick test email using your Google Apps Script Gmail HTTPS relay."

    def handle(self, *args, **options):
        recipient = getattr(settings, "CONTACT_NOTIFY_EMAIL", "").strip()
        webhook_url = getattr(settings, "GMAIL_WEBHOOK_URL", "").strip()
        webhook_token = getattr(settings, "GMAIL_WEBHOOK_TOKEN", "").strip()

        if not recipient or not webhook_url or not webhook_token:
            self.stderr.write(
                "Set CONTACT_NOTIFY_EMAIL, GMAIL_WEBHOOK_URL, and GMAIL_WEBHOOK_TOKEN in backend/.env first."
            )
            return

        self.stdout.write(f"Sending test email via Google Gmail HTTPS relay to {recipient}...")
        send_via_gmail_webhook(
            webhook_url=webhook_url,
            token=webhook_token,
            to_email=recipient,
            subject="[Portfolio] Gmail HTTPS Relay Verification Test",
            body="Your Django + Google Apps Script Gmail relay for DarkSun Studio is working.",
        )
        self.stdout.write(self.style.SUCCESS("Test email dispatched successfully."))
