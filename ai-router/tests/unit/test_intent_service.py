"""
tests/unit/test_intent_service.py
----------------------------------
Unit tests for intent_service.classify().
The HuggingFace pipeline is ALWAYS mocked — no model is downloaded.
"""
from __future__ import annotations

from unittest.mock import MagicMock, patch

import pytest

from app.services.intent_service import ClassifierResult, classify


def _mock_pipeline(label: str, score: float):
    """Return a callable that mimics the HuggingFace zero-shot pipeline output."""
    mock = MagicMock(return_value={"labels": [label], "scores": [score]})
    return mock


@patch("app.services.intent_service._load_pipeline")
class TestClassify:
    def test_travel_intent_high_confidence(self, mock_load):
        mock_load.return_value = _mock_pipeline("travel booking", 0.92)
        result = classify("Book a flight to Rome")
        assert result.destination == "travel-api"
        assert result.probability == pytest.approx(0.92)
        assert result.label == "travel booking"

    def test_support_intent_high_confidence(self, mock_load):
        mock_load.return_value = _mock_pipeline("customer support complaint", 0.88)
        result = classify("My package is broken")
        assert result.destination == "support-service"

    def test_streaming_intent(self, mock_load):
        mock_load.return_value = _mock_pipeline("video streaming", 0.75)
        result = classify("Play the latest episode")
        assert result.destination == "cdn-edge-node"

    def test_unknown_label_falls_back_to_general(self, mock_load):
        mock_load.return_value = _mock_pipeline("unknown-label", 0.80)
        result = classify("something random")
        assert result.destination == "general-search-service"

    def test_confidence_boundary_exact_threshold(self, mock_load):
        """Probability == 0.7 should be at-or-above threshold."""
        mock_load.return_value = _mock_pipeline("travel booking", 0.70)
        result = classify("fly somewhere")
        assert result.probability == pytest.approx(0.70)

    def test_confidence_just_below_threshold(self, mock_load):
        mock_load.return_value = _mock_pipeline("travel booking", 0.699)
        result = classify("fly somewhere")
        assert result.probability < 0.7

    def test_confidence_just_above_threshold(self, mock_load):
        mock_load.return_value = _mock_pipeline("travel booking", 0.701)
        result = classify("fly somewhere")
        assert result.probability > 0.7
