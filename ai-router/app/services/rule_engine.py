"""
app/services/rule_engine.py
---------------------------
Fast, deterministic first-pass routing rules based on weighted keywords.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Optional

from app.models.request import RoutingRequest
from app.utils.text import INTENT_KEYWORDS, DESTINATION_MAP, normalise, is_ambiguous
from config.settings import settings


@dataclass
class RuleMatch:
    matched: bool
    destination: str
    rule_name: str
    confidence: float


# ---------------------------------------------------------------------------
# Scoring Logic
# ---------------------------------------------------------------------------

def evaluate(request: RoutingRequest) -> Optional[RuleMatch]:
    """
    Evaluate weighted keyword scores for all intents.
    Returns the highest scoring match if it exceeds the minimum threshold and has a strong keyword.
    """
    if not request.text:
        return None

    # Ambiguity Detection: Skip rule engine if input is vague
    if is_ambiguous(request.text):
        return None

    text = normalise(request.text)
    best_match: Optional[RuleMatch] = None
    max_confidence = 0.0

    for intent, keywords in INTENT_KEYWORDS.items():
        score = 0.0
        matches_found = 0
        has_strong_keyword = False
        
        for kw, weight in keywords.items():
            if kw in text:
                score += weight
                matches_found += 1
                if weight >= 1.0:
                    has_strong_keyword = True

        if matches_found == 0 or not has_strong_keyword:
            continue

        # Cap score at 1.5 to keep confidence within reasonable bounds
        capped_score = min(score, 1.5)
        
        # Confidence calculation: 1.0 score -> 0.85 confidence
        confidence = min(0.95, (capped_score / 1.0) * 0.85)
        
        # Priority Boost for Emergency
        rule_name = "keyword-based"
        if intent == "emergency":
            # If any strong keyword (weight 1.0) matched in emergency, boost confidence
            if has_strong_keyword:
                confidence = min(0.95, confidence + 0.1)
                rule_name = "priority-keyword"

        if confidence > max_confidence:
            max_confidence = confidence
            best_match = RuleMatch(
                matched=True,
                destination=DESTINATION_MAP[intent],
                rule_name=rule_name,
                confidence=confidence
            )

    # Only return if confidence is high enough (>= 0.8)
    if best_match and best_match.confidence >= settings.rule_confidence_threshold:
        return best_match

    return None
