"""
tests/integration/test_routing_endpoint.py
-------------------------------------------
Integration tests for POST /route using the full FastAPI app.
All AI/LLM dependencies are mocked to keep tests fast and deterministic.
"""
from __future__ import annotations

import json
import os
from unittest.mock import MagicMock, patch

import pytest

os.environ["AUTH_ENABLED"] = "false"

from fastapi.testclient import TestClient


@pytest.fixture(scope="module")
def client():
    from main import app
    with TestClient(app, raise_server_exceptions=True) as c:
        yield c


# ---------------------------------------------------------------------------
# Happy paths
# ---------------------------------------------------------------------------

class TestRoutingHappyPaths:
    @patch("app.services.ai_router_service.rule_engine.evaluate")
    def test_support_keywords_returns_200(self, mock_rule, client):
        from app.services.rule_engine import RuleMatch
        mock_rule.return_value = RuleMatch(
            matched=True, destination="support-service", rule_name="keyword:support"
        )
        resp = client.post("/route", json={"text": "My order is broken"})
        assert resp.status_code == 200
        body = resp.json()
        assert body["decision"]["destination"] == "support-service"
        assert body["decision"]["confidence"] >= 0.9

    @patch("app.services.ai_router_service.rule_engine.evaluate")
    def test_streaming_video_returns_200(self, mock_rule, client):
        from app.services.rule_engine import RuleMatch
        mock_rule.return_value = RuleMatch(
            matched=True, destination="cdn-edge-node", rule_name="type:streaming_video"
        )
        resp = client.post("/route", json={"request_type": "streaming_video"})
        assert resp.status_code == 200
        assert resp.json()["decision"]["destination"] == "cdn-edge-node"

    @patch("app.services.ai_router_service.fallback_service.call_llm")
    @patch("app.services.ai_router_service.intent_service.classify")
    @patch("app.services.ai_router_service.rule_engine.evaluate")
    def test_full_fallback_chain_returns_200(self, mock_rule, mock_clf, mock_llm, client):
        from app.services.intent_service import ClassifierResult
        from app.services.fallback_service import LLMFallbackResult
        mock_rule.return_value = None
        mock_clf.return_value = ClassifierResult("general-search-service", "general search", 0.4)
        mock_llm.return_value = LLMFallbackResult("travel-api", 0.78, "LLM picked travel")
        resp = client.post("/route", json={"text": "help me plan something"})
        assert resp.status_code == 200
        assert resp.json()["decision"]["destination"] == "travel-api"

    @patch("app.services.ai_router_service.fallback_service.call_llm")
    @patch("app.services.ai_router_service.intent_service.classify")
    @patch("app.services.ai_router_service.rule_engine.evaluate")
    def test_degraded_mode_flag_in_response(self, mock_rule, mock_clf, mock_llm, client):
        from app.services.intent_service import ClassifierResult
        from app.services.fallback_service import LLMFallbackResult
        mock_rule.return_value = None
        mock_clf.return_value = ClassifierResult("general-search-service", "general search", 0.4)
        mock_llm.return_value = LLMFallbackResult(
            "general-search-service", 0.5, "LLM unavailable — default route applied"
        )
        resp = client.post("/route", json={"text": "vague text"})
        assert resp.status_code == 200
        assert resp.json()["degraded"] is True


# ---------------------------------------------------------------------------
# Auth tests
# ---------------------------------------------------------------------------

