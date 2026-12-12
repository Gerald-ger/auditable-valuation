"""Price alerts (phase 5.1, 2026-12-13).

Three layers: when a pair of readings counts as reaching a level; the schema
change that adds the table, which is the first migration this app has run on
databases already in use; and the endpoints, with the price stubbed, since the
check reads `data_provider.live_price` and that is the network.
"""
from __future__ import annotations

import math
import sqlite3

import pytest
from fastapi import HTTPException

from backend import alerts, data_provider, main, store


# ── when an alert fires ──────────────────────────────────────────────

@pytest.mark.parametrize("last, now, fires", [
    (100, 105, False),   # rising, short of the level
    (100, 110, True),    # rising, exactly onto it: reaching counts
    (100, 120, True),    # rising, through it
    (120, 111, False),   # falling, short of it
    (120, 110, True),    # falling, onto it
    (120, 90, True),     # falling, through it
    (110, 120, False),   # last reading on the level: no direction known yet
    (None, 120, False),  # no reading before this one
])
def test_an_alert_fires_when_a_reading_reaches_the_level_from_the_other_side(last, now, fires):
    assert alerts.crossed(last, 110, now) is fires


def test_what_an_armed_alert_waits_for_comes_from_the_last_reading():
    assert alerts.waits_for({"level": 110, "last_price": 100}) == "rise"
    assert alerts.waits_for({"level": 90, "last_price": 100}) == "fall"
    assert alerts.waits_for({"level": 100, "last_price": 100}) is None
    assert alerts.waits_for({"level": 110, "last_price": 115,
                             "triggered_at": "2026-12-13T06:00:00+00:00"}) is None


# ── the migration ────────────────────────────────────────────────────

def _old_database(path, with_alerts_table=False):
    """A database as it stood before alerts: the baseline, at version 0, with rows."""
    conn = sqlite3.connect(path)
    conn.executescript(store._SCHEMA)
    conn.execute("INSERT INTO positions (ticker, shares, added_at) VALUES ('AAPL', 10, 'x')")
    conn.execute("INSERT INTO drawings (ticker, kind, p1, created_at) VALUES ('AAPL', 'hline', 200, 'x')")
    if with_alerts_table:
        conn.executescript(store._MIGRATIONS[0])
    conn.commit()
    conn.close()


def test_a_database_from_before_alerts_gains_the_table_and_keeps_its_rows(tmp_path, monkeypatch):
    """The first migration that runs on databases already in use. The author's
    own fresh database working says nothing about those."""
    path = tmp_path / "old.db"
    _old_database(path)
    monkeypatch.setattr(store, "DB_PATH", path)

    store.init()

    with store._conn() as c:
        assert c.execute("PRAGMA user_version").fetchone()[0] == len(store._MIGRATIONS)
    assert store.list_alerts() == []
    assert [p["ticker"] for p in store.list_positions()] == ["AAPL"]
    assert len(store.list_drawings("AAPL")) == 1
    store.add_alert("AAPL", 210.0, 200.0)
    assert len(store.list_alerts()) == 1


def test_a_table_left_by_an_interrupted_upgrade_does_not_stop_the_next_start(tmp_path, monkeypatch):
    """`executescript` commits before the version is stamped. A process stopped
    between the two leaves the table at version 0, and the next start must not
    refuse to create it again."""
    path = tmp_path / "half.db"
    _old_database(path, with_alerts_table=True)
    monkeypatch.setattr(store, "DB_PATH", path)

    store.init()

    with store._conn() as c:
        assert c.execute("PRAGMA user_version").fetchone()[0] == len(store._MIGRATIONS)


# ── the endpoints ────────────────────────────────────────────────────

@pytest.fixture
def prices(temp_db, monkeypatch):
    """The price each ticker reads as, and every ticker asked for, in order."""
    book = {"AAPL": 200.0, "MSFT": 400.0}
    asked: list[str] = []

    def fake_live_price(ticker):
        asked.append(ticker)
        price = book.get(ticker)
        return None if price is None else (price, 1_797_000_000)

    monkeypatch.setattr(data_provider, "live_price", fake_live_price)
    monkeypatch.setattr(main, "DEMO_MODE", False)
    book["asked"] = asked
    return book


def _create(**kw):
    return main.create_alert(main.AlertRequest(**kw))


def _status(call):
    with pytest.raises(HTTPException) as excinfo:
        call()
    return excinfo.value.status_code


def test_an_alert_takes_its_direction_from_the_price_when_it_is_set(prices):
    above = _create(ticker="aapl", level=210)["alert"]
    below = _create(ticker="AAPL", level=190)["alert"]
    assert above["ticker"] == "AAPL" and above["last_price"] == 200.0
    assert above["waits_for"] == "rise" and below["waits_for"] == "fall"
    assert above["drawing_id"] is None and above["triggered_at"] is None


def test_an_alert_on_a_horizontal_line_takes_the_lines_level(prices):
    line = store.add_drawing("AAPL", "hline", 215.0)
    alert = _create(ticker="AAPL", drawing_id=line)["alert"]
    assert alert["level"] == 215.0 and alert["drawing_id"] == line


def test_only_a_horizontal_line_on_that_ticker_can_carry_one_alert(prices):
    trend = store.add_drawing("AAPL", "trendline", 190.0, 1, 2, 195.0)
    line = store.add_drawing("AAPL", "hline", 215.0)
    assert _status(lambda: _create(ticker="AAPL", drawing_id=trend)) == 400
    assert _status(lambda: _create(ticker="MSFT", drawing_id=line)) == 404
    _create(ticker="AAPL", drawing_id=line)
    assert _status(lambda: _create(ticker="AAPL", drawing_id=line)) == 409


