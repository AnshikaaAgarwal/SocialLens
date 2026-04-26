
from fastapi import APIRouter, Depends, HTTPException, Body
from fastapi.responses import HTMLResponse, Response

from app import db
from app.auth import current_user, make_token
from app.services.apify import fetch_posts, derive_edges
from app.services.sentiment import analyze_bulk, distribution, annotate, timeline
from app.services.trends import get_trends, keyword_cloud, hourly_volume
from app.services.network import network_analysis
from app.services.recommendation import recommend, recommend_content
from app.services.fake_news import predict_fake, scan_posts
from app.services.segmentation import segment_users, segment_from_posts
from app.services.ads import ad_metrics
from app.services.influencer import top_influencers
from app.services.realtime import monitor_once
from app.services.competitor import compare
from app.services.prediction import predict_engagement, feature_importance
from app.services.anomaly import detect_anomalies
from app.services.chatbot import answer as chatbot_answer
from app.services.reports import build_html, build_pdf

router = APIRouter()


# --------- Auth ----------
@router.post("/auth/register")
def register(data: dict = Body(...)):
    email = (data.get("email") or "").strip().lower()
    name = data.get("name") or email.split("@")[0]
    password = data.get("password") or ""
    if not email or not password:
        raise HTTPException(400, "email and password required")
    user = db.create_user(email, name, password)
    if not user:
        raise HTTPException(400, "email already registered")
    return {"token": make_token(user), "user": user}


@router.post("/auth/login")
def login(data: dict = Body(...)):
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    user = db.verify_user(email, password)
    if not user:
        raise HTTPException(401, "invalid credentials")
    return {"token": make_token(user), "user": user}


@router.get("/auth/me")
def me(user: dict = Depends(current_user)):
    return user


# --------- Cases ----------
@router.post("/cases")
def create_case(data: dict = Body(...), user: dict = Depends(current_user)):
    return db.create_case(user["id"], data)


@router.get("/cases")
def list_cases(user: dict = Depends(current_user)):
    return db.list_cases(user["id"])


@router.get("/cases/{cid}")
def get_case(cid: int, user: dict = Depends(current_user)):
    c = db.get_case(cid)
    if not c or c["user_id"] != user["id"]:
        raise HTTPException(404, "not found")
    c["analyses"] = db.latest_analyses(cid)
    return c


@router.delete("/cases/{cid}")
def del_case(cid: int, user: dict = Depends(current_user)):
    db.delete_case(cid, user["id"])
    return {"ok": True}


# --------- Data fetch ----------
@router.get("/fetch")
def fetch(keyword: str, limit: int = 60):
    posts = fetch_posts(keyword, limit)
    return {"posts": posts}


@router.post("/cases/{cid}/fetch")
def case_fetch(cid: int, data: dict = Body(default={}), user: dict = Depends(current_user)):
    c = db.get_case(cid)
    if not c or c["user_id"] != user["id"]:
        raise HTTPException(404, "not found")
    keyword = (data.get("keyword") or c.get("keyword") or "").strip() or "tesla"
    limit = int(data.get("limit") or 60)
    posts = fetch_posts(keyword, limit)
    db.save_analysis(cid, "posts", {"posts": posts, "keyword": keyword})
    return {"posts": posts, "keyword": keyword}


# --------- Modules (stateless) ----------
@router.post("/sentiment")
def sentiment(data: dict = Body(...)):
    posts = data.get("posts", [])
    sents = analyze_bulk(posts)
    return {
        "sentiments": sents,
        "distribution": distribution(sents),
        "annotated": annotate(posts),
        "timeline": timeline(posts),
    }


@router.post("/trends")
def trends(data: dict = Body(...)):
    posts = data.get("posts", [])
    return {
        "trends": get_trends(posts),
        "cloud": keyword_cloud(posts),
        "volume": hourly_volume(posts),
    }


@router.post("/network")
def network(data: dict = Body(...)):
    edges = data.get("edges") or []
    if not edges and data.get("posts"):
        edges = derive_edges(data["posts"])
    return network_analysis(edges)


