"""
tests/unit/test_text_utils.py
------------------------------
Unit tests for text utility helpers.
"""
from __future__ import annotations

from app.utils.text import (
    contains_any,
    extract_keywords,
    normalise,
    strip_html,
)


class TestStripHtml:
    def test_removes_tags(self):
        assert strip_html("<b>hello</b>") == "hello"

    def test_decodes_entities(self):
        assert "&amp;" not in strip_html("AT&amp;T")

    def test_empty_string(self):
        assert strip_html("") == ""


class TestNormalise:
    def test_lowercases(self):
        assert normalise("HELLO WORLD") == "hello world"

    def test_collapses_whitespace(self):
        assert normalise("a   b\t c") == "a b c"

    def test_strips_html_and_normalises(self):
        result = normalise("<p>  ORDER  </p>")
        assert result == "order"


class TestExtractKeywords:
    def test_returns_unique_tokens(self):
        kws = extract_keywords("book book hotel")
        assert kws.count("book") == 1

    def test_filters_short_tokens(self):
        kws = extract_keywords("a I am")
        assert "a" not in kws
        assert "i" not in kws

    def test_handles_cjk(self):
        # CJK chars individually are length 1 — they form cluster tokens
        kws = extract_keywords("你好世界")
        assert isinstance(kws, list)  # should not crash

    def test_handles_arabic(self):
        kws = extract_keywords("مرحبا بالعالم")
        assert isinstance(kws, list)  # should not crash


class TestContainsAny:
    def test_detects_keyword(self):
        assert contains_any("I want a refund", ["refund"])

    def test_case_insensitive(self):
        assert contains_any("REFUND PLEASE", ["refund"])

    def test_returns_false_when_absent(self):
        assert not contains_any("great weather today", ["refund", "order"])

    def test_empty_text(self):
        assert not contains_any("", ["order"])
