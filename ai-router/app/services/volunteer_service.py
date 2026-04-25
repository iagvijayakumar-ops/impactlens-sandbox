"""
app/services/volunteer_service.py
----------------------------------
Volunteer matching engine using Haversine distance + skill filter.
Handles dispatch queue, YES/NO reply loop, and failsafe escalation.
"""
import math
import logging
import asyncio
from datetime import datetime, timezone
from supabase import create_client
from config.settings import settings
from app.services.twilio_service import dispatch_volunteer_whatsapp

logger = logging.getLogger(__name__)


def _haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Returns distance in km between two lat/lon points."""
    R = 6371.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def find_top_volunteers(request_lat: float, request_lon: float, category: str, max_km: float = 5.0, top_n: int = 3) -> list[dict]:
    """
    Finds real volunteers from Supabase based on distance and category/skills.
    """
    print(f"🔍 Searching for volunteers near {request_lat}, {request_lon} within {max_km}km")
    client = create_client(settings.supabase_url, settings.supabase_key)
    
    # In a production app with PostGIS, we'd use st_dwithin. 
    # For now, we fetch active volunteers and filter in Python.
    resp = client.table("volunteers").select("*").eq("status", "active").execute()
    all_volunteers = resp.data or []
    
    matched = []
    for vol in all_volunteers:
        # Check if skills match category (optional but good, or we just assign anyone if rescue)
        skills = vol.get("skills", [])
        if category != "other" and category not in [s.lower() for s in skills]:
            # If strict matching is needed, uncomment below. For now, we match anyone nearby for any emergency.
            # continue
            pass
            
        vol_lat = vol.get("latitude")
        vol_lon = vol.get("longitude")
        if vol_lat is None or vol_lon is None:
            continue
            
        dist = _haversine_km(request_lat, request_lon, vol_lat, vol_lon)
        if dist <= max_km:
            # Estimate ETA (assume average speed of 30km/h in city traffic -> 2 mins per km)
            eta_min = max(2, int(dist * 2))
            
            matched.append({
                "id": vol["id"],
                "phone": vol["phone"],
                "distance_km": round(dist, 2),
                "eta_min": eta_min,
                "skills": skills
            })
            
    # Sort by distance
    matched.sort(key=lambda x: x["distance_km"])
    
    # Return top N
    return matched[:top_n]


def dispatch_to_queue(request_id: str, request_lat: float, request_lon: float, summary: str, category: str):
    """
    Core dispatch loop: find volunteers, send WhatsApp alerts, store pending dispatch records.
    """
    client = create_client(settings.supabase_url, settings.supabase_key)
    volunteers = find_top_volunteers(request_lat, request_lon, category)

    if not volunteers:
        logger.warning(f"⚠️ No volunteers found within 5km for request {request_id}")
        # Escalate immediately
        _escalate_admin(client, request_id, "No volunteers within 5km")
        return

    for idx, vol in enumerate(volunteers):
        phone = vol.get("phone")
        if not phone:
            continue
        dist = vol["distance_km"]
        eta = vol["eta_min"]
        
        print(f"📤 Sending to: {phone}")
        msg_sid = dispatch_volunteer_whatsapp(phone, summary, dist, eta, request_id)
        print(f"✅ Twilio Message SID: {msg_sid}")

        # Store dispatch record
        client.table("dispatch_log").insert({
            "request_id": request_id,
            "volunteer_id": vol["id"],
            "volunteer_phone": phone,
            "distance_km": dist,
            "eta_min": eta,
            "queue_position": idx + 1,
            "message_sid": msg_sid,
            "status": "pending",
        }).execute()

        logger.info(f"📤 Dispatched to volunteer #{idx+1}: {phone} ({dist}km)")

    # Update request status to 'accepted' (dispatched, awaiting volunteer confirm)
    client.table("requests").update({"status": "accepted"}).eq("id", request_id).execute()


def handle_volunteer_reply(volunteer_phone: str, reply: str, request_id: str | None = None):
    """
    Processes YES/NO reply from a volunteer. Called from webhook.
    If YES  -> assign volunteer to request, mark others declined.
    If NO   -> mark as declined, check if all declined -> escalate.
    """
    client = create_client(settings.supabase_url, settings.supabase_key)
    reply_upper = reply.strip().upper()

    # Find the pending dispatch log for this volunteer
    query = client.table("dispatch_log").select("*").eq("volunteer_phone", f"whatsapp:{volunteer_phone}").eq("status", "pending")
    if request_id:
        query = query.eq("request_id", request_id)
    result = query.order("created_at", desc=True).limit(1).execute()

    if not result.data:
        logger.warning(f"No pending dispatch found for {volunteer_phone}")
        return

    dispatch = result.data[0]
    req_id = dispatch["request_id"]

    if reply_upper in ("YES", "Y", "ACCEPT"):
        # Assign this volunteer
        client.table("dispatch_log").update({"status": "accepted"}).eq("id", dispatch["id"]).execute()
        # Decline all others for this request
        client.table("dispatch_log").update({"status": "declined"}).eq("request_id", req_id).neq("id", dispatch["id"]).eq("status", "pending").execute()
        # Update request status to assigned
        client.table("requests").update({
            "status": "assigned",
            "assigned_volunteer_id": dispatch["volunteer_id"],
        }).eq("id", req_id).execute()
        logger.info(f"✅ Volunteer {volunteer_phone} ACCEPTED request {req_id}")

    elif reply_upper in ("NO", "N", "SKIP"):
        client.table("dispatch_log").update({"status": "declined"}).eq("id", dispatch["id"]).execute()
        logger.info(f"❌ Volunteer {volunteer_phone} DECLINED request {req_id}")

        # Check if all dispatched volunteers declined
        all_dispatches = client.table("dispatch_log").select("*").eq("request_id", req_id).execute().data or []
        all_declined = all(d["status"] == "declined" for d in all_dispatches)
        if all_declined:
            _escalate_admin(client, req_id, "All volunteers declined")


def sos_broadcast(request_id: str, request_lat: float, request_lon: float, summary: str):
    """
    Level-5 emergency: broadcast to ALL volunteers within 15km simultaneously.
    First to reply YES gets assigned.
    """
    client = create_client(settings.supabase_url, settings.supabase_key)
    volunteers = find_top_volunteers(request_lat, request_lon, "rescue", max_km=15.0, top_n=50)

    if not volunteers:
        _escalate_admin(client, request_id, "SOS: No volunteers within 15km")
        return

    for vol in volunteers:
        phone = vol.get("phone")
        if not phone:
            continue
        dist = vol["distance_km"]
        eta = vol["eta_min"]
        msg_sid = dispatch_volunteer_whatsapp(phone, f"🆘 SOS BROADCAST: {summary}", dist, eta, request_id)
        client.table("dispatch_log").insert({
            "request_id": request_id,
            "volunteer_id": vol["id"],
            "volunteer_phone": phone,
            "distance_km": dist,
            "eta_min": eta,
            "queue_position": 0,
            "message_sid": msg_sid,
            "status": "pending",
            "is_sos": True,
        }).execute()

    logger.info(f"🆘 SOS Broadcast sent to {len(volunteers)} volunteers for request {request_id}")


def _escalate_admin(client, request_id: str, reason: str):
    """Mark request as escalated and log the reason."""
    client.table("requests").update({"status": "escalated"}).eq("id", request_id).execute()
    client.table("audit_log").insert({
        "request_id": request_id,
        "event": "escalation",
        "details": reason,
    }).execute()
    logger.warning(f"🚨 ESCALATED request {request_id}: {reason}")
