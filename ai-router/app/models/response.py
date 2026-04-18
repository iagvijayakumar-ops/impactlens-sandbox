"""
app/models/response.py
----------------------
Pydantic models for routing decision responses.
"""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Any, Optional

from pydantic import BaseModel, Field


class Destination(str):
    """Type alias – kept as plain str to remain forward-compatible."""


class RoutingDecision(BaseModel):
    """Core routing outcome embedded in the response envelope."""

    destination: str = Field(..., description="Identifier of the target service / cluster.")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Confidence score in [0, 1].")
    matched_rule: str = Field(..., description="Name of the rule or model that produced the decision.")
    fallback_chain: list[str] = Field(
        default_factory=list,
        description="Ordered list of passes attempted before final decision.",
    )
    metadata: Optional[dict[str, Any]] = Field(default=None, description="Extra diagnostic metadata.")


class RoutingResponse(BaseModel):
    """Top-level HTTP response envelope for POST /route."""

    request_id: Optional[str] = Field(default=None, description="Injected X-Request-ID.")
    timestamp: datetime = Field(
        default_factory=lambda: datetime.now(tz=timezone.utc),
        description="UTC timestamp of the routing decision.",
    )
    decision: RoutingDecision
    degraded: bool = Field(default=False, description="True when operating in fallback/degraded mode.")
    latency_ms: Optional[float] = Field(default=None, description="End-to-end processing latency in ms.")
