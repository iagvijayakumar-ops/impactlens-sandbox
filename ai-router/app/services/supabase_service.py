"""
app/services/supabase_service.py
---------------------------------
All Supabase read/write operations for requests and audit logging.
"""
import logging
from supabase import create_client, Client
from config.settings import settings

logger = logging.getLogger(__name__)


def get_client() -> Client:
    return create_client(settings.supabase_url, settings.supabase_key)


def save_parsed_request(json_data: dict, original_media_url: str | None, raw_body: str = "", raw_payload: dict | None = None) -> dict:
    """
    Saves a fully AI-parsed request to the 'requests' table.
    Also writes an audit_log entry with full context.
    """
    client = get_client()
    lat = float(json_data["latitude"])
    lon = float(json_data["longitude"])

    record = {
        "extracted_need": json_data["summary"],
        "urgency_level": int(json_data["urgency"]),
        "category": json_data.get("category", "other"),
        "location": f"POINT({lon} {lat})",
        "latitude": lat,
        "longitude": lon,
        "raw_media_url": original_media_url,
        "status": "pending",
        "language": json_data.get("language", "English"),
    }

    resp = client.table("requests").insert(record).execute()
    req_data = resp.data[0] if resp.data else {}
    req_id = req_data.get("id")

    # Audit log
    if req_id:
        client.table("audit_log").insert({
            "request_id": req_id,
            "event": "created",
            "details": f"Raw: {raw_body[:500]}",
            "gemini_output": str(json_data),
            "raw_payload": str(raw_payload or {}),
        }).execute()

    logger.info(f"✅ Request saved: {req_id} | {json_data['summary']}")
    return req_data


def update_request_status(request_id: str, status: str):
    """Update status field: pending -> accepted -> assigned -> completed -> escalated"""
    client = get_client()
    client.table("requests").update({"status": status}).eq("id", request_id).execute()
    logger.info(f"🔄 Request {request_id} status -> {status}")


def check_duplicate(sender_phone: str, window_seconds: int = 300) -> bool:
    """
    Rate-limit check: returns True if sender has sent a request within the window.
    Prevents DB flooding from repeated messages.
    """
    client = get_client()
    from datetime import datetime, timedelta, timezone
    cutoff = (datetime.now(timezone.utc) - timedelta(seconds=window_seconds)).isoformat()

    result = client.table("requests").select("id").eq("sender_phone", sender_phone).gte("created_at", cutoff).limit(1).execute()
    return bool(result.data)
