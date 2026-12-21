from datetime import date
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator

from app.auth import current_user, require_admin
from app.collaboration import database, validate_activity

router = APIRouter(prefix="/agenda", tags=["agenda"])

FIRST_DAY = date(2026, 12, 29)
LAST_DAY = date(2027, 1, 8)

Period = Literal[
    "morning", "afternoon", "evening", "all_day"
]


class AgendaRequest(BaseModel):
    activity_id: str | None = None
    title: str = Field(min_length=1, max_length=200)
    day: date
    period: Period
    start_time: str | None = Field(
        default=None,
        pattern=r"^([01][0-9]|2[0-3]):[0-5][0-9]$",
    )
    location: str | None = Field(
        default=None, max_length=300
    )
    notes: str | None = Field(
        default=None, max_length=2000
    )

    @field_validator("title")
    @classmethod
    def clean_title(cls, value):
        value = value.strip()
        if not value:
            raise ValueError("Title cannot be empty")
        return value

    @field_validator("day")
    @classmethod
    def validate_day(cls, value):
        if not FIRST_DAY <= value <= LAST_DAY:
            raise ValueError("Date outside trip")
        return value


def agenda_row(conn, item_id):
    row = conn.execute(
        """
        SELECT a.*, p.name AS author
        FROM agenda a
        LEFT JOIN participants p ON p.id = a.proposed_by
        WHERE a.id = ?
        """,
        (item_id,),
    ).fetchone()

    if row is None:
        raise HTTPException(404, "Agenda item not found")

    return dict(row)


def validate_request(request):
    if request.activity_id is not None:
        validate_activity(request.activity_id)


def ensure_unique(conn, request, exclude_id=None):
    row = conn.execute(
        """
        SELECT id FROM agenda
        WHERE status IN ('proposed', 'confirmed')
          AND day = ?
          AND period = ?
          AND COALESCE(start_time, '') = ?
          AND (
              (activity_id IS NOT NULL AND activity_id = ?)
              OR (
                  activity_id IS NULL
                  AND ? IS NULL
                  AND title = ? COLLATE NOCASE
              )
          )
          AND (? IS NULL OR id != ?)
        """,
        (
            request.day.isoformat(),
            request.period,
            request.start_time or "",
            request.activity_id,
            request.activity_id,
            request.title,
            exclude_id,
            exclude_id,
        ),
    ).fetchone()

    if row:
        raise HTTPException(409, "Duplicate agenda proposal")


def require_editable(item, user):
    if item["proposed_by"] != user["id"]:
        raise HTTPException(403, "Not proposal author")

    if item["status"] != "proposed":
        raise HTTPException(409, "Proposal is not pending")


@router.get("")
def list_agenda(user=Depends(current_user)):
    with database() as conn:
        rows = conn.execute(
            """
            SELECT a.*, p.name AS author
            FROM agenda a
            LEFT JOIN participants p
                ON p.id = a.proposed_by
            ORDER BY a.day,
                CASE a.period
                    WHEN 'all_day' THEN 0
                    WHEN 'morning' THEN 1
                    WHEN 'afternoon' THEN 2
                    WHEN 'evening' THEN 3
                END,
                a.start_time, a.id
            """
        ).fetchall()

        return [dict(row) for row in rows]


