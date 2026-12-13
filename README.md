# Portfolio (DarkSun2003)

Interactive 3D apartment portfolio built with Three.js (ES modules) and a hardened Django 5.2 + DRF backend.

## Structure
- `/` - Static Three.js frontend (`index.html`, `src/`, `assets/`, `data/`), configured for Vercel with CSP, HSTS, and edge asset caching (`vercel.json`).
- `/backend` - Django 5.2 + DRF API & Admin CMS with Gmail SMTP, Redis caching, proxy-aware rate limiting, security middleware, and Docker + Nginx load-balancing configs.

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
- Admin CMS: `http://127.0.0.1:8000/admin/`
- API: `GET /api/health/`, `GET /api/profile/`, `POST /api/contact/`

## Google Gmail SMTP Setup
1. Copy `backend/.env.example` to `backend/.env`.
2. Enable 2-Step Verification on your Google account and create a 16-character App Password at `https://myaccount.google.com/apppasswords`.
3. Set `EMAIL_HOST_USER` and `EMAIL_HOST_PASSWORD` in `backend/.env`.
4. Verify delivery with:
   ```powershell
   python manage.py test_email
   ```
   When credentials are blank locally, emails print cleanly to the terminal (`console.EmailBackend`). Every inquiry also records `email_sent` / `email_error` in Django Admin with a 1-click retry action.

## Security, Caching & Rate Limiting
- **Security Middleware** (`portfolio_api/middleware.py`): extracts real client IP (`CF-Connecting-IP` -> `X-Forwarded-For` -> `REMOTE_ADDR`), blocks & auto-bans scanner probes (`/.env`, `/wp-login.php`, `/.git`, etc.) for 1 hour in shared cache, and sets CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.
- **Contact Abuse Guards**: hidden honeypot field (`website`), minimum human fill-time trap (`formLoadedAt`), 5-minute duplicate-message cooldown, CRLF header-injection stripping, and 256 KB max upload size.
- **Caching**: `GET /api/profile/` is cached in Redis (when `REDIS_URL` is set) or local memory with weak `ETag` (`304 Not Modified`) and `Cache-Control: public, max-age=60, stale-while-revalidate=300`. Django Admin `post_save`/`post_delete` signals automatically invalidate the cache immediately on any edit.
- **Rate Limiting** (`portfolio_api/throttling.py`): proxy-aware per-IP throttles (`60/min` burst, `600/hour` sustained, `5/hour` & `12/day` on `POST /api/contact/`).

## Deployment & Load Balancing
- **Option A (Vercel + Render)**:
  1. Deploy the repository root to **Vercel** (Global Edge CDN + security headers via `vercel.json`).
  2. Deploy `backend/` to **Render** via `backend/render.yaml` (Gunicorn `gthread` workers, `/api/health/` checks, PostgreSQL, optional Redis).
  3. Set `PROFILE.djangoApiBaseUrl` in `src/data/portfolioData.js` to your live API URL.
- **Option B (Self-Hosted Load-Balanced Docker Cluster)**:
  ```bash
  cd backend/deploy
  docker compose up --build -d
  ```
  Runs **Nginx (`least_conn` load balancer + L7 rate limiting)** across **2 stateless Django/Gunicorn replicas (`api_1`, `api_2`)** backed by shared **PostgreSQL 16** and **Redis 7**.
