"""The dividend panel: history, growth, cover and withholding.

Offline. The payment series below are real ones, measured with yfinance on
2026-12-12 and trimmed to what each test needs, so the defects they pin are the
ones the live data actually produced while the panel was being built: KO's two
1 December ex-dates, CCB's switch to two payments a year, HSBC's 2020.
"""
from __future__ import annotations

from datetime import date, datetime, timezone

import pytest

from conftest import load_fundamentals

from backend import data_provider as dp
from backend import dividends
from backend import main

TODAY = date(2026, 12, 12)


def pays(*pairs):
    return [{"ex_date": d, "amount": a} for d, a in pairs]


KO = pays(("2025-12-01", 0.51), ("2026-03-13", 0.53), ("2026-06-15", 0.53),
          ("2026-09-15", 0.53), ("2026-12-01", 0.53))

# China Construction Bank, HKD per share: one payment a year until 2025, then two.
CCB = pays(("2015-07-01", 0.2896), ("2016-07-05", 0.321), ("2017-07-05", 0.32),
           ("2018-07-05", 0.345), ("2019-07-05", 0.349), ("2020-07-02", 0.35),
           ("2021-07-01", 0.391), ("2022-06-29", 0.4259), ("2023-07-06", 0.422),
           ("2024-07-04", 0.4384), ("2025-01-02", 0.2131), ("2025-04-30", 0.2218),
           ("2025-12-03", 0.2047), ("2026-07-02", 0.2343), ("2026-12-03", 0.2355))

# HSBC, HKD per share, around the year its regulator stopped the dividend.
HSBC = pays(("2018-03-08", 1.6), ("2018-05-10", 0.78), ("2018-08-16", 0.78),
            ("2018-10-25", 0.78), ("2019-03-07", 1.6), ("2019-05-09", 0.78), ("2019-08-15", 0.78),
            ("2019-10-24", 0.78), ("2021-03-04", 0.7), ("2021-08-12", 1.01),
            ("2022-03-03", 1.4), ("2022-08-11", 0.72))


# ─────────────────────────── the trailing year ───────────────────────────

def test_a_payment_exactly_a_year_old_is_out_of_the_trailing_year():
    """KO paid on 1 December in both years. Counting both summed five quarterly
    payments to 2.63, and a 2.8% yield where the real one is 2.25%."""
    t = dividends.trailing(KO, date(2026, 12, 1))
    assert t["payments"] == 4
    assert t["amount"] == pytest.approx(2.12)
    assert t["from"] == "2025-12-02"


def test_the_trailing_year_ends_today_not_at_the_last_payment():
    t = dividends.trailing(KO, TODAY)
    assert t["to"] == "2026-12-12"
    assert t["amount"] == pytest.approx(2.12)


# ─────────────────────────── calendar years ───────────────────────────

def test_a_year_with_no_dividend_is_listed_as_zero_not_skipped():
    annual = dividends.annual_totals(HSBC, date(2022, 12, 31))
    by_year = {a["year"]: a for a in annual}
    assert by_year[2020]["total"] == 0.0
    assert by_year[2020]["payments"] == 0
    assert [a["year"] for a in annual] == [2018, 2019, 2020, 2021, 2022]


def test_the_current_year_is_marked_partial_and_only_ten_full_years_are_kept():
    annual = dividends.annual_totals(CCB, TODAY)
    assert annual[0]["year"] == 2016 and annual[-1]["year"] == 2026
    assert [a["partial"] for a in annual].count(True) == 1
    assert annual[-1]["partial"]


def test_the_usual_count_ignores_the_partial_year_and_the_suspension():
    assert dividends.typical_payments(dividends.annual_totals(CCB, TODAY)) == 1
    assert dividends.typical_payments(dividends.annual_totals(HSBC, date(2022, 6, 1))) == 4


def test_the_unbroken_run_starts_after_the_last_gap_not_at_the_first_record():
    """Apple's first dividend on record is 1987; it paid nothing from 1996 to 2011."""
    apple = pays(*[(f"{y}-05-15", 0.1) for y in range(1987, 1996)],
                 *[(f"{y}-08-09", 0.2) for y in range(2012, 2027)])
    assert dividends.paid_every_year_since(apple, TODAY) == 2012
    assert dividends.paid_every_year_since(HSBC, date(2022, 12, 1)) == 2021


def test_an_annual_payer_viewed_before_this_years_payment_has_not_broken_its_run():
    july = pays(*[(f"{y}-07-02", 0.4) for y in range(2015, 2026)])
    assert dividends.paid_every_year_since(july, date(2026, 3, 1)) == 2015
    # ...but a whole calendar year with nothing has.
    assert dividends.paid_every_year_since(july, date(2027, 3, 1)) is None


# ─────────────────────────── growth ───────────────────────────

def test_growth_compares_trailing_years_so_a_schedule_change_is_not_a_raise():
    """Calendar years give CCB 12.8% a year from 2020 to 2025, because 2025 had
    three payments. The trailing years ending 12 December give 3.7%."""
    g = dividends.growth(CCB, TODAY, 5)
    assert g == pytest.approx((0.4698 / 0.391) ** (1 / 5) - 1, abs=1e-4)
    assert 0.03 < g < 0.045


