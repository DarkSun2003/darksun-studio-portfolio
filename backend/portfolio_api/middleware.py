"""
Defense-in-depth Security & Anti-Bot Middleware:
- Proxy/Cloudflare aware real-IP extraction (CF-Connecting-IP -> X-Forwarded-For -> REMOTE_ADDR)
- Automatic temporary IP blacklisting for vulnerability scanners (/.env, /wp-login.php, /.git, etc.)
- Strict security response headers (CSP, nosniff, Referrer-Policy, Permissions-Policy, COOP)
"""
import logging
from django.conf import settings
from django.core.cache import cache
from django.http import JsonResponse

logger = logging.getLogger(__name__)

SCANNER_PATH_PREFIXES = (
    "/.env",
    "/.git",
    "/wp-login",
    "/wp-admin",
    "/wp-includes",
    "/wp-content",
    "/xmlrpc.php",
    "/phpmyadmin",
    "/pma",
    "/cgi-bin",
    "/boaform",
    "/vendor/phpunit",
    "/config.php",
)

BAN_TTL_SECONDS = 3600  # 1-hour automatic ban for scanner probes
ADMIN_LOGIN_MAX_ATTEMPTS = 6
ADMIN_LOGIN_WINDOW_SECONDS = 900  # 15 minutes

PORTFOLIO_CSP = (
    "default-src 'self'; "
    "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; "
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
    "font-src 'self' https://fonts.gstatic.com data:; "
    "img-src 'self' data: blob: https://upload.wikimedia.org https://*.wikimedia.org; "
    "connect-src 'self' blob: data: https://api.github.com https://get.geojs.io "
    "https://api.open-meteo.com https://geocoding-api.open-meteo.com "
    "https://en.wikipedia.org https://*.onrender.com https://*.up.railway.app "
    "https://challenges.cloudflare.com; "
    "frame-src https://challenges.cloudflare.com; "
    "worker-src 'self' blob:; "
    "object-src 'none'; "
    "frame-ancestors 'none'; "
    "base-uri 'self'; "
    "form-action 'self'"
)

ADMIN_CSP = "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'"


def extract_client_ip(request) -> str:
    """
    Spoof-resistant client IP extraction:
    - Only trusts CF-Connecting-IP when TRUST_CLOUDFLARE_HEADERS=True (i.e. API is behind Cloudflare Proxy).
    - Otherwise reads X-Forwarded-For from the RIGHT (using TRUSTED_PROXY_COUNT) because Render/Nginx
      appends the true TCP peer IP on the right; left-side attacker-forged headers are ignored.
    """
    if getattr(settings, "TRUST_CLOUDFLARE_HEADERS", False):
        cf_ip = (request.META.get("HTTP_CF_CONNECTING_IP") or "").strip()
        if cf_ip:
            return cf_ip.split(",")[0].strip()

    xff = (request.META.get("HTTP_X_FORWARDED_FOR") or "").strip()
    if xff:
        hops = [p.strip() for p in xff.split(",") if p.strip()]
        if hops:
            proxy_count = max(1, int(getattr(settings, "TRUSTED_PROXY_COUNT", 1)))
            idx = max(0, len(hops) - proxy_count)
            return hops[idx]

    return (request.META.get("REMOTE_ADDR") or "127.0.0.1").strip()


class SecurityHardeningMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        ip = extract_client_ip(request)
        request.client_ip = ip

        path_low = (request.path or "").lower()
        is_local = ip in ("127.0.0.1", "::1")
        admin_prefix = "/" + getattr(settings, "ADMIN_URL", "admin/").lower()

        # 1. Reject already-blacklisted scanner IPs immediately (exempt /api/health/ for keep-alive monitors!)
        if path_low != "/api/health/" and not (settings.DEBUG and is_local) and cache.get(f"ip_ban:{ip}"):
            return JsonResponse({"detail": "Access denied."}, status=403)

        # 2. Catch automated vulnerability probes and ban offending IP in shared cache
        if any(path_low.startswith(prefix) for prefix in SCANNER_PATH_PREFIXES):
            logger.warning("Blocked scanner probe %s from %s", request.path, ip)
            if not (settings.DEBUG and is_local):
                cache.set(f"ip_ban:{ip}", True, timeout=BAN_TTL_SECONDS)
            return JsonResponse({"detail": "Forbidden."}, status=403)

        # 3. Brute-force rate limiting on Django Admin login POST requests
        is_admin_login_post = (
            request.method == "POST"
            and path_low.startswith(admin_prefix)
            and "login" in path_low
        )
        login_key = f"darksun:admin_login:{ip}"
        if is_admin_login_post:
            attempts = cache.get(login_key, 0)
            if attempts >= ADMIN_LOGIN_MAX_ATTEMPTS:
                logger.warning("Rate-limited admin login brute-force from %s", ip)
                return JsonResponse(
                    {"detail": "Too many login attempts. Please wait 15 minutes."},
                    status=429,
                )

        response = self.get_response(request)

        # Increment failed admin login counter; clear it on successful redirect
        if is_admin_login_post:
            if response.status_code == 200:
                attempts = cache.get(login_key, 0) + 1
                cache.set(login_key, attempts, timeout=ADMIN_LOGIN_WINDOW_SECONDS)
            elif response.status_code in (301, 302):
                cache.delete(login_key)

        # 4. Attach strict anti-clickjacking & security headers across every response
        response.setdefault("X-Content-Type-Options", "nosniff")
        response.setdefault("X-Frame-Options", "DENY")
        response.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        response.setdefault(
            "Permissions-Policy",
            "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
        )
        response.setdefault("Cross-Origin-Opener-Policy", "same-origin")

        # Apply strict CSP (including frame-ancestors 'none' against clickjacking on admin too!)
        content_type = response.get("Content-Type", "")
        if "text/html" in content_type:
            if path_low.startswith(admin_prefix):
                response.setdefault("Content-Security-Policy", ADMIN_CSP)
            else:
                response.setdefault("Content-Security-Policy", PORTFOLIO_CSP)

        return response
