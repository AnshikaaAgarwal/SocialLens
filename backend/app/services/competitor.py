def compare(a: dict, b: dict):
    keys = ["engagement", "followers", "sentiment", "growth", "reach"]
    series = []
    for k in keys:
        av = float(a.get(k, 0) or 0)
        bv = float(b.get(k, 0) or 0)
        series.append({"metric": k, a.get("name", "A"): av, b.get("name", "B"): bv})
    diffs = {f"{k}_diff": float(a.get(k, 0) or 0) - float(b.get(k, 0) or 0) for k in keys}
    winner = a.get("name", "A") if sum(float(a.get(k, 0) or 0) for k in keys) >= sum(float(b.get(k, 0) or 0) for k in keys) else b.get("name", "B")
    return {"series": series, "diffs": diffs, "winner": winner}

