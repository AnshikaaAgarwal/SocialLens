import re
from collections import Counter

_STOP = set(
    """a an the and or but if then so to of in on for with at from by is are was were be been being this that those these it its as i you we they he she them us our your my their""".split()
)


def _text(p):
    return p.get("text", "") if isinstance(p, dict) else str(p)


def get_trends(posts, top_n: int = 12):
    tags = []
    for p in posts:
        tags += [t.lower() for t in re.findall(r"#\w+", _text(p))]
    return Counter(tags).most_common(top_n)


def keyword_cloud(posts, top_n: int = 25):
    words = []
    for p in posts:
        for w in re.findall(r"[A-Za-z]{3,}", _text(p).lower()):
            if w not in _STOP:
                words.append(w)
    return Counter(words).most_common(top_n)


def hourly_volume(posts):
    buckets = Counter()
    for p in posts:
        if isinstance(p, dict):
            day = (p.get("created_at") or "")[:13]  # YYYY-MM-DDTHH
            if day:
                buckets[day] += 1
    return [{"hour": k, "count": v} for k, v in sorted(buckets.items())]