@router.post("/recommend")
def recommend_api(data: dict = Body(...)):
    if data.get("posts") is not None:
        return {"recommendations": recommend_content(data["posts"], data.get("query", ""))}
    return {"recommendations": recommend(data.get("user_vec", []), data.get("all_vecs", []))}


@router.post("/fake-news")
def fake_news_api(data: dict = Body(...)):
    if data.get("posts") is not None:
        return scan_posts(data["posts"])
    return predict_fake(data.get("text", ""))


@router.post("/segment")
def segment_api(data: dict = Body(...)):
    if data.get("posts") is not None:
        return segment_from_posts(data["posts"], int(data.get("k", 3)))
    return segment_users(data.get("users", []), int(data.get("k", 3)))


@router.post("/ads")
def ads_api(data: dict = Body(...)):
    return ad_metrics(**data)


@router.post("/influencers")
def influencers_api(data: dict = Body(...)):
    edges = data.get("edges") or []
    if not edges and data.get("posts"):
        edges = derive_edges(data["posts"])
    return {"top": top_influencers(edges)}


@router.get("/realtime")
def realtime(keyword: str):
    return monitor_once(keyword)


@router.post("/competitor")
def competitor_api(data: dict = Body(...)):
    return compare(data.get("a", {}), data.get("b", {}))


@router.post("/predict")
def predict_api(data: dict = Body(...)):
    res = predict_engagement(data.get("features", []))
    res["feature_importance"] = feature_importance()
    return res


@router.post("/anomaly")
def anomaly_api(data: dict = Body(...)):
    return detect_anomalies(data.get("posts", []))


# --------- Case-aware analyze (computes all + saves snapshot) ----------
@router.post("/cases/{cid}/analyze")
def analyze_case(cid: int, user: dict = Depends(current_user)):
    c = db.get_case(cid)
    if not c or c["user_id"] != user["id"]:
        raise HTTPException(404, "not found")
    posts = fetch_posts(c.get("keyword") or "tesla", 60)
    sents = analyze_bulk(posts)
    dist = distribution(sents)
    edges = derive_edges(posts)
    netres = network_analysis(edges)
    influ = top_influencers(edges)
    trnds = get_trends(posts)
    fake = scan_posts(posts)
    ano = detect_anomalies(posts)

    snap = {
        "posts": posts,
        "sentiment": dist,
        "trends": trnds,
        "network": netres,
        "influencers": influ,
        "fake": fake,
        "anomalies": ano,
        "timeline": timeline(posts),
    }
    db.save_analysis(cid, "snapshot", snap)
    return snap


@router.get("/cases/{cid}/snapshot")
def case_snapshot(cid: int, user: dict = Depends(current_user)):
    c = db.get_case(cid)
    if not c or c["user_id"] != user["id"]:
        raise HTTPException(404, "not found")
    a = db.latest_analyses(cid)
    return a.get("snapshot", {}).get("payload", {})


# --------- Chatbot ----------
@router.post("/cases/{cid}/chat")
def chat(cid: int, data: dict = Body(...), user: dict = Depends(current_user)):
    c = db.get_case(cid)
    if not c or c["user_id"] != user["id"]:
        raise HTTPException(404, "not found")
    snap = db.latest_analyses(cid).get("snapshot", {}).get("payload", {})
    return {"answer": chatbot_answer(data.get("question", ""), snap)}


# --------- Reports ----------
@router.get("/cases/{cid}/report.html", response_class=HTMLResponse)
def report_html(cid: int, user: dict = Depends(current_user)):
    c = db.get_case(cid)
    if not c or c["user_id"] != user["id"]:
        raise HTTPException(404, "not found")
    snap = db.latest_analyses(cid).get("snapshot", {}).get("payload", {})
    return HTMLResponse(build_html(c, snap))


@router.get("/cases/{cid}/report.pdf")
def report_pdf(cid: int, user: dict = Depends(current_user)):
    c = db.get_case(cid)
    if not c or c["user_id"] != user["id"]:
        raise HTTPException(404, "not found")
    snap = db.latest_analyses(cid).get("snapshot", {}).get("payload", {})
    pdf = build_pdf(c, snap)
    name = (c.get("name") or "report").replace(" ", "_")
    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{name}.pdf"'},
    )

