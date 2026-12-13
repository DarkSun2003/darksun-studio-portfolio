from django.contrib import admin
from django.contrib.auth.admin import GroupAdmin as BaseGroupAdmin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.models import Group, User
from unfold.admin import ModelAdmin
from unfold.decorators import display

from .models import (
    Certificate,
    ContactMessage,
    Experience,
    ProfileConfig,
    Project,
    Skill,
    SocialLink,
)

admin.site.site_header = "DarkSun Studio CMS"
admin.site.site_title = "DarkSun Studio Admin"
admin.site.index_title = "Portfolio Content & Inbox Control"

# Re-register built-in auth models with Unfold styling for a clean single-owner account view
admin.site.unregister(User)
admin.site.unregister(Group)


@admin.register(User)
class OwnerUserAdmin(BaseUserAdmin, ModelAdmin):
    list_display = ("username", "email", "is_superuser", "last_login")


@admin.register(Group)
class OwnerGroupAdmin(BaseGroupAdmin, ModelAdmin):
    pass


@admin.register(ProfileConfig)
class ProfileConfigAdmin(ModelAdmin):
    list_display = ("name", "handle", "email", "whatsapp_number", "location", "updated_at")
    fieldsets = (
        (
            "Studio Identity",
            {
                "fields": ("name", "handle", "role", "headline", "availability", "location"),
            },
        ),
        (
            "Dynamic Contact Details",
            {
                "description": "Change your public email, WhatsApp, Telegram, GitHub, or LinkedIn anytime — updates the 3D portfolio immediately.",
                "fields": ("email", "whatsapp_number", "telegram_url", "linkedin_url", "github_url"),
            },
        ),
    )


@admin.register(SocialLink)
class SocialLinkAdmin(ModelAdmin):
    list_display = ("label", "url", "order", "published_badge", "is_published")
    list_editable = ("url", "order", "is_published")
    list_filter = ("is_published",)
    search_fields = ("label", "url")

    @display(description="Status", label={True: "success", False: "danger"})
    def published_badge(self, obj):
        return obj.is_published, "LIVE" if obj.is_published else "HIDDEN"


@admin.register(Experience)
class ExperienceAdmin(ModelAdmin):
    list_display = ("role", "company", "period", "role_type", "order", "is_published")
    list_editable = ("order", "is_published")
    list_filter = ("is_published", "role_type")
    search_fields = ("role", "company", "summary")
    prepopulated_fields = {"slug": ("role", "company")}


@admin.register(Certificate)
class CertificateAdmin(ModelAdmin):
    list_display = ("title", "issuer", "date_label", "award_type", "order", "is_published")
    list_editable = ("order", "is_published")
    list_filter = ("award_type", "issuer", "is_published")
    search_fields = ("title", "issuer", "credential_id")
    prepopulated_fields = {"slug": ("title",)}


@admin.register(Skill)
class SkillAdmin(ModelAdmin):
    list_display = ("name", "group_id", "level", "tag", "order", "is_published")
    list_editable = ("level", "order", "is_published")
    list_filter = ("group_id", "is_published")
    search_fields = ("name", "tag", "note")


@admin.register(Project)
class ProjectAdmin(ModelAdmin):
    list_display = (
        "name",
        "visibility_badge",
        "category",
        "featured",
        "year",
        "order",
        "is_published",
    )
    list_editable = ("featured", "order", "is_published")
    list_filter = ("visibility", "category", "featured", "is_published")
    search_fields = ("name", "tagline", "description")
    prepopulated_fields = {"slug": ("name",)}

    @display(description="Visibility", label={"public": "info", "private": "warning"})
    def visibility_badge(self, obj):
        return obj.visibility, obj.visibility.upper()


@admin.register(ContactMessage)
class ContactMessageAdmin(ModelAdmin):
    list_display = (
        "subject",
        "name",
        "email",
        "smtp_badge",
        "read_badge",
        "ip_address",
        "created_at",
    )
    list_filter = ("email_sent", "is_read", "created_at")
    search_fields = ("name", "email", "subject", "message")
    readonly_fields = (
        "name",
        "email",
        "subject",
        "message",
        "ip_address",
        "user_agent",
        "email_sent",
        "email_error",
        "created_at",
    )
    actions = ["mark_as_read", "mark_as_unread", "resend_email_notification"]

    @display(description="Gmail SMTP", label={True: "success", False: "warning"})
    def smtp_badge(self, obj):
        return obj.email_sent, "SENT" if obj.email_sent else "NOT SENT"

    @display(description="Inbox", label={True: "info", False: "danger"})
    def read_badge(self, obj):
        return obj.is_read, "READ" if obj.is_read else "NEW"

    @admin.action(description="Mark selected inquiries as read")
    def mark_as_read(self, request, queryset):
        queryset.update(is_read=True)

    @admin.action(description="Mark selected inquiries as unread")
    def mark_as_unread(self, request, queryset):
        queryset.update(is_read=False)

    @admin.action(description="Retry Gmail SMTP notification for selected inquiries")
    def resend_email_notification(self, request, queryset):
        from .mailer import dispatch_contact_email_async

        for item in queryset:
            dispatch_contact_email_async(item.id)
        self.message_user(request, f"Queued SMTP retry for {queryset.count()} inquiry(s).")
