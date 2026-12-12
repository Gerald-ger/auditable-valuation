"""Local persistence: score history, watchlist/positions, chart drawings and price alerts.

Why this exists: without it every page load was amnesiac. Nothing recorded what
a company scored last month, so the scoring engine could never be calibrated
against forward returns — the anchor tables in scoring.py stayed unfalsifiable
by construction (docs/scoring-system-design.md §5 admits validation covers
consistency, not forward returns).

Each row therefore stores the **price at scoring time** alongside the score.
That single column is what makes "did an S tier actually outperform a C tier?"
answerable later; the scores alone would not be.

SQLite, one file, no server. A fresh connection per call keeps this safe across
uvicorn's threadpool without any global connection state.
"""
from __future__ import annotations

import json
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path

from backend.data_provider import DEMO_MODE

# Demo mode gets its own file. Every write in this module goes through DB_PATH,
# so one line isolates all of them.
#
# Not a preference. `/api/score/{ticker}` calls `record_score` on every request
# and keys the row on today's date, so **every demo scorecard view wrote a row
# into the real database** carrying a frozen August price. Six such rows existed
# when this was found. That is a fabricated observation inside the calibration
# set — the one thing `record_score`'s own docstring says must not happen — and
# `ON CONFLICT ... DO UPDATE` meant a real row written earlier the same day was
# silently overwritten. Positions had the same exposure.
#
# A separate file rather than refusing to write: the Score History and Portfolio
# panels then work in demo mode and demonstrate themselves truthfully, because
# those scores really were computed on those days, from data of a stated vintage.
DB_PATH = (Path(__file__).resolve().parent / "data"
           / ("demo.db" if DEMO_MODE else "app.db"))

PILLARS = ("valuation", "quality", "health", "growth", "momentum")

# The version-0 baseline, and **frozen**. Every statement here is
# `CREATE TABLE IF NOT EXISTS`, which does nothing at all to a database that
# already has the table — including one that is missing a column added later.
# Verified 2026-08-18: running `CREATE TABLE IF NOT EXISTS t (a, b)` and then
# `CREATE TABLE IF NOT EXISTS t (a, b, c)` leaves the table at two columns and
# raises nothing. So a column added *here* reaches a fresh clone and silently
# skips every database already in use. Schema changes go in `_MIGRATIONS` below.
_SCHEMA = """
CREATE TABLE IF NOT EXISTS score_history (
    ticker         TEXT    NOT NULL,
    as_of_date     TEXT    NOT NULL,          -- UTC date, one row per ticker per day
    composite      INTEGER,
    tier           TEXT,
    tier_label     TEXT,
    confidence     TEXT,
    coverage_pct   INTEGER,
    classification TEXT,
    valuation      INTEGER,
    quality        INTEGER,
    health         INTEGER,
    growth         INTEGER,
    momentum       INTEGER,
    price          REAL,                      -- price when scored: the calibration anchor
    currency       TEXT,
    flags          TEXT,                      -- JSON array
    recorded_at    TEXT    NOT NULL,
    PRIMARY KEY (ticker, as_of_date)
);

CREATE TABLE IF NOT EXISTS drawings (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    ticker     TEXT    NOT NULL,
    kind       TEXT    NOT NULL,          -- 'trendline' | 'hline'
    -- true UTC epochs, never chart-space time: the chart shifts for display
    -- (GMT+8) but a drawing must survive a change of display timezone
    t1         INTEGER,
    p1         REAL    NOT NULL,
    t2         INTEGER,
    p2         REAL,
    label      TEXT,
    created_at TEXT    NOT NULL
);

CREATE INDEX IF NOT EXISTS drawings_ticker ON drawings(ticker);

CREATE TABLE IF NOT EXISTS positions (
    ticker     TEXT PRIMARY KEY,
    shares     REAL NOT NULL DEFAULT 0,       -- 0 = watchlist-only entry
    cost_basis REAL,                          -- per share, in the listing currency
    note       TEXT,
    added_at   TEXT NOT NULL
);
"""


