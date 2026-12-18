import hashlib
import json
import logging
import os
import time
import urllib.error
import urllib.parse
import urllib.request
from django.conf import settings
from django.core.cache import cache
from django.db import connection
from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

logger = logging.getLogger(__name__)


def _verify_turnstile_token(token: str, client_ip: str) -> bool:
    """Verify Cloudflare Turnstile token server-side over HTTPS."""
    secret = getattr(settings, "TURNSTILE_SECRET_KEY", "").strip()
    if not secret:
        return True
    if not token:
        return False

    body = urllib.parse.urlencode(
        {"secret": secret, "response": token, "remoteip": client_ip}
    ).encode("utf-8")
    req = urllib.request.Request(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        data=body,
        headers={"Content-Type": "application/x-www-form-urlencoded"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            result = json.loads(resp.read().decode("utf-8", errors="replace"))
            return bool(result.get("success"))
    except (urllib.error.URLError, ValueError, OSError) as exc:
        logger.warning("Cloudflare Turnstile verification error: %s", exc)
        return False

from .mailer import dispatch_contact_email_async
from .middleware import extract_client_ip
from .models import (
    Certificate,
    ContactMessage,
    Experience,
    ProfileConfig,
    Project,
    Skill,
    SocialLink,
)
from .serializers import (
    CertificateSerializer,
    ContactMessageCreateSerializer,
    ExperienceSerializer,
    ProfileConfigSerializer,
    ProjectSerializer,
    SkillSerializer,
    SocialLinkSerializer,
)
from .signals import PROFILE_FEED_CACHE_KEY
from .throttling import ContactBurstThrottle, ContactDailyThrottle

PROFILE_CACHE_TTL = 300  # 5 minutes (auto-busted instantly on any Django Admin save/delete)


class HealthView(APIView):
    """
    Active healthcheck endpoint for Nginx / Render / Cloudflare load balancers.
    Verifies database connectivity and cache responsiveness.
    """

    authentication_classes = []
    permission_classes = []
    throttle_classes = []

    def head(self, _request):
        return Response(status=status.HTTP_200_OK)

    def get(self, _request):
        db_ok = True
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
        except Exception:
            db_ok = False

        cache_ok = True
        try:
            cache.set("darksun:health:ping", "1", timeout=10)
            cache_ok = cache.get("darksun:health:ping") == "1"
        except Exception:
            cache_ok = False

        healthy = db_ok and cache_ok
        return Response(
            {
                "status": "ok" if healthy else "degraded",
                "database": "ok" if db_ok else "error",
                "cache": "ok" if cache_ok else "error",
                "workerPid": os.getpid(),
                "timestamp": timezone.now().isoformat(),
            },
            status=status.HTTP_200_OK if healthy else status.HTTP_503_SERVICE_UNAVAILABLE,
        )


class ProfileFeedView(APIView):
    """
    Cached live CMS feed consumed by the 3D portfolio frontend.
    - Backed by Redis in production (shared across load-balanced workers) or LocMem locally.
    - Automatically invalidated via Django signals whenever Admin content changes.
    - Supports ETag conditional GET (304 Not Modified) + Cache-Control headers.
    """

    authentication_classes = []
    permission_classes = []

    def get(self, request):
        cached = cache.get(PROFILE_FEED_CACHE_KEY)
        cache_hit = cached is not None

        if cached is None:
            profile = ProfileConfig.objects.first()
            experience = Experience.objects.filter(is_published=True)
            certificates = Certificate.objects.filter(is_published=True)
            skills = Skill.objects.filter(is_published=True)
            projects = Project.objects.filter(is_published=True)
            social_links = SocialLink.objects.filter(is_published=True)

            social_links_data = list(SocialLinkSerializer(social_links, many=True).data)
            existing_labels = {s["label"].strip().lower() for s in social_links_data}
            if profile:
                if profile.whatsapp_number and "whatsapp" not in existing_labels:
                    digits = "".join(ch for ch in profile.whatsapp_number if ch.isdigit())
                    if digits:
                        social_links_data.append({"label": "WhatsApp", "url": f"https://wa.me/{digits}"})
                if profile.telegram_url and "telegram" not in existing_labels:
                    social_links_data.append({"label": "Telegram", "url": profile.telegram_url})
                if profile.linkedin_url and "linkedin" not in existing_labels:
                    social_links_data.insert(0, {"label": "LinkedIn", "url": profile.linkedin_url})
                if profile.github_url and "github" not in existing_labels:
                    social_links_data.append({"label": "GitHub", "url": profile.github_url})

            payload = {
                "source": "django-cms",
                "updatedAt": timezone.now().isoformat(),
                "profile": ProfileConfigSerializer(profile).data if profile else None,
                "socialLinks": social_links_data,
                "experience": ExperienceSerializer(experience, many=True).data,
                "extraCertificates": CertificateSerializer(certificates, many=True).data,
                "extraSkills": SkillSerializer(skills, many=True).data,
                "extraProjects": ProjectSerializer(projects, many=True).data,
                "counts": {
                    "experience": experience.count(),
                    "certificates": certificates.count(),
                    "skills": skills.count(),
                    "projects": projects.count(),
                },
                "security": {
                    "turnstileSiteKey": getattr(settings, "TURNSTILE_SITE_KEY", "").strip(),
                },
            }
            etag = f'W/"{hashlib.sha256(json.dumps(payload, sort_keys=True).encode()).hexdigest()[:20]}"'
            cached = {"payload": payload, "etag": etag}
            cache.set(PROFILE_FEED_CACHE_KEY, cached, timeout=PROFILE_CACHE_TTL)

        etag = cached["etag"]
        if request.META.get("HTTP_IF_NONE_MATCH") == etag:
            resp = Response(status=status.HTTP_304_NOT_MODIFIED)
            resp["ETag"] = etag
            resp["Cache-Control"] = "public, max-age=60, stale-while-revalidate=300"
            resp["X-Cache"] = "HIT"
            return resp

        resp = Response(cached["payload"])
        resp["ETag"] = etag
        resp["Cache-Control"] = "public, max-age=60, stale-while-revalidate=300"
        resp["X-Cache"] = "HIT" if cache_hit else "MISS"
        return resp


class ContactCreateView(APIView):
    """
    Receives direct messages from Station 05 (Contact).
    Protected by:
    - Proxy-aware burst & daily per-IP rate limiting (5/hr, 12/day)
    - Hidden honeypot field (website) + minimum human fill-time trap (< 1.2s)
    - Duplicate-message cooldown in shared cache (5 min)
    - Async Google Apps Script Gmail HTTPS relay so response stays fast
    """

    authentication_classes = []
    permission_classes = []
    throttle_classes = [ContactBurstThrottle, ContactDailyThrottle]

    def post(self, request):
        serializer = ContactMessageCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        data = dict(serializer.validated_data)
        honeypot = (data.pop("website", "") or "").strip()
        form_loaded_at = data.pop("formLoadedAt", None)
        turnstile_token = (data.pop("turnstileToken", "") or "").strip()

        # 1. Silent bot traps (honeypot filled OR submitted inhumanly fast < 1.2s)
        too_fast = False
        if isinstance(form_loaded_at, int) and form_loaded_at > 0:
            elapsed_ms = int(time.time() * 1000) - form_loaded_at
            if 0 <= elapsed_ms < 1200:
                too_fast = True

        if honeypot or too_fast:
            return Response(
                {
                    "status": "received",
                    "message": "Message sent. I'll get back to you soon.",
                },
                status=status.HTTP_201_CREATED,
            )

        client_ip = getattr(request, "client_ip", None) or extract_client_ip(request)

        # 2. Cloudflare Turnstile server-side human verification (enforced when TURNSTILE_SECRET_KEY is set)
        if getattr(settings, "TURNSTILE_SECRET_KEY", "").strip():
            if not _verify_turnstile_token(turnstile_token, client_ip):
                return Response(
                    {"detail": "Security verification failed. Please complete the check and try again."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        # 3. Global site-wide anti-botnet circuit breaker (caps total messages/hour across ALL IPs)
        global_key = f"darksun:contact_global_hr:{int(time.time() // 3600)}"
        global_count = cache.get(global_key, 0)
        global_limit = getattr(settings, "CONTACT_GLOBAL_HOURLY_LIMIT", 25)
        if global_count >= global_limit:
            logger.warning("Global contact circuit breaker triggered (%s/%s)", global_count, global_limit)
            return Response(
                {"detail": "Message inbox is temporarily busy. Please try again later."},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        # 4. Duplicate submission guard (prevents double-click or spam replay for 5 min)
        dup_sig = hashlib.sha256(
            f"{client_ip}|{data['subject'].lower()}|{data['message'].lower()}".encode()
        ).hexdigest()[:24]
        dup_key = f"darksun:contact_dup:{dup_sig}"
        if cache.get(dup_key):
            return Response(
                {"detail": "You already sent this message recently. Please wait a few minutes."},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        msg = ContactMessage.objects.create(
            **data,
            ip_address=client_ip,
            user_agent=(request.META.get("HTTP_USER_AGENT", "") or "")[:260],
        )
        cache.set(dup_key, True, timeout=300)
        cache.set(global_key, global_count + 1, timeout=3660)

        # 5. Non-blocking Google Apps Script Gmail HTTPS notification + optional visitor receipt
        dispatch_contact_email_async(msg.id)

        return Response(
            {
                "status": "saved",
                "id": msg.id,
                "message": "Message sent. I'll get back to you soon.",
            },
            status=status.HTTP_201_CREATED,
        )
