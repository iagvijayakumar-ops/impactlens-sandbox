"""
app/controllers/routing_controller.py
--------------------------------------
Validates incoming requests, delegates to ai_router_service,
and formats the HTTP response. No business logic lives here.
"""
from __future__ import annotations

from fastapi import Request

from app.models.request import RoutingRequest
from app.models.response import RoutingResponse
from app.services.ai_router_service import route
from app.utils.logging import get_logger

logger = get_logger(__name__)


async def handle_route(
    payload: RoutingRequest,
    request: Request,
) -> RoutingResponse:
    """
    Controller for POST /route.
    Extracts the injected request ID, delegates routing to the service layer,
    and returns the formatted RoutingResponse.
    """
    request_id: str | None = request.state.__dict__.get("request_id")

    logger.debug(
        "incoming_route_request",
        request_id=request_id,
        request_type=payload.request_type,
        has_geo=payload.geo is not None,
        text_len=len(payload.text or ""),
    )

    response = await route(payload, request_id=request_id)
    return response
