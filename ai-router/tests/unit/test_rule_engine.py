"""
tests/unit/test_rule_engine.py
-------------------------------
Unit tests for the deterministic rule engine.
All tests are pure (no network, no AI).
"""
from __future__ import annotations

import pytest

from app.models.request import GeoCoordinates, RequestType, RoutingRequest
from app.services import rule_engine


def _make_request(**kwargs) -> RoutingRequest:
    return RoutingRequest(**kwargs)


# ---------------------------------------------------------------------------
# Support keyword rules
# ---------------------------------------------------------------------------

class TestSupportKeywords:
    def test_order_keyword_routes_to_support(self):
        req = _make_request(text="My order hasn't arrived yet")
        match = rule_engine.evaluate(req)
        assert match is not None
        assert match.destination == "support-service"
        assert match.confidence >= 0.9

    def test_broken_keyword_routes_to_support(self):
        match = rule_engine.evaluate(_make_request(text="My item is broken"))
        assert match and match.destination == "support-service"

    def test_refund_keyword_routes_to_support(self):
        match = rule_engine.evaluate(_make_request(text="I want a refund please"))
        assert match and match.destination == "support-service"

    def test_html_wrapped_keyword(self):
        match = rule_engine.evaluate(_make_request(text="<p>Order is missing</p>"))
        assert match and match.destination == "support-service"

    def test_mixed_case_keyword(self):
        match = rule_engine.evaluate(_make_request(text="BROKEN ITEM RECEIVED"))
        assert match and match.destination == "support-service"


# ---------------------------------------------------------------------------
# Streaming video type rule
# ---------------------------------------------------------------------------

class TestStreamingVideoRule:
    def test_streaming_type_routes_to_cdn(self):
        req = _make_request(request_type=RequestType.streaming_video)
        match = rule_engine.evaluate(req)
        assert match and match.destination == "cdn-edge-node"
        assert match.rule_name == "type:streaming_video"

    def test_non_streaming_type_does_not_match(self):
        req = _make_request(request_type=RequestType.search, text="weather today")
        match = rule_engine.evaluate(req)
        assert match is None


# ---------------------------------------------------------------------------
# EU geo rule
# ---------------------------------------------------------------------------

class TestEUGeoRule:
    def test_berlin_coordinates_route_to_eu_cluster(self):
        req = _make_request(geo=GeoCoordinates(latitude=52.52, longitude=13.40))
        match = rule_engine.evaluate(req)
        assert match and match.destination == "eu-frankfurt-cluster"

    def test_london_coordinates_route_to_eu_cluster(self):
        req = _make_request(geo=GeoCoordinates(latitude=51.5, longitude=-0.12))
        match = rule_engine.evaluate(req)
        assert match and match.destination == "eu-frankfurt-cluster"

    def test_new_york_not_eu(self):
        req = _make_request(geo=GeoCoordinates(latitude=40.71, longitude=-74.00))
        match = rule_engine.evaluate(req)
        assert match is None


# ---------------------------------------------------------------------------
# Travel keyword rule
# ---------------------------------------------------------------------------

class TestTravelKeywords:
    def test_flight_booking_routes_to_travel_api(self):
        match = rule_engine.evaluate(_make_request(text="Book a flight to Rome"))
        assert match and match.destination == "travel-api"

    def test_hotel_booking_routes_to_travel_api(self):
        match = rule_engine.evaluate(_make_request(text="I need a hotel in Paris"))
        assert match and match.destination == "travel-api"


# ---------------------------------------------------------------------------
# Edge cases
# ---------------------------------------------------------------------------

class TestEdgeCases:
    def test_empty_text_no_rule_match(self):
        assert rule_engine.evaluate(_make_request(text="")) is None

    def test_none_text_no_rule_match(self):
        assert rule_engine.evaluate(_make_request(text=None)) is None

    def test_unicode_arabic_text_no_spurious_match(self):
        # Pure Arabic — should not match any keyword rule
        req = _make_request(text="أريد معرفة حالة الطقس")
        match = rule_engine.evaluate(req)
        assert match is None

    def test_unicode_cjk_text_no_spurious_match(self):
        req = _make_request(text="今日の天気を教えてください")
        match = rule_engine.evaluate(req)
        assert match is None

    def test_very_long_text_truncated_and_matched(self):
        # 50k+ chars that includes a support keyword
        long_text = "x" * 50_001 + " refund"
        # RoutingRequest.text is truncated to 50_000 chars; keyword stripped off
        req = RoutingRequest(text=long_text)
        # After truncation the keyword is gone — rule should NOT match
        match = rule_engine.evaluate(req)
        assert match is None

    def test_support_keyword_priority_over_travel(self):
        # Both support and travel keywords present — support wins (higher priority)
        req = _make_request(text="I need a refund for my flight booking")
        match = rule_engine.evaluate(req)
        assert match and match.destination == "support-service"