# Ordered schema upgrades. Entry `i` takes a database from `user_version` i to
# i+1, and `init()` applies whichever ones a given database has not run yet.
#
# **Append only.** Never edit or reorder an entry that has shipped: a database
# elsewhere has already run it, and the sole record of that is the integer left
# in `user_version`.
#
# Added while it was empty, on purpose. The first schema change is precisely
# when the absence of this list stops being visible — the author's own
# database is usually the fresh one that works, while every database with history
# in it starts raising `no such column` at runtime, from code that passed CI.
# `score_history` is the table that matters: it accumulates one row per ticker
# per day and cannot be backfilled, because scoring a past date would need
# point-in-time fundamentals the data source does not expose.
_MIGRATIONS: list[str] = [
    # 0 -> 1, 2026-12-13: price alerts. A new table, so nothing already stored
    # changes. `IF NOT EXISTS` because `executescript` commits before the
    # version is stamped: a process stopped between the two would otherwise
    # leave a table this statement then refuses to create on every later start.
    """
    CREATE TABLE IF NOT EXISTS alerts (
        id                   INTEGER PRIMARY KEY AUTOINCREMENT,
        ticker               TEXT    NOT NULL,
        level                REAL    NOT NULL,
        -- the horizontal line it follows, or NULL for a level typed in
        drawing_id           INTEGER,
        created_at           TEXT    NOT NULL,
        armed_at             TEXT    NOT NULL,
        -- the last price read: an alert fires when the next one is on the
        -- other side of the level, so this is what gives it a direction
        last_price           REAL    NOT NULL,
        last_checked_at      TEXT,
        triggered_at         TEXT,     -- NULL while it is armed
        triggered_price      REAL,
        triggered_quote_time INTEGER   -- the vendor's timestamp on that price
    );
    CREATE INDEX IF NOT EXISTS alerts_ticker ON alerts(ticker);
    CREATE INDEX IF NOT EXISTS alerts_drawing ON alerts(drawing_id);
    """,
]


@contextmanager
def _conn():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH, timeout=10)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init() -> None:
    """Create the tables if they are absent, then apply any unrun migrations.

    Safe to call on every startup: the baseline is idempotent and each migration
    runs once, gated on the `user_version` the last run left behind.
    """
    with _conn() as c:
        c.execute("PRAGMA journal_mode=WAL")  # batch writes must not block UI reads
        c.executescript(_SCHEMA)
        version = c.execute("PRAGMA user_version").fetchone()[0]
        for i, statement in enumerate(_MIGRATIONS[version:], start=version):
            c.executescript(statement)
            # PRAGMA takes no parameter binding — verified, it raises
            # OperationalError — so the version is interpolated. It is a loop
            # index over a module constant, never anything a caller supplies.
            c.execute(f"PRAGMA user_version = {i + 1}")


def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


# ── score history ────────────────────────────────────────────────────

def record_score(card: dict, info: dict) -> None:
    """Upsert one row per ticker per UTC day. Re-scoring the same day overwrites.

    Cards with no composite (all pillars insufficient) are not recorded — an
    empty score is not an observation, and it would pollute the calibration set.
    """
    if card.get("composite_score") is None:
        return
    pillars = card.get("pillars", {})
    row = {
        "ticker": card["ticker"],
        "as_of_date": card["as_of"][:10],
        "composite": card["composite_score"],
        "tier": card.get("tier"),
        "tier_label": card.get("tier_label"),
        "confidence": card.get("confidence"),
        "coverage_pct": card.get("coverage_pct"),
        "classification": card.get("classification"),
        "price": info.get("currentPrice") or info.get("regularMarketPrice"),
        "currency": info.get("currency"),
        "flags": json.dumps(card.get("flags", [])),
        "recorded_at": _utc_now(),
    }
    for p in PILLARS:
        row[p] = (pillars.get(p) or {}).get("score")

    cols = ", ".join(row)
    placeholders = ", ".join(f":{k}" for k in row)
    updates = ", ".join(f"{k}=excluded.{k}" for k in row if k not in ("ticker", "as_of_date"))
    with _conn() as c:
        c.execute(
            f"INSERT INTO score_history ({cols}) VALUES ({placeholders}) "
            f"ON CONFLICT(ticker, as_of_date) DO UPDATE SET {updates}",
            row,
        )


def score_history(ticker: str, limit: int = 365) -> list[dict]:
    """Oldest-first, so the frontend can plot it directly."""
    with _conn() as c:
        rows = c.execute(
            "SELECT * FROM score_history WHERE ticker = ? "
            "ORDER BY as_of_date DESC LIMIT ?",
            (ticker.upper(), limit),
        ).fetchall()
    return [_row_to_dict(r) for r in reversed(rows)]


