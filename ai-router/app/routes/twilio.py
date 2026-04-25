"""
app/routes/twilio.py
---------------------
Production-hardened Twilio webhook.
- Returns 200 immediately (never crashes).
- Processes AI + DB + Dispatch asynchronously in background.
- Handles inbound YES/NO volunteer replies.
- Spam/duplicate rate-limiting.
"""
from __future__ import annotations

import asyncio
import logging
from fastapi import APIRouter, Request, Response, BackgroundTasks
from twilio.twiml.messaging_response import MessagingResponse

from app.services.ai_service import parse_request_with_ai
from app.services.supabase_service import save_parsed_request, check_duplicate
from app.services.volunteer_service import dispatch_to_queue, handle_volunteer_reply

logger = logging.getLogger(__name__)
router = APIRouter(tags=["twilio"])


def _is_volunteer_reply(body: str) -> bool:
    return body.strip().upper() in {"YES", "Y", "ACCEPT", "NO", "N", "SKIP"}


async def _background_process(
    body: str,
    sender: str,
    media_url: str | None,
    media_type: str | None,
    raw_payload: dict,
):
    """
    Full AI → DB → Dispatch pipeline — runs outside the request/response cycle.
    Twilio already received 200 OK before this runs.
    """
    try:
        # --- Duplicate / spam filter (5-minute window) ---
        if check_duplicate(sender, window_seconds=300):
            logger.warning(f"🚫 Duplicate message suppressed from {sender}")
            return

        # --- AI extraction (ASYNC) ---
        input_text = body if body else (
            "Emergency: Image or audio message received. Analyze and classify." if media_url else "Emergency Request"
        )
        json_data = await parse_request_with_ai(input_text, media_url, media_type)

        # --- Save to Supabase ---
        req = save_parsed_request(
            json_data,
            original_media_url=media_url,
            raw_body=body,
            raw_payload=raw_payload,
        )
        request_id = req.get("id")
        if not request_id:
            logger.error("Failed to get request ID from Supabase insert")
            return

        # --- Volunteer dispatch (AUTOMATIC) ---
        print(f"🚀 Automatic DISPATCH triggered for request {request_id}")
        dispatch_to_queue(
            request_id=request_id,
            request_lat=json_data["latitude"],
            request_lon=json_data["longitude"],
            summary=json_data["summary"],
            category=json_data.get("category", "other"),
        )

    except Exception as exc:
        logger.error(f"❌ Background processing error: {exc}", exc_info=True)


@router.post("/webhook")
async def twilio_webhook(request: Request, background_tasks: BackgroundTasks):
    """
    Twilio sends WhatsApp messages here.
    Always returns 200 immediately; real work happens in the background.
    """
    twiml = MessagingResponse()

    try:
        form = await request.form()
        form_dict = dict(form)

        num_media = int(form_dict.get("NumMedia", 0))
        media_url = form_dict.get("MediaUrl0")
        media_type = form_dict.get("MediaContentType0")
        body = form_dict.get("Body", "").strip()
        sender = form_dict.get("From", "")

        logger.info(f"📩 Webhook | From: {sender} | Body: '{body[:60]}' | Media: {num_media}")

        # --- Route: volunteer YES/NO reply ---
        if _is_volunteer_reply(body):
            background_tasks.add_task(handle_volunteer_reply, sender, body)
            twiml.message("✅ Response recorded. ImpactLens has updated the dispatch queue.")
            return Response(content=str(twiml), media_type="application/xml")

        # --- Route: new emergency request ---
        background_tasks.add_task(
            _background_process,
            body, sender, media_url, media_type, form_dict
        )
        twiml.message("🚨 ImpactLens AI is analyzing your request. Help is being dispatched to your location.")

    except Exception as exc:
        logger.error(f"❌ Webhook top-level error: {exc}", exc_info=True)
        twiml.message("System received your message and is processing. Please hold.")

    return Response(content=str(twiml), media_type="application/xml")


@router.post("/webhook/action")
async def admin_action(request: Request):
    """
    Internal API for admin dashboard actions: accept, complete, escalate, sos.
    Called from the Next.js frontend (not Twilio).
    """
    try:
        body = await request.json()
        action = body.get("action")
        request_id = body.get("request_id")
        from app.services.supabase_service import update_request_status
        from app.services.volunteer_service import sos_broadcast

        if action == "accept":
            update_request_status(request_id, "accepted")
        elif action == "dispatch":
            # 1. Trigger matching and WhatsApp dispatch
            lat = float(body.get("latitude", 12.9716))
            lon = float(body.get("longitude", 77.5946))
            summary = body.get("summary", "Emergency Request")
            category = body.get("category", "other")
            
            print(f"🚀 Manual DISPATCH triggered for request {request_id}")
            dispatch_to_queue(request_id, lat, lon, summary, category)
            
            # 2. Update status to assigned (dispatch_to_queue sets it to 'accepted', so we override here)
            update_request_status(request_id, "assigned")
        elif action == "complete":
            update_request_status(request_id, "completed")
        elif action == "escalate":
            update_request_status(request_id, "escalated")
        elif action == "sos":
            req_lat = float(body.get("latitude", 12.9716))
            req_lon = float(body.get("longitude", 77.5946))
            summary = body.get("summary", "Critical Emergency")
            sos_broadcast(request_id, req_lat, req_lon, summary)
            update_request_status(request_id, "escalated")

        return {"ok": True, "action": action, "request_id": request_id}
    except Exception as exc:
        logger.error(f"Admin action error: {exc}")
        return {"ok": False, "error": str(exc)}
