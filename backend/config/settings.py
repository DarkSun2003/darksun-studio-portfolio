"""
Django settings for DarkSun Studio Portfolio API & Admin CMS.
Production-hardened with Gmail SMTP, Redis-ready caching, proxy-aware rate limiting,
security middleware, and stateless horizontal scaling support.
"""
import os
from pathlib import Path
import dj_database_url
from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent


def _load_dotenv(env_path: Path) -> None:
    if not env_path.exists():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        os.environ.setdefault(key.strip(), val.strip().strip('"').strip("'"))


_load_dotenv(BASE_DIR / ".env")

SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY", "").strip()
DEBUG = os.environ.get("DJANGO_DEBUG", "True").lower() in ("1", "true", "yes")
ADMIN_URL = os.environ.get("DJANGO_ADMIN_URL", "admin/").strip().lstrip("/")
if not ADMIN_URL.endswith("/"):
    ADMIN_URL += "/"

if not SECRET_KEY or len(SECRET_KEY) < 32:
    raise ImproperlyConfigured(
        "DJANGO_SECRET_KEY must be set in backend/.env or environment variables (>= 32 random chars)."
    )

ALLOWED_HOSTS = [
    h.strip()
    for h in os.environ.get("DJANGO_ALLOWED_HOSTS", "127.0.0.1,localhost").split(",")
    if h.strip()
]

CSRF_TRUSTED_ORIGINS = [
    o.strip()
    for o in os.environ.get(
        "CSRF_TRUSTED_ORIGINS",
        "http://127.0.0.1:8000,http://localhost:8000",
    ).split(",")
    if o.strip()
]

INSTALLED_APPS = [
    "unfold",
    "unfold.contrib.filters",
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "corsheaders",
    "rest_framework",
    "portfolio_api.apps.PortfolioApiConfig",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "portfolio_api.middleware.SecurityHardeningMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"

# ---------------------------------------------------------------------------
# Database: SQLite locally, PostgreSQL with connection pooling via DATABASE_URL
# ---------------------------------------------------------------------------
DATABASE_URL = os.environ.get("DATABASE_URL", "").strip().strip("'").strip('"')
if DATABASE_URL and "://" in DATABASE_URL:
    DATABASES = {
        "default": dj_database_url.parse(
            DATABASE_URL, conn_max_age=600, ssl_require=not DEBUG
        )
    }
else:
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": BASE_DIR / "db.sqlite3",
        }
    }

# ---------------------------------------------------------------------------
# Caching: Shared Redis across load-balanced workers when REDIS_URL is set,
#          seamless LocMemCache locally.
# ---------------------------------------------------------------------------
REDIS_URL = os.environ.get("REDIS_URL", "").strip()
if REDIS_URL:
    CACHES = {
        "default": {
            "BACKEND": "django.core.cache.backends.redis.RedisCache",
            "LOCATION": REDIS_URL,
            "KEY_PREFIX": "darksun",
            "TIMEOUT": 300,
        }
    }
else:
    CACHES = {
        "default": {
            "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
            "LOCATION": "darksun-local-cache",
            "TIMEOUT": 300,
        }
    }