def latest_scores(tickers: list[str] | None = None) -> dict[str, dict]:
    """Most recent row per ticker, keyed by ticker."""
    sql = ("SELECT s.* FROM score_history s JOIN "
           "(SELECT ticker, MAX(as_of_date) AS d FROM score_history GROUP BY ticker) m "
           "ON s.ticker = m.ticker AND s.as_of_date = m.d")
    params: tuple = ()
    if tickers:
        sql += f" WHERE s.ticker IN ({', '.join('?' * len(tickers))})"
        params = tuple(t.upper() for t in tickers)
    with _conn() as c:
        rows = c.execute(sql, params).fetchall()
    return {r["ticker"]: _row_to_dict(r) for r in rows}


def _row_to_dict(r: sqlite3.Row) -> dict:
    d = dict(r)
    d["flags"] = json.loads(d["flags"]) if d.get("flags") else []
    return d


# ── watchlist / positions ────────────────────────────────────────────

def upsert_position(ticker: str, shares: float = 0.0,
                    cost_basis: float | None = None, note: str | None = None) -> None:
    with _conn() as c:
        c.execute(
            "INSERT INTO positions (ticker, shares, cost_basis, note, added_at) "
            "VALUES (?, ?, ?, ?, ?) "
            "ON CONFLICT(ticker) DO UPDATE SET "
            "shares=excluded.shares, cost_basis=excluded.cost_basis, note=excluded.note",
            (ticker.upper(), shares, cost_basis, note, _utc_now()),
        )


def delete_position(ticker: str) -> None:
    with _conn() as c:
        c.execute("DELETE FROM positions WHERE ticker = ?", (ticker.upper(),))


def list_positions() -> list[dict]:
    with _conn() as c:
        rows = c.execute("SELECT * FROM positions ORDER BY ticker").fetchall()
    return [dict(r) for r in rows]


# ── chart drawings ───────────────────────────────────────────────────
#
# Stored server-side rather than in the browser so the AI can read them without
# the page posting its canvas state on every request, and so they follow the
# analysis rather than the machine it was drawn on.

def add_drawing(ticker: str, kind: str, p1: float, t1: int | None = None,
                t2: int | None = None, p2: float | None = None,
                label: str | None = None) -> int:
    with _conn() as c:
        cur = c.execute(
            "INSERT INTO drawings (ticker, kind, t1, p1, t2, p2, label, created_at) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (ticker.upper(), kind, t1, p1, t2, p2, label, _utc_now()),
        )
        return cur.lastrowid


def list_drawings(ticker: str) -> list[dict]:
    with _conn() as c:
        rows = c.execute(
            "SELECT * FROM drawings WHERE ticker = ? ORDER BY id", (ticker.upper(),)
        ).fetchall()
    return [dict(r) for r in rows]


def update_drawing(drawing_id: int, ticker: str, **fields) -> bool:
    """Move an endpoint. Only geometry and the label are mutable.

    Returns whether a drawing with that id, *on that ticker*, was there to move.
    Both halves of that sentence were missing until 2026-08-27: the id was not
    scoped, so any ticker's URL could edit any drawing, and nothing checked
    rowcount, so the endpoint reported success for an id that does not exist.
    """
    allowed = {k: v for k, v in fields.items() if k in ("t1", "p1", "t2", "p2", "label")}
    with _conn() as c:
        if not allowed:
            # Nothing to change is not the same as nothing to change it *on*: a
            # caller patching a bogus id still has to be told, so this branch
            # asks the question the UPDATE would otherwise have answered.
            return c.execute(
                "SELECT 1 FROM drawings WHERE id = ? AND ticker = ?",
                (drawing_id, ticker.upper()),
            ).fetchone() is not None
        sets = ", ".join(f"{k} = :{k}" for k in allowed)
        cur = c.execute(
            f"UPDATE drawings SET {sets} WHERE id = :id AND ticker = :ticker",
            {**allowed, "id": drawing_id, "ticker": ticker.upper()})
        moved = cur.rowcount == 1
        if moved and "p1" in allowed:
            # An alert set on a horizontal line follows the line. Only a
            # horizontal line can carry one, and `p1` is its whole geometry.
            c.execute("UPDATE alerts SET level = ? WHERE drawing_id = ? AND "
                      "(SELECT kind FROM drawings WHERE id = ?) = 'hline'",
                      (allowed["p1"], drawing_id, drawing_id))
        return moved


