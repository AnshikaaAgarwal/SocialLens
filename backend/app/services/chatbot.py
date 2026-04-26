"""Rule-based analytics chatbot.

Answers questions over an in-memory snapshot of analyses for a case.
"""
import re
from collections import Counter


def answer(question: str, ctx: dict) -> str:
    q = (question or "").lower().strip()
    if not q:
        return "Ask me about sentiment, top hashtags, influencers, anomalies, or predictions."

    posts = ctx.get("posts") or []
    sentiment = ctx.get("sentiment") or {}
    trends = ctx.get("trends") or []
    influencers = ctx.get("influencers") or []
    anomalies = ctx.get("anomalies") or {}
    fake = ctx.get("fake") or {}

    if "hello" in q or "hi" in q or "hey" in q:
        return "Hi! I can summarize this case. Try: 'top hashtags', 'sentiment', 'who is the top influencer?', 'any anomalies?'"

    if "post" in q and ("how many" in q or "count" in q):
        return f"There are {len(posts)} posts in this case."

    if "sentiment" in q:
        if not sentiment:
            return "Run the Sentiment module first to see distribution."
        parts = ", ".join([f"{k} {v}%" for k, v in sentiment.items()])
        return f"Sentiment distribution: {parts}."

    if "hashtag" in q or "trend" in q or "topic" in q:
        if not trends:
            return "Run the Trends module first."
        top = ", ".join([f"{t[0]} ({t[1]})" for t in trends[:5]])
        return f"Top hashtags: {top}."

    if "influenc" in q or "leader" in q or "top user" in q:
        if not influencers:
            return "Run the Influencer module first."
        names = ", ".join([i["user"] for i in influencers[:3]])
        return f"Top influencers by eigenvector centrality: {names}."

    if "anomal" in q or "spike" in q:
        a = anomalies.get("anomalies") or []
        if not a:
            return "No significant anomalies detected."
        return f"Detected {len(a)} anomalous hour(s). Largest: {a[0]['hour']} (z={a[0]['z']})."

    if "fake" in q or "misinform" in q:
        s = fake.get("summary") or {}
        if not s:
            return "Run the Fake News module first."
        return f"{s.get('fake', 0)} of {s.get('total', 0)} posts flagged as fake ({s.get('fake_pct', 0)}%)."

    if "summary" in q or "overview" in q or "report" in q:
        bits = [f"Posts: {len(posts)}"]
        if sentiment:
            bits.append("Sentiment: " + ", ".join(f"{k} {v}%" for k, v in sentiment.items()))
        if trends:
            bits.append("Top tag: " + str(trends[0][0]))
        if influencers:
            bits.append("Top influencer: " + influencers[0]["user"])
        return " | ".join(bits)

    # word frequency fallback
    m = re.search(r"how often (?:is|does)\s+(\w+)", q)
    if m:
        word = m.group(1)
        c = Counter()
        for p in posts:
            t = p.get("text", "") if isinstance(p, dict) else str(p)
            c[word] += len(re.findall(rf"\b{re.escape(word)}\b", t.lower()))
        return f"'{word}' appears {c[word]} times across the posts."

    return "I can answer about: posts count, sentiment, hashtags, influencers, anomalies, fake news, or a summary."