# ---------------------------------------------------------------------------
# Google Gmail SMTP Email Configuration
# ---------------------------------------------------------------------------
EMAIL_HOST = os.environ.get("EMAIL_HOST", "smtp.gmail.com")
EMAIL_PORT = int(os.environ.get("EMAIL_PORT", "587"))
EMAIL_USE_SSL = os.environ.get(
    "EMAIL_USE_SSL", "True" if EMAIL_PORT == 465 else "False"
).lower() in ("1", "true", "yes")
EMAIL_USE_TLS = (
    False
    if EMAIL_USE_SSL
    else os.environ.get("EMAIL_USE_TLS", "True").lower() in ("1", "true", "yes")
)
EMAIL_TIMEOUT = 15
EMAIL_HOST_USER = os.environ.get("EMAIL_HOST_USER", "").strip()
EMAIL_HOST_PASSWORD = os.environ.get("EMAIL_HOST_PASSWORD", "").replace(" ", "").strip()
CONTACT_NOTIFY_EMAIL = os.environ.get("CONTACT_NOTIFY_EMAIL", EMAIL_HOST_USER).strip()
DEFAULT_FROM_EMAIL = os.environ.get(
    "DEFAULT_FROM_EMAIL",
    f"DarkSun Studio <{EMAIL_HOST_USER or CONTACT_NOTIFY_EMAIL}>"
    if (EMAIL_HOST_USER or CONTACT_NOTIFY_EMAIL)
    else "webmaster@localhost",
)
CONTACT_SEND_AUTOREPLY = os.environ.get("CONTACT_SEND_AUTOREPLY", "True").lower() in (
    "1",
    "true",
    "yes",
)

# Optional Google Apps Script HTTPS Gmail Relay (for hosts like Render Free Tier that block outbound SMTP ports)
GMAIL_WEBHOOK_URL = os.environ.get("GMAIL_WEBHOOK_URL", "").strip()
GMAIL_WEBHOOK_TOKEN = os.environ.get("GMAIL_WEBHOOK_TOKEN", "").strip()

# Use real SMTP whenever Gmail credentials are configured; fall back to console in local dev
if EMAIL_HOST_USER and EMAIL_HOST_PASSWORD:
    EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
else:
    EMAIL_BACKEND = os.environ.get(
        "EMAIL_BACKEND", "django.core.mail.backends.console.EmailBackend"
    )

# ---------------------------------------------------------------------------
# Password Validation & Internationalization
# ---------------------------------------------------------------------------
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "en-us"
TIME_ZONE = "Africa/Lagos"
USE_I18N = True
USE_TZ = True

# ---------------------------------------------------------------------------
# Static Files (WhiteNoise compressed immutable serving)
# ---------------------------------------------------------------------------
STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STORAGES = {
    "staticfiles": {
        "BACKEND": (
            "django.contrib.staticfiles.storage.StaticFilesStorage"
            if DEBUG
            else "whitenoise.storage.CompressedManifestStaticFilesStorage"
        ),
    },
}

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# ---------------------------------------------------------------------------
# CORS & Payload Size Guards
# ---------------------------------------------------------------------------
DATA_UPLOAD_MAX_MEMORY_SIZE = 262144  # 256 KB max request payload
FILE_UPLOAD_MAX_MEMORY_SIZE = 262144

CORS_ALLOW_ALL_ORIGINS = os.environ.get("CORS_ALLOW_ALL_ORIGINS", "False").lower() in (
    "1",
    "true",
    "yes",
)
CORS_ALLOWED_ORIGINS = [
    o.strip()
    for o in os.environ.get(
        "CORS_ALLOWED_ORIGINS",
        "http://127.0.0.1:8000,http://localhost:8000,http://127.0.0.1:8765,http://localhost:8765",
    ).split(",")
    if o.strip()
]

# ---------------------------------------------------------------------------
# Proxy & HTTPS Security (strict in production when DEBUG=False)
# ---------------------------------------------------------------------------
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
USE_X_FORWARDED_HOST = True
X_FRAME_OPTIONS = "DENY"
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = "strict-origin-when-cross-origin"

if not DEBUG:
    SECURE_SSL_REDIRECT = os.environ.get("SECURE_SSL_REDIRECT", "True").lower() in (
        "1",
        "true",
        "yes",
    )
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SESSION_COOKIE_HTTPONLY = True
    CSRF_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = "Lax"
    CSRF_COOKIE_SAMESITE = "Lax"
    SECURE_HSTS_SECONDS = 31536000  # 1 year HSTS
    SECURE_HSTS_INCLUDE_SUBDOMAINS = True
    SECURE_HSTS_PRELOAD = True