def test_growth_needs_the_whole_earlier_year_inside_the_history():
    # The history starts in 2015, so the year to 12 December 2016 is covered and
    # the one to 12 December 2015 is not.
    assert dividends.growth(CCB, TODAY, 10) is not None
    assert dividends.growth(CCB, TODAY, 11) is None


def test_growth_is_none_from_a_year_with_no_dividend_and_into_one():
    # The history reaches back far enough in both cases, so None here is the
    # suspension and not the coverage rule above.
    assert dividends.growth(HSBC, date(2020, 12, 1), 1) is None  # nothing now
    assert dividends.growth(HSBC, date(2021, 12, 1), 1) is None  # nothing then
    assert dividends.growth(HSBC, date(2022, 12, 1), 1) is not None


def test_twenty_ninth_of_february_steps_back_to_the_twenty_eighth():
    assert dividends._years_before(date(2028, 2, 29), 1) == date(2027, 2, 28)


# ─────────────────────────── cover, from the statements ───────────────────────────

def test_payout_and_cover_read_both_legs_from_one_period():
    rows = dividends.cover(load_fundamentals("AAPL"), "technology")
    newest = rows[0]
    assert newest["period"] == "2025-09-30"
    assert newest["payout_ratio"] == pytest.approx(15_421 / 112_010, rel=1e-6)
    assert newest["fcf_cover"] == pytest.approx(98_767 / 15_421, rel=1e-6)
    assert len(rows) == 4


def test_a_bank_gets_a_payout_but_no_free_cash_flow_cover():
    f = load_fundamentals("JPM")
    kind = dividends.kind_of(f)
    assert kind == "financials_bank"
    rows = dividends.cover(f, kind)
    assert rows[0]["payout_ratio"] == pytest.approx(16_625 / 55_681, rel=1e-6)
    assert all(r["fcf_cover"] is None for r in rows)
    assert "bank or insurer" in dividends.cover_notes(kind, rows)[0]


def test_a_reit_paying_more_than_its_net_income_is_explained():
    f = load_fundamentals("O")
    kind = dividends.kind_of(f)
    rows = dividends.cover(f, kind)
    assert rows[0]["payout_ratio"] > 2.5
    notes = dividends.cover_notes(kind, rows)
    assert any("depreciation" in n for n in notes)


def test_a_loss_year_has_no_payout_ratio_rather_than_a_negative_one():
    f = load_fundamentals("AAPL")
    newest = sorted(f["income_statement"], reverse=True)[0]
    f["income_statement"][newest]["Net Income Common Stockholders"] = -1e9
    f["income_statement"][newest]["Net Income"] = -1e9
    assert dividends.cover(f, "technology")[0]["payout_ratio"] is None


def test_a_company_that_pays_nothing_has_no_cover_rows():
    assert dividends.cover(load_fundamentals("RIVN"), "pre_profit_growth") == []


# ─────────────────────────── withholding ───────────────────────────

@pytest.mark.parametrize("ticker,country,expected", [
    ("KO", "United States", "us_company"),
    ("0823.HK", "Hong Kong", "none"),
    # Yahoo says "China" for an H share (10%) and for a Cayman company (0%).
    ("0939.HK", "China", None),
    ("0700.HK", "China", None),
    # A US listing of a foreign company pays its home country's tax, not 30%.
    ("TSM", "Taiwan", None),
    ("0005.HK", "United Kingdom", None),
    ("KO", None, None),
])
def test_a_rate_is_proposed_only_where_listing_and_address_settle_it(ticker, country, expected):
    key, why = dividends.default_withholding(ticker, country)
    assert key == expected
    assert why


def test_the_three_rates_are_the_checked_ones():
    rates = {k: v["rate"] for k, v in dividends.WITHHOLDING.items()}
    assert rates == {"none": 0.0, "h_share": 0.10, "us_company": 0.30}
    assert all(v["source"] for v in dividends.WITHHOLDING.values())


# ─────────────────────────── the payload ───────────────────────────

def raw(payments, **extra):
    return {"ticker": "X", "currency": "HKD", "country": None,
            "payments": payments, "ex_dividend_date": None,
            "payment_date": None, "vendor_yield": None, **extra}


def test_a_dividend_in_the_wrong_currency_shows_as_a_disagreement():
    """US dollars read as Hong Kong dollars are 7.8x out; HSBC's own uneven
    payments put the two yields 1.9x apart, and that is not an error."""
    f = load_fundamentals("0002_HK")
    price = f["info"]["currentPrice"]
    ttm = dividends.trailing(KO, TODAY)["amount"]
    off = dividends.summarise(f, raw(KO, vendor_yield=ttm / price * 7.8), TODAY)
    fine = dividends.summarise(f, raw(KO, vendor_yield=ttm / price / 1.9), TODAY)
    assert off["history"]["yields_disagree"] is True
    assert fine["history"]["yields_disagree"] is False


def test_no_history_still_returns_the_cover_and_says_why():
    out = dividends.summarise(load_fundamentals("AAPL"), None, TODAY, "feed down")
    assert out["history"] is None
    assert out["history_note"] == "feed down"
    assert len(out["cover"]) == 4


