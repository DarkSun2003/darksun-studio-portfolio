from django.db import models


class ProfileConfig(models.Model):
    """Editable headline, availability banner & dynamic contact links synced into the 3D studio."""

    name = models.CharField(max_length=120, default="Ogunnowo Oludare")
    handle = models.CharField(max_length=60, default="DarkSun2003")
    role = models.CharField(
        max_length=160, default="Django & Full-Stack Software Engineer"
    )
    headline = models.CharField(
        max_length=280,
        default="Python, Django, DRF, React, TypeScript & PostgreSQL.",
    )
    availability = models.CharField(
        max_length=220,
        default="Freelancing now, open to Django and backend roles",
    )
    location = models.CharField(max_length=120, default="Lagos, Nigeria")
    email = models.EmailField(
        blank=True,
        default="",
        help_text="Public contact email displayed in the studio contact panel (leave blank to hide).",
    )
    whatsapp_number = models.CharField(
        max_length=40,
        blank=True,
        default="",
        help_text="Optional WhatsApp number in international format, e.g. +2348012345678",
    )
    telegram_url = models.URLField(
        blank=True,
        default="",
        help_text="Optional Telegram profile or handle link, e.g. https://t.me/username",
    )
    github_url = models.URLField(blank=True, default="")
    linkedin_url = models.URLField(blank=True, default="")
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Profile Settings"
        verbose_name_plural = "Profile Settings"

    def __str__(self) -> str:
        return f"{self.name} ({self.handle})"


class Experience(models.Model):
    """Career roles & freelance work displayed in Station 03 (Trophy & Career Alcove)."""

    slug = models.SlugField(unique=True, max_length=100)
    role = models.CharField(max_length=160)
    company = models.CharField(max_length=160)
    period = models.CharField(max_length=80, help_text="e.g. 2024 — Present")
    location = models.CharField(max_length=120, default="Lagos, Nigeria (Remote)")
    role_type = models.CharField(
        max_length=60,
        default="FULL-TIME · ACTIVE",
        help_text="Badge label, e.g. FREELANCE · ACTIVE or FULL-TIME",
    )
    summary = models.TextField()
    highlights = models.JSONField(
        default=list,
        blank=True,
        help_text='JSON list of bullet strings, e.g. ["Shipped X", "Scaled Y"]',
    )
    order = models.PositiveIntegerField(default=10)
    is_published = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "-updated_at"]
        verbose_name_plural = "Experience & Roles"

    def __str__(self) -> str:
        return f"{self.role} @ {self.company}"


class Certificate(models.Model):
    """Verified certificates & academic milestones displayed in Station 03."""

    TYPE_CHOICES = [
        ("trophy", "Trophy"),
        ("plaque", "Plaque"),
    ]

    slug = models.SlugField(unique=True, max_length=100)
    award_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default="trophy")
    title = models.CharField(max_length=220)
    issuer = models.CharField(max_length=140)
    date_label = models.CharField(max_length=80, help_text="e.g. Issued Oct 2025")
    tier = models.CharField(
        max_length=80,
        default="GOLD TROPHY · VERIFIED",
        help_text="e.g. PLATINUM CERT · VERIFIED",
    )
    credential_id = models.CharField(max_length=140, blank=True)
    summary = models.TextField()
    skills = models.JSONField(default=list, blank=True)
    credential_url = models.URLField(blank=True)
    order = models.PositiveIntegerField(default=10)
    is_published = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "-updated_at"]

    def __str__(self) -> str:
        return f"{self.title} ({self.issuer})"


class Skill(models.Model):
    """Extra or custom skills synced into Station 04 (Skills Matrix)."""

    GROUP_CHOICES = [
        ("languages", "Programming Languages"),
        ("frameworks", "Frameworks & Libraries"),
        ("databases", "Databases & Caching"),
        ("security", "Backend, Security & Architecture"),
        ("devops", "Cloud, DevOps & Media Tools"),
    ]

    name = models.CharField(max_length=100, unique=True)
    group_id = models.CharField(max_length=24, choices=GROUP_CHOICES, default="frameworks")
    level = models.PositiveSmallIntegerField(default=85, help_text="0 to 100")
    tag = models.CharField(max_length=40, default="Production")
    search_key = models.CharField(
        max_length=60,
        blank=True,
        help_text="Filter term when clicking this skill to jump to matching projects",
    )
    note = models.CharField(max_length=240, blank=True)
    order = models.PositiveIntegerField(default=10)
    is_published = models.BooleanField(default=True)

    class Meta:
        ordering = ["group_id", "order", "name"]

    def __str__(self) -> str:
        return f"{self.name} ({self.get_group_id_display()} · {self.level}%)"


class Project(models.Model):
    """Private or custom projects synced into Station 02 (Workstation Monitor)."""

    VISIBILITY_CHOICES = [
        ("public", "Public"),
        ("private", "Private"),
    ]
    CATEGORY_CHOICES = [
        ("fullstack", "Full-Stack"),
        ("backend", "Django / Backend API"),
        ("frontend", "Frontend"),
    ]

    slug = models.SlugField(unique=True, max_length=120)
    name = models.CharField(max_length=160)
    repo_name = models.CharField(max_length=120, blank=True)
    visibility = models.CharField(
        max_length=16, choices=VISIBILITY_CHOICES, default="private"
    )
    featured = models.BooleanField(default=False)
    category = models.CharField(
        max_length=20, choices=CATEGORY_CHOICES, default="fullstack"
    )
    year = models.CharField(max_length=10, default="2026")
    tagline = models.CharField(max_length=240)
    description = models.TextField()
    stack = models.JSONField(default=list, blank=True)
    highlights = models.JSONField(default=list, blank=True)
    live_url = models.URLField(blank=True, null=True)
    repo_url = models.URLField(blank=True, null=True)
    accent = models.CharField(max_length=20, default="#e8b974")
    order = models.PositiveIntegerField(default=10)
    is_published = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-featured", "order", "-updated_at"]

    def __str__(self) -> str:
        return f"{self.name} [{self.visibility}]"


class ContactMessage(models.Model):
    """Direct inquiries submitted through Station 05 (Studio Intercom)."""

    name = models.CharField(max_length=120)
    email = models.EmailField(blank=True)
    subject = models.CharField(max_length=200)
    message = models.TextField()
    ip_address = models.GenericIPAddressField(blank=True, null=True)
    user_agent = models.CharField(max_length=260, blank=True)
    email_sent = models.BooleanField(default=False)
    email_error = models.CharField(max_length=250, blank=True)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Contact Inquiry"
        verbose_name_plural = "Contact Inquiries"

    def __str__(self) -> str:
        status = "Read" if self.is_read else "NEW"
        return f"[{status}] {self.subject} ({self.name})"


class SocialLink(models.Model):
    """Editable external links shown in the Contact drawer (LinkedIn, GitHub, X, Resume, etc.)."""

    label = models.CharField(max_length=60, unique=True)
    url = models.URLField()
    order = models.PositiveIntegerField(default=10)
    is_published = models.BooleanField(default=True)

    class Meta:
        ordering = ["order", "label"]
        verbose_name = "Contact / Social Link"
        verbose_name_plural = "Contact / Social Links"

    def __str__(self) -> str:
        return f"{self.label} ({self.url})"