# ---------------------------------------------------------------------------
# Django REST Framework & Proxy-Aware Layered Throttling
# ---------------------------------------------------------------------------
REST_FRAMEWORK = {
    "DEFAULT_RENDERER_CLASSES": [
        "rest_framework.renderers.JSONRenderer",
    ],
    "DEFAULT_THROTTLE_CLASSES": [
        "portfolio_api.throttling.ApiBurstThrottle",
        "portfolio_api.throttling.ApiSustainedThrottle",
    ],
    "DEFAULT_THROTTLE_RATES": {
        "api_burst": os.environ.get("THROTTLE_API_BURST", "60/min"),
        "api_sustained": os.environ.get("THROTTLE_API_SUSTAINED", "600/hour"),
        "contact_burst": os.environ.get("THROTTLE_CONTACT_BURST", "5/hour"),
        "contact_daily": os.environ.get("THROTTLE_CONTACT_DAILY", "12/day"),
    },
}

if DEBUG:
    REST_FRAMEWORK["DEFAULT_RENDERER_CLASSES"].append(
        "rest_framework.renderers.BrowsableAPIRenderer"
    )

# ---------------------------------------------------------------------------
# Modern DarkSun Studio Admin Theme (django-unfold)
# ---------------------------------------------------------------------------
UNFOLD = {
    "SITE_TITLE": "DarkSun Studio CMS",
    "SITE_HEADER": "DarkSun Studio",
    "SITE_SUBHEADER": "Portfolio & Inbox Control",
    "SITE_URL": "/",
    "THEME": "dark",
    "SHOW_HISTORY": True,
    "SHOW_VIEW_ON_SITE": True,
    "COLORS": {
        "base": {
            "50": "248 250 252",
            "100": "241 245 249",
            "200": "226 232 240",
            "300": "203 213 225",
            "400": "148 163 184",
            "500": "100 116 139",
            "600": "71 85 105",
            "700": "30 41 59",
            "800": "17 24 39",
            "900": "10 14 23",
            "950": "6 8 14",
        },
        "primary": {
            "50": "255 251 235",
            "100": "254 243 199",
            "200": "253 230 138",
            "300": "252 211 77",
            "400": "245 185 66",
            "500": "232 168 62",
            "600": "217 119 6",
            "700": "180 83 9",
            "800": "146 64 14",
            "900": "120 53 15",
            "950": "69 26 3",
        },
    },
    "SIDEBAR": {
        "show_search": True,
        "show_all_applications": False,
        "navigation": [
            {
                "title": "Identity & Contact",
                "separator": True,
                "items": [
                    {
                        "title": "Profile & Contact Info",
                        "icon": "person",
                        "link": f"/{ADMIN_URL}portfolio_api/profileconfig/",
                    },
                    {
                        "title": "Social & Contact Links",
                        "icon": "link",
                        "link": f"/{ADMIN_URL}portfolio_api/sociallink/",
                    },
                    {
                        "title": "Inbox Messages",
                        "icon": "mail",
                        "link": f"/{ADMIN_URL}portfolio_api/contactmessage/",
                    },
                ],
            },
            {
                "title": "Portfolio Content",
                "separator": True,
                "items": [
                    {
                        "title": "Projects",
                        "icon": "code",
                        "link": f"/{ADMIN_URL}portfolio_api/project/",
                    },
                    {
                        "title": "Skills",
                        "icon": "bolt",
                        "link": f"/{ADMIN_URL}portfolio_api/skill/",
                    },
                    {
                        "title": "Certificates & Education",
                        "icon": "workspace_premium",
                        "link": f"/{ADMIN_URL}portfolio_api/certificate/",
                    },
                    {
                        "title": "Experience & Roles",
                        "icon": "work",
                        "link": f"/{ADMIN_URL}portfolio_api/experience/",
                    },
                ],
            },
            {
                "title": "Admin Account",
                "separator": True,
                "items": [
                    {
                        "title": "Owner Account",
                        "icon": "shield_person",
                        "link": f"/{ADMIN_URL}auth/user/",
                    },
                ],
            },
        ],
    },
}
