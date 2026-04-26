"""Tiny SQLite layer for users and cases."""
import os
import sqlite3
import json
import hashlib
import time
from contextlib import contextmanager

DB_PATH = os.getenv(
    "SMA_DB_PATH",
    os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "sma.db")),
)
# Ensure parent dir exists (helps with persistent volumes like /var/data).
os.makedirs(os.path.dirname(DB_PATH) or ".", exist_ok=True)


def _hash(pw: str) -> str:
    return hashlib.sha256(pw.encode()).hexdigest()


@contextmanager
def conn():
    c = sqlite3.connect(DB_PATH)
    c.row_factory = sqlite3.Row
    try:
        yield c
        c.commit()
    finally:
        c.close()


def init():
    with conn() as c:
        c.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                name TEXT,
                pw_hash TEXT NOT NULL,
                created_at REAL
            );
            CREATE TABLE IF NOT EXISTS cases (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                name TEXT NOT NULL,
                brand TEXT,
                platform TEXT,
                keyword TEXT,
                api_source TEXT,
                start_date TEXT,
                end_date TEXT,
                description TEXT,
                created_at REAL,
                FOREIGN KEY(user_id) REFERENCES users(id)
            );
            CREATE TABLE IF NOT EXISTS analyses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                case_id INTEGER NOT NULL,
                module TEXT NOT NULL,
                payload TEXT,
                created_at REAL,
                FOREIGN KEY(case_id) REFERENCES cases(id)
            );
            """
        )
        # seed demo user
        cur = c.execute("SELECT id FROM users WHERE email=?", ("demo@sma.io",))
        if not cur.fetchone():
            c.execute(
                "INSERT INTO users(email,name,pw_hash,created_at) VALUES(?,?,?,?)",
                ("demo@sma.io", "Demo Analyst", _hash("demo123"), time.time()),
            )


# ---------- User helpers ----------
def create_user(email: str, name: str, password: str):
    with conn() as c:
        try:
            c.execute(
                "INSERT INTO users(email,name,pw_hash,created_at) VALUES(?,?,?,?)",
                (email, name, _hash(password), time.time()),
            )
        except sqlite3.IntegrityError:
            return None
        row = c.execute("SELECT id,email,name FROM users WHERE email=?", (email,)).fetchone()
        return dict(row)


def verify_user(email: str, password: str):
    with conn() as c:
        row = c.execute(
            "SELECT id,email,name,pw_hash FROM users WHERE email=?", (email,)
        ).fetchone()
        if not row:
            return None
        if row["pw_hash"] != _hash(password):
            return None
        return {"id": row["id"], "email": row["email"], "name": row["name"]}


def get_user(uid: int):
    with conn() as c:
        row = c.execute("SELECT id,email,name FROM users WHERE id=?", (uid,)).fetchone()
        return dict(row) if row else None


# ---------- Case helpers ----------
def create_case(user_id: int, data: dict):
    with conn() as c:
        cur = c.execute(
            """INSERT INTO cases(user_id,name,brand,platform,keyword,api_source,
                start_date,end_date,description,created_at)
               VALUES(?,?,?,?,?,?,?,?,?,?)""",
            (
                user_id,
                data.get("name", "Untitled Case"),
                data.get("brand", ""),
                data.get("platform", "X"),
                data.get("keyword", ""),
                data.get("api_source", ""),
                data.get("start_date", ""),
                data.get("end_date", ""),
                data.get("description", ""),
                time.time(),
            ),
        )
        new_id = cur.lastrowid
        row = c.execute("SELECT * FROM cases WHERE id=?", (new_id,)).fetchone()
        return dict(row) if row else None


def list_cases(user_id: int):
    with conn() as c:
        rows = c.execute(
            "SELECT * FROM cases WHERE user_id=? ORDER BY created_at DESC", (user_id,)
        ).fetchall()
        return [dict(r) for r in rows]


def get_case(case_id: int):
    with conn() as c:
        r = c.execute("SELECT * FROM cases WHERE id=?", (case_id,)).fetchone()
        return dict(r) if r else None


def delete_case(case_id: int, user_id: int):
    with conn() as c:
        c.execute("DELETE FROM cases WHERE id=? AND user_id=?", (case_id, user_id))
        c.execute("DELETE FROM analyses WHERE case_id=?", (case_id,))


def save_analysis(case_id: int, module: str, payload: dict):
    with conn() as c:
        c.execute(
            "INSERT INTO analyses(case_id,module,payload,created_at) VALUES(?,?,?,?)",
            (case_id, module, json.dumps(payload), time.time()),
        )


def latest_analyses(case_id: int):
    """Return latest analysis payload per module for a case."""
    with conn() as c:
        rows = c.execute(
            """SELECT module, payload, created_at FROM analyses
               WHERE case_id=? ORDER BY created_at DESC""",
            (case_id,),
        ).fetchall()
        seen = {}
        for r in rows:
            if r["module"] not in seen:
                seen[r["module"]] = {
                    "payload": json.loads(r["payload"] or "{}"),
                    "created_at": r["created_at"],
                }
        return seen
