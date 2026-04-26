def ad_metrics(clicks=0, impressions=0, revenue=0, cost=0, conversions=0, **_):
    clicks = float(clicks or 0)
    impressions = float(impressions or 0)
    revenue = float(revenue or 0)
    cost = float(cost or 0)
    conversions = float(conversions or 0)

    ctr = clicks / impressions if impressions else 0
    cpc = cost / clicks if clicks else 0
    cvr = conversions / clicks if clicks else 0
    cpa = cost / conversions if conversions else 0
    roi = (revenue - cost) / cost if cost else 0
    rpc = revenue / clicks if clicks else 0

    # Simple recommendation
    rec = []
    if ctr < 0.01:
        rec.append("CTR is low - improve ad creative or targeting.")
    if cvr < 0.02:
        rec.append("Conversion rate is low - optimize landing page.")
    if roi < 0:
        rec.append("Negative ROI - pause campaign or rebid.")
    if not rec:
        rec.append("Campaign is healthy. Consider scaling budget.")

    return {
        "kpis": {
            "CTR": round(ctr, 4),
            "CPC": round(cpc, 2),
            "CVR": round(cvr, 4),
            "CPA": round(cpa, 2),
            "ROI": round(roi, 4),
            "RPC": round(rpc, 2),
        },
        "recommendations": rec,
        "funnel": [
            {"stage": "Impressions", "value": int(impressions)},
            {"stage": "Clicks", "value": int(clicks)},
            {"stage": "Conversions", "value": int(conversions)},
        ],
    }

