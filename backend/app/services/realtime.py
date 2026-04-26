"""Real-time monitoring + alert detection."""
from app.services.apify import fetch_realtime
from app.services.sentiment import polarity


def monitor_once(keyword: str, n: int = 6):
    posts = fetch_realtime(keyword, n)
    alerts = []
    for p in posts:
        pol = polarity(p["text"])
        p["polarity"] = round(pol, 3)
        if pol < -0.3:
            alerts.append({"level": "warning", "text": p["text"], "polarity": pol})
    return {"latest": posts, "alerts": alerts}

