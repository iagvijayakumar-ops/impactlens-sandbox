"""
middleware/auth.py
------------------
Bearer token validation middleware.
When AUTH_ENABLED=true, every request (except /health) must present
  Authorization: Bearer <API_SECRET_KEY>
"""
from __future__ import annotations

from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response

from config.settings import settings

_BYPASS_PATHS = {"/health", "/docs", "/openapi.json", "/redoc"}


class AuthMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        if not settings.auth_enabled:
            return await call_next(request)

        if request.url.path in _BYPASS_PATHS:
            return await call_next(request)

        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return JSONResponse(
                status_code=401,
                content={"detail": "Missing or malformed Authorization header."},
            )

        token = auth_header.removeprefix("Bearer ").strip()
        if token != settings.api_secret_key:
            return JSONResponse(
                status_code=401,
                content={"detail": "Invalid API token."},
            )

        return await call_next(request)
