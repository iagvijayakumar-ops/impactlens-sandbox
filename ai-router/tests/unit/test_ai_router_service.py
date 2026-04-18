"""
tests/unit/test_ai_router_service.py
--------------------------------------
Unit tests for the hybrid routing orchestrator.
All external dependencies (rule_engine, intent_service, fallback_service) are mocked.
"""
from __future__ import annotations

from unittest.mock import MagicMock, patch

import pytest

from app.models.request import GeoCoordinates, RequestType, RoutingRequest
from app.services import ai_router_service
from app.services.rule_engine import RuleMatch
from app.services.intent_service import ClassifierResult
from app.services.fallback_service import LLMFallbackResult


def _make_request(**kwargs) -> RoutingRequest:
    return RoutingRequest(**kwargs)


@patch("app.services.ai_router_service.fallback_service.call_llm")
@patch("app.services.ai_router_service.intent_service.classify")
@patch("app.services.ai_router_service.rule_engine.evaluate")
class TestRouteOrchestrator:

    def test_rule_engine_match_bypasses_ai(self, mock_rule, mock_clf, mock_llm):
        mock_rule.return_value = RuleMatch(
            matched=True, destination="support-service", rule_name="keyword:support"
        )
        resp = ai_router_service.route(_make_request(text="my order is broken"))
        assert resp.decision.destination == "support-service"
        assert resp.decision.confidence >= 0.9
        mock_clf.assert_not_called()
        mock_llm.assert_not_called()

    def test_ai_classifier_used_when_no_rule_match(self, mock_rule, mock_clf, mock_llm):
        mock_rule.return_value = None
        mock_clf.return_value = ClassifierResult(
            destination="travel-api", label="travel booking", probability=0.85
        )
        resp = ai_router_service.route(_make_request(text="flight to paris"))
        assert resp.decision.destination == "travel-api"
        mock_llm.assert_not_called()

    def test_llm_fallback_triggered_below_threshold(self, mock_rule, mock_clf, mock_llm):
        mock_rule.return_value = None
        mock_clf.return_value = ClassifierResult(
            destination="general-search-service", label="general search", probability=0.55
        )
        mock_llm.return_value = LLMFallbackResult(
            destination="travel-api", confidence=0.78, reasoning="LLM decision"
        )
        resp = ai_router_service.route(_make_request(text="vague query"))
        assert resp.decision.destination == "travel-api"
        assert "llm-fallback" in resp.decision.fallback_chain

    def test_fallback_chain_populated_correctly(self, mock_rule, mock_clf, mock_llm):
        mock_rule.return_value = None
        mock_clf.return_value = ClassifierResult("general-search-service", "general search", 0.4)
        mock_llm.return_value = LLMFallbackResult("general-search-service", 0.5, "LLM unavailable")
        resp = ai_router_service.route(_make_request(text=""))
        assert "rule-engine" in resp.decision.fallback_chain
        assert "ai-classifier" in resp.decision.fallback_chain
        assert "llm-fallback" in resp.decision.fallback_chain

    def test_degraded_flag_set_when_llm_unavailable(self, mock_rule, mock_clf, mock_llm):
        mock_rule.return_value = None
        mock_clf.return_value = ClassifierResult("general-search-service", "general search", 0.4)
        mock_llm.return_value = LLMFallbackResult(
            "general-search-service", 0.5, "LLM unavailable — default route applied"
        )
        resp = ai_router_service.route(_make_request(text=""))
        assert resp.degraded is True

    def test_empty_text_no_crash(self, mock_rule, mock_clf, mock_llm):
        mock_rule.return_value = None
        mock_clf.return_value = None  # skipped when text is empty
        mock_llm.return_value = LLMFallbackResult("general-search-service", 0.5, "LLM unavailable")
        resp = ai_router_service.route(_make_request(text=None))
        assert resp.decision.destination == "general-search-service"

    def test_ai_classifier_exception_triggers_llm(self, mock_rule, mock_clf, mock_llm):
        mock_rule.return_value = None
        mock_clf.side_effect = RuntimeError("model load failed")
        mock_llm.return_value = LLMFallbackResult("support-service", 0.7, "LLM decision")
        resp = ai_router_service.route(_make_request(text="help me"))
        assert resp.decision.destination == "support-service"

    def test_response_contains_latency(self, mock_rule, mock_clf, mock_llm):
        mock_rule.return_value = RuleMatch(matched=True, destination="cdn-edge-node", rule_name="type:streaming_video")
        resp = ai_router_service.route(_make_request(request_type=RequestType.streaming_video))
        assert resp.latency_ms is not None
        assert resp.latency_ms >= 0
