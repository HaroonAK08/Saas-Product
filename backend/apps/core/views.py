from django.core.cache import cache
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response


@api_view(["GET"])
@permission_classes([AllowAny])
def health(request: Request) -> Response:
    db_ok = False
    redis_ok = False

    try:
        from django.db import connection

        connection.ensure_connection()
        db_ok = True
    except Exception:
        db_ok = False

    try:
        cache.set("health_check", "ok", timeout=5)
        redis_ok = cache.get("health_check") == "ok"
    except Exception:
        redis_ok = False

    payload = {
        "status": "ok" if db_ok and redis_ok else "degraded",
        "service": "devsprint-backend",
        "version": "v1",
        "checks": {
            "database": "ok" if db_ok else "error",
            "redis": "ok" if redis_ok else "error",
        },
    }

    http_status = status.HTTP_200_OK if db_ok and redis_ok else status.HTTP_503_SERVICE_UNAVAILABLE
    return Response(payload, status=http_status)
