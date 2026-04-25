"""
app/services/twilio_service.py
-------------------------------
Outbound WhatsApp dispatch. Structured alert message with YES/NO reply prompt.
"""
import logging
from twilio.rest import Client
from config.settings import settings

logger = logging.getLogger(__name__)


def dispatch_volunteer_whatsapp(volunteer_phone: str, summary: str, distance_km: float, eta_min: int, request_id: str) -> str:
    """
    Sends a structured WhatsApp alert to a volunteer.
    Returns Twilio message SID.
    """
    client = Client(settings.twilio_account_sid, settings.twilio_auth_token)

    to_number = volunteer_phone if volunteer_phone.startswith("whatsapp:") else f"whatsapp:{volunteer_phone}"

    body = (
        f"🚨 *IMPACT-LENS ALERT*\n"
        f"━━━━━━━━━━━━━━━━━━\n"
        f"📋 Need: {summary}\n"
        f"📍 Distance: {distance_km} km\n"
        f"⏱ ETA: ~{eta_min} min\n"
        f"━━━━━━━━━━━━━━━━━━\n"
        f"Reply *YES* to accept this task.\n"
        f"Reply *NO* to pass to the next volunteer.\n"
        f"Ref: {request_id}"
    )

    msg = client.messages.create(
        from_=settings.twilio_whatsapp_number,
        body=body,
        to=to_number,
    )
    logger.info(f"📤 Dispatch sent to {volunteer_phone} | SID: {msg.sid}")
    return msg.sid
