from rest_framework import serializers
from .models import (
    Certificate,
    ContactMessage,
    Experience,
    ProfileConfig,
    Project,
    Skill,
    SocialLink,
)


class ProfileConfigSerializer(serializers.ModelSerializer):
    githubUrl = serializers.URLField(source="github_url", allow_blank=True)
    linkedinUrl = serializers.URLField(source="linkedin_url", allow_blank=True)
    whatsappNumber = serializers.CharField(source="whatsapp_number", allow_blank=True)
    telegramUrl = serializers.URLField(source="telegram_url", allow_blank=True)

    class Meta:
        model = ProfileConfig
        fields = [
            "name",
            "handle",
            "role",
            "headline",
            "availability",
            "location",
            "email",
            "whatsappNumber",
            "telegramUrl",
            "githubUrl",
            "linkedinUrl",
        ]


class ExperienceSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source="slug")
    type = serializers.CharField(source="role_type")

    class Meta:
        model = Experience
        fields = [
            "id",
            "role",
            "company",
            "period",
            "location",
            "type",
            "summary",
            "highlights",
        ]


class CertificateSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source="slug")
    type = serializers.CharField(source="award_type")
    date = serializers.CharField(source="date_label")
    credentialId = serializers.CharField(source="credential_id")
    credentialUrl = serializers.CharField(source="credential_url")

    class Meta:
        model = Certificate
        fields = [
            "id",
            "type",
            "title",
            "issuer",
            "date",
            "tier",
            "credentialId",
            "summary",
            "skills",
            "credentialUrl",
        ]


class SkillSerializer(serializers.ModelSerializer):
    groupId = serializers.CharField(source="group_id")
    searchKey = serializers.SerializerMethodField()

    class Meta:
        model = Skill
        fields = ["name", "groupId", "level", "tag", "searchKey", "note"]

    def get_searchKey(self, obj: Skill) -> str:
        return obj.search_key or obj.name


class ProjectSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source="slug")
    repoName = serializers.CharField(source="repo_name", allow_blank=True)
    liveUrl = serializers.URLField(source="live_url", allow_null=True)
    repoUrl = serializers.URLField(source="repo_url", allow_null=True)

    class Meta:
        model = Project
        fields = [
            "id",
            "name",
            "repoName",
            "visibility",
            "featured",
            "category",
            "year",
            "tagline",
            "description",
            "stack",
            "highlights",
            "liveUrl",
            "repoUrl",
            "accent",
        ]


class SocialLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = SocialLink
        fields = ["label", "url"]


class ContactMessageCreateSerializer(serializers.ModelSerializer):
    # Hidden honeypot field (bots fill it), formLoadedAt timestamp, and optional Cloudflare Turnstile token
    website = serializers.CharField(required=False, allow_blank=True, write_only=True)
    formLoadedAt = serializers.IntegerField(required=False, allow_null=True, write_only=True)
    turnstileToken = serializers.CharField(required=False, allow_blank=True, write_only=True)

    class Meta:
        model = ContactMessage
        fields = ["name", "email", "subject", "message", "website", "formLoadedAt", "turnstileToken"]

    def validate_name(self, value: str) -> str:
        cleaned = " ".join(value.replace("\r", " ").replace("\n", " ").split())
        if len(cleaned) < 2:
            raise serializers.ValidationError("Please enter your name or company.")
        if len(cleaned) > 120:
            raise serializers.ValidationError("Name is too long.")
        return cleaned

    def validate_subject(self, value: str) -> str:
        cleaned = " ".join(value.replace("\r", " ").replace("\n", " ").split())
        if len(cleaned) < 2:
            raise serializers.ValidationError("Please enter a subject.")
        if len(cleaned) > 200:
            raise serializers.ValidationError("Subject is too long.")
        return cleaned

    def validate_message(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 5:
            raise serializers.ValidationError("Message is too short.")
        if len(cleaned) > 4000:
            raise serializers.ValidationError("Message exceeds 4,000 character limit.")
        return cleaned
