"""
app/utils/text.py
-----------------
Text preprocessing helpers and keyword definitions.
"""
from __future__ import annotations

import html
import re
from typing import Sequence


# ---------------------------------------------------------------------------
# Ambiguity Detection
# ---------------------------------------------------------------------------

AMBIGUITY_MARKERS: frozenset[str] = frozenset([
    "not sure",
    "maybe",
    "don't know",
    "something",
    "somehow"
])

# ---------------------------------------------------------------------------
# Weighted Keywords
# ---------------------------------------------------------------------------

INTENT_KEYWORDS: dict[str, dict[str, float]] = {
    "donation": {
        "donate": 1.0, "donation": 1.0, "fund": 1.0, "contribute": 1.0,
    },
    "emergency": {
        "fire": 1.0, "accident": 1.0, "urgent": 1.0, "911": 1.0, "emergency": 1.0,
        "help": 0.5, "hurt": 0.5, "danger": 0.5, "hospital": 0.5
    },
    "volunteer": {
        "volunteer": 1.0, "join": 0.8, "support": 0.8, "help": 0.8,
        "work": 0.6, "community": 0.5
    },
    "support": {
        "support": 1.0, "failed": 0.7, "broken": 0.7, "error": 0.7,
        "login": 0.5, "account": 0.5, "password": 0.5, "issue": 0.5
    },
    "search": {
        "find": 1.0, "lookup": 1.0, "search": 1.0, "where": 1.0,
        "info": 0.5, "details": 0.5, "about": 0.5
    }
}

DESTINATION_MAP: dict[str, str] = {
    "donation": "donation-service",
    "emergency": "emergency-service",
    "volunteer": "volunteer-service",
    "support": "support-service",
    "search": "general-search-service"
}


def strip_html(text: str) -> str:
    """Remove HTML tags and decode HTML entities."""
    text = re.sub(r"<[^>]+>", " ", text)
    text = html.unescape(text)
    return text.strip()


def normalise(text: str) -> str:
    """Strip HTML, collapse whitespace, and lowercase."""
    text = strip_html(text)
    text = re.sub(r"\s+", " ", text)
    return text.lower().strip()


def is_ambiguous(text: str) -> bool:
    """Return True if the text contains any ambiguity markers."""
    normalised = normalise(text)
    return any(marker in normalised for marker in AMBIGUITY_MARKERS)


def extract_keywords(text: str) -> list[str]:
    """Return a de-duplicated list of significant tokens (alpha, len >= 3)."""
    tokens = re.findall(r"[a-zA-Z\u00C0-\u024F\u4e00-\u9fff\u0600-\u06FF]+", text)
    seen: set[str] = set()
    result: list[str] = []
    for t in tokens:
        lower = t.lower()
        if len(lower) >= 3 and lower not in seen:
            seen.add(lower)
            result.append(lower)
    return result


def contains_any(text: str, keywords: Sequence[str]) -> bool:
    """Return True if the normalised text contains any of the given keywords."""
    normalised = normalise(text)
    return any(kw in normalised for kw in keywords)
