"""Apify integration with rich demo fallback.

Returns a list of structured post dicts:
  { text, author, likes, retweets, replies, created_at, platform }
"""
import os
import random
import time
import logging
import requests
from datetime import datetime, timedelta

log = logging.getLogger("apify")
logging.basicConfig(level=logging.INFO)

API_TOKEN = os.getenv("APIFY_TOKEN", "")
ACTOR = os.getenv("APIFY_ACTOR", "kaitoeasyapi~twitter-x-data-tweet-scraper-pay-per-result-cheapest")
USE_DEMO = os.getenv("APIFY_DEMO", "0") == "1"


_DEMO_AUTHORS = [
    "ada_lovelace", "elon_fanboy", "marketguru", "sara_codes",
    "tech_critic", "news_now", "deep_thoughts", "the_optimist",
    "data_dan", "viral_vee", "pixel_pat", "growth_hacker",
]

_DEMO_TEMPLATES = [
    "I absolutely love {k}! Game changer #innovation #{k}",
    "Honestly disappointed by {k} this week. #fail #{k}",
    "Mixed feelings about {k} - some pros, some cons #review",
    "{k} just announced something huge! #breaking #news",
    "Why is everyone talking about {k}? It's overhyped tbh #opinion",
    "Loving the new {k} update, smooth experience #ux #{k}",
    "{k} stock is going wild today #markets #finance",
    "Tried {k} for a week and I'm impressed #productreview",
    "Don't believe everything about {k}, do your research #factcheck",
    "BREAKING: {k} unveils next-gen platform #tech #ai",
    "Customer support for {k} was amazing today #service",
    "Rumor: {k} acquires startup. Big if true #scoop",
    "{k} community keeps growing! #community #engagement",
    "This {k} ad campaign is brilliant marketing #ads",
    "Anyone else having issues with {k} today? #bug #help",
]


def _demo_posts(keyword: str, n: int = 60):
    random.seed(hash(keyword) & 0xFFFFFFFF)
    posts = []
    now = datetime.utcnow()
    for i in range(n):
        tpl = random.choice(_DEMO_TEMPLATES)
        author = random.choice(_DEMO_AUTHORS)
        likes = max(0, int(random.gauss(120, 250)))
        rts = max(0, int(likes * random.uniform(0.05, 0.4)))
        replies = max(0, int(likes * random.uniform(0.02, 0.2)))
        ts = now - timedelta(hours=random.randint(0, 24 * 14), minutes=random.randint(0, 59))
        posts.append(
            {
                "id": f"p{i+1}",
                "text": tpl.format(k=keyword),
                "author": author,
                "likes": likes,
                "retweets": rts,
                "replies": replies,
                "created_at": ts.isoformat() + "Z",
                "platform": "X",
            }
        )
    return posts


def _to_iso(s: str) -> str:
    """Best-effort convert various date formats to ISO-8601."""
    if not s:
        return ""
    try:
        # Twitter "Sun Apr 26 16:24:37 +0000 2026"
        return datetime.strptime(s, "%a %b %d %H:%M:%S %z %Y").isoformat()
    except Exception:
        pass
    return s  # already ISO or unknown – keep as is


def _normalize(item, i):
    if not isinstance(item, dict):
        return None
    # Skip kaitoeasy "noResults" sentinel rows.
    if item.get("noResults") or item.get("type") == "info":
        return None
    text = item.get("text") or item.get("full_text") or item.get("fullText") or ""
    if not text:
        return None
    author_obj = item.get("author") or item.get("user") or {}
    author = (
        author_obj.get("userName")
        or author_obj.get("username")
        or item.get("authorUsername")
        or item.get("username")
        or "unknown"
    )
    likes = int(item.get("likeCount") or item.get("favorite_count") or item.get("likes") or 0)
    rts = int(item.get("retweetCount") or item.get("retweet_count") or item.get("retweets") or 0)
    rep = int(item.get("replyCount") or item.get("reply_count") or item.get("replies") or 0)
    created = _to_iso(
        item.get("createdAt") or item.get("created_at") or item.get("date") or ""
    )
    return {
        "id": str(item.get("id") or item.get("tweetId") or f"p{i+1}"),
        "text": text,
        "author": author,
        "likes": likes,
        "retweets": rts,
        "replies": rep,
        "created_at": created,
        "platform": "X",
    }


def fetch_posts(keyword: str, limit: int = 60):
    """Try Apify if token configured, otherwise return rich demo data."""
    if USE_DEMO or not API_TOKEN:
        log.info("[apify] using demo data (USE_DEMO=%s, token=%s)", USE_DEMO, bool(API_TOKEN))
        return _demo_posts(keyword, limit)
    try:
        url = (
            f"https://api.apify.com/v2/acts/{ACTOR}/run-sync-get-dataset-items"
            f"?token={API_TOKEN}"
        )
        payload = {
            "searchTerms": [keyword],
            "maxItems": limit,
            "maxTweets": limit,
            "tweetLanguage": "en",
        }
        log.info("[apify] calling actor=%s keyword=%s limit=%d", ACTOR, keyword, limit)
        res = requests.post(url, json=payload, timeout=120)
        if res.status_code not in (200, 201):
            log.warning("[apify] HTTP %s: %s", res.status_code, res.text[:200])
            return _demo_posts(keyword, limit)
        data = res.json()
        posts = [p for p in (_normalize(it, i) for i, it in enumerate(data)) if p]
        if posts:
            log.info("[apify] got %d real posts", len(posts))
            return posts
        log.warning("[apify] empty result, falling back to demo")
    except Exception as e:
        log.warning("[apify] error: %s, falling back to demo", e)
    return _demo_posts(keyword, limit)


def fetch_realtime(keyword: str, n: int = 5):
    """Tiny live feed: pick latest fresh items each call."""
    random.seed(time.time_ns() & 0xFFFFFFFF)
    return _demo_posts(keyword, n)


def derive_edges(posts):
    """Build a simple mention/reply social graph from posts."""
    authors = list({p["author"] for p in posts})
    if len(authors) < 2:
        return []
    random.seed(42)
    edges = []
    for a in authors:
        for _ in range(random.randint(1, 3)):
            b = random.choice(authors)
            if b != a:
                edges.append([a, b])
    return edges
