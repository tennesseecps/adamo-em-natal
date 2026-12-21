import os
import sqlite3
from pathlib import Path

DB_PATH = Path(
    os.getenv("DB_PATH", "runtime/adamo.sqlite3")
)

SCHEMA = """
CREATE TABLE IF NOT EXISTS participants (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL DEFAULT 'participant'
        CHECK(role IN ('participant', 'admin')),
    active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    participant_id INTEGER NOT NULL
        REFERENCES participants(id),
    expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS votes (
    participant_id INTEGER NOT NULL
        REFERENCES participants(id),
    activity_id TEXT NOT NULL,
    value INTEGER NOT NULL
        CHECK(value BETWEEN 0 AND 3),
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY(participant_id, activity_id)
);

CREATE TABLE IF NOT EXISTS favorites (
    participant_id INTEGER NOT NULL
        REFERENCES participants(id),
    activity_id TEXT NOT NULL,
    PRIMARY KEY(participant_id, activity_id)
);

CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY,
    participant_id INTEGER NOT NULL
        REFERENCES participants(id),
    activity_id TEXT NOT NULL,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS agenda (
    id INTEGER PRIMARY KEY,
    activity_id TEXT,
    title TEXT NOT NULL,
    day TEXT,
    period TEXT
        CHECK(period IN (
            'morning', 'afternoon', 'evening', 'all_day'
        )),
    start_time TEXT,
    end_time TEXT,
    location TEXT,
    status TEXT NOT NULL DEFAULT 'proposed'
        CHECK(status IN (
            'proposed', 'confirmed',
            'not_selected', 'cancelled'
        )),
    proposed_by INTEGER
        REFERENCES participants(id),
    notes TEXT,
    estimated_cost_cents INTEGER
        CHECK(estimated_cost_cents >= 0),
    reservation_status TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK(status != 'proposed' OR
        (day IS NOT NULL AND period IS NOT NULL))
);
"""

def connect():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH, timeout=10)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn

def migrate_agenda(conn):
    conn.execute("BEGIN IMMEDIATE")
    try:
        columns = {
            row["name"]: row
            for row in conn.execute("PRAGMA table_info(agenda)")
        }

        agenda_schema = (
            "CREATE TABLE IF NOT EXISTS agenda ("
            + SCHEMA.split(
                "CREATE TABLE IF NOT EXISTS agenda (", 1
            )[1].split(");", 1)[0]
            + ");"
        )

        if "period" not in columns:
            count = conn.execute(
                "SELECT COUNT(*) FROM agenda"
            ).fetchone()[0]

            if count:
                raise RuntimeError(
                    "Legacy agenda contains records; "
                    "manual migration required"
                )

            conn.execute("DROP TABLE agenda")
            conn.execute(agenda_schema)

        elif columns["day"]["notnull"] or columns["period"]["notnull"]:
            names = ", ".join(columns)

            conn.execute(
                "ALTER TABLE agenda RENAME TO agenda_previous"
            )

            conn.execute(agenda_schema)

            conn.execute(
                f"INSERT INTO agenda ({names}) "
                f"SELECT {names} FROM agenda_previous"
            )

            before = conn.execute(
                "SELECT COUNT(*) FROM agenda_previous"
            ).fetchone()[0]

            after = conn.execute(
                "SELECT COUNT(*) FROM agenda"
            ).fetchone()[0]

            if before != after:
                raise RuntimeError("Agenda migration count mismatch")

            conn.execute("DROP TABLE agenda_previous")

        conn.commit()
    except Exception:
        conn.rollback()
        raise

def migrate_agenda_details(conn):
    additions = {
        "cost_type": (
            "TEXT NOT NULL DEFAULT 'unknown' "
            "CHECK(cost_type IN "
            "('individual', 'collective', 'free', 'unknown'))"
        ),
        "participant_count": (
            "INTEGER NOT NULL DEFAULT 4 "
            "CHECK(participant_count BETWEEN 1 AND 100)"
        ),
        "reservation_contact": "TEXT",
        "address": "TEXT",
    }

    conn.execute("BEGIN IMMEDIATE")

    try:
        columns = {
            row["name"]
            for row in conn.execute("PRAGMA table_info(agenda)")
        }

        for name, definition in additions.items():
            if name not in columns:
                conn.execute(
                    f"ALTER TABLE agenda ADD COLUMN {name} {definition}"
                )

        conn.commit()

    except Exception:
        conn.rollback()
        raise


def initialize():
    conn = connect()
    try:
        conn.execute("PRAGMA journal_mode = WAL")
        conn.executescript(SCHEMA)
        migrate_agenda(conn)
        migrate_agenda_details(conn)
        conn.commit()
    finally:
        conn.close()

def check_database():
    conn = connect()
    try:
        return conn.execute("SELECT 1").fetchone()[0] == 1
    finally:
        conn.close()
