"""
app/models/request.py
---------------------
Pydantic models for incoming routing requests.
"""
from __future__ import annotations

from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field, field_validator


class RequestType(str, Enum):
    search = "search"
    support = "support"
    streaming_video = "streaming_video"
    travel = "travel"
    general = "general"


class Priority(str, Enum):
    low = "low"
    normal = "normal"
    high = "high"
    urgent = "urgent"


class GeoCoordinates(BaseModel):
    latitude: float = Field(..., ge=-90, le=90, description="Latitude in decimal degrees")
    longitude: float = Field(..., ge=-180, le=180, description="Longitude in decimal degrees")


class RoutingRequest(BaseModel):
    """Primary request payload consumed by POST /route."""

    text: Optional[str] = Field(
        default=None,
        max_length=50_000,
        description="Free-text query from the user (truncated to 50k chars).",
    )
    user_id: Optional[str] = Field(default=None, description="Caller user / session ID.")
    session_id: Optional[str] = Field(default=None, description="Session correlation ID.")
    geo: Optional[GeoCoordinates] = Field(default=None, description="Caller geographic coordinates.")
    request_type: RequestType = Field(default=RequestType.general, description="Request type flag.")
    priority: Priority = Field(default=Priority.normal, description="Urgency / priority level.")
    metadata: Optional[dict] = Field(default=None, description="Arbitrary caller metadata.")

    @field_validator("text", mode="before")
    @classmethod
    def truncate_text(cls, v: Optional[str]) -> Optional[str]:
        if v and len(v) > 50_000:
            return v[:50_000]
        return v
