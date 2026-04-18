"""
tests/integration/test_health_endpoint.py
------------------------------------------
Integration tests for GET /health.
"""
from __future__ import annotations

import os

import pytest

os.environ["AUTH_ENABLED"] = "false"

from fastapi.testclient import TestClient


@pytest.fixture(scope="module")
def client():
    from main import app
    with TestClient(app) as c:
        yield c


class TestHealthEndpoint:
    def test_health_returns_200(self, client):
        resp = client.get("/health")
        assert resp.status_code == 200

    def test_health_response_schema(self, client):
        body = client.get("/health").json()
        assert body["status"] == "ok"
        assert "version" in body
        assert "uptime_seconds" in body
        assert "timestamp" in body

    def test_uptime_non_negative(self, client):
        body = client.get("/health").json()
        assert body["uptime_seconds"] >= 0

    def test_health_bypasses_auth(self, client):
        """Health endpoint must be accessible without credentials."""
        import config.settings as cfg
        original = cfg.settings.auth_enabled
        cfg.settings.auth_enabled = True
        try:
            resp = client.get("/health")
            assert resp.status_code == 200
        finally:
            cfg.settings.auth_enabled = original
