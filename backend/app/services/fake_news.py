"""Lightweight fake-news classifier (demo)."""
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

_vec = TfidfVectorizer(ngram_range=(1, 2))
_clf = LogisticRegression(max_iter=500)
_trained = False


_FAKE = [
    "breaking unbelievable miracle cure doctors hate this",
    "shocking conspiracy revealed government hides truth",
    "you wont believe what happened next click here",
    "secret plan exposed by anonymous insider",
    "miracle weight loss in 3 days no diet",
    "celebrity dies hoax viral message forwarded",
    "aliens spotted near city officials silent",
]
_REAL = [
    "official report confirms quarterly results",
    "peer reviewed study published in nature",
    "central bank raises interest rates by 25 bps",
    "company announces product launch on tuesday",
    "research team publishes findings in journal",
    "press release issued regarding policy change",
    "spokesperson confirms details to reuters",
]


def _ensure_trained():
    global _trained
    if _trained:
        return
    texts = _FAKE + _REAL
    labels = [1] * len(_FAKE) + [0] * len(_REAL)
    X = _vec.fit_transform(texts)
    _clf.fit(X, labels)
    _trained = True


def predict_fake(text: str):
    _ensure_trained()
    X = _vec.transform([text or ""])
    proba = float(_clf.predict_proba(X)[0][1])
    label = "Fake" if proba > 0.5 else "Real"
    return {"label": label, "fake_probability": round(proba, 3)}


def scan_posts(posts):
    out = []
    for p in posts:
        t = p.get("text", "") if isinstance(p, dict) else str(p)
        r = predict_fake(t)
        item = {"text": t, **r}
        if isinstance(p, dict):
            item["author"] = p.get("author", "")
            item["id"] = p.get("id", "")
        out.append(item)
    fake = [x for x in out if x["label"] == "Fake"]
    return {
        "items": out,
        "summary": {
            "total": len(out),
            "fake": len(fake),
            "real": len(out) - len(fake),
            "fake_pct": round(100 * len(fake) / len(out), 2) if out else 0,
        },
    }
