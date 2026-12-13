import mimetypes
from django.conf import settings
from django.contrib import admin
from django.http import FileResponse, JsonResponse
from django.urls import include, path, re_path
from django.views.static import serve

# Ensure Windows MIME registry never serves ES modules as text/plain
mimetypes.add_type("application/javascript", ".js", True)
mimetypes.add_type("text/css", ".css", True)
mimetypes.add_type("model/gltf-binary", ".glb", True)

FRONTEND_DIR = settings.BASE_DIR.parent
HAS_LOCAL_FRONTEND = settings.DEBUG and (FRONTEND_DIR / "index.html").exists()


def root_index(_request):
    if HAS_LOCAL_FRONTEND:
        return FileResponse(
            open(FRONTEND_DIR / "index.html", "rb"), content_type="text/html"
        )
    return JsonResponse(
        {
            "service": "DarkSun Studio Portfolio API",
            "endpoints": {
                "health": "/api/health/",
                "profile": "/api/profile/",
                "contact": "/api/contact/",
            },
        }
    )


urlpatterns = [
    path("", root_index, name="root-index"),
    path(settings.ADMIN_URL, admin.site.urls),
    path("api/", include("portfolio_api.urls")),
]

# In local DEBUG mode, serve the 3D frontend files directly from the same Django server
if HAS_LOCAL_FRONTEND:
    urlpatterns += [
        re_path(
            r"^(?P<path>(?:src|assets|data)/.*)$",
            serve,
            {"document_root": str(FRONTEND_DIR)},
        ),
    ]
