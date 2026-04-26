from sklearn.cluster import KMeans
from collections import Counter
import numpy as np


def segment_users(data, k: int = 3):
    """Cluster users by feature vectors. Returns labels + cluster summary."""
    if not data:
        return {"labels": [], "clusters": [], "points": []}
    X = np.array(data, dtype=float)
    k = min(max(1, k), len(X))
    km = KMeans(n_clusters=k, n_init=10, random_state=42)
    labels = km.fit_predict(X).tolist()
    counts = Counter(labels)
    clusters = []
    for ci in range(k):
        clusters.append(
            {
                "cluster": ci,
                "size": counts.get(ci, 0),
                "centroid": [round(float(x), 3) for x in km.cluster_centers_[ci].tolist()],
            }
        )
    points = [
        {"x": float(X[i][0]), "y": float(X[i][1] if X.shape[1] > 1 else 0), "cluster": labels[i]}
        for i in range(len(X))
    ]
    return {"labels": labels, "clusters": clusters, "points": points}


def segment_from_posts(posts, k: int = 3):
    """Build feature vectors from posts (engagement, reach proxy)."""
    by_user = {}
    for p in posts:
        if not isinstance(p, dict):
            continue
        u = p.get("author", "?")
        a = by_user.setdefault(u, {"posts": 0, "likes": 0, "rts": 0, "replies": 0})
        a["posts"] += 1
        a["likes"] += p.get("likes", 0)
        a["rts"] += p.get("retweets", 0)
        a["replies"] += p.get("replies", 0)
    users = list(by_user.keys())
    feats = [[v["posts"], v["likes"], v["rts"]] for v in by_user.values()]
    res = segment_users(feats, k)
    res["users"] = [
        {"user": users[i], "posts": feats[i][0], "likes": feats[i][1], "rts": feats[i][2], "cluster": res["labels"][i]}
        for i in range(len(users))
    ]
    return res