class TestAuthEnforcement:
    def test_missing_auth_returns_401(self, client):
        # Temporarily enable auth for this test
        import config.settings as cfg_module
        original = cfg_module.settings.auth_enabled
        cfg_module.settings.auth_enabled = True
        try:
            resp = client.post("/route", json={"text": "hello"})
            assert resp.status_code == 401
        finally:
            cfg_module.settings.auth_enabled = original

    def test_wrong_token_returns_401(self, client):
        import config.settings as cfg_module
        original = cfg_module.settings.auth_enabled
        cfg_module.settings.auth_enabled = True
        try:
            resp = client.post(
                "/route",
                json={"text": "hello"},
                headers={"Authorization": "Bearer wrong-token"},
            )
            assert resp.status_code == 401
        finally:
            cfg_module.settings.auth_enabled = original

    def test_valid_token_returns_200(self, client):
        import config.settings as cfg_module
        original = cfg_module.settings.auth_enabled
        cfg_module.settings.auth_enabled = True
        cfg_module.settings.api_secret_key = "test-secret"
        with patch("app.services.ai_router_service.rule_engine.evaluate") as mock_rule:
            from app.services.rule_engine import RuleMatch
            mock_rule.return_value = RuleMatch(matched=True, destination="support-service", rule_name="keyword:support")
            try:
                resp = client.post(
                    "/route",
                    json={"text": "order broken"},
                    headers={"Authorization": "Bearer test-secret"},
                )
                assert resp.status_code == 200
            finally:
                cfg_module.settings.auth_enabled = original


# ---------------------------------------------------------------------------
# Validation / error cases
# ---------------------------------------------------------------------------

class TestValidationErrors:
    def test_malformed_json_returns_422(self, client):
        resp = client.post(
            "/route",
            content=b"{bad json",
            headers={"Content-Type": "application/json"},
        )
        assert resp.status_code == 422

    def test_empty_body_returns_200_with_defaults(self, client):
        """Empty object is valid — all fields have defaults."""
        with patch("app.services.ai_router_service.rule_engine.evaluate") as mock_rule, \
             patch("app.services.ai_router_service.intent_service.classify") as mock_clf, \
             patch("app.services.ai_router_service.fallback_service.call_llm") as mock_llm:
            from app.services.fallback_service import LLMFallbackResult
            from app.services.intent_service import ClassifierResult
            mock_rule.return_value = None
            mock_clf.return_value = ClassifierResult("general-search-service", "general search", 0.4)
            mock_llm.return_value = LLMFallbackResult("general-search-service", 0.5, "LLM unavailable")
            resp = client.post("/route", json={})
            assert resp.status_code == 200

    def test_extra_large_text_truncated_and_processed(self, client):
        with patch("app.services.ai_router_service.rule_engine.evaluate") as mock_rule, \
             patch("app.services.ai_router_service.intent_service.classify") as mock_clf, \
             patch("app.services.ai_router_service.fallback_service.call_llm") as mock_llm:
            from app.services.fallback_service import LLMFallbackResult
            from app.services.intent_service import ClassifierResult
            mock_rule.return_value = None
            mock_clf.return_value = ClassifierResult("general-search-service", "general search", 0.4)
            mock_llm.return_value = LLMFallbackResult("general-search-service", 0.5, "ok")
            resp = client.post("/route", json={"text": "x" * 60_000})
            assert resp.status_code == 200

    def test_unicode_arabic_text_processes_cleanly(self, client):
        with patch("app.services.ai_router_service.rule_engine.evaluate") as mock_rule, \
             patch("app.services.ai_router_service.intent_service.classify") as mock_clf, \
             patch("app.services.ai_router_service.fallback_service.call_llm") as mock_llm:
            from app.services.fallback_service import LLMFallbackResult
            from app.services.intent_service import ClassifierResult
            mock_rule.return_value = None
            mock_clf.return_value = ClassifierResult("general-search-service", "general search", 0.4)
            mock_llm.return_value = LLMFallbackResult("general-search-service", 0.5, "ok")
            resp = client.post("/route", json={"text": "أريد معرفة حالة الطقس"})
            assert resp.status_code == 200

    def test_response_contains_x_request_id_header(self, client):
        with patch("app.services.ai_router_service.rule_engine.evaluate") as mock_rule:
            from app.services.rule_engine import RuleMatch
            mock_rule.return_value = RuleMatch(matched=True, destination="support-service", rule_name="keyword:support")
            resp = client.post("/route", json={"text": "order broken"})
            assert "x-request-id" in resp.headers
