"""JWT auth helpers."""
import os
import time
import jwt
from fastapi import Header, HTTPException, status

SECRET = os.getenv("SMA_SECRET", "sma-dev-secret-change-me")
ALGO = "HS256"
TTL = 60 * 60 * 24 * 7  # 7 days


def make_token(user: dict) -> str:
    payload = {
        "sub": str(user["id"]),
        "email": user["email"],
        "name": user.get("name", ""),
        "iat": int(time.time()),
        "exp": int(time.time()) + TTL,
    }
    return jwt.encode(payload, SECRET, algorithm=ALGO)


def decode_token(token: str) -> dict:
    return jwt.decode(token, SECRET, algorithms=[ALGO])


def current_user(authorization: str = Header(default="")) -> dict:
    if not authorization.lower().startswith("bearer "):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Missing bearer token")
    token = authorization.split(" ", 1)[1].strip()
    try:
        payload = decode_token(token)
    except jwt.PyJWTError:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid token")
    return {"id": int(payload["sub"]), "email": payload["email"], "name": payload.get("name", "")}
