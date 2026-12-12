"""The Screener's index presets (phase 4.1, 2026-12-12).

Two halves. The parsers that read the two sources are tested on small inputs
built here, so no third-party file is committed and nothing reaches the network.
The committed lists are tested as data: a preset that a run cannot accept, or
one with no date, is the failure this guards.
"""
from __future__ import annotations

import io
import json
import re
import zipfile
from datetime import date

import pytest

from backend import main
from backend import universes as u

LISTS = json.loads(u.OUT.read_text(encoding="utf-8"))


# ── the committed lists ──────────────────────────────────────────────

@pytest.mark.parametrize("key", sorted(LISTS))
def test_each_list_is_dated_sourced_and_fits_one_run(key):
    """A run refuses more than MAX_BATCH_TICKERS, and a preset split into two
    runs gives two rankings that cannot be read as one."""
    entry = LISTS[key]
    date.fromisoformat(entry["as_of"])
    assert entry["source"] and entry["source_url"].startswith("https://")
    tickers = entry["members"]
    assert 0 < len(tickers) <= main.MAX_BATCH_TICKERS
    assert len(set(tickers)) == len(tickers)
    assert tickers == sorted(tickers)


def test_lists_hold_tickers_and_no_company_names():
    """The names in the feeds are the providers' own text; the file keeps
    only which tickers are members, as of when, and from where."""
    for entry in LISTS.values():
        assert set(entry) == {"label", "source", "source_url", "as_of", "members"}
        assert all(isinstance(t, str) for t in entry["members"])


def test_tickers_are_spelled_as_yfinance_spells_them():
    assert all(u.HK_TICKER.match(t) for t in LISTS["hsi"]["members"])
    assert all(u.US_TICKER.match(t) for t in LISTS["dow30"]["members"])
    assert len(LISTS["dow30"]["members"]) == u.DOW_MEMBERS


# ── Hang Seng: the provider's feed ───────────────────────────────────

def _hsi_payload(codes, count=None, stamp="2026-12-11 16:08:58", dummy=()):
    rows = [{"stockCode": c, "stockName": f"NAME {c}", "dateTime": stamp,
             "isDummy": "Y" if c in dummy else "N"} for c in codes]
    real = len([c for c in codes if c not in dummy])
    return {"data": {
        "numOfConsList": [{"indexCode": u.HSI_INDEX_CODE, "count": real if count is None else count}],
        "viewConsDetail": {u.HSI_INDEX_CODE: rows, "00001.01": rows[:1]},
    }}


def test_hsi_codes_are_padded_to_four_digits_and_sorted():
    out = u.parse_hsi(_hsi_payload(["9988", "1", "700"]))
    assert [m["ticker"] for m in out["members"]] == ["0001.HK", "0700.HK", "9988.HK"]
    assert out["as_of"] == "2026-12-11"


def test_hsi_list_must_match_the_providers_own_count():
    """The feed states a count; a list that disagrees with it is a feed that
    changed shape, and writing it would publish a short list as the index."""
    with pytest.raises(ValueError, match="counts 3"):
        u.parse_hsi(_hsi_payload(["1", "5"], count=3))


def test_hsi_placeholder_rows_are_not_members():
    out = u.parse_hsi(_hsi_payload(["1", "5", "9999"], dummy={"9999"}))
    assert [m["ticker"] for m in out["members"]] == ["0001.HK", "0005.HK"]


def test_hk_ticker_refuses_a_code_yfinance_cannot_spell():
    with pytest.raises(ValueError):
        u.hk_ticker("80737")
    with pytest.raises(ValueError):
        u.hk_ticker("0")


# ── Dow: DIA's holdings file ─────────────────────────────────────────

def _xlsx(rows):
    """A one-sheet .xlsx with inline strings, the smallest shape the reader accepts."""
    def cell(v):
        return f'<c t="inlineStr"><is><t>{v}</t></is></c>'
    sheet = ('<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
             '<sheetData>' + "".join(f"<row>{''.join(cell(v) for v in r)}</row>" for r in rows)
             + '</sheetData></worksheet>')
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        z.writestr("xl/worksheets/sheet1.xml", sheet)
    return buf.getvalue()


def _dia_rows(n=30):
    tickers = [f"T{chr(65 + i // 26)}{chr(65 + i % 26)}" for i in range(n)]
    return ([["Fund Name:", "DIA"], ["Holdings:", "As of 10-Dec-2026"],
             ["Name", "Ticker", "Identifier", "Weight"]]
            + [[f"COMPANY {t}", t, "x", "1.0"] for t in tickers]
            + [["US DOLLAR", "-", "x", "0.2"], [], ["Past performance does not guarantee"]])


def test_dia_holdings_give_thirty_members_without_the_cash_line():
    out = u.parse_dia(u.xlsx_rows(_xlsx(_dia_rows())))
    assert out["as_of"] == "2026-12-10"
    assert len(out["members"]) == 30
    assert all(re.match(r"^T[A-Z]{2}$", m["ticker"]) for m in out["members"])


def test_dia_with_the_wrong_number_of_stocks_is_refused():
    with pytest.raises(ValueError, match="29"):
        u.parse_dia(u.xlsx_rows(_xlsx(_dia_rows(29))))


def test_a_class_share_is_spelled_with_a_hyphen_as_yfinance_wants():
    rows = _dia_rows()
    rows[3][1] = "BRK.B"
    out = u.parse_dia(u.xlsx_rows(_xlsx(rows)))
    assert "BRK-B" in [m["ticker"] for m in out["members"]]


def test_build_writes_tickers_and_drops_the_feeds_names():
    hsi = u.parse_hsi(_hsi_payload(["700", "5"]))
    dow = u.parse_dia(u.xlsx_rows(_xlsx(_dia_rows())))
    out = u.build(hsi, dow)
    assert out["hsi"]["members"] == ["0005.HK", "0700.HK"]
    assert out["hsi"]["as_of"] == "2026-12-11"
    assert "NAME" not in json.dumps(out) and "COMPANY" not in json.dumps(out)


def test_changes_names_who_joined_and_who_left():
    old = {"dow30": {"members": ["AAPL", "VZ"]}}
    new = {"dow30": {"label": "Dow Jones 30", "as_of": "2026-12-10",
                     "members": ["AAPL", "GOOGL"]}}
    (line,) = u.changes(old, new)
    assert "added ['GOOGL']" in line and "removed ['VZ']" in line
    (line,) = u.changes(old, new, {"GOOGL": "ALPHABET INC-CL A"})
    assert "added ['GOOGL (ALPHABET INC-CL A)']" in line
