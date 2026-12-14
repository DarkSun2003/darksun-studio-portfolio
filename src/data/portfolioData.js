/**
 * Portfolio data for Ogunnowo Oludare (DarkSun2003).
 * Syncs with the Django API when available, falls back to ./data/profile-live.json,
 * and pulls live public repositories from GitHub.
 */

export const PROFILE = {
  name: 'Ogunnowo Oludare',
  handle: 'DarkSun2003',
  brand: 'DARKSUN STUDIO',
  role: 'Django & Full-Stack Developer',
  headline: 'Python, Django, DRF, React, TypeScript & PostgreSQL.',
  location: 'Lagos, Nigeria',
  education: 'University of Lagos (UNILAG), Technology & Vocational Education (2021 - 2026)',
  languages: ['English', 'Yoruba'],
  email: '',
  whatsappNumber: '',
  telegramUrl: '',
  githubUrl: '',
  linkedinUrl: '',
  turnstileSiteKey: '',
  socialLinks: [],
  availability: 'Freelancing now, open to Django and backend roles',
  avatarGlbUrl: './assets/avatar.glb',
  djangoApiBaseUrl:
    typeof window !== 'undefined' &&
    (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost')
      ? 'http://127.0.0.1:8000'
      : 'https://darksun-portfolio-api.onrender.com',
  liveProfileFeedUrl: './data/profile-live.json',
};

export const EXPERIENCE = [
  {
    id: 'exp-freelance',
    role: 'Freelance Full-Stack & Django Developer',
    company: 'Independent',
    period: '2024 - Present',
    location: 'Lagos, Nigeria (Remote)',
    type: 'FREELANCE',
    summary:
      'Building Django REST APIs, React + TypeScript web apps, custom security middleware, and internal automation tools for clients and personal products.',
    highlights: [
      'Built Still Stand\'n (Django 5.2, HTMX, Alpine.js, Tailwind CSS, Django Unfold) with location-aware crisis notices across 198 countries on Railway.',
      'Built Sun-Entertainment with Django 5.2, React/TS, an HLS Live TV proxy (20+ channels), and 4-tier resumable downloads.',
      'Shipped Hillz Exquisites (240+ Railway deploys, Redis, background workers, honeypot middleware, atomic locks) and Jane-Web (340+ commits, Google OAuth, AI Studio/MCP).',
    ],
  },
];

export const NEWS_SEGMENTS = [
  {
    id: 'breaking-profile',
    channel: 'CH 01: ABOUT ME',
    badge: 'PROFILE',
    headline: 'OGUNNOWO OLUDARE: DJANGO & FULL-STACK DEVELOPER',
    subhead: 'Lagos, Nigeria | UNILAG (2021 - 2026) | Python, Django, DRF, React & Three.js',
    timestamp: 'LAGOS',
    story:
      "I'm Ogunnowo Oludare (DarkSun2003 on GitHub), a backend and full-stack developer based in Lagos and a Technology & Vocational Education graduate from the University of Lagos (UNILAG). Most of my work centers on Python, Django, and Django REST Framework, paired with React and TypeScript on the frontend.",
    bullets: [
      'Main stack: Python, Django, Django REST Framework, PostgreSQL, SQLite, Redis, React, TypeScript, and Three.js.',
      'Backend focus: custom security middleware, atomic database transactions, OAuth role gating, and async background workers with django-q.',
      'Certified in Python Django Full Stack Development (Udemy) and Responsive Web Design V8 & V9 (freeCodeCamp).',
    ],
    quote: 'Currently freelancing and open to Django, backend, and full-stack developer roles.',
  },
  {
    id: 'flagship-report',
    channel: 'CH 02: FEATURED WORK',
    badge: 'PROJECTS',
    headline: 'RECENT BUILDS: SUN-ENTERTAINMENT & HILLZ EXQUISITES',
    subhead: 'Live TV HLS proxying, HTTP 206 downloads, booking locks & anti-bot middleware',
    timestamp: 'WORK',
    story:
      'Two of my main projects show how I approach backend problems. Sun-Entertainment runs on Django 5.2 and React/TypeScript, streaming 20+ Live TV channels through an FFmpeg HLS proxy with a 4-tier resumable download pipeline. Hillz Exquisites is a car dealership and rental platform using atomic DB locks to stop double-bookings, Cloudflare honeypot middleware to block bots, and django-q for nightly background jobs.',
    bullets: [
      'Sun-Entertainment: Django 5.2, React/TS, HLS.js, FFmpeg remuxing, and Telegram Bot API mirroring.',
      'Hillz Exquisites: Cloudflare IP + honeypot middleware, atomic checkout locks, Cloudinary media, and Chart.js admin stats.',
      'Deployed across Vercel, Render, Docker, PostgreSQL, and Supabase.',
    ],
    quote: 'Click the Work Desk to browse all public and private projects.',
  },
  {
    id: 'education-ethos',
    channel: 'CH 03: BACKGROUND',
    badge: 'BACKGROUND',
    headline: 'UNILAG, CERTIFICATIONS & HOW I WORK',
    subhead: 'Education, languages, and day-to-day engineering focus',
    timestamp: 'INFO',
    story:
      "Alongside my degree at the University of Lagos, I've built over 20 public and private repositories covering REST APIs, multi-app Django platforms, OAuth proxies, and interactive frontends. I like keeping architectures modular, databases consistent, and pages fast to load.",
    bullets: [
      'Education: University of Lagos (UNILAG), Technology & Vocational Education (2021 - 2026).',
      'Languages: English and Yoruba.',
      'Day-to-day focus: REST API design, relational schema modeling, web security, and frontend performance.',
    ],
    quote: 'Available for remote roles and freelance builds. Reach out at Station 05.',
  },
];

export const NEWS_TICKER_ITEMS = [
  'OGUNNOWO OLUDARE (DARKSUN2003) | DJANGO & FULL-STACK DEVELOPER IN LAGOS, NIGERIA',
  'SUN-ENTERTAINMENT | DJANGO 5.2 + REACT + 20+ LIVE TV HLS PROXY & RESUMABLE DOWNLOADS',
  'HILLZ EXQUISITES | CLOUDFLARE HONEYPOT MIDDLEWARE, ATOMIC DB LOCKS & DJANGO-Q',
  'ALBION-CALCULATOR | LIVE CRAFTING & BLACKMARKET PROFIT CALCULATOR ON VERCEL',
  'OPEN TO DJANGO & BACKEND ROLES | REACH OUT AT CONTACT STATION 05',
];

export const PROJECTS = [
  {
    id: 'Still-STAND-N-Website',
    name: "Still Stand'n",
    visibility: 'private',
    featured: true,
    category: 'fullstack',
    year: '2026',
    tagline: 'Django 5.2 + HTMX + Alpine.js web platform with 198-country location-aware crisis notices',
    description:
      "Official Django 5.2 web application for Still Stand'n built with PostgreSQL, Django Unfold admin, Tailwind CSS, HTMX, and Alpine.js. Features programme modules, staged hero and video choreography, custom content workflows via django-solo and django-import-export, and automatic location-aware crisis notices with verified emergency numbers across 198 countries, deployed on Railway.",
    stack: ['Django 5.2', 'Python', 'PostgreSQL', 'HTMX', 'Alpine.js', 'Tailwind CSS', 'Django Unfold', 'Railway'],
    highlights: [
      'Location-aware crisis notices displaying verified emergency numbers across 198 countries',
      'Modern Django Unfold admin with django-solo, django-import-export, and WhiteNoise',
      'Interactive HTMX + Alpine.js frontend with staged hero/video choreography on Railway',
    ],
    liveUrl: null,
    repoUrl: null,
    accent: '#93c5fd',
  },
  {
    id: 'Sun-Entertainment',
    name: 'Sun-Entertainment',
    visibility: 'private',
    featured: true,
    category: 'fullstack',
    year: '2026',
    tagline: 'Media streaming app with 20+ Live TV HLS channels and 4-tier resumable downloads',
    description:
      'Full-stack media streaming and download app built with React, Vite, TypeScript, and HLS.js on the frontend and Django 5.2 + DRF on the backend. Uses a 4-tier download flow (manifest cache, HTTP 206 byte-range streaming, Telegram Bot API mirroring, direct CDN fallback), FFmpeg Live TV remuxing, and metadata lookups from TVMaze, iTunes, and Jikan v4.',
    stack: ['Django 5.2', 'DRF', 'React', 'TypeScript', 'Tailwind CSS', 'HLS.js', 'FFmpeg', 'PostgreSQL', 'Redis'],
    highlights: [
      '4-tier HTTP 206 resumable download pipeline with Telegram cloud vault mirroring',
      'Live HLS proxy and FFmpeg remuxer serving 20+ Live TV channels',
      'Catalog metadata pulled from TVMaze, iTunes, and Jikan v4 APIs',
    ],
    liveUrl: 'https://sun-entertainment.vercel.app',
    repoUrl: null,
    accent: '#e8b974',
  },
  {
    id: 'Hillz',
    name: 'Hillz Exquisites',
    repoName: 'Hillz',
    visibility: 'public',
    featured: true,
    category: 'fullstack',
    year: '2026',
    tagline: 'Car dealership and rental platform with honeypot middleware, atomic locks & django-q',
    description:
      'Production Django web platform for a car dealership, rental fleet, repairs, diagnostics, and upgrade service (189+ commits, 240+ Railway deployments). Built with separate web and background-worker services, Redis caching, Cloudflare real-IP extraction, honeypot bot-blocking middleware, atomic database booking locks, django-q tasks, Cloudinary media, and a Chart.js admin dashboard.',
    stack: ['Python', 'Django', 'Redis', 'django-q', 'PostgreSQL', 'Cloudflare Middleware', 'Railway', 'Chart.js'],
    highlights: [
      'Cloudflare real-IP + honeypot middleware that automatically blocks scrapers and bots',
      'Atomic DB transaction locks preventing double-bookings during checkout',
      'Separate Railway web + background-worker services with Redis caching and LCP/SEO tuning',
      'Admin portal with Chart.js revenue tracking and fleet management',
    ],
    liveUrl: null,
    repoUrl: 'https://github.com/DarkSun2003/Hillz',
    accent: '#fdba74',
  },
  {
    id: 'Albion-Calculator',
    name: 'Albion-Calculator',
    visibility: 'public',
    featured: true,
    category: 'fullstack',
    year: '2026',
    tagline: 'Albion Online crafting, refining, and blackmarket profit calculator',
    description:
      'Economy calculator for Albion Online covering refining, crafting, island farming, food and potions, and blackmarket flipping. Runs both as a live web app on Vercel and with a local Python desktop launcher.',
    stack: ['JavaScript', 'Python', 'HTML/CSS', 'Vercel', 'Desktop Wrapper'],
    highlights: [
      'Calculates multi-city arbitrage, crafting return rates, and blackmarket margins',
      'Includes local data client setup and a Python desktop launcher',
      'Deployed live on Vercel',
    ],
    liveUrl: 'https://albion-calculator-rho.vercel.app',
    repoUrl: 'https://github.com/DarkSun2003/Albion-Calculator',
    accent: '#7dd3fc',
  },
  {
    id: 'Jane-Web',
    name: 'Jane-Web',
    visibility: 'private',
    featured: true,
    category: 'fullstack',
    year: '2026',
    tagline: '6-app Django platform combining a digital agency, creative hub, Google OAuth & AI Studio',
    description:
      'Production multi-app Django platform (348+ commits, 150+ Railway deployments) uniting a digital agency (services, pricing calculator, plan finder, tag generator, call booking), a creative hub with Google Sign-In via django-allauth (books, courses, events, blog), and a custom Jane AI Studio module with staging preview, MCP endpoint, and OAuth 2.1 PKCE.',
    stack: ['Django', 'Python', 'django-allauth', 'Tailwind CSS', 'OAuth 2.1 / MCP', 'Docker', 'Railway'],
    highlights: [
      'Modular 6-app Django architecture: agency, creative, studio, users, core, and config',
      'Creative Hub Google OAuth sign-in via django-allauth plus interactive agency tools',
      'Custom AI Studio app with staging preview, MCP endpoint, and OAuth 2.1 PKCE',
    ],
    liveUrl: 'https://janeaugustine.com',
    repoUrl: null,
    accent: '#c4b5fd',
  },
  {
    id: 'upgraded-potato',
    name: 'Discord Role-Gated Sheets Proxy',
    repoName: 'upgraded-potato',
    visibility: 'public',
    featured: true,
    category: 'backend',
    year: '2026',
    tagline: 'Django dashboard that gates Google Sheets access behind Discord roles',
    description:
      'Django backend that proxies live Google Sheets data behind Discord OAuth. Only signed-in Discord users with approved Guild or Alliance roles can view or edit records, without ever exposing the spreadsheet URL.',
    stack: ['Python', 'Django', 'Discord OAuth', 'Google Sheets API', 'Render'],
    highlights: [
      'Server-side proxy so the actual spreadsheet URL stays hidden',
      'Role checks for Guild Member and Alliance permission levels',
      'Includes Render deployment config (render.yaml)',
    ],
    liveUrl: null,
    repoUrl: 'https://github.com/DarkSun2003/upgraded-potato',
    accent: '#6ee7b7',
  },
  {
    id: 'Expense-Tracker',
    name: 'Expense Tracker',
    visibility: 'public',
    featured: true,
    category: 'fullstack',
    year: '2026',
    tagline: 'Personal finance app with a TypeScript React frontend and Django REST backend',
    description:
      'Full-stack expense tracker separating a TypeScript React client from a Django REST API to categorize transactions, track budgets, and review spending.',
    stack: ['TypeScript', 'React', 'Django', 'Python', 'REST API'],
    highlights: [
      'Typed React frontend talking to Django REST endpoints',
      'Separated frontend/ and backend/ repo layout',
    ],
    liveUrl: null,
    repoUrl: 'https://github.com/DarkSun2003/Expense-Tracker',
    accent: '#f9a8d4',
  },
  {
    id: 'restaurant_management_system',
    name: 'Restaurant Management API',
    visibility: 'public',
    featured: false,
    category: 'backend',
    year: '2026',
    tagline: 'Django API with automatic inventory deductions and table reservations',
    description:
      'Django backend API for restaurant operations: processes menu orders with automatic ingredient stock deductions, checks table reservation conflicts, and exposes daily financial reporting endpoints.',
    stack: ['Python', 'Django', 'Django REST Framework', 'SQL'],
    highlights: [
      'Automatic inventory deduction on order fulfillment',
      'Table conflict checks and daily sales reporting endpoints',
    ],
    liveUrl: null,
    repoUrl: 'https://github.com/DarkSun2003/restaurant_management_system',
    accent: '#fcd34d',
  },
  {
    id: 'job_board_platform',
    name: 'Job Board Platform API',
    visibility: 'public',
    featured: false,
    category: 'backend',
    year: '2026',
    tagline: 'Employer and candidate Django API with resume uploads and application tracking',
    description:
      'Django REST API supporting separate Employer and Candidate accounts, job listings, resume file uploads, and application status tracking.',
    stack: ['Python', 'Django', 'DRF', 'File Uploads', 'Auth'],
    highlights: [
      'Separate role permissions for employers and applicants',
      'Resume file uploads and status tracking per application',
    ],
    liveUrl: null,
    repoUrl: 'https://github.com/DarkSun2003/job_board_platform',
    accent: '#93c5fd',
  },
  {
    id: 'event_registration_system',
    name: 'Event Registration System',
    visibility: 'public',
    featured: false,
    category: 'backend',
    year: '2026',
    tagline: 'Django API for browsing events, registering, and managing cancellations',
    description:
      'Database-backed Django API letting authenticated users browse events, inspect details, register, and view or cancel active bookings.',
    stack: ['Python', 'Django', 'DRF', 'Relational DB'],
    highlights: [
      'Relational models connecting users, events, and registrations',
      'Self-service booking lookup and cancellation endpoints',
    ],
    liveUrl: null,
    repoUrl: 'https://github.com/DarkSun2003/event_registration_system',
    accent: '#fda4af',
  },
  {
    id: 'Portfolio-Site',
    name: 'Auto-Sync Django Portfolio',
    visibility: 'public',
    featured: false,
    category: 'fullstack',
    year: '2026',
    tagline: 'Django portfolio that pulls repositories directly from GitHub',
    description:
      'Earlier Django portfolio built to fetch and render hosted repositories straight from the GitHub API without manual updates.',
    stack: ['Python', 'Django', 'GitHub API', 'HTML/CSS'],
    highlights: [
      'GitHub API repo sync built into Django views',
      'Automatically reflects newly pushed public repositories',
    ],
    liveUrl: null,
    repoUrl: 'https://github.com/DarkSun2003/Portfolio-Site',
    accent: '#a5b4fc',
  },
  {
    id: 'Ecom-1',
    name: 'Ecom-1 Storefront',
    visibility: 'public',
    featured: false,
    category: 'frontend',
    year: '2025',
    tagline: 'Static e-commerce storefront deployed on Vercel',
    description:
      'Responsive storefront layout focused on product grid structure and fast static load times on Vercel.',
    stack: ['HTML5', 'CSS3', 'Vercel'],
    highlights: ['Live deployment on Vercel', 'Pure HTML/CSS static frontend'],
    liveUrl: 'https://ecom-1-taupe.vercel.app',
    repoUrl: 'https://github.com/DarkSun2003/Ecom-1',
    accent: '#5eead4',
  },
  {
    id: 'app-generator-django-volt-dashboard',
    name: 'Django Volt Admin Dashboard',
    visibility: 'private',
    featured: false,
    category: 'backend',
    year: '2026',
    tagline: 'Dockerized Django, Bootstrap Volt, Vite, and Nginx admin setup',
    description:
      'Customized Django admin dashboard integrating session auth, DataTables, dynamic APIs, ApexCharts, Vite assets, and Docker/Nginx/Render deployment config.',
    stack: ['Django', 'Vite', 'Docker', 'Nginx', 'ApexCharts'],
    highlights: [
      'Docker, docker-compose, Gunicorn, and Nginx config',
      'Dynamic DataTables and API endpoints',
    ],
    liveUrl: null,
    repoUrl: null,
    accent: '#cbd5e1',
  },
  {
    id: 'codealpha_tasks',
    name: 'CodeAlpha Backend Tasks',
    visibility: 'public',
    featured: false,
    category: 'backend',
    year: '2026',
    tagline: 'Python and Django backend tasks from the CodeAlpha track',
    description:
      'Backend exercises and small Django implementations built during the CodeAlpha backend program.',
    stack: ['Python', 'Django', 'Backend Logic'],
    highlights: ['Python and Django task implementations'],
    liveUrl: null,
    repoUrl: 'https://github.com/DarkSun2003/codealpha_tasks',
    accent: '#86efac',
  },
  {
    id: 'ZipBomb',
    name: 'ZipBomb (Storage Bomb Study)',
    repoName: 'ZipBomb',
    visibility: 'public',
    featured: false,
    category: 'backend',
    year: '2026',
    tagline: 'Security experiment exploring extreme nested zip compression bombs and AV limits',
    description:
      'Security research fork studying nested decompression bombs (10.zip through 34.zip) built with 7-Zip compression scripts to inspect how recursive archives expand beyond disk capacity and challenge legacy antivirus scanners.',
    stack: ['Security Research', '7-Zip', 'Batchfile', 'Archive Compression'],
    highlights: [
      'Demonstrates recursive archive expansion and decompression safety boundaries',
      'Includes automated 7z compression scripts and archive layers (10.zip - 34.zip)',
    ],
    liveUrl: null,
    repoUrl: 'https://github.com/DarkSun2003/ZipBomb',
    accent: '#f87171',
  },
  {
    id: 'ecommerce_saas',
    name: 'E-Commerce SaaS Platform',
    repoName: 'ecommerce_saas',
    visibility: 'public',
    featured: false,
    category: 'fullstack',
    year: '2026',
    tagline: 'TypeScript frontend and Python backend multi-tenant e-commerce SaaS codebase',
    description:
      'Full-stack e-commerce SaaS repository pairing a TypeScript frontend (80%) with a Python backend (19%) in a separated frontend/ and backend/ architecture.',
    stack: ['TypeScript', 'Python', 'REST API', 'Full-Stack'],
    highlights: [
      'Separated TypeScript client and Python backend services',
      'Multi-store SaaS commerce workflow patterns',
    ],
    liveUrl: null,
    repoUrl: 'https://github.com/DarkSun2003/ecommerce_saas',
    accent: '#38bdf8',
  },
  {
    id: 'GOT-web',
    name: 'GOT Interactive Web App',
    repoName: 'GOT-web',
    visibility: 'public',
    featured: false,
    category: 'frontend',
    year: '2026',
    tagline: 'Interactive Game of Thrones web project built with Vite, JavaScript, and CSS',
    description:
      'Frontend showcase built with Vite, vanilla JavaScript, and custom CSS styling for exploring Game of Thrones themes and visuals.',
    stack: ['JavaScript', 'Vite', 'CSS3', 'HTML5'],
    highlights: ['Vite frontend setup with custom CSS layout and JS interactivity'],
    liveUrl: null,
    repoUrl: 'https://github.com/DarkSun2003/GOT-web',
    accent: '#fbbf24',
  },
  {
    id: 'love',
    name: "Valentine's Day Micro-Site",
    visibility: 'public',
    featured: false,
    category: 'frontend',
    year: '2026',
    tagline: 'Interactive Valentine page built with vanilla JavaScript',
    description:
      'Small interactive site with custom animations and playful prompts written in vanilla JavaScript, HTML, and CSS.',
    stack: ['JavaScript', 'HTML5', 'CSS3'],
    highlights: ['Custom vanilla JS animations'],
    liveUrl: null,
    repoUrl: 'https://github.com/DarkSun2003/love',
    accent: '#f472b6',
  },
];

export const CERTIFICATES = [
  {
    id: 'cert-udemy-django',
    type: 'trophy',
    title: 'Python Django Full Stack Development: Build Modern Web App',
    issuer: 'Udemy',
    date: 'Issued Oct 2025',
    tier: 'VERIFIED CERTIFICATE',
    credentialId: 'UC-b8506d00-bab8-46f4-9616-233506c1643b',
    summary:
      'Full-stack Python and Django course covering MVC architecture, database models, authentication, and deploying web apps.',
    skills: ['Python', 'Django', 'Full-Stack Development', 'SQLite / PostgreSQL', 'MVC'],
    credentialUrl: 'https://ude.my/UC-b8506d00-bab8-46f4-9616-233506c1643b',
  },
  {
    id: 'cert-fcc-rwd-v9',
    type: 'trophy',
    title: 'Responsive Web Design (V9)',
    issuer: 'freeCodeCamp',
    date: 'Issued Feb 2026',
    tier: 'VERIFIED CERTIFICATE',
    credentialId: 'darksun2003-rwdv9',
    summary:
      'freeCodeCamp V9 certification covering semantic HTML5, CSS Grid, Flexbox, accessibility, and responsive layouts.',
    skills: ['HTML5', 'CSS3', 'Responsive Design', 'Mobile UX', 'Accessibility'],
    credentialUrl: 'https://freecodecamp.org/certification/darksun2003/responsive-web-design-v9',
  },
  {
    id: 'cert-fcc-rwd-v8',
    type: 'plaque',
    title: 'Legacy Responsive Web Design V8',
    issuer: 'freeCodeCamp',
    date: 'Issued Feb 2026',
    tier: 'VERIFIED CERTIFICATE',
    credentialId: 'darksun2003-rwd',
    summary:
      'Completed the freeCodeCamp V8 curriculum and certification projects covering typography, layout systems, and cross-device CSS.',
    skills: ['HTML5', 'CSS3', 'Front-End Design', 'UI Engineering'],
    credentialUrl: 'https://freecodecamp.org/certification/darksun2003/responsive-web-design',
  },
  {
    id: 'edu-unilag',
    type: 'plaque',
    title: 'B.Ed / B.Sc in Technology & Vocational Education',
    issuer: 'University of Lagos (UNILAG)',
    date: 'Nov 2021 - Nov 2026',
    tier: 'EDUCATION',
    credentialId: 'University of Lagos, Nigeria',
    summary:
      'Completed B.Ed / B.Sc in Technology & Vocational Education at the University of Lagos (awaiting final results and convocation).',
    skills: ['Technology Education', 'Software Development', 'Systems Thinking', 'IT'],
    credentialUrl: 'https://www.linkedin.com/in/ogunnowo-oludare-5764b8319',
  },
];

export const SKILL_GROUPS = [
  {
    id: 'languages',
    title: 'Programming Languages',
    badge: 'LANGUAGES',
    items: [
      { name: 'Python', level: 95, tag: 'Primary', searchKey: 'Python', note: 'Backend APIs, Django apps, automation, and scripts' },
      { name: 'JavaScript (ES6+)', level: 88, tag: 'Daily', searchKey: 'JavaScript', note: 'Interactive frontends, Three.js, and API clients' },
      { name: 'TypeScript', level: 84, tag: 'Production', searchKey: 'TypeScript', note: 'React + Vite frontends (Sun-Entertainment, Expense Tracker)' },
      { name: 'SQL', level: 86, tag: 'Relational', searchKey: 'SQL', note: 'Schema design, indexing, locks, and reporting queries' },
      { name: 'HTML5', level: 94, tag: 'Certified', searchKey: 'HTML', note: 'Semantic markup and accessibility (freeCodeCamp V8 & V9)' },
      { name: 'CSS3', level: 92, tag: 'Certified', searchKey: 'CSS', note: 'Grid, Flexbox, responsive layouts, and custom themes' },
    ],
  },
  {
    id: 'frameworks',
    title: 'Frameworks & Libraries',
    badge: 'FULL-STACK',
    items: [
      { name: 'Django 5', level: 96, tag: 'Main', searchKey: 'Django', note: 'Multi-app projects, auth, ORM, middleware, and admin' },
      { name: 'Django REST Framework', level: 92, tag: 'APIs', searchKey: 'DRF', note: 'Serializers, views, permissions, file uploads, and throttling' },
      { name: 'React', level: 86, tag: 'Frontend', searchKey: 'React', note: 'Dashboards, media apps, and client state' },
      { name: 'Tailwind CSS', level: 90, tag: 'Styling', searchKey: 'Tailwind', note: 'Used across Still Stand\'n, Sun-Entertainment, and Jane-Web' },
      { name: 'HTMX & Alpine.js', level: 84, tag: 'Hypermedia', searchKey: 'HTMX', note: 'Lightweight server-driven UI interactivity in Still Stand\'n' },
      { name: 'Django Unfold & Allauth', level: 86, tag: 'Django', searchKey: 'Django', note: 'Modern admin portals and Google OAuth sign-in workflows' },
      { name: 'Three.js / WebGL', level: 78, tag: '3D Web', searchKey: 'Three', note: 'Interactive 3D scenes, lighting, and PBR materials' },
      { name: 'Vite', level: 84, tag: 'Build', searchKey: 'Vite', note: 'Frontend bundling and dev proxy setups' },
      { name: 'django-q', level: 82, tag: 'Async Jobs', searchKey: 'django-q', note: 'Scheduled nightly sweeps and async email tasks' },
      { name: 'HLS.js & Chart.js', level: 82, tag: 'Media & Charts', searchKey: 'HLS', note: 'Live TV playback and admin revenue charts' },
      { name: 'ASP.NET MVC', level: 65, tag: 'Secondary', searchKey: 'MVC', note: 'MVC web application fundamentals' },
    ],
  },
  {
    id: 'databases',
    title: 'Databases & Caching',
    badge: 'DATA',
    items: [
      { name: 'PostgreSQL', level: 88, tag: 'Production', searchKey: 'PostgreSQL', note: 'Primary relational DB with row-level transaction locks' },
      { name: 'SQLite', level: 90, tag: 'Local & Light', searchKey: 'SQLite', note: 'Local development and lightweight deployments' },
      { name: 'Redis', level: 82, tag: 'Caching', searchKey: 'Redis', note: 'Caching, lookups, and task broker backing' },
      { name: 'Supabase', level: 80, tag: 'Hosted PG', searchKey: 'PostgreSQL', note: 'Hosted PostgreSQL for live apps' },
      { name: 'Database Modeling', level: 88, tag: 'Schema', searchKey: 'Django', note: 'Normalized schemas, foreign keys, and stock integrity' },
    ],
  },
  {
    id: 'security',
    title: 'Backend, Security & Architecture',
    badge: 'BACKEND',
    items: [
      { name: 'REST API Design', level: 92, tag: 'Core', searchKey: 'API', note: 'Resource endpoints, HTTP status codes, and validation' },
      { name: 'Web Security', level: 86, tag: 'Protection', searchKey: 'Cloudflare', note: 'Cloudflare IP extraction, honeypot traps, and bot blocking' },
      { name: 'Custom Middleware', level: 86, tag: 'Django', searchKey: 'Middleware', note: 'Request inspection, IP rules, and role-gated proxies' },
      { name: 'Discord OAuth & Role Gating', level: 84, tag: 'Auth', searchKey: 'Discord', note: 'Server-side proxy gating Google Sheets by guild role' },
      { name: 'HTTP 206 Byte-Range Streaming', level: 82, tag: 'Media', searchKey: 'HLS', note: 'Resumable chunked downloads and mirror fallback' },
      { name: 'MVC & OOP', level: 90, tag: 'Structure', searchKey: 'Django', note: 'Modular multi-app separation of concerns' },
    ],
  },
  {
    id: 'devops',
    title: 'Cloud, DevOps & Media Tools',
    badge: 'DEPLOY',
    items: [
      { name: 'Docker & Nginx', level: 80, tag: 'Containers', searchKey: 'Docker', note: 'Dockerfiles, docker-compose, Gunicorn, and reverse proxy' },
      { name: 'Vercel, Railway & Render', level: 90, tag: 'Hosting', searchKey: 'Railway', note: 'Production hosting for Still Stand\'n, Hillz, Jane-Web, Sun-Entertainment, and Albion' },
      { name: 'Git & GitHub / Actions', level: 90, tag: 'Workflow', searchKey: 'GitHub', note: 'Version control, workflows, and GitHub API automation' },
      { name: 'FFmpeg & Cloudinary', level: 82, tag: 'Media', searchKey: 'FFmpeg', note: 'Live TV remuxing and cloud media hosting' },
      { name: 'Linux CLI & Performance', level: 82, tag: 'Ops', searchKey: 'Django', note: 'Server CLI tooling, load optimization, and SEO' },
    ],
  },
];

async function fetchJsonWithTimeout(url, timeoutMs = 2600) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { cache: 'no-store', signal: controller.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function applyFeedPayload(feed, { projects, certificates, skillGroups, experience }) {
  if (!feed || typeof feed !== 'object') {
    return { projects, certificates, skillGroups, experience };
  }

  if (feed.profile && typeof feed.profile === 'object') {
    [
      'name',
      'handle',
      'role',
      'headline',
      'availability',
      'location',
      'email',
      'whatsappNumber',
      'telegramUrl',
      'githubUrl',
      'linkedinUrl',
    ].forEach((k) => {
      if (typeof feed.profile[k] === 'string' && feed.profile[k].trim()) {
        PROFILE[k] = feed.profile[k].trim();
      }
    });
  }

  if (feed.security && typeof feed.security.turnstileSiteKey === 'string') {
    PROFILE.turnstileSiteKey = feed.security.turnstileSiteKey.trim();
  }

  if (Array.isArray(feed.socialLinks) && feed.socialLinks.length > 0) {
    PROFILE.socialLinks = feed.socialLinks.filter((l) => l && l.label && l.url);
  }

  if (Array.isArray(feed.experience) && feed.experience.length > 0) {
    const expMap = new Map(experience.map((e) => [e.id, e]));
    feed.experience.forEach((e) => expMap.set(e.id || e.role, e));
    experience = Array.from(expMap.values());
  }

  if (Array.isArray(feed.extraCertificates) && feed.extraCertificates.length > 0) {
    const certMap = new Map(certificates.map((c) => [c.id, c]));
    feed.extraCertificates.forEach((c) => {
      const id = c.id || c.title;
      certMap.set(id, { ...certMap.get(id), ...c, id });
    });
    certificates = Array.from(certMap.values());
  }

  if (Array.isArray(feed.extraProjects) && feed.extraProjects.length > 0) {
    const projMap = new Map(projects.map((p) => [p.id.toLowerCase(), p]));
    feed.extraProjects.forEach((p) => {
      const key = (p.id || p.name || '').toLowerCase();
      if (!key) return;
      if (projMap.has(key)) {
        projMap.set(key, { ...projMap.get(key), ...p });
      } else {
        projects.unshift(p);
        projMap.set(key, p);
      }
    });
    projects = Array.from(projMap.values());
  }

  if (Array.isArray(feed.extraSkills) && feed.extraSkills.length > 0) {
    const existingNames = new Set(
      skillGroups.flatMap((g) => g.items.map((i) => i.name.toLowerCase()))
    );
    feed.extraSkills.forEach((sk) => {
      if (!sk.name || existingNames.has(sk.name.toLowerCase())) return;
      const group = skillGroups.find((g) => g.id === sk.groupId) || skillGroups[1];
      group.items.push({
        name: sk.name,
        level: sk.level || 80,
        tag: sk.tag || 'Added',
        searchKey: sk.searchKey || sk.name,
        note: sk.note || '',
      });
      existingNames.add(sk.name.toLowerCase());
    });
  }

  return { projects, certificates, skillGroups, experience };
}

export async function syncLivePortfolioData({
  baseProjects = PROJECTS,
  baseCertificates = CERTIFICATES,
  baseSkills = SKILL_GROUPS,
  baseExperience = EXPERIENCE,
} = {}) {
  let projects = baseProjects.map((p) => ({ ...p }));
  let certificates = baseCertificates.map((c) => ({ ...c }));
  let skillGroups = baseSkills.map((g) => ({ ...g, items: g.items.map((i) => ({ ...i })) }));
  let experience = baseExperience.map((e) => ({ ...e }));

  let githubLive = false;
  let feedLive = false;
  let djangoLive = false;

  let cmsFeed = null;
  if (PROFILE.djangoApiBaseUrl) {
    cmsFeed = await fetchJsonWithTimeout(`${PROFILE.djangoApiBaseUrl}/api/profile/`, 15000);
    if (cmsFeed) {
      djangoLive = true;
      feedLive = true;
      ({ projects, certificates, skillGroups, experience } = applyFeedPayload(cmsFeed, {
        projects,
        certificates,
        skillGroups,
        experience,
      }));
    }
  }

  if (!cmsFeed && PROFILE.liveProfileFeedUrl) {
    const staticFeed = await fetchJsonWithTimeout(PROFILE.liveProfileFeedUrl, 2500);
    if (staticFeed) {
      feedLive = true;
      ({ projects, certificates, skillGroups, experience } = applyFeedPayload(staticFeed, {
        projects,
        certificates,
        skillGroups,
        experience,
      }));
    }
  }

  try {
    const res = await fetch(
      'https://api.github.com/users/DarkSun2003/repos?per_page=100&sort=updated',
      { headers: { Accept: 'application/vnd.github+json' } }
    );
    if (res.ok) {
      const repos = await res.json();
      githubLive = true;

      const knownKeys = new Set();
      projects.forEach((p) => {
        knownKeys.add(p.id.toLowerCase());
        if (p.repoName) knownKeys.add(p.repoName.toLowerCase());
      });

      const knownSkills = new Set(
        skillGroups.flatMap((g) => g.items.map((i) => i.name.toLowerCase()))
      );
      const langGroup = skillGroups.find((g) => g.id === 'languages') || skillGroups[0];
      const fwGroup = skillGroups.find((g) => g.id === 'frameworks') || skillGroups[1];

      for (const r of repos) {
        if (r.fork) continue;
        const key = r.name.toLowerCase();

        if (r.language) {
          const langLow = r.language.toLowerCase();
          const alreadyListed = [...knownSkills].some(
            (s) => s === langLow || s.startsWith(langLow)
          );
          if (!alreadyListed && langLow !== 'batchfile' && langLow !== 'vbscript' && langLow !== 'shell') {
            langGroup.items.push({
              name: r.language,
              level: 78,
              tag: 'GitHub',
              searchKey: r.language,
              note: `Used in ${r.name}`,
            });
            knownSkills.add(langLow);
          }
        }

        if (Array.isArray(r.topics)) {
          r.topics.forEach((topic) => {
            const tLow = topic.toLowerCase();
            if (![...knownSkills].some((s) => s.includes(tLow))) {
              fwGroup.items.push({
                name: topic,
                level: 76,
                tag: 'GitHub',
                searchKey: topic,
                note: `Used in ${r.name}`,
              });
              knownSkills.add(tLow);
            }
          });
        }

        if (knownKeys.has(key)) {
          const target = projects.find(
            (p) => p.id.toLowerCase() === key || (p.repoName && p.repoName.toLowerCase() === key)
          );
          if (target) {
            target.stars = r.stargazers_count;
            target.updatedAt = r.updated_at;
            if (!target.liveUrl && r.homepage) target.liveUrl = r.homepage;
          }
        } else if (key !== 'car-website') {
          projects.push({
            id: r.name,
            name: r.name.replace(/[-_]/g, ' '),
            visibility: 'public',
            featured: false,
            category: (r.language || '').toLowerCase() === 'python' ? 'backend' : 'frontend',
            year: (r.updated_at || '2026').slice(0, 4),
            tagline: r.description || `Public ${r.language || 'code'} repository on GitHub`,
            description: r.description || `Public repository at github.com/DarkSun2003/${r.name}.`,
            stack: [r.language || 'Code', ...(r.topics || []).slice(0, 3)],
            highlights: [`GitHub repository (${r.stargazers_count} stars)`],
            liveUrl: r.homepage || null,
            repoUrl: r.html_url,
            accent: '#94a3b8',
            stars: r.stargazers_count,
            updatedAt: r.updated_at,
          });
        }
      }
    }
  } catch {
    // Keep local data when offline or rate-limited
  }

  return { projects, certificates, skillGroups, experience, githubLive, feedLive, djangoLive };
}

export async function submitContactMessage({
  name,
  email = '',
  subject,
  message,
  website = '',
  formLoadedAt = null,
  turnstileToken = '',
}) {
  if (!PROFILE.djangoApiBaseUrl) {
    return { ok: false, offline: true, error: 'Backend URL not configured.' };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const res = await fetch(`${PROFILE.djangoApiBaseUrl}/api/contact/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, subject, message, website, formLoadedAt, turnstileToken }),
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      return {
        ok: true,
        id: data.id,
        message: data.message || "Message sent. I'll get back to you soon.",
      };
    }
    if (res.status === 429) {
      return {
        ok: false,
        offline: false,
        error: data.detail || 'Too many messages sent recently. Please try again in a few minutes.',
      };
    }
    const firstErr =
      typeof data === 'object'
        ? Object.values(data).flat().find(Boolean)
        : 'Could not send message.';
    return { ok: false, offline: false, error: String(firstErr || 'Please check your inputs.') };
  } catch {
    return { ok: false, offline: true, error: 'Server unreachable.' };
  } finally {
    clearTimeout(timer);
  }
}

export const syncLiveGithubRepos = syncLivePortfolioData;