def get_drawing(drawing_id: int, ticker: str) -> dict | None:
    with _conn() as c:
        row = c.execute("SELECT * FROM drawings WHERE id = ? AND ticker = ?",
                        (drawing_id, ticker.upper())).fetchone()
    return dict(row) if row else None


def delete_drawing(drawing_id: int, ticker: str) -> bool:
    """Delete one drawing, and report whether it was there to delete.

    Its alert goes with it: an alert that followed a line no longer on the
    chart would fire at a level nobody can see.
    """
    with _conn() as c:
        cur = c.execute("DELETE FROM drawings WHERE id = ? AND ticker = ?",
                        (drawing_id, ticker.upper()))
        if cur.rowcount == 1:
            c.execute("DELETE FROM alerts WHERE drawing_id = ?", (drawing_id,))
        return cur.rowcount == 1


def clear_drawings(ticker: str) -> None:
    with _conn() as c:
        c.execute("DELETE FROM alerts WHERE drawing_id IN "
                  "(SELECT id FROM drawings WHERE ticker = ?)", (ticker.upper(),))
        c.execute("DELETE FROM drawings WHERE ticker = ?", (ticker.upper(),))


# ── price alerts ─────────────────────────────────────────────────────
#
# One row per alert. Armed while `triggered_at` is NULL; once it fires it stays,
# with when and at what price, until it is re-armed or deleted. Firing only
# once is deliberate: a price that hovers around a level would otherwise
# notify on every check.

def add_alert(ticker: str, level: float, price: float,
              drawing_id: int | None = None) -> int:
    now = _utc_now()
    with _conn() as c:
        cur = c.execute(
            "INSERT INTO alerts (ticker, level, drawing_id, created_at, armed_at, "
            "last_price) VALUES (?, ?, ?, ?, ?, ?)",
            (ticker.upper(), level, drawing_id, now, now, price))
        return cur.lastrowid


def get_alert(alert_id: int) -> dict | None:
    with _conn() as c:
        row = c.execute("SELECT * FROM alerts WHERE id = ?", (alert_id,)).fetchone()
    return dict(row) if row else None


def list_alerts() -> list[dict]:
    with _conn() as c:
        rows = c.execute("SELECT * FROM alerts ORDER BY ticker, level").fetchall()
    return [dict(r) for r in rows]


def armed_alerts() -> list[dict]:
    with _conn() as c:
        rows = c.execute("SELECT * FROM alerts WHERE triggered_at IS NULL "
                         "ORDER BY ticker, level").fetchall()
    return [dict(r) for r in rows]


def alert_for_drawing(drawing_id: int) -> dict | None:
    with _conn() as c:
        row = c.execute("SELECT * FROM alerts WHERE drawing_id = ?",
                        (drawing_id,)).fetchone()
    return dict(row) if row else None


def observe_alert(alert_id: int, price: float) -> None:
    """Record the latest price read for an armed alert."""
    with _conn() as c:
        c.execute("UPDATE alerts SET last_price = ?, last_checked_at = ? "
                  "WHERE id = ? AND triggered_at IS NULL",
                  (price, _utc_now(), alert_id))


def trigger_alert(alert_id: int, price: float, quote_time: float | None) -> bool:
    """Mark an armed alert fired. False when it was not armed.

    Conditional on `triggered_at IS NULL`, so two checks running at once (two
    open tabs) cannot both fire it: one update wins and the other changes
    nothing, which is what the return value reports.
    """
    now = _utc_now()
    with _conn() as c:
        cur = c.execute(
            "UPDATE alerts SET triggered_at = ?, triggered_price = ?, "
            "triggered_quote_time = ?, last_price = ?, last_checked_at = ? "
            "WHERE id = ? AND triggered_at IS NULL",
            (now, price, int(quote_time) if quote_time is not None else None,
             price, now, alert_id))
        return cur.rowcount == 1


def rearm_alert(alert_id: int, price: float) -> bool:
    """Arm a fired alert again, from the price now. False when there is none."""
    now = _utc_now()
    with _conn() as c:
        cur = c.execute(
            "UPDATE alerts SET triggered_at = NULL, triggered_price = NULL, "
            "triggered_quote_time = NULL, armed_at = ?, last_price = ?, "
            "last_checked_at = ? WHERE id = ?",
            (now, price, now, alert_id))
        return cur.rowcount == 1


def delete_alert(alert_id: int) -> bool:
    with _conn() as c:
        cur = c.execute("DELETE FROM alerts WHERE id = ?", (alert_id,))
        return cur.rowcount == 1
