"""
middleware/logging_middleware.py
---------------------------------
Structured request/response logging for every HTTP call.
"""
from __future__ import annotations

import time

from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response

from app.utils.logging import get_logger

logger = get_logger(__name__)


class LoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        t_start = time.perf_counter()
        response = await call_next(request)
        latency_ms = round((time.perf_counter() - t_start) * 1000, 2)
        logger.info(
            "http_request",
            method=request.method,
            path=request.url.path,
            status_code=response.status_code,
            latency_ms=latency_ms,
            request_id=getattr(request.state, "request_id", None),
            client_host=request.client.host if request.client else None,
        )
        return response
