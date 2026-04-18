"""
app/services/fallback_service.py
---------------------------------
LLM fallback using Google Gemini.
"""
from __future__ import annotations

import json
import logging
from dataclasses import dataclass

import httpx
from config.settings import settings

logger = logging.getLogger(__name__)

# Label → Service Mapping
DESTINATION_MAP: dict[str, str] = {
    "donation": "donation-service",
    "emergency": "emergency-service",
    "volunteer": "volunteer-service",
    "support": "support-service",
    "search": "general-search-service",
}

@dataclass
class LLMFallbackResult:
    destination: str
    label: str
    confidence: float
    reasoning: str
    success: bool = True

def _default_result(reason: str = "LLM failure") -> LLMFallbackResult:
    """Safe fallback to general-search-service."""
    return LLMFallbackResult(
        destination="general-search-service",
        label="search",
        confidence=0.5,
        reasoning=reason,
        success=False,
    )

async def call_llm(text: str) -> LLMFallbackResult:
    """
    Call Gemini LLM to classify ambiguous input.
    """
    if not settings.gemini_api_key:
        logger.error("gemini_api_key_missing")
        return _default_result("Gemini API key not configured")

    prompt = f"""Classify the user intent into ONE of these categories:
- donation
- emergency
- volunteer
- support
- search

User input:
"{text}"

Return ONLY valid JSON:
{{
  "label": "...",
  "confidence": 0.xx
}}"""

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.llm_model}:generateContent?key={settings.gemini_api_key}"
    
    payload = {
        "contents": [{
            "parts": [{"text": prompt}]
        }],
        "generationConfig": {
            "temperature": 0.0,
            "response_mime_type": "application/json",
        }
    }

    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(url, json=payload, timeout=10.0)
            
            if response.status_code == 429:
                logger.warning("gemini_quota_exceeded")
                return _default_result("Gemini quota exceeded (429)")
                
            response.raise_for_status()
            
            result = response.json()
            # Extract text from Gemini response structure
            try:
                content = result["candidates"][0]["content"]["parts"][0]["text"]
            except (KeyError, IndexError) as e:
                logger.error(f"gemini_structure_error | error: {e} | raw: {result}")
                return _default_result(f"Gemini response structure error: {e}")
            
            # Robust JSON extraction
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0].strip()
            elif "```" in content:
                content = content.split("```")[1].split("```")[0].strip()
            
            logger.info(f"gemini_raw_content: {content}")
            data = json.loads(content)
            
            label = str(data.get("label", "search")).lower().strip()
            confidence = float(data.get("confidence", 0.5))
            
            destination = DESTINATION_MAP.get(label, "general-search-service")
            
            logger.info(f"gemini_fallback_success | label: {label} | confidence: {confidence}")
            
            return LLMFallbackResult(
                destination=destination,
                label=label,
                confidence=confidence,
                reasoning=f"Gemini identified as {label}",
                success=True
            )

    except (httpx.HTTPStatusError, httpx.TimeoutException) as exc:
        logger.error(f"gemini_api_error | error: {exc}")
        return _default_result("Gemini API communication failure")
    except (json.JSONDecodeError, KeyError, IndexError, TypeError, ValueError) as exc:
        raw_to_log = str(locals().get('content', 'no content'))
        logger.error(f"gemini_parse_error | error: {exc} | raw: {raw_to_log}")
        return _default_result(f"Gemini response parsing failure: {exc} | Raw Content: {raw_to_log[:100]}")
    except Exception as exc:
        logger.error(f"gemini_unexpected_error | error: {exc}")
        return _default_result("Gemini unexpected error")