def test_a_company_that_never_paid_says_so():
    out = dividends.summarise(load_fundamentals("RIVN"), raw([]), TODAY)
    assert out["history"] is None
    assert "no dividend" in out["history_note"]


def test_the_ex_date_says_whether_it_is_still_ahead():
    f = load_fundamentals("O")
    ahead = dividends.summarise(f, raw(KO, ex_dividend_date="2026-12-31"), TODAY)
    behind = dividends.summarise(f, raw(KO, ex_dividend_date="2026-12-01"), TODAY)
    assert ahead["ex_dividend_upcoming"] is True
    assert behind["ex_dividend_upcoming"] is False


def test_a_suspension_year_is_named_in_the_payload():
    out = dividends.summarise(load_fundamentals("AAPL"), raw(HSBC), date(2022, 12, 1))
    assert out["history"]["years_without_dividend"] == [2020]


# ─────────────────────────── the endpoint ───────────────────────────

@pytest.fixture
def endpoint(monkeypatch):
    monkeypatch.setattr(main.provider, "get_fundamentals",
                        lambda t: load_fundamentals(t.replace(".", "_")))
    monkeypatch.setattr(dp, "live_price", lambda ticker: None)
    return main.dividends_endpoint


def test_a_failed_dividend_feed_costs_the_history_and_nothing_else(endpoint, monkeypatch):
    def down(ticker):
        raise RuntimeError("Yahoo timed out")
    monkeypatch.setattr(main.provider, "get_dividends", down, raising=False)
    out = endpoint("AAPL")
    assert out["history"] is None
    assert "Yahoo timed out" in out["history_note"]
    assert out["cover"][0]["period"] == "2025-09-30"


def test_the_endpoint_carries_the_history_when_the_feed_answers(endpoint, monkeypatch):
    monkeypatch.setattr(main.provider, "get_dividends",
                        lambda t: raw(KO, country="United States"), raising=False)
    out = endpoint("AAPL")
    # Not the trailing figures: the endpoint measures them to the real today.
    assert out["history"]["first_ex_date"] == "2025-12-01"
    assert out["withholding"]["default"] == "us_company"
    assert out["data_as_of"] is None


def test_demo_mode_says_the_history_is_not_in_the_capture(endpoint, monkeypatch):
    monkeypatch.setattr(main, "DEMO_MODE", True)
    monkeypatch.setattr(main.provider, "get_dividends", dp.FixtureProvider().get_dividends,
                        raising=False)
    out = endpoint("AAPL")
    assert out["history"] is None
    assert "demo" in out["history_note"]
    assert out["cover"]


def test_the_fixture_provider_refuses_dividends_rather_than_inventing_none():
    fp = dp.FixtureProvider()
    with pytest.raises(LookupError):
        fp.get_dividends("AAPL")
    with pytest.raises(KeyError):
        fp.get_dividends("TSLA")


# ─────────────────────────── the dates on a quote ───────────────────────────

def test_a_date_only_field_is_read_in_utc():
    """KO's ex-date, 1796083200, is midnight UTC on 1 December — and 7 pm on 30
    November in New York, which is the wrong answer."""
    assert dp._utc_day(1796083200) == "2026-12-01"


def test_an_earnings_time_is_read_where_the_shares_trade():
    before_the_open = int(datetime(2027, 3, 16, 23, 0, tzinfo=timezone.utc).timestamp())
    assert dp._exchange_day(before_the_open, "Asia/Hong_Kong") == "2027-03-17"
    assert dp._exchange_day(before_the_open, None) == "2027-03-16"
    assert dp._exchange_day(before_the_open, "Not/AZone") == "2027-03-16"


def test_the_quote_dates_are_none_when_the_vendor_sends_nothing_usable():
    q = dp.quote_fields("X", {"exDividendDate": True, "isEarningsDateEstimate": "yes"})
    for key in ("ex_dividend_date", "dividend_payment_date", "earnings_date",
                "earnings_date_end", "earnings_date_estimated"):
        assert q[key] is None, key


def test_a_london_dividend_in_pence_is_shown_in_pounds():
    """TSCO.L, 2026-12-13: 9.7p and 5.05p paid against a price of 5.444 pounds."""
    f = load_fundamentals("AAPL")
    f["info"].update(currency="GBP", quoteCurrency="GBp", currentPrice=5.444)
    raw = {"currency": "GBp", "country": "United Kingdom", "vendor_yield": 0.0271,
           "payments": [{"ex_date": "2026-05-14", "amount": 9.7},
                        {"ex_date": "2026-10-15", "amount": 5.05}]}
    out = dividends.summarise(f, raw, date(2026, 12, 13))
    assert out["currency"] == "GBP"
    assert out["history"]["trailing"]["amount"] == pytest.approx(0.1475)
    assert out["history"]["trailing_yield"] == pytest.approx(0.0271, abs=1e-4)
    assert out["history"]["yields_disagree"] is False
    assert raw["payments"][0]["amount"] == 9.7     # the provider's copy is shared
