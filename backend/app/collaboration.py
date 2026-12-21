import json
from contextlib import contextmanager
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.auth import current_user
from app.database import connect

router = APIRouter(
    prefix="/collaboration",
    tags=["collaboration"],
)

ACTIVITY_IDS = frozenset(json.loads(
    Path(__file__).with_name(
        "activity_ids.json"
    ).read_text(encoding="utf-8")
))


class VoteRequest(BaseModel):
    value: int = Field(ge=0, le=3, strict=True)


class FavoriteRequest(BaseModel):
    favorite: bool = Field(strict=True)


class CommentRequest(BaseModel):
    body: str = Field(min_length=1, max_length=2000)


@contextmanager
def database():
    conn = connect()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def validate_activity(activity_id: str):
    if activity_id not in ACTIVITY_IDS:
        raise HTTPException(404, "Activity not found")


def clean_comment(body: str):
    body = body.strip()
    if not body:
        raise HTTPException(422, "Empty comment")
    return body


def comment_row(conn, comment_id: int):
    row = conn.execute(
        """
        SELECT c.id, c.activity_id, c.participant_id,
               p.name AS author, c.body, c.created_at
        FROM comments c
        JOIN participants p ON p.id = c.participant_id
        WHERE c.id = ?
        """,
        (comment_id,),
    ).fetchone()

    return dict(row) if row else None


@router.get("/me")
def my_preferences(user=Depends(current_user)):
    with database() as conn:
        votes = conn.execute(
            """
            SELECT activity_id, value
            FROM votes
            WHERE participant_id = ?
            """,
            (user["id"],),
        ).fetchall()

        favorites = conn.execute(
            """
            SELECT activity_id
            FROM favorites
            WHERE participant_id = ?
            """,
            (user["id"],),
        ).fetchall()

        return {
            "votes": {
                row["activity_id"]: row["value"]
                for row in votes
            },
            "favorites": [
                row["activity_id"] for row in favorites
            ],
        }


@router.get("/activities/{activity_id}")
def activity_details(
    activity_id: str,
    user=Depends(current_user),
):
    validate_activity(activity_id)

    with database() as conn:
        vote = conn.execute(
            """
            SELECT value FROM votes
            WHERE participant_id = ? AND activity_id = ?
            """,
            (user["id"], activity_id),
        ).fetchone()

        favorite = conn.execute(
            """
            SELECT 1 FROM favorites
            WHERE participant_id = ? AND activity_id = ?
            """,
            (user["id"], activity_id),
        ).fetchone()

        comments = conn.execute(
            """
            SELECT c.id, c.activity_id, c.participant_id,
                   p.name AS author, c.body, c.created_at
            FROM comments c
            JOIN participants p ON p.id = c.participant_id
            WHERE c.activity_id = ?
            ORDER BY c.created_at, c.id
            """,
            (activity_id,),
        ).fetchall()

        return {
            "activity_id": activity_id,
            "vote": vote["value"] if vote else None,
            "favorite": favorite is not None,
            "comments": [dict(row) for row in comments],
        }


@router.put("/activities/{activity_id}/vote")
def set_vote(
    activity_id: str,
    request: VoteRequest,
    user=Depends(current_user),
):
    validate_activity(activity_id)

    with database() as conn:
        conn.execute(
            """
            INSERT INTO votes
                (participant_id, activity_id, value)
            VALUES (?, ?, ?)
            ON CONFLICT(participant_id, activity_id)
            DO UPDATE SET
                value = excluded.value,
                updated_at = CURRENT_TIMESTAMP
            """,
            (user["id"], activity_id, request.value),
        )

    return {"activity_id": activity_id, "vote": request.value}


@router.delete("/activities/{activity_id}/vote")
def remove_vote(
    activity_id: str,
    user=Depends(current_user),
):
    validate_activity(activity_id)

    with database() as conn:
        conn.execute(
            """
            DELETE FROM votes
            WHERE participant_id = ? AND activity_id = ?
            """,
            (user["id"], activity_id),
        )

    return {"activity_id": activity_id, "vote": None}


