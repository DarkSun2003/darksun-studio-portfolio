from django.urls import path
from .views import ContactCreateView, HealthView, ProfileFeedView

urlpatterns = [
    path("health/", HealthView.as_view(), name="api-health"),
    path("profile/", ProfileFeedView.as_view(), name="api-profile"),
    path("contact/", ContactCreateView.as_view(), name="api-contact"),
]
