"""
app/utils/__init__.py
"""
from .geo import describe_region, is_eu_region
from .logging import get_logger
from .text import contains_any, extract_keywords, normalise, strip_html

__all__ = [
    "get_logger",
    "strip_html",
    "normalise",
    "extract_keywords",
    "contains_any",
    "is_eu_region",
    "describe_region",
]
