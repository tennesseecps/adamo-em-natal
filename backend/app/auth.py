import hashlib
import time
from collections import deque
from threading import Lock
import os
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, Field

from app.database import connect

router = APIRouter(prefix="/auth", tags=["auth"])
bearer = HTTPBearer(auto_error=False)
SESSION_DAYS = 90


class AccessRequest(BaseModel):
    code: str = Field(min_length=1, max_length=256)


class LoginRequest(AccessRequest):
    participant_id: int


def now():
    return datetime.now(timezone.utc)


def token_hash(token):
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def check_access_code(code):
    admin = os.getenv("ADMIN_ACCESS_CODE", "")
    group = os.getenv("GROUP_ACCESS_CODE", "")

    if not admin or not group or admin == group:
        raise HTTPException(503, "Authentication unavailable")

    supplied = code.encode("utf-8")

    if secrets.compare_digest(supplied, admin.encode("utf-8")):
        return "admin"

    if secrets.compare_digest(supplied, group.encode("utf-8")):
        return "participant"

    raise HTTPException(401, "Invalid access code")



FAILED_ATTEMPTS = deque()
ATTEMPTS_LOCK = Lock()
MAX_FAILED_ATTEMPTS = 10
ATTEMPT_WINDOW = 60


def access_role(code):
    with ATTEMPTS_LOCK:
        current = time.monotonic()

        while FAILED_ATTEMPTS and (
            current - FAILED_ATTEMPTS[0] >= ATTEMPT_WINDOW
        ):
            FAILED_ATTEMPTS.popleft()

        if len(FAILED_ATTEMPTS) >= MAX_FAILED_ATTEMPTS:
            retry_after = max(
                1,
                int(ATTEMPT_WINDOW - (
                    current - FAILED_ATTEMPTS[0]
                )) + 1,
            )

            raise HTTPException(
                429,
                "Too many attempts. Try again later.",
                headers={"Retry-After": str(retry_after)},
            )

        try:
            return check_access_code(code)
        except HTTPException as exc:
            if exc.status_code == 401:
                FAILED_ATTEMPTS.append(current)
            raise

def current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    if credentials is None:
        raise HTTPException(401, "Identification required")

    conn = connect()

    try:
        row = conn.execute(
            """
            SELECT p.id, p.name, p.role
            FROM sessions s
            JOIN participants p ON p.id = s.participant_id
            WHERE s.token_hash = ?
              AND s.expires_at > ?
              AND p.active = 1
            """,
            (token_hash(credentials.credentials), now().isoformat()),
        ).fetchone()

        if row is None:
            raise HTTPException(401, "Invalid or expired session")

        return dict(row)
    finally:
        conn.close()


def require_admin(user=Depends(current_user)):
    if user["role"] != "admin":
        raise HTTPException(403, "Administrator required")

    return user


@router.post("/participants")
def participants(request: AccessRequest):
    role = access_role(request.code)
    conn = connect()

    try:
        rows = conn.execute(
            """
            SELECT id, name, role
            FROM participants
            WHERE active = 1 AND role = ?
            ORDER BY name
            """,
            (role,),
        ).fetchall()

        return [dict(row) for row in rows]
    finally:
        conn.close()


@router.post("/login")
def login(request: LoginRequest):
    role = access_role(request.code)
    conn = connect()

    try:
        participant = conn.execute(
            """
            SELECT id, name, role
            FROM participants
            WHERE id = ? AND role = ? AND active = 1
            """,
            (request.participant_id, role),
        ).fetchone()

        if participant is None:
            raise HTTPException(403, "Participant not authorized")

        token = secrets.token_urlsafe(32)
        expires = (now() + timedelta(days=SESSION_DAYS)).isoformat()

        conn.execute(
            "DELETE FROM sessions WHERE expires_at <= ?",
            (now().isoformat(),),
        )

        conn.execute(
            """
            INSERT INTO sessions
                (token_hash, participant_id, expires_at)
            VALUES (?, ?, ?)
            """,
            (token_hash(token), participant["id"], expires),
        )

        conn.commit()

        return {
            "token": token,
            "expires_at": expires,
            "participant": dict(participant),
        }
    finally:
        conn.close()


@router.get("/me")
def me(user=Depends(current_user)):
    return user


@router.post("/logout")
def logout(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    if credentials is not None:
        conn = connect()

        try:
            conn.execute(
                "DELETE FROM sessions WHERE token_hash = ?",
                (token_hash(credentials.credentials),),
            )
            conn.commit()
        finally:
            conn.close()

    return {"status": "ok"}
