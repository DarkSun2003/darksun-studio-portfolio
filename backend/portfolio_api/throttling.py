"""
Proxy/Cloudflare/Load-Balancer aware DRF rate throttles.
Uses real visitor IP (CF-Connecting-IP -> X-Forwarded-For -> REMOTE_ADDR) so horizontal
workers behind Cloudflare, Render, or Nginx throttle each visitor accurately.
"""
from rest_framework.throttling import SimpleRateThrottle
from .middleware import extract_client_ip


class _RealIPThrottle(SimpleRateThrottle):
    def get_cache_key(self, request, view):
        ip = getattr(request, "client_ip", None) or extract_client_ip(request)
        return self.cache_format % {
            "scope": self.scope,
            "ident": ip,
        }


class ApiBurstThrottle(_RealIPThrottle):
    scope = "api_burst"


class ApiSustainedThrottle(_RealIPThrottle):
    scope = "api_sustained"


class ContactBurstThrottle(_RealIPThrottle):
    scope = "contact_burst"


class ContactDailyThrottle(_RealIPThrottle):
    scope = "contact_daily"
