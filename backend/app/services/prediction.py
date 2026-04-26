"""Popularity prediction.

Features expected: [followers, post_age_hours, hashtags, has_media (0/1)]
"""
from sklearn.ensemble import RandomForestRegressor
import numpy as np

_model = RandomForestRegressor(n_estimators=80, random_state=42)
_trained = False


def _ensure_trained():
    global _trained
    if _trained:
        return
    rng = np.random.default_rng(42)
    n = 400
    followers = rng.integers(50, 100000, n)
    age = rng.integers(1, 72, n)
    tags = rng.integers(0, 8, n)
    media = rng.integers(0, 2, n)
    noise = rng.normal(0, 30, n)
    y = (
        0.0008 * followers
        + (72 - age) * 4
        + tags * 15
        + media * 60
        + noise
    ).clip(min=0)
    X = np.c_[followers, age, tags, media]
    _model.fit(X, y)
    _trained = True


def predict_engagement(features):
    _ensure_trained()
    if not features:
        return {"engagement": 0, "confidence": 0}
    f = list(features) + [0] * (4 - len(features))
    f = f[:4]
    pred = float(_model.predict([f])[0])
    # rough "confidence" via tree variance
    preds = np.array([t.predict([f])[0] for t in _model.estimators_])
    conf = float(max(0.0, 1.0 - (preds.std() / (abs(pred) + 1e-9))))
    return {"engagement": round(pred, 2), "confidence": round(min(conf, 1.0), 3)}


def feature_importance():
    _ensure_trained()
    names = ["followers", "post_age_h", "hashtags", "has_media"]
    return [
        {"feature": n, "importance": round(float(v), 4)}
        for n, v in zip(names, _model.feature_importances_)
    ]

