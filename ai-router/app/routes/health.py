"""
app/routes/health.py
--------------------
GET /health — liveness probe endpoint.
Returns service status, version, and uptime in seconds.
"""
from __future__ import annotations

import time
from datetime import datetime, timezone

from fastapi import APIRouter
from pydantic import BaseModel

from config.settings import settings

router = APIRouter(tags=["ops"])

_START_TIME = time.monotonic()


class HealthResponse(BaseModel):
    status: str
    version: str
    uptime_seconds: float
    timestamp: str


@router.get(
    "/health",
    response_model=HealthResponse,
    summary="Health check",
    description="Returns service status, version, and uptime in seconds.",
)
async def health() -> HealthResponse:
    return HealthResponse(
        status="ok",
        version=settings.app_version,
        uptime_seconds=round(time.monotonic() - _START_TIME, 2),
        timestamp=datetime.now(tz=timezone.utc).isoformat(),
    )
