
from textblob import TextBlob
from collections import Counter


def _text(p):
    if isinstance(p, dict):
        return p.get("text", "")
    return str(p)


def analyze(text: str):
    p = TextBlob(text).sentiment.polarity
    if p > 0.05:
        return "Positive"
    if p < -0.05:
        return "Negative"
    return "Neutral"


def polarity(text: str) -> float:
    return float(TextBlob(text).sentiment.polarity)


def analyze_bulk(posts):
    return [analyze(_text(p)) for p in posts]


def annotate(posts):
    """Return posts list with sentiment + polarity attached."""
    out = []
    for p in posts:
        t = _text(p)
        pol = polarity(t)
        label = "Positive" if pol > 0.05 else "Negative" if pol < -0.05 else "Neutral"
        if isinstance(p, dict):
            out.append({**p, "sentiment": label, "polarity": round(pol, 3)})
        else:
            out.append({"text": t, "sentiment": label, "polarity": round(pol, 3)})
    return out


def distribution(labels):
    c = Counter(labels)
    total = sum(c.values()) or 1
    return {k: round(v * 100 / total, 2) for k, v in c.items()}


def timeline(posts):
    """Group by day -> avg polarity + counts."""
    buckets = {}
    for p in posts:
        if not isinstance(p, dict):
            continue
        day = (p.get("created_at") or "")[:10]
        if not day:
            continue
        b = buckets.setdefault(day, {"date": day, "pos": 0, "neg": 0, "neu": 0, "score": 0.0, "n": 0})
        pol = polarity(p.get("text", ""))
        b["score"] += pol
        b["n"] += 1
        if pol > 0.05:
            b["pos"] += 1
        elif pol < -0.05:
            b["neg"] += 1
        else:
            b["neu"] += 1
    out = []
    for b in buckets.values():
        b["avg"] = round(b["score"] / b["n"], 3) if b["n"] else 0
        out.append(b)
    return sorted(out, key=lambda x: x["date"])
