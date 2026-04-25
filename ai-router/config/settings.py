"""
config/settings.py
------------------
Typed, validated environment configuration using pydantic-settings.
"""
from __future__ import annotations

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # Application
    app_name: str = "ai-router"
    app_version: str = "1.0.0"
    debug: bool = False

    # Auth
    api_secret_key: str = "change-me-super-secret"
    auth_enabled: bool = True

    # Rate Limiting
    rate_limit_per_minute: int = 60

    # AI / LLM
    gemini_api_key: str = ""
    llm_model: str = "gemini-1.5-flash"
    ai_classifier_model: str = "facebook/bart-large-mnli"
    
    # Thresholds
    rule_confidence_threshold: float = 0.8
    ai_confidence_threshold: float = 0.6
    fallback_threshold: float = 0.5

    # Geo
    eu_lat_min: float = 34.5
    eu_lat_max: float = 71.0
    eu_lon_min: float = -31.3
    eu_lon_max: float = 69.0

    # Logging
    log_level: str = "INFO"

    # Twilio
    twilio_account_sid: str = ""
    twilio_auth_token: str = ""
    twilio_whatsapp_number: str = "whatsapp:+14155238886"

    # Supabase
    supabase_url: str = ""
    supabase_key: str = ""


# Singleton instance
settings = Settings()
