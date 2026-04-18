"""
middleware/rate_limit.py
------------------------
Simple in-memory sliding-window rate limiter per client IP.
Limit is configured via RATE_LIMIT_PER_MINUTE in settings.
For production, replace with Redis-backed slowapi or similar.
"""
from __future__ import annotations

import time
from collections import defaultdict, deque
from threading import Lock

from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response

from config.settings import settings

_lock = Lock()
_request_log: dict[str, deque] = defaultdict(deque)


def _client_key(request: Request) -> str:
    return request.client.host if request.client else "unknown"


class RateLimitMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        key = _client_key(request)
        now = time.monotonic()
        window = 60.0  # 1 minute

        with _lock:
            dq = _request_log[key]
            # Evict entries outside the sliding window
            while dq and now - dq[0] > window:
                dq.popleft()

            if len(dq) >= settings.rate_limit_per_minute:
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Rate limit exceeded. Try again later."},
                    headers={"Retry-After": "60"},
                )
            dq.append(now)

        return await call_next(request)