@pytest.mark.parametrize("body", [
    {"ticker": "AAPL"},
    {"ticker": "AAPL", "level": 210, "drawing_id": 1},
    {"ticker": "AAPL", "level": 0},
    {"ticker": "AAPL", "level": -5},
    {"ticker": "AAPL", "level": math.inf},
    {"ticker": "  ", "level": 210},
])
def test_a_request_without_one_usable_level_is_refused(prices, body):
    assert _status(lambda: _create(**body)) == 400
    assert store.list_alerts() == []


def test_no_alert_is_set_without_a_price_to_set_it_from(prices):
    """The price is what gives an alert its direction. Without one, or with
    the price sitting exactly on the level, there is nothing to wait for."""
    assert _status(lambda: _create(ticker="0700.HK", level=500)) == 502
    assert _status(lambda: _create(ticker="AAPL", level=200)) == 400
    assert store.list_alerts() == []


def test_demo_mode_refuses_alerts_and_checks_nothing(prices, monkeypatch):
    alert_id = store.add_alert("AAPL", 210.0, 200.0)
    monkeypatch.setattr(main, "DEMO_MODE", True)
    assert _status(lambda: _create(ticker="AAPL", level=210)) == 403
    assert _status(lambda: main.rearm_alert(alert_id)) == 403
    out = main.check_alerts()
    assert out["fired"] == [] and prices["asked"] == []


def test_a_check_fires_an_alert_once_and_records_when_and_at_what(prices):
    alert_id = _create(ticker="AAPL", level=210)["alert"]["id"]

    prices["AAPL"] = 205.0
    out = main.check_alerts()
    assert out["fired"] == []
    assert store.get_alert(alert_id)["last_price"] == 205.0

    prices["AAPL"] = 211.5
    (fired,) = main.check_alerts()["fired"]
    assert fired["id"] == alert_id and fired["triggered_price"] == 211.5
    assert fired["triggered_quote_time"] == 1_797_000_000 and fired["triggered_at"]

    prices["AAPL"] = 190.0
    assert main.check_alerts()["fired"] == [], "an alert fires once, then waits to be re-armed"
    prices["AAPL"] = 215.0
    assert main.check_alerts()["fired"] == []


def test_a_level_crossed_while_the_page_was_closed_fires_on_the_next_check(prices):
    """The last reading is kept, so a price now beyond the level is caught however
    long ago the last check was. A round trip in between is not, and cannot be."""
    _create(ticker="AAPL", level=190)
    prices["AAPL"] = 180.0
    assert len(main.check_alerts()["fired"]) == 1


def test_each_ticker_is_read_once_per_check_however_many_alerts_it_has(prices):
    _create(ticker="AAPL", level=210)
    _create(ticker="AAPL", level=190)
    _create(ticker="MSFT", level=420)
    prices["asked"].clear()
    main.check_alerts()
    assert sorted(prices["asked"]) == ["AAPL", "MSFT"]


def test_a_price_that_cannot_be_read_leaves_the_alert_as_it_was(prices):
    alert_id = _create(ticker="AAPL", level=210)["alert"]["id"]
    del prices["AAPL"]
    out = main.check_alerts()
    assert out["unavailable"] == ["AAPL"] and out["fired"] == []
    assert store.get_alert(alert_id)["last_price"] == 200.0


def test_two_overlapping_checks_cannot_both_fire_one_alert(prices):
    alert_id = _create(ticker="AAPL", level=210)["alert"]["id"]
    assert store.trigger_alert(alert_id, 211.0, None) is True
    assert store.trigger_alert(alert_id, 212.0, None) is False
    assert store.get_alert(alert_id)["triggered_price"] == 211.0


def test_re_arming_takes_the_direction_from_the_price_now(prices):
    """After a rise through 210 fires, the price is above it, so the same level
    re-armed waits for a fall back to it."""
    alert_id = _create(ticker="AAPL", level=210)["alert"]["id"]
    prices["AAPL"] = 212.0
    main.check_alerts()
    (row,) = [a for a in main.rearm_alert(alert_id)["alerts"] if a["id"] == alert_id]
    assert row["triggered_at"] is None and row["waits_for"] == "fall"
    assert row["last_price"] == 212.0
    assert _status(lambda: main.rearm_alert(9999)) == 404


def test_an_alert_follows_its_line_and_goes_with_it(prices):
    line = store.add_drawing("AAPL", "hline", 215.0)
    alert_id = _create(ticker="AAPL", drawing_id=line)["alert"]["id"]

    main.patch_drawing("AAPL", line, main.DrawingPatch(p1=180.0))
    moved = store.get_alert(alert_id)
    assert moved["level"] == 180.0
    assert alerts.waits_for(moved) == "fall", "the price, at 200, is now above the line"

    main.remove_drawing("AAPL", line)
    assert store.get_alert(alert_id) is None


def test_clearing_a_charts_lines_removes_their_alerts_and_no_others(prices):
    line = store.add_drawing("AAPL", "hline", 215.0)
    _create(ticker="AAPL", drawing_id=line)
    typed = _create(ticker="AAPL", level=190)["alert"]["id"]
    other = store.add_drawing("MSFT", "hline", 420.0)
    _create(ticker="MSFT", drawing_id=other)

    main.remove_all_drawings("AAPL")

    left = {(a["ticker"], a["id"]) for a in store.list_alerts()}
    assert ("AAPL", typed) in left and len(left) == 2


def test_deleting_an_alert_that_is_not_there_is_a_404(prices):
    alert_id = _create(ticker="AAPL", level=210)["alert"]["id"]
    assert main.remove_alert(alert_id)["alerts"] == []
    assert _status(lambda: main.remove_alert(alert_id)) == 404
