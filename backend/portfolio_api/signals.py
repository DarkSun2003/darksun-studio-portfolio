"""
Automatic cache invalidation signals:
Any create, edit, or delete in Django Admin immediately clears the cached /api/profile/ payload
so the live 3D studio reflects updates on the very next request while staying fast under load.
"""
from django.core.cache import cache
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from .models import (
    Certificate,
    Experience,
    ProfileConfig,
    Project,
    Skill,
    SocialLink,
)

PROFILE_FEED_CACHE_KEY = "darksun:profile_feed:v1"


def invalidate_profile_cache(**_kwargs) -> None:
    cache.delete(PROFILE_FEED_CACHE_KEY)


for _model in (ProfileConfig, SocialLink, Experience, Certificate, Skill, Project):
    post_save.connect(invalidate_profile_cache, sender=_model, dispatch_uid=f"inv_save_{_model.__name__}")
    post_delete.connect(invalidate_profile_cache, sender=_model, dispatch_uid=f"inv_del_{_model.__name__}")
