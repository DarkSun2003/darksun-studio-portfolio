import json
import time
from unittest.mock import MagicMock, patch
from django.core import mail
from django.core.cache import cache
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from .mailer import _deliver_contact_emails
from .models import ContactMessage, Project, SocialLink


@override_settings(
    EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend",
    CONTACT_NOTIFY_EMAIL="owner@example.com",
    DEFAULT_FROM_EMAIL="owner@example.com",
    CONTACT_SEND_AUTOREPLY=True,
    CONTACT_EMAIL_SYNC=True,
    STORAGES={
        "staticfiles": {
            "BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage",
        }
    },
)
class PortfolioHardeningTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()

    def test_health_endpoint_and_security_headers(self):
        res = self.client.get("/api/health/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["status"], "ok")
        self.assertEqual(res.data["database"], "ok")
        self.assertEqual(res.data["cache"], "ok")
        self.assertEqual(res["X-Content-Type-Options"], "nosniff")
        self.assertEqual(res["X-Frame-Options"], "DENY")
        self.assertIn("camera=()", res["Permissions-Policy"])

    def test_scanner_probes_blocked(self):
        res1 = self.client.get("/.env")
        res2 = self.client.get("/wp-login.php")
        self.assertEqual(res1.status_code, 403)
        self.assertEqual(res2.status_code, 403)

    def test_profile_cache_etag_and_signal_invalidation(self):
        r1 = self.client.get("/api/profile/")
        self.assertEqual(r1.status_code, 200)
        self.assertEqual(r1["X-Cache"], "MISS")
        etag = r1["ETag"]

        r2 = self.client.get("/api/profile/")
        self.assertEqual(r2["X-Cache"], "HIT")

        r3 = self.client.get("/api/profile/", HTTP_IF_NONE_MATCH=etag)
        self.assertEqual(r3.status_code, 304)

        # Admin model edit must immediately bust the cached profile feed
        SocialLink.objects.create(label="X", url="https://x.com/darksun2003", order=3)
        r4 = self.client.get("/api/profile/")
        self.assertEqual(r4["X-Cache"], "MISS")
        self.assertTrue(any(l["label"] == "X" for l in r4.data["socialLinks"]))

    def test_contact_honeypot_and_speed_trap_drop_silently(self):
        # Honeypot filled
        r1 = self.client.post(
            "/api/contact/",
            {
                "name": "Bot",
                "email": "bot@spam.test",
                "subject": "Buy links",
                "message": "Spam message body here",
                "website": "https://spam.example",
                "formLoadedAt": int(time.time() * 1000) - 5000,
            },
            format="json",
            HTTP_CF_CONNECTING_IP="198.51.100.10",
        )
        self.assertEqual(r1.status_code, 201)
        self.assertEqual(ContactMessage.objects.count(), 0)

        # Submitted in 100ms (speed trap)
        r2 = self.client.post(
            "/api/contact/",
            {
                "name": "Fast Bot",
                "email": "fast@spam.test",
                "subject": "Instant submit",
                "message": "Submitted too quickly",
                "website": "",
                "formLoadedAt": int(time.time() * 1000) - 100,
            },
            format="json",
            HTTP_CF_CONNECTING_IP="198.51.100.11",
        )
        self.assertEqual(r2.status_code, 201)
        self.assertEqual(ContactMessage.objects.count(), 0)

    def test_contact_smtp_delivery_duplicate_guard_and_rate_limit(self):
        ip_hdr = {"HTTP_CF_CONNECTING_IP": "203.0.113.42"}
        loaded_ts = int(time.time() * 1000) - 4000

        payload = {
            "name": "Hiring Manager",
            "email": "recruiter@company.com",
            "subject": "Senior Django Role",
            "message": "Interested in chatting about a backend role.",
            "website": "",
            "formLoadedAt": loaded_ts,
        }
        r1 = self.client.post("/api/contact/", payload, format="json", **ip_hdr)
        self.assertEqual(r1.status_code, 201)
        msg_id = r1.data["id"]

        # Verify synchronous mailer delivery + Reply-To + visitor auto-reply
        mail.outbox.clear()
        _deliver_contact_emails(msg_id)
        self.assertEqual(len(mail.outbox), 2)
        self.assertEqual(mail.outbox[0].to, ["owner@example.com"])
        self.assertEqual(mail.outbox[0].reply_to, ["recruiter@company.com"])
        self.assertEqual(mail.outbox[1].to, ["recruiter@company.com"])
        msg = ContactMessage.objects.get(pk=msg_id)
        self.assertTrue(msg.email_sent)

        # Duplicate guard -> 429
        r_dup = self.client.post("/api/contact/", payload, format="json", **ip_hdr)
        self.assertEqual(r_dup.status_code, 429)

        # Hit 5/hour contact burst throttle cleanly (r1 + r_dup already counted = 2; send 4 more unique)
        statuses = []
        for i in range(5):
            r = self.client.post(
                "/api/contact/",
                {
                    **payload,
                    "subject": f"Unique inquiry {i}",
                    "message": f"Unique inquiry content number {i}",
                },
                format="json",
                **ip_hdr,
            )
            statuses.append(r.status_code)
        self.assertIn(429, statuses)

    def test_clickjacking_and_csp_on_html_and_admin(self):
        r_admin = self.client.get("/admin/login/")
        self.assertEqual(r_admin.status_code, 200)
        self.assertEqual(r_admin["X-Frame-Options"], "DENY")
        self.assertIn("frame-ancestors 'none'", r_admin["Content-Security-Policy"])
        self.assertIn("object-src 'none'", r_admin["Content-Security-Policy"])

    def test_sql_injection_and_header_injection_are_neutralized(self):
        Project.objects.create(
            slug="sqli-canary",
            name="Canary Project",
            tagline="Still intact",
            description="Must survive SQLi payloads",
        )
        r = self.client.post(
            "/api/contact/",
            {
                "name": "Robert'); DROP TABLE portfolio_api_project;--\r\nBcc:evil@x.com",
                "email": "tester@example.com",
                "subject": "' OR 1=1 -- \nInjected-Header: bad",
                "message": "UNION SELECT password FROM auth_user; <script>alert(1)</script>",
                "website": "",
                "formLoadedAt": int(time.time() * 1000) - 4000,
            },
            format="json",
            HTTP_CF_CONNECTING_IP="198.51.100.77",
        )
        self.assertEqual(r.status_code, 201)
        # Parameterized ORM must keep the Project table intact and strip CRLF from headers
        self.assertTrue(Project.objects.filter(slug="sqli-canary").exists())
        saved = ContactMessage.objects.get(pk=r.data["id"])
        self.assertNotIn("\r", saved.name)
        self.assertNotIn("\n", saved.name)
        self.assertNotIn("\n", saved.subject)

    def test_admin_login_bruteforce_rate_limited(self):
        ip_hdr = {"HTTP_CF_CONNECTING_IP": "198.51.100.99"}
        statuses = []
        for _ in range(8):
            r = self.client.post(
                "/admin/login/",
                {"username": "admin", "password": "wrong-password"},
                **ip_hdr,
            )
            statuses.append(r.status_code)
        self.assertIn(429, statuses)

    @override_settings(
        GMAIL_WEBHOOK_URL="https://script.google.com/macros/s/test-id/exec",
        GMAIL_WEBHOOK_TOKEN="secret-webhook-token-123456",
    )
    def test_gmail_https_webhook_delivery(self):
        msg = ContactMessage.objects.create(
            name="Alice",
            email="alice@company.com",
            subject="Django Role",
            message="Hello from Render Free Tier!",
        )
        fake_resp = MagicMock()
        fake_resp.status = 200
        fake_resp.read.return_value = json.dumps({"ok": True}).encode("utf-8")
        fake_resp.__enter__.return_value = fake_resp
        fake_resp.__exit__.return_value = False

        with patch("portfolio_api.mailer.urllib.request.urlopen", return_value=fake_resp) as mocked:
            _deliver_contact_emails(msg.id)
            self.assertEqual(mocked.call_count, 2)  # owner email + visitor auto-reply

        msg.refresh_from_db()
        self.assertTrue(msg.email_sent)
        self.assertEqual(msg.email_error, "")
