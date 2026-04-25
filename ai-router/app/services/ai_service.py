import httpx

def extract_place(text: str):
    keywords = ["near", "in", "at"]
    words = text.lower().split()

    for i, word in enumerate(words):
        if word in keywords and i + 1 < len(words):
            return words[i + 1]

    return None


async def geocode_location(place: str):
    url = "https://nominatim.openstreetmap.org/search"
    # Added User-Agent as Nominatim requires it
    headers = {"User-Agent": "ImpactLens/1.0"}
    params = {
        "q": f"{place}, Bangalore, India",
        "format": "json",
        "limit": 1
    }

    try:
        async with httpx.AsyncClient() as client:
            res = await client.get(url, params=params, headers=headers)
            data = res.json()

            if data:
                return float(data[0]["lat"]), float(data[0]["lon"])
    except Exception:
        pass

    return None


async def parse_request_with_ai(text, media_url=None, media_type=None):
    place = extract_place(text)

    coords = None
    if place:
        coords = await geocode_location(place)

    if coords:
        lat, lon = coords
    else:
        lat, lon = 12.9716, 77.5946  # fallback Bangalore

    urgency = classify_urgency(text)

    print(f"📍 Place: {place}")
    print(f"📍 Coordinates: {lat}, {lon}")
    print(f"🔥 Urgency detected: {urgency}")

    return {
        "summary": text[:80],
        "urgency": urgency,
        "latitude": lat,
        "longitude": lon
    }

def classify_urgency(text: str):
    t = text.lower()

    if any(word in t for word in ["collapse", "trapped", "rescue", "immediate", "critical", "emergency"]):
        return 5  # CRITICAL

    elif any(word in t for word in ["urgent", "severe", "no food", "no water", "injured"]):
        return 4  # HIGH

    elif any(word in t for word in ["need", "required", "assistance"]):
        return 3  # MEDIUM

    elif any(word in t for word in ["request", "volunteer", "help later"]):
        return 2  # LOW

    else:
        return 1  # MINIMAL