@router.post("", status_code=201)
def create_proposal(
    request: AgendaRequest,
    user=Depends(current_user),
):
    validate_request(request)

    with database() as conn:
        conn.execute("BEGIN IMMEDIATE")
        ensure_unique(conn, request)

        cursor = conn.execute(
            """
            INSERT INTO agenda (
                activity_id, title, day, period,
                start_time, location, notes, proposed_by
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                request.activity_id,
                request.title,
                request.day.isoformat(),
                request.period,
                request.start_time,
                request.location,
                request.notes,
                user["id"],
            ),
        )

        return agenda_row(conn, cursor.lastrowid)


@router.patch("/{item_id}")
def edit_proposal(
    item_id: int,
    request: AgendaRequest,
    user=Depends(current_user),
):
    validate_request(request)

    with database() as conn:
        conn.execute("BEGIN IMMEDIATE")
        item = agenda_row(conn, item_id)
        require_editable(item, user)
        ensure_unique(conn, request, item_id)

        conn.execute(
            """
            UPDATE agenda SET
                activity_id = ?, title = ?,
                day = ?, period = ?, start_time = ?,
                location = ?, notes = ?
            WHERE id = ?
            """,
            (
                request.activity_id,
                request.title,
                request.day.isoformat(),
                request.period,
                request.start_time,
                request.location,
                request.notes,
                item_id,
            ),
        )

        return agenda_row(conn, item_id)


@router.delete("/{item_id}")
def withdraw_proposal(
    item_id: int,
    user=Depends(current_user),
):
    with database() as conn:
        conn.execute("BEGIN IMMEDIATE")
        item = agenda_row(conn, item_id)
        require_editable(item, user)

        conn.execute(
            "DELETE FROM agenda WHERE id = ?",
            (item_id,),
        )

        return {"status": "ok"}


class AdminAgendaRequest(AgendaRequest):
    day: date | None = None
    period: Period | None = None

    @field_validator("day")
    @classmethod
    def validate_day(cls, value):
        if value is not None and not FIRST_DAY <= value <= LAST_DAY:
            raise ValueError("Date outside trip")
        return value


class AdminAction(BaseModel):
    action: Literal[
        "confirm", "reject", "cancel",
        "unconfirm", "reopen", "restore"
    ]


def validate_admin_schedule(request, status):
    if status == "proposed":
        if request.day is None or request.period is None:
            raise HTTPException(
                422, "Pending proposal requires date and period"
            )

    if request.start_time and (
        request.day is None or request.period is None
    ):
        raise HTTPException(
            422, "Start time requires date and period"
        )


def ensure_admin_unique(conn, request, exclude_id=None):
    if request.day is not None and request.period is not None:
        ensure_unique(conn, request, exclude_id)


def reject_alternatives(conn, item):
    conn.execute(
        """
        UPDATE agenda
        SET status = 'not_selected'
        WHERE id != ?
          AND status = 'proposed'
          AND (
              (activity_id IS NOT NULL AND activity_id = ?)
              OR (
                  activity_id IS NULL
                  AND ? IS NULL
                  AND title = ? COLLATE NOCASE
              )
          )
        """,
        (
            item["id"],
            item["activity_id"],
            item["activity_id"],
            item["title"],
        ),
    )


@router.post("/admin", status_code=201)
def admin_create(
    request: AdminAgendaRequest,
    user=Depends(require_admin),
):
    validate_request(request)
    validate_admin_schedule(request, "confirmed")

    with database() as conn:
        conn.execute("BEGIN IMMEDIATE")
        ensure_admin_unique(conn, request)

        cursor = conn.execute(
            """
            INSERT INTO agenda (
                activity_id, title, day, period,
                start_time, location, notes,
                proposed_by, status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')
            """,
            (
                request.activity_id,
                request.title,
                request.day.isoformat() if request.day else None,
                request.period,
                request.start_time,
                request.location,
                request.notes,
                user["id"],
            ),
        )

        return agenda_row(conn, cursor.lastrowid)


@router.patch("/admin/{item_id}")
def admin_edit(
    item_id: int,
    request: AdminAgendaRequest,
    user=Depends(require_admin),
):
    validate_request(request)

    with database() as conn:
        conn.execute("BEGIN IMMEDIATE")
        item = agenda_row(conn, item_id)

        if item["status"] not in ("proposed", "confirmed"):
            raise HTTPException(
                409, "Reopen item before editing"
            )

        validate_admin_schedule(request, item["status"])
        ensure_admin_unique(conn, request, item_id)

        conn.execute(
            """
            UPDATE agenda SET
                activity_id = ?, title = ?,
                day = ?, period = ?, start_time = ?,
                location = ?, notes = ?
            WHERE id = ?
            """,
            (
                request.activity_id,
                request.title,
                request.day.isoformat() if request.day else None,
                request.period,
                request.start_time,
                request.location,
                request.notes,
                item_id,
            ),
        )

        return agenda_row(conn, item_id)


@router.post("/admin/{item_id}/action")
def admin_action(
    item_id: int,
    request: AdminAction,
    user=Depends(require_admin),
):
    transitions = {
        "confirm": (("proposed",), "confirmed"),
        "reject": (("proposed",), "not_selected"),
        "cancel": (("confirmed",), "cancelled"),
        "unconfirm": (("confirmed",), "proposed"),
        "reopen": (("not_selected",), "proposed"),
        "restore": (("cancelled",), "confirmed"),
    }

    with database() as conn:
        conn.execute("BEGIN IMMEDIATE")
        item = agenda_row(conn, item_id)

        allowed, target = transitions[request.action]

        if item["status"] not in allowed:
            raise HTTPException(
                409, "Invalid agenda status transition"
            )

        if target == "confirmed" and item["day"] and item["period"]:
            candidate = AgendaRequest(
                activity_id=item["activity_id"],
                title=item["title"],
                day=item["day"],
                period=item["period"],
                start_time=item["start_time"],
                location=item["location"],
                notes=item["notes"],
            )
            ensure_unique(conn, candidate, item_id)

        if target == "proposed":
            if not item["day"] or not item["period"]:
                raise HTTPException(
                    422, "Schedule item before reopening"
                )

            candidate = AgendaRequest(
                activity_id=item["activity_id"],
                title=item["title"],
                day=item["day"],
                period=item["period"],
                start_time=item["start_time"],
                location=item["location"],
                notes=item["notes"],
            )

            ensure_unique(conn, candidate, item_id)

        conn.execute(
            "UPDATE agenda SET status = ? WHERE id = ?",
            (target, item_id),
        )

        if request.action == "confirm":
            reject_alternatives(conn, item)

        return agenda_row(conn, item_id)
