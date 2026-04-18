"""
app/services/intent_service.py
-------------------------------
AI second-pass: zero-shot text classifier.
Uses the HuggingFace zero-shot pipeline (bart-large-mnli) to classify intent.
"""
from __future__ import annotations

import functools
from dataclasses import dataclass
from typing import Any

from config.settings import settings
from app.utils.text import DESTINATION_MAP

CANDIDATE_LABELS: list[str] = list(DESTINATION_MAP.keys())

@dataclass
class ClassifierResult:
    destination: str
    label: str
    probability: float


@functools.lru_cache(maxsize=1)
def _load_pipeline() -> Any:
    """Lazy-load the zero-shot classification pipeline (cached after first call)."""
    try:
        from transformers import pipeline  # type: ignore

        return pipeline(
            "zero-shot-classification",
            model=settings.ai_classifier_model,
        )
    except Exception as exc:  # pragma: no cover
        raise RuntimeError(f"Failed to load AI classifier: {exc}") from exc


def classify(text: str) -> ClassifierResult:
    """
    Run zero-shot classification on the input text.
    Returns destination, matched label, and probability score.
    """
    classifier = _load_pipeline()
    result = classifier(text, candidate_labels=CANDIDATE_LABELS)
    top_label: str = result["labels"][0]
    top_score: float = float(result["scores"][0])
    destination = DESTINATION_MAP.get(top_label, "general-search-service")
    return ClassifierResult(
        destination=destination,
        label=top_label,
        probability=top_score,
    )
