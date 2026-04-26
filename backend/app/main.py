
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import router
from app.db import init as init_db

app = FastAPI(title="SocialLens API", version="2.0")

# CORS – comma-separated origins in env, or "*" for dev.
_origins_env = os.getenv("ALLOW_ORIGINS", "*").strip()
_origins = [o.strip() for o in _origins_env.split(",") if o.strip()] or ["*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_credentials=False if _origins == ["*"] else True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def _startup():
    init_db()


app.include_router(router)


@app.get("/")
def home():
    return {"message": "SocialLens API running", "version": "2.0"}

