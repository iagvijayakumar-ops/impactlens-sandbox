"""
app/routes/routing.py
---------------------
POST /route — main routing endpoint.
"""
from __future__ import annotations

from fastapi import APIRouter, Request

from app.controllers.routing_controller import handle_route
from app.models.request import RoutingRequest
from app.models.response import RoutingResponse

router = APIRouter(tags=["routing"])


@router.post(
    "/route",
    response_model=RoutingResponse,
    summary="Route an incoming request",
    description=(
        "Accepts a RoutingRequest payload and returns a routing decision via "
        "the hybrid rule-engine → AI classifier → LLM fallback chain."
    ),
)
async def route_request(payload: RoutingRequest, request: Request) -> RoutingResponse:
    return await handle_route(payload, request)
