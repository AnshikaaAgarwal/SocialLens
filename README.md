# SocialLens — Social Media Analytics Suite

A full-stack analytics dashboard that ingests social-media posts (real Apify
data or rich demo) and runs **13 analytical modules** on top of them: sentiment,
trends, network, communities, recommendations, fake-news detection, user
segmentation, ads optimization, influencer ranking, real-time monitoring,
competitor analysis, popularity prediction, and an AI insights chatbot.

## Tech stack

| Layer | Tech |
|---|---|
| Frontend | React 18, React Router, Recharts, lucide-react, **Tailwind CSS** |
| Backend | FastAPI, scikit-learn, NetworkX, TextBlob, ReportLab |
| Storage | SQLite (file-based) |
| Auth | JWT (PyJWT) |
| Data source | Apify Twitter/X actors (with demo fallback) |

---

## Local development

### Prerequisites
- Python ≥ 3.10
- Node.js ≥ 18

### 1. Backend

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API docs: <http://127.0.0.1:8000/docs>

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm start
```

Open <http://localhost:3000>, register an account, create a case, hit
**Run Analysis**.

### Env vars (optional)

Copy the example files and tweak as needed:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

| Var | Purpose |
|---|---|
| `APIFY_TOKEN` | Real Apify token (default works for demo) |
| `APIFY_ACTOR` | Twitter/X scraper actor on Apify |
| `APIFY_DEMO=1` | Force demo data, skip Apify |
| `SMA_SECRET` | JWT signing secret (32+ chars in prod) |
| `ALLOW_ORIGINS` | CSV of allowed CORS origins |
| `SMA_DB_PATH` | Where to store the SQLite file |
| `REACT_APP_API_URL` | Backend base URL the frontend calls |

---

## Architecture

```
frontend (React + Tailwind)        backend (FastAPI)            external
─────────────────────────         ─────────────────────         ─────────
Login / Cases UI ───▶ JWT ───▶ /auth /cases                     Apify
Module pages    ───▶ axios ──▶ /sentiment /trends /network ─▶  Twitter/X
                              /fake-news /segment /ads /predict
                              /influencers /realtime /competitor
                              /anomaly /chat
                              /report.pdf  /report.html
                                    │
                                    ▼
                             SQLite (users, cases, analyses)
```

Each module lives in `backend/app/services/<module>.py`. Heavy ML / NLP runs
synchronously inside FastAPI route handlers; results are persisted as JSON in
the `analyses` table so the frontend has a single snapshot to render every
dashboard.

---

## Deployment (free tier)

### A. Frontend → Vercel

1. Push the repo to GitHub.
2. <https://vercel.com> → **Add New → Project** → import the repo.
3. Set **Root Directory** = `frontend`. Framework auto-detects (CRA).
4. Add env var:
   - `REACT_APP_API_URL` = `https://<your-render-url>.onrender.com`
5. Deploy. You get `https://<project>.vercel.app`.

### B. Backend → Render

1. <https://render.com> → **New → Web Service** → connect the repo.
2. **Root Directory** = `backend`.
3. **Build command**: `pip install -r requirements.txt`
4. **Start command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. **Plan**: Free.
6. Add env vars:
   - `APIFY_TOKEN` — your Apify token
   - `APIFY_ACTOR` — `kaitoeasyapi~twitter-x-data-tweet-scraper-pay-per-result-cheapest`
   - `SMA_SECRET` — let Render generate a strong value (32+ chars)
   - `ALLOW_ORIGINS` — your Vercel URL (after step A)
   - `SMA_DB_PATH` — `/tmp/sma.db` (free tier; ephemeral) **or** mount a 1 GB
     persistent disk at `/var/data` and set `/var/data/sma.db`.

The repo also ships a `render.yaml` blueprint — you can use **New → Blueprint**
and skip most of the manual config.

### Free-tier caveats

- Render free instances **spin down after ~15 min idle** → first request has a
  ~30 s cold start.
- `SMA_DB_PATH=/tmp/sma.db` is **ephemeral**: redeploys reset users and cases.
  For a portfolio demo this is acceptable; for real users either upgrade to a
  Render persistent disk ($1/mo) or migrate to Postgres (Supabase free tier).

---

## Module reference

| Module | Endpoint | Algorithm |
|---|---|---|
| Sentiment | `POST /sentiment` | TextBlob polarity |
| Trends | `POST /trends` | Hashtag freq + keyword cloud |
| Network | `POST /network` | NetworkX centrality + Louvain communities |
| Recommendation | `POST /recommend` | TF-IDF cosine similarity |
| Fake news | `POST /fake-news` | TF-IDF + Logistic Regression |
| Segmentation | `POST /segment` | KMeans on user features |
| Ads optimization | `POST /ads` | CTR/CVR/ROI heuristics |
| Influencer | `POST /influencers` | Eigenvector centrality |
| Real-time | `GET /realtime` | Live Apify polling + alerts |
| Competitor | `POST /competitor` | Multi-metric radar |
| Prediction | `POST /predict` | Random Forest regressor |
| Anomaly | `POST /anomaly` | Z-score on hourly engagement |
| Chatbot | `POST /cases/{id}/chat` | Rule-based, snapshot-aware |

---

## License

MIT.
