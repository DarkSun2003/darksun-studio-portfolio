from django.conf import settings
from django.core.mail import send_mail
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Send a quick test email using the active Django/Gmail SMTP settings."

    def handle(self, *args, **options):
        recipient = getattr(settings, "CONTACT_NOTIFY_EMAIL", "").strip()
        if not recipient:
            self.stderr.write("Set CONTACT_NOTIFY_EMAIL in backend/.env first.")
            return

        self.stdout.write(
            f"Backend: {settings.EMAIL_BACKEND}\n"
            f"Host: {settings.EMAIL_HOST}:{settings.EMAIL_PORT} (TLS={settings.EMAIL_USE_TLS})\n"
            f"Sending test email to {recipient}..."
        )
        send_mail(
            subject="[Portfolio] Gmail SMTP Verification Test",
            message="Your Django + Gmail SMTP integration for DarkSun Studio is working.",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[recipient],
            fail_silently=False,
        )
        self.stdout.write(self.style.SUCCESS("Test email dispatched successfully."))
