"""
tests/unit/test_fallback_service.py
-------------------------------------
Unit tests for LLM fallback service.
httpx.post is ALWAYS mocked — no network calls.
"""
from __future__ import annotations

import json
from unittest.mock import MagicMock, patch

import pytest
import httpx

from app.services.fallback_service import LLMFallbackResult, call_llm


def _mock_response(destination: str, confidence: float, reasoning: str = "test") -> MagicMock:
    body = json.dumps({"destination": destination, "confidence": confidence, "reasoning": reasoning})
    mock_resp = MagicMock()
    mock_resp.json.return_value = {
        "choices": [{"message": {"content": body}}]
    }
    mock_resp.raise_for_status = MagicMock()
    return mock_resp


@patch("app.services.fallback_service.httpx.post")
class TestCallLLM:
    def test_returns_travel_api_destination(self, mock_post):
        mock_post.return_value = _mock_response("travel-api", 0.85)
        result = call_llm("Book a flight to Rome")
        assert result.destination == "travel-api"
        assert result.confidence == pytest.approx(0.85)

    def test_returns_support_service_destination(self, mock_post):
        mock_post.return_value = _mock_response("support-service", 0.80)
        result = call_llm("I want a refund")
        assert result.destination == "support-service"

    def test_timeout_returns_default_route_not_500(self, mock_post):
        """LLM timeout must NOT raise; must return a safe default route."""
        mock_post.side_effect = httpx.TimeoutException("timed out")
        result = call_llm("whatever")
        assert result.destination == "general-search-service"
        assert result.confidence == pytest.approx(0.5)
        assert "unavailable" in result.reasoning.lower()

    def test_http_503_returns_default_route(self, mock_post):
        mock_post.side_effect = httpx.HTTPStatusError(
            "503", request=MagicMock(), response=MagicMock()
        )
        result = call_llm("whatever")
        assert result.destination == "general-search-service"

    def test_malformed_json_returns_default_route(self, mock_post):
        bad_resp = MagicMock()
        bad_resp.json.return_value = {"choices": [{"message": {"content": "NOT JSON"}}]}
        bad_resp.raise_for_status = MagicMock()
        mock_post.return_value = bad_resp
        result = call_llm("test")
        assert result.destination == "general-search-service"

    def test_empty_text_uses_placeholder(self, mock_post):
        mock_post.return_value = _mock_response("general-search-service", 0.5)
        result = call_llm("")
        # Should not raise; just send "(empty)" to LLM
        assert result.destination == "general-search-service"
