"""Content-based recommender using TF-IDF on post text."""
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np


def _text(p):
    return p.get("text", "") if isinstance(p, dict) else str(p)


def recommend(user_vec, all_vecs):
    if not user_vec or not all_vecs:
        return []
    A = np.array(all_vecs)
    u = np.array(user_vec).reshape(1, -1)
    sims = cosine_similarity(u, A)[0]
    idx = sims.argsort()[-5:][::-1]
    return idx.tolist()


def recommend_content(posts, query: str = "", top_n: int = 5):
    if not posts:
        return []
    texts = [_text(p) for p in posts]
    vec = TfidfVectorizer(stop_words="english", max_features=2000)
    X = vec.fit_transform(texts)
    if query.strip():
        q = vec.transform([query])
        sims = cosine_similarity(q, X)[0]
    else:
        # use most engaging post as seed
        likes = np.array([p.get("likes", 0) if isinstance(p, dict) else 0 for p in posts])
        seed = int(np.argmax(likes)) if likes.size else 0
        sims = cosine_similarity(X[seed], X)[0]
    order = sims.argsort()[::-1]
    out = []
    for idx in order:
        if len(out) >= top_n:
            break
        p = posts[idx]
        out.append(
            {
                "id": p.get("id") if isinstance(p, dict) else str(idx),
                "text": _text(p),
                "score": round(float(sims[idx]), 4),
                "author": p.get("author", "") if isinstance(p, dict) else "",
                "likes": p.get("likes", 0) if isinstance(p, dict) else 0,
            }
        )
    return out

