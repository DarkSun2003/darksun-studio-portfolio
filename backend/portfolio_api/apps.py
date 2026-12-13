from django.apps import AppConfig


class PortfolioApiConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "portfolio_api"
    verbose_name = "DarkSun Studio CMS"

    def ready(self) -> None:
        from . import signals  # noqa: F401
