"""
app/utils/geo.py
----------------
Geographic helper: EU bounding-box membership check.
"""
from __future__ import annotations

from app.models.request import GeoCoordinates
from config.settings import settings


def is_eu_region(geo: GeoCoordinates) -> bool:
    """
    Return True when coordinates fall within the EU bounding box defined
    in settings (eu_lat_min/max, eu_lon_min/max).
    This is a fast, deterministic approximation — no reverse-geocoding needed.
    """
    return (
        settings.eu_lat_min <= geo.latitude <= settings.eu_lat_max
        and settings.eu_lon_min <= geo.longitude <= settings.eu_lon_max
    )


def describe_region(geo: GeoCoordinates) -> str:
    """Human-readable region tag for logging."""
    if is_eu_region(geo):
        return "EU"
    # Rough hemispheres for audit log richness
    lat_tag = "N" if geo.latitude >= 0 else "S"
    lon_tag = "E" if geo.longitude >= 0 else "W"
    return f"{lat_tag}{lon_tag}"
