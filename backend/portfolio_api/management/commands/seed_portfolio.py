import os
from django.core.management.base import BaseCommand
from portfolio_api.models import (
    Certificate,
    Experience,
    ProfileConfig,
    Project,
    Skill,
    SocialLink,
)


class Command(BaseCommand):
    help = "Seed portfolio CMS with initial profile, experience, certificates, and projects."

    def handle(self, *args, **options):
        ProfileConfig.objects.get_or_create(
            handle="DarkSun2003",
            defaults={
                "name": "Ogunnowo Oludare",
                "role": "Django & Full-Stack Developer",
                "headline": "Python, Django, DRF, React, TypeScript & PostgreSQL.",
                "availability": "Freelancing now, open to Django and backend roles",
                "location": "Lagos, Nigeria",
                "email": os.environ.get("CONTACT_NOTIFY_EMAIL", "").strip(),
                "whatsapp_number": os.environ.get("PROFILE_WHATSAPP_NUMBER", "").strip(),
                "telegram_url": os.environ.get("PROFILE_TELEGRAM_URL", "").strip(),
                "github_url": os.environ.get("PROFILE_GITHUB_URL", "").strip(),
                "linkedin_url": os.environ.get("PROFILE_LINKEDIN_URL", "").strip(),
            },
        )

        Experience.objects.update_or_create(
            slug="exp-freelance",
            defaults={
                "role": "Freelance Full-Stack & Django Developer",
                "company": "Independent",
                "period": "2024 - Present",
                "location": "Lagos, Nigeria (Remote)",
                "role_type": "FREELANCE",
                "summary": (
                    "Building Django REST APIs, React + TypeScript web apps, custom security "
                    "middleware, and internal automation tools for clients and personal products."
                ),
                "highlights": [
                    "Built Still Stand'n (Django 5.2, HTMX, Alpine.js, Tailwind CSS, Django Unfold) with location-aware crisis notices across 198 countries on Railway.",
                    "Built Sun-Entertainment with Django 5.2, React/TS, an HLS Live TV proxy (20+ channels), and 4-tier resumable downloads.",
                    "Shipped Hillz Exquisites (240+ Railway deploys, Redis, background workers, honeypot middleware, atomic locks) and Jane-Web (340+ commits, Google OAuth, AI Studio/MCP).",
                ],
                "order": 1,
                "is_published": True,
            },
        )

        certs = [
            {
                "slug": "cert-udemy-django",
                "award_type": "trophy",
                "title": "Python Django Full Stack Development: Build Modern Web App",
                "issuer": "Udemy",
                "date_label": "Issued Oct 2025",
                "tier": "VERIFIED CERTIFICATE",
                "credential_id": "UC-b8506d00-bab8-46f4-9616-233506c1643b",
                "summary": (
                    "Full-stack Python and Django course covering MVC architecture, "
                    "database models, authentication, and deploying web apps."
                ),
                "skills": ["Python", "Django", "Full-Stack Development", "SQLite / PostgreSQL", "MVC"],
                "credential_url": "https://ude.my/UC-b8506d00-bab8-46f4-9616-233506c1643b",
                "order": 1,
            },
            {
                "slug": "cert-fcc-rwd-v9",
                "award_type": "trophy",
                "title": "Responsive Web Design (V9)",
                "issuer": "freeCodeCamp",
                "date_label": "Issued Feb 2026",
                "tier": "VERIFIED CERTIFICATE",
                "credential_id": "darksun2003-rwdv9",
                "summary": (
                    "freeCodeCamp V9 certification covering semantic HTML5, CSS Grid, "
                    "Flexbox, accessibility, and responsive layouts."
                ),
                "skills": ["HTML5", "CSS3", "Responsive Design", "Mobile UX", "Accessibility"],
                "credential_url": "https://freecodecamp.org/certification/darksun2003/responsive-web-design-v9",
                "order": 2,
            },
            {
                "slug": "cert-fcc-rwd-v8",
                "award_type": "plaque",
                "title": "Legacy Responsive Web Design V8",
                "issuer": "freeCodeCamp",
                "date_label": "Issued Feb 2026",
                "tier": "VERIFIED CERTIFICATE",
                "credential_id": "darksun2003-rwd",
                "summary": (
                    "Completed the freeCodeCamp V8 curriculum and certification projects "
                    "covering typography, layout systems, and cross-device CSS."
                ),
                "skills": ["HTML5", "CSS3", "Front-End Design", "UI Engineering"],
                "credential_url": "https://freecodecamp.org/certification/darksun2003/responsive-web-design",
                "order": 3,
            },
            {
                "slug": "edu-unilag",
                "award_type": "plaque",
                "title": "B.Ed / B.Sc in Technology & Vocational Education",
                "issuer": "University of Lagos (UNILAG)",
                "date_label": "Nov 2021 - Nov 2026",
                "tier": "EDUCATION",
                "credential_id": "University of Lagos, Nigeria",
                "summary": "Completed B.Ed / B.Sc in Technology & Vocational Education at the University of Lagos (awaiting final results and convocation).",
                "skills": ["Technology Education", "Software Development", "Systems Thinking", "IT"],
                "credential_url": "https://www.linkedin.com/in/ogunnowo-oludare-5764b8319",
                "order": 4,
            },
        ]
        for c in certs:
            slug = c.pop("slug")
            Certificate.objects.update_or_create(slug=slug, defaults=c)

        projects = [
            {
                "slug": "Still-STAND-N-Website",
                "name": "Still Stand'n",
                "visibility": "private",
                "featured": True,
                "category": "fullstack",
                "year": "2026",
                "tagline": "Django 5.2 + HTMX + Alpine.js web platform with 198-country location-aware crisis notices",
                "description": (
                    "Official Django 5.2 web application for Still Stand'n built with PostgreSQL, "
                    "Django Unfold admin, Tailwind CSS, HTMX, and Alpine.js. Features programme modules, "
                    "staged hero/video choreography, and automatic location-aware crisis notices across 198 countries on Railway."
                ),
                "stack": ["Django 5.2", "Python", "PostgreSQL", "HTMX", "Alpine.js", "Tailwind CSS", "Django Unfold", "Railway"],
                "highlights": [
                    "Location-aware crisis notices displaying verified emergency numbers across 198 countries",
                    "Modern Django Unfold admin with django-solo, django-import-export, and WhiteNoise",
                    "Interactive HTMX + Alpine.js frontend with staged hero/video choreography on Railway",
                ],
                "live_url": None,
                "repo_url": None,
                "accent": "#93c5fd",
                "order": 1,
            },
            {
                "slug": "Sun-Entertainment",
                "name": "Sun-Entertainment",
                "visibility": "private",
                "featured": True,
                "category": "fullstack",
                "year": "2026",
                "tagline": "Media streaming app with 20+ Live TV HLS channels and 4-tier resumable downloads",
                "description": (
                    "Full-stack media streaming and download app built with React, Vite, TypeScript, "
                    "and HLS.js on the frontend and Django 5.2 + DRF on the backend. Uses a 4-tier "
                    "download flow, FFmpeg Live TV remuxing, and metadata lookups from TVMaze, iTunes, and Jikan v4."
                ),
                "stack": ["Django 5.2", "DRF", "React", "TypeScript", "Tailwind CSS", "HLS.js", "FFmpeg", "PostgreSQL", "Redis"],
                "highlights": [
                    "4-tier HTTP 206 resumable download pipeline with Telegram cloud vault mirroring",
                    "Live HLS proxy and FFmpeg remuxer serving 20+ Live TV channels",
                    "Catalog metadata pulled from TVMaze, iTunes, and Jikan v4 APIs",
                ],
                "live_url": "https://sun-entertainment.vercel.app",
                "repo_url": None,
                "accent": "#e8b974",
                "order": 2,
            },
            {
                "slug": "Hillz",
                "name": "Hillz Exquisites",
                "repo_name": "Hillz",
                "visibility": "public",
                "featured": True,
                "category": "fullstack",
                "year": "2026",
                "tagline": "Car dealership and rental platform with honeypot middleware, atomic locks & django-q",
                "description": (
                    "Production Django web platform for a car dealership, rental fleet, repairs, diagnostics, and "
                    "upgrades (189+ commits, 240+ Railway deployments). Built with separate web and background-worker "
                    "services, Redis caching, Cloudflare honeypot middleware, atomic booking locks, and Chart.js admin stats."
                ),
                "stack": ["Python", "Django", "Redis", "django-q", "PostgreSQL", "Cloudflare Middleware", "Railway", "Chart.js"],
                "highlights": [
                    "Cloudflare real-IP + honeypot middleware that automatically blocks scrapers and bots",
                    "Atomic DB transaction locks preventing double-bookings during checkout",
                    "Separate Railway web + background-worker services with Redis caching and LCP/SEO tuning",
                ],
                "live_url": None,
                "repo_url": "https://github.com/DarkSun2003/Hillz",
                "accent": "#fdba74",
                "order": 3,
            },
            {
                "slug": "Jane-Web",
                "name": "Jane-Web",
                "visibility": "private",
                "featured": True,
                "category": "fullstack",
                "year": "2026",
                "tagline": "6-app Django platform combining a digital agency, creative hub, Google OAuth & AI Studio",
                "description": (
                    "Production multi-app Django platform (348+ commits, 150+ Railway deployments) uniting a digital "
                    "agency, a creative hub with Google Sign-In via django-allauth, and a custom Jane AI Studio module "
                    "with staging preview, MCP endpoint, and OAuth 2.1 PKCE."
                ),
                "stack": ["Django", "Python", "django-allauth", "Tailwind CSS", "OAuth 2.1 / MCP", "Docker", "Railway"],
                "highlights": [
                    "Modular 6-app Django architecture: agency, creative, studio, users, core, and config",
                    "Creative Hub Google OAuth sign-in via django-allauth plus interactive agency tools",
                    "Custom AI Studio app with staging preview, MCP endpoint, and OAuth 2.1 PKCE",
                ],
                "live_url": "https://janeaugustine.com",
                "repo_url": None,
                "accent": "#c4b5fd",
                "order": 4,
            },
            {
                "slug": "ZipBomb",
                "name": "ZipBomb (Storage Bomb Study)",
                "repo_name": "ZipBomb",
                "visibility": "public",
                "featured": False,
                "category": "backend",
                "year": "2026",
                "tagline": "Security experiment exploring extreme nested zip compression bombs and AV limits",
                "description": (
                    "Security research fork studying nested decompression bombs (10.zip through 34.zip) built with "
                    "7-Zip compression scripts to inspect recursive archive expansion and antivirus limits."
                ),
                "stack": ["Security Research", "7-Zip", "Batchfile", "Archive Compression"],
                "highlights": [
                    "Demonstrates recursive archive expansion and decompression safety boundaries",
                    "Includes automated 7z compression scripts and archive layers (10.zip - 34.zip)",
                ],
                "live_url": None,
                "repo_url": "https://github.com/DarkSun2003/ZipBomb",
                "accent": "#f87171",
                "order": 5,
            },
        ]
        for p in projects:
            slug = p.pop("slug")
            Project.objects.update_or_create(slug=slug, defaults=p)

        Skill.objects.update_or_create(
            name="Django Admin",
            defaults={
                "group_id": "frameworks",
                "level": 94,
                "tag": "CMS",
                "search_key": "Django",
                "note": "Custom Django Admin dashboards and content workflows",
                "order": 1,
                "is_published": True,
            },
        )
        # Clean up previous verbose skill entry if present
        Skill.objects.filter(name="Django Admin CMS").delete()

        # Seed initial social links from env only if none exist yet (fully editable in Admin!)
        if not SocialLink.objects.exists():
            default_links = [
                ("LinkedIn", os.environ.get("PROFILE_LINKEDIN_URL", "").strip(), 1),
                ("GitHub", os.environ.get("PROFILE_GITHUB_URL", "").strip(), 2),
                ("Telegram", os.environ.get("PROFILE_TELEGRAM_URL", "").strip(), 3),
            ]
            for label, url, order in default_links:
                if url:
                    SocialLink.objects.create(label=label, url=url, order=order, is_published=True)

        self.stdout.write(self.style.SUCCESS("Seeded portfolio database."))
