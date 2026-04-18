"""
tests/conftest.py
-----------------
Shared pytest fixtures for unit and integration tests.
"""
from __future__ import annotations

import os
import sys

import pytest
from fastapi.testclient import TestClient

# Ensure project root is on path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

# Disable auth for most tests (override per-test when needed)
os.environ.setdefault("AUTH_ENABLED", "false")
os.environ.setdefault("API_SECRET_KEY", "test-secret")
os.environ.setdefault("OPENAI_API_KEY", "sk-test")


@pytest.fixture(scope="session")
def app():
    from main import app as _app
    return _app


@pytest.fixture(scope="session")
def client(app):
    with TestClient(app, raise_server_exceptions=True) as c:
        yield c


@pytest.fixture()
def auth_headers():
    return {"Authorization": "Bearer test-secret"}