@router.put("/activities/{activity_id}/favorite")
def set_favorite(
    activity_id: str,
    request: FavoriteRequest,
    user=Depends(current_user),
):
    validate_activity(activity_id)

    with database() as conn:
        if request.favorite:
            conn.execute(
                """
                INSERT OR IGNORE INTO favorites
                    (participant_id, activity_id)
                VALUES (?, ?)
                """,
                (user["id"], activity_id),
            )
        else:
            conn.execute(
                """
                DELETE FROM favorites
                WHERE participant_id = ? AND activity_id = ?
                """,
                (user["id"], activity_id),
            )

    return {
        "activity_id": activity_id,
        "favorite": request.favorite,
    }


@router.post(
    "/activities/{activity_id}/comments",
    status_code=201,
)
def add_comment(
    activity_id: str,
    request: CommentRequest,
    user=Depends(current_user),
):
    validate_activity(activity_id)
    body = clean_comment(request.body)

    with database() as conn:
        cursor = conn.execute(
            """
            INSERT INTO comments
                (participant_id, activity_id, body)
            VALUES (?, ?, ?)
            """,
            (user["id"], activity_id, body),
        )

        return comment_row(conn, cursor.lastrowid)


@router.patch("/comments/{comment_id}")
def edit_comment(
    comment_id: int,
    request: CommentRequest,
    user=Depends(current_user),
):
    body = clean_comment(request.body)

    with database() as conn:
        cursor = conn.execute(
            """
            UPDATE comments SET body = ?
            WHERE id = ? AND participant_id = ?
            """,
            (body, comment_id, user["id"]),
        )

        if cursor.rowcount != 1:
            raise HTTPException(404, "Comment not found")

        return comment_row(conn, comment_id)


@router.delete("/comments/{comment_id}")
def remove_comment(
    comment_id: int,
    user=Depends(current_user),
):
    with database() as conn:
        cursor = conn.execute(
            """
            DELETE FROM comments
            WHERE id = ? AND participant_id = ?
            """,
            (comment_id, user["id"]),
        )

        if cursor.rowcount != 1:
            raise HTTPException(404, "Comment not found")

    return {"status": "ok"}

def build_ranking(conn, activity_ids):
    total = conn.execute(
        "SELECT COUNT(*) FROM participants WHERE active = 1"
    ).fetchone()[0]

    vote_rows = conn.execute("""
        SELECT v.activity_id, v.value, COUNT(*) AS quantity
        FROM votes v
        JOIN participants p ON p.id = v.participant_id
        WHERE p.active = 1
        GROUP BY v.activity_id, v.value
    """).fetchall()

    favorite_rows = conn.execute("""
        SELECT f.activity_id, COUNT(*) AS quantity
        FROM favorites f
        JOIN participants p ON p.id = f.participant_id
        WHERE p.active = 1
        GROUP BY f.activity_id
    """).fetchall()

    items = {
        activity_id: {
            "activity_id": activity_id,
            "score": 0,
            "distribution": {
                "0": 0,
                "1": 0,
                "2": 0,
                "3": 0,
            },
            "voted_count": 0,
            "pending_count": total,
            "favorite_count": 0,
            "rank": None,
        }
        for activity_id in activity_ids
    }

    for row in vote_rows:
        activity_id, value, quantity = row

        if activity_id not in items:
            continue

        item = items[activity_id]
        item["distribution"][str(value)] = quantity
        item["score"] += value * quantity
        item["voted_count"] += quantity
        item["pending_count"] -= quantity

    for row in favorite_rows:
        activity_id, quantity = row

        if activity_id in items:
            items[activity_id]["favorite_count"] = quantity

    ordered = sorted(
        items.values(),
        key=lambda item: (
            item["voted_count"] == 0,
            -item["score"],
            item["activity_id"],
        ),
    )

    previous_score = None
    current_rank = None

    for position, item in enumerate(ordered, start=1):
        if item["voted_count"] == 0:
            continue

        if item["score"] != previous_score:
            current_rank = position
            previous_score = item["score"]

        item["rank"] = current_rank

    return {
        "participant_count": total,
        "maximum_score": total * 3,
        "activity_count": len(ordered),
        "items": ordered,
    }


@router.get("/ranking")
def collective_ranking(user=Depends(current_user)):
    with database() as conn:
        return build_ranking(conn, ACTIVITY_IDS)
