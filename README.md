# DarkSun Studio Portfolio (DarkSun2003)

Interactive 3D apartment portfolio built with Three.js (ES modules) and a hardened Django 5.2 + DRF backend.

## Structure
- `/` - Static Three.js frontend (`index.html`, `src/`, `assets/`, `data/`), hosted on **Cloudflare Pages** with CSP, HSTS, and edge asset caching (`_headers`).
- `/backend` - Django 5.2 + DRF API & Unfold Admin CMS hosted on **Render** (`backend/render.yaml`) with **Neon PostgreSQL**, Google Apps Script Gmail HTTPS relay, proxy-aware rate limiting, Cloudflare Turnstile, and security middleware.

## Local Setup (Single Server)

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python manage.py migrate
python manage.py seed_portfolio
python manage.py createsuperuser
python manage.py runserver 127.0.0.1:8000
```

In `DEBUG=True` mode, Django serves both the 3D portfolio and the API/Admin on one port:
- Portfolio: `http://127.0.0.1:8000/`
- Admin CMS: `http://127.0.0.1:8000/admin/` (set a custom `DJANGO_ADMIN_URL` in production)
- API: `GET/HEAD /api/health/`, `GET /api/profile/`, `POST /api/contact/`

## Contact Email Relay Setup (Google Apps Script HTTPS)
Render Free Tier blocks outbound SMTP ports (`25`, `465`, `587`), so contact alerts and auto-replies deliver directly from Gmail over HTTPS port `443` via a private Google Apps Script Web App:
1. Copy `backend/.env.example` to `backend/.env`.
2. Set `CONTACT_NOTIFY_EMAIL`, `GMAIL_WEBHOOK_URL`, and `GMAIL_WEBHOOK_TOKEN`.
3. Verify delivery with:
   ```powershell
   python manage.py test_email
   ```
   Every inquiry records `email_sent` / `email_error` in Django Admin with a 1-click retry action.

## Security, Caching & Rate Limiting
- **Security Middleware** (`portfolio_api/middleware.py`): spoof-resistant client IP extraction (rightmost `X-Forwarded-For` hop by default; `CF-Connecting-IP` only when `TRUST_CLOUDFLARE_HEADERS=True`), automatic 1-hour ban on scanner probes (`/.env`, `/wp-login.php`, `/.git`, etc.), admin login brute-force lockout (6 attempts / 15 min), and strict CSP / `X-Frame-Options: DENY` / `nosniff` / `Referrer-Policy` / `Permissions-Policy`.
- **Contact Abuse Guards**: server-side Cloudflare Turnstile verification, hidden honeypot field (`website`), minimum human fill-time trap (`formLoadedAt`), global hourly circuit breaker (`25/hour`), 5-minute duplicate-message cooldown, CRLF header-injection stripping, and 256 KB max upload size.
- **Caching**: `GET /api/profile/` is cached in Redis (when `REDIS_URL` is set) or local memory with weak `ETag` (`304 Not Modified`) and `Cache-Control: public, max-age=60, stale-while-revalidate=300`. Django Admin signals invalidate the cache automatically on any save/delete.
- **Rate Limiting** (`portfolio_api/throttling.py`): proxy-aware per-IP throttles (`60/min` burst, `600/hour` sustained, `5/hour` & `12/day` on `POST /api/contact/`).

## Production Architecture
- **Frontend**: Cloudflare Pages (`https://darksun-studio-portfolio.pages.dev/`) auto-deployed from `main`.
- **Backend**: Render Web Service (`backend/render.yaml`) running Gunicorn `gthread` workers against **Neon PostgreSQL**.
- **Keep-Alive**: Cloudflare Worker (`darksun-render-keepalive`) with a `*/5 * * * *` Cron Trigger pinging `GET /api/health/`.
