"""
app/services/ai_router_service.py
----------------------------------
Orchestrates the hybrid decision chain:
  1. Rule Engine  (Pass 1)
  2. AI Classifier (Pass 2)
  3. Gemini Fallback (Pass 3)
"""
from __future__ import annotations

import hashlib
import time
from typing import Optional

from app.models.request import RoutingRequest
from app.models.response import RoutingDecision, RoutingResponse
from app.services import fallback_service, intent_service, rule_engine
from app.utils.logging import get_logger
from config.settings import settings

logger = get_logger(__name__)


def _audit(
    *,
    input_hash: str,
    matched_rule: str,
    destination: str,
    confidence: float,
    latency_ms: float,
    degraded: bool = False,
    request_id: Optional[str] = None,
    fallback_chain: list[str] = None,
) -> None:
    logger.info(
        "routing_decision",
        input_hash=input_hash,
        matched_rule=matched_rule,
        destination=destination,
        confidence=confidence,
        latency_ms=round(latency_ms, 2),
        degraded=degraded,
        request_id=request_id,
        fallback_chain=fallback_chain,
    )


async def route(request: RoutingRequest, request_id: Optional[str] = None) -> RoutingResponse:
    """
    Execute the hybrid routing chain: Rule Engine → Classifier → Gemini Fallback.
    """
    t_start = time.perf_counter()
    text = request.text or ""
    input_hash = hashlib.sha256(text.encode()).hexdigest()[:16]
    fallback_chain: list[str] = []
    degraded = False

    # ------------------------------------------------------------------
    # Pass 1 — Rule Engine
    # ------------------------------------------------------------------
    fallback_chain.append("rule-engine")
    rule_match = rule_engine.evaluate(request)
    if rule_match and rule_match.confidence >= settings.rule_confidence_threshold:
        latency_ms = (time.perf_counter() - t_start) * 1000
        _audit(
            input_hash=input_hash,
            matched_rule="rule-engine",
            destination=rule_match.destination,
            confidence=rule_match.confidence,
            latency_ms=latency_ms,
            request_id=request_id,
            fallback_chain=fallback_chain,
        )
        return RoutingResponse(
            request_id=request_id,
            decision=RoutingDecision(
                destination=rule_match.destination,
                confidence=rule_match.confidence,
                matched_rule="rule-engine",
                fallback_chain=fallback_chain,
            ),
            latency_ms=latency_ms,
        )

    # ------------------------------------------------------------------
    # Pass 2 — AI Classifier
    # ------------------------------------------------------------------
    fallback_chain.append("ai-classifier")
    try:
        clf_result = intent_service.classify(text) if text else None
    except Exception as exc:
        logger.warning(f"ai_classifier_error | error: {exc}")
        clf_result = None

    if clf_result and clf_result.probability >= settings.ai_confidence_threshold:
        latency_ms = (time.perf_counter() - t_start) * 1000
        _audit(
            input_hash=input_hash,
            matched_rule="ai-classifier",
            destination=clf_result.destination,
            confidence=clf_result.probability,
            latency_ms=latency_ms,
            request_id=request_id,
            fallback_chain=fallback_chain,
        )
        return RoutingResponse(
            request_id=request_id,
            decision=RoutingDecision(
                destination=clf_result.destination,
                confidence=clf_result.probability,
                matched_rule="ai-classifier",
                fallback_chain=fallback_chain,
            ),
            latency_ms=latency_ms,
        )

    # ------------------------------------------------------------------
    # Pass 3 — Gemini Fallback
    # ------------------------------------------------------------------
    fallback_chain.append("llm-fallback")
    llm_result = await fallback_service.call_llm(text)
    
    # Degraded only if Gemini failed
    degraded = not llm_result.success

    latency_ms = (time.perf_counter() - t_start) * 1000
    matched_rule = "llm-fallback"
    
    _audit(
        input_hash=input_hash,
        matched_rule=matched_rule,
        destination=llm_result.destination,
        confidence=llm_result.confidence,
        latency_ms=latency_ms,
        degraded=degraded,
        request_id=request_id,
        fallback_chain=fallback_chain,
    )
    
    return RoutingResponse(
        request_id=request_id,
        decision=RoutingDecision(
            destination=llm_result.destination,
            confidence=llm_result.confidence,
            matched_rule=matched_rule,
            fallback_chain=fallback_chain,
            metadata={"reasoning": llm_result.reasoning},
        ),
        degraded=degraded,
        latency_ms=latency_ms,
    )
