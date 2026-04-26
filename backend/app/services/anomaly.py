"""Anomaly detection on engagement time series."""
from collections import defaultdict
import statistics


def detect_anomalies(posts):
    """Detect spikes in hourly engagement using z-score."""
    if not posts:
        return {"timeline": [], "anomalies": []}
    bucket = defaultdict(lambda: {"likes": 0, "rts": 0, "n": 0})
    for p in posts:
        if not isinstance(p, dict):
            continue
        h = (p.get("created_at") or "")[:13]
        if not h:
            continue
        b = bucket[h]
        b["likes"] += p.get("likes", 0)
        b["rts"] += p.get("retweets", 0)
        b["n"] += 1
    rows = sorted(bucket.items())
    series = []
    engagement = []
    for h, v in rows:
        eng = v["likes"] + v["rts"] * 2
        series.append({"hour": h, "engagement": eng, "posts": v["n"]})
        engagement.append(eng)
    if len(engagement) < 3:
        return {"timeline": series, "anomalies": []}
    mu = statistics.mean(engagement)
    sd = statistics.pstdev(engagement) or 1
    anomalies = []
    for s in series:
        z = (s["engagement"] - mu) / sd
        s["z"] = round(z, 2)
        if abs(z) >= 1.8:
            anomalies.append({**s, "type": "spike" if z > 0 else "drop"})
    return {"timeline": series, "anomalies": anomalies, "mean": round(mu, 2), "std": round(sd, 2)}
