"""
main.py
-------
FastAPI application entry point.
Registers middleware (order matters: outermost first) and includes all routers.
"""
from __future__ import annotations

from fastapi import FastAPI
from fastapi.security import HTTPBearer

app = FastAPI()

security = HTTPBearer()

import sys
import os

# Ensure project root is on sys.path so all absolute imports work
sys.path.insert(0, os.path.dirname(__file__))

from fastapi import FastAPI

from app.routes.health import router as health_router
from app.routes.routing import router as routing_router
from app.routes.twilio import router as twilio_router
from config.settings import settings
from middleware.auth import AuthMiddleware
from middleware.logging_middleware import LoggingMiddleware
from middleware.rate_limit import RateLimitMiddleware
from middleware.request_id import RequestIDMiddleware

from contextlib import asynccontextmanager
from config.settings import settings
import logging

logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup validation
    if not settings.gemini_api_key:
        logger.warning("GEMINI_API_KEY is missing. LLM fallback will be unavailable.")
    yield

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "Hybrid AI routing service — routes requests to support, travel API, "
        "CDN, or EU cluster using a rule-engine → AI-classifier → LLM-fallback chain."
    ),
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ---------------------------------------------------------------------------
# Middleware stack (Starlette executes in reverse registration order,
# so RequestID is processed first on ingress and last on egress)
# ---------------------------------------------------------------------------
app.add_middleware(RateLimitMiddleware)
app.add_middleware(AuthMiddleware)
app.add_middleware(LoggingMiddleware)
app.add_middleware(RequestIDMiddleware)

from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Routers
# ---------------------------------------------------------------------------
app.include_router(health_router)
app.include_router(routing_router)
app.include_router(twilio_router)
