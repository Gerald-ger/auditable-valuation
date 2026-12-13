"""Portfolio row arithmetic.

Written for one defect: a cost basis of exactly zero produced a real
`unrealized_pnl` alongside a null `unrealized_pnl_pct`, and PortfolioTab read
the percentage off the absolute figure's guard. The `TypeError` landed inside
the component's own render, so the ErrorBoundary unmounted the whole tab —
including the form needed to correct the position — leaving no route back from
the UI.

The arithmetic was inline in the `/api/portfolio` handler and therefore
untestable, which is the reason the shipped shape was never checked. It now
lives in `main.position_values`, and what these tests pin is the *contract the
frontend depends on*: which fields can be null, and when.
"""
from __future__ import annotations

from datetime import date, timedelta

import pytest

from backend import data_provider as dp
from backend import main


def test_a_zero_cost_basis_has_a_gain_but_no_percentage_return():
    """The crash case. Zero cost is a real position (a gift, a vest, a typo),
    the absolute gain is well defined, and the percentage return is not —
    the denominator is zero."""
    v = main.position_values(price=250.0, shares=10.0, cost=0.0)
    assert v["unrealized_pnl"] == pytest.approx(2500.0)
    assert v["unrealized_pnl_pct"] is None


def test_both_pnl_forms_are_present_for_an_ordinary_position():
    v = main.position_values(price=250.0, shares=10.0, cost=200.0)
    assert v["unrealized_pnl"] == pytest.approx(500.0)
    assert v["unrealized_pnl_pct"] == pytest.approx(25.0)


def test_a_watchlist_row_has_no_money_figures_but_still_prices():
    """Shares = 0 is watch-only; value and cost are zero, not null, and the
    percentage return still reads off price vs cost."""
    v = main.position_values(price=250.0, shares=0.0, cost=200.0)
    assert v["market_value"] == 0.0
    assert v["unrealized_pnl"] == 0.0
    assert v["unrealized_pnl_pct"] == pytest.approx(25.0)


def test_no_cost_basis_means_no_pnl_at_all():
    v = main.position_values(price=250.0, shares=10.0, cost=None)
    assert v["cost_value"] is None
    assert v["unrealized_pnl"] is None
    assert v["unrealized_pnl_pct"] is None


def test_an_unpriceable_ticker_nulls_every_money_figure():
    """_safe_quote returns {'error': ...} with no price when yfinance fails."""
    v = main.position_values(price=None, shares=10.0, cost=200.0)
    assert v["market_value"] is None
    assert v["unrealized_pnl"] is None
    assert v["unrealized_pnl_pct"] is None


def test_a_loss_is_signed_on_both_forms():
    v = main.position_values(price=150.0, shares=10.0, cost=200.0)
    assert v["unrealized_pnl"] == pytest.approx(-500.0)
    assert v["unrealized_pnl_pct"] == pytest.approx(-25.0)


@pytest.mark.parametrize("price,shares,cost", [
    (250.0, 10.0, 0.0),      # the crash case
    (250.0, 10.0, None),
    (None, 10.0, 200.0),
    (None, 0.0, None),
    (0.0, 10.0, 200.0),      # a delisted name quoted at zero
])
def test_the_percentage_is_never_present_without_the_absolute(price, shares, cost):
    """The one-way implication PortfolioTab may rely on. The converse does not
    hold — that asymmetry is the bug — so it must not be assumed anywhere."""
    v = main.position_values(price, shares, cost)
    if v["unrealized_pnl_pct"] is not None:
        assert v["unrealized_pnl"] is not None


# ── the aggregation, which had no test at all ────────────────────────
#
# Everything above tests `position_values`, a pure function over one row. The
# endpoint's own arithmetic — the totals, the weights and the concentration —
# had never been reached by anything, which is how it summed US dollars and
# Hong Kong dollars at face value for as long as it has existed.


@pytest.fixture
def priced_portfolio(monkeypatch, temp_db):
    """`main.portfolio()` with the store, the quote feed and the FX feed stubbed.

    `holdings` maps ticker -> (price, currency, shares, cost_basis); `rates`
    maps (from, to) -> rate. The stub mirrors `fx_rate`'s real contract on the
    two points that matter here: same currency is 1.0 without a lookup, and an
    unavailable pair is None rather than an exception.

    `payouts` maps ticker -> a list of payments, or an exception to raise. A
    ticker it does not name paid nothing. Every ticker the endpoint asks for a
    history is recorded on `install.asked`.
    """
    def install(holdings, rates=None, payouts=None):
        rates, payouts = rates or {}, payouts or {}
        quotes = {}
        for ticker, (price, currency, shares, cost) in holdings.items():
            temp_db.upsert_position(ticker, shares=shares, cost_basis=cost)
            quotes[ticker] = {"price": price, "currency": currency, "name": ticker}

        def history(t):
            install.asked.append(t)
            found = payouts.get(t, [])
            if isinstance(found, Exception):
                raise found
            return {"ticker": t, "payments": found}

        monkeypatch.setattr(main.provider, "get_quote", lambda t: quotes[t])
        monkeypatch.setattr(main.provider, "get_dividends", history)
        monkeypatch.setattr(main, "fx_rate",
                            lambda a, b: 1.0 if a and a == b else rates.get((a, b)))
        return main.portfolio()
    install.asked = []
    return install


MIXED = {"AAPL": (311.0, "USD", 10, None), "0700.HK": (481.4, "HKD", 1000, None)}
PEG = {("USD", "HKD"): 7.80}


def test_a_mixed_total_is_converted_rather_than_added_at_face_value(priced_portfolio):
    """The two committed fixture prices, held together.

    Face value adds 3,110 US dollars to 481,400 Hong Kong dollars as though they
    were the same unit and reports 484,510 of nothing. At the peg the AAPL leg is
    24,258 HKD, so the portfolio is worth 505,658.

    The size of this error is not fixed — it scales with how much of the
    portfolio sits away from the base currency. Here it is 4.2%, because 99% of
    the value is already HKD. An all-USD portfolio under an HKD base is out by
    the whole peg, 7.8x, and that is measured below.
    """
    result = priced_portfolio(MIXED, PEG)
    assert result["totals"]["market_value"] == pytest.approx(505_658.0)
    assert result["totals"]["currency"] == "HKD"


def test_an_all_usd_portfolio_is_out_by_the_whole_rate(priced_portfolio):
    """The worst case, and the one a Hong Kong holder of US stocks actually has."""
    result = priced_portfolio({"AAPL": (311.0, "USD", 10, None)}, PEG)
    assert result["totals"]["market_value"] == pytest.approx(24_258.0)


def test_weights_are_shares_of_the_converted_total(priced_portfolio):
    """A ratio of two figures in different units is not a weight.

    AAPL is 4.80% of this portfolio and read as 0.64% — understated by a factor
    of 7.5, which is the exchange rate. Unlike the total, this error does not
    depend on the base currency: it is the same ratio whichever side you convert.
    """
    rows = {r["ticker"]: r for r in priced_portfolio(MIXED, PEG)["rows"]}
    assert rows["AAPL"]["weight_pct"] == pytest.approx(4.797, abs=0.01)
    assert rows["0700.HK"]["weight_pct"] == pytest.approx(95.203, abs=0.01)


def test_concentration_follows_the_converted_weights(priced_portfolio):
    """Face value made this a 99.4% single-name portfolio. It is 95.2%."""
    conc = priced_portfolio(MIXED, PEG)["concentration"]
    assert conc["top_weight_pct"] == pytest.approx(95.2, abs=0.05)


def test_cost_and_pnl_convert_with_the_value_but_the_percentage_does_not(priced_portfolio):
    """Converting the value and not the cost would report a profit made entirely
    of exchange rate. The percentage is a same-row ratio, so the rate cancels
    and it must not move — converting it would be a category error."""
    row = priced_portfolio({"AAPL": (311.0, "USD", 10, 200.0)}, PEG)["rows"][0]
    assert row["market_value"] == pytest.approx(311.0 * 10 * 7.80)
    assert row["cost_value"] == pytest.approx(200.0 * 10 * 7.80)
    assert row["unrealized_pnl"] == pytest.approx((311.0 - 200.0) * 10 * 7.80)
    assert row["unrealized_pnl_pct"] == pytest.approx((311.0 / 200.0 - 1) * 100)


def test_an_unavailable_rate_refuses_the_total_rather_than_guessing(priced_portfolio):
    """`fx_rate`'s own docstring: callers suppress the comparison instead of
    printing a number built on a guess. Falling back to a face-value sum is a
    guess — it is exactly today's wrong number with a warning beside it.

    All or nothing, deliberately: converting the rows that can be converted and
    leaving the rest native would make one column two units, which is the defect
    rather than a partial fix.
    """
    result = priced_portfolio(MIXED, {})
    assert result["totals"]["market_value"] is None
    assert result["totals"]["currency"] is None
    assert result["totals"]["unconverted_currencies"] == ["USD"]
    assert all(r["weight_pct"] is None for r in result["rows"])
    assert result["concentration"]["top_weight_pct"] is None

    rows = {r["ticker"]: r for r in result["rows"]}
    assert rows["AAPL"]["market_value"] == pytest.approx(3110.0)


def test_a_portfolio_already_in_the_base_currency_needs_no_rate(priced_portfolio):
    """The regression pin. Same currency resolves to 1.0 without a lookup, so
    the common case must be untouched and must not depend on a feed being up."""
    result = priced_portfolio({"0700.HK": (481.4, "HKD", 1000, 400.0)})
    assert result["totals"]["market_value"] == pytest.approx(481_400.0)
    assert result["totals"]["cost_value"] == pytest.approx(400_000.0)
    assert result["totals"]["unconverted_currencies"] == []
    assert result["rows"][0]["weight_pct"] == pytest.approx(100.0)


def test_each_row_carries_the_dates_its_quote_already_fetched(monkeypatch, temp_db):
    """The Portfolio's ex-dividend and earnings columns, added 2026-12-12.

    Read off the quote the row already makes rather than a second request per
    ticker; a quote that failed carries none and the row still renders.
    """
    temp_db.upsert_position("KO", shares=0, cost_basis=None)
    temp_db.upsert_position("GONE", shares=0, cost_basis=None)
    dated = dp.quote_fields("KO", {
        "currentPrice": 94.18, "currency": "USD",
        "exDividendDate": 1796083200, "dividendDate": 1797292800,
        "earningsTimestampStart": 1802179800, "earningsTimestampEnd": 1802179800,
        "isEarningsDateEstimate": True, "exchangeTimezoneName": "America/New_York",
    })
    monkeypatch.setattr(main.provider, "get_quote",
                        lambda t: dated if t == "KO" else (_ for _ in ()).throw(KeyError(t)))
    rows = {r["ticker"]: r for r in main.portfolio()["rows"]}
    assert rows["KO"]["ex_dividend_date"] == "2026-12-01"
    assert rows["KO"]["dividend_payment_date"] == "2026-12-15"
    assert rows["KO"]["earnings_date"] == "2027-02-09"
    assert rows["KO"]["earnings_date_estimated"] is True
    assert rows["GONE"]["earnings_date"] is None
    assert rows["GONE"]["quote_error"]


# ── the 52-week high, for the technical screen (2026-12-13) ──────────

@pytest.mark.parametrize("price, high, expected", [
    (90.0, 100.0, -10.0),
    (100.0, 100.0, 0.0),
    (101.0, 100.0, 1.0),     # a new high the quote's figure has not caught up with
    (None, 100.0, None),
    (90.0, None, None),
    (90.0, 0.0, None),
])
def test_distance_from_the_high_is_signed_and_absent_without_both_figures(price, high, expected):
    got = main.from_high_pct(price, high)
    assert got == (pytest.approx(expected) if expected is not None else None)


def test_each_row_carries_its_quotes_52_week_high_unconverted(monkeypatch, temp_db):
    """In the trading currency, like the price: the distance is a ratio of the
    two, and converting one of them into the portfolio's currency would put a
    US holding 87% below its high at USD/HKD 7.8."""
    temp_db.upsert_position("AAPL", shares=10, cost_basis=300.0)
    quote = dp.quote_fields("AAPL", {"currentPrice": 338.65, "currency": "USD",
                                     "fiftyTwoWeekHigh": 360.83})
    monkeypatch.setattr(main.provider, "get_quote", lambda t: quote)
    monkeypatch.setattr(main.provider, "get_dividends", lambda t: {"ticker": t, "payments": []})
    monkeypatch.setattr(main, "fx_rate", lambda a, b: 1.0 if a == b else 7.8)

    (row,) = main.portfolio()["rows"]
    assert row["fifty_two_week_high"] == 360.83
    assert row["from_52w_high_pct"] == pytest.approx(-6.147, abs=1e-3)
    assert row["market_value"] == pytest.approx(338.65 * 10 * 7.8), "the value is converted"


# ── dividend income (2026-12-12) ─────────────────────────────────────
# Phase 2.3: what the holdings paid over the last 12 months, at the shares held
# now, and what that is on the price paid. The window is the dividend panel's.

def _paid(*days_and_amounts):
    """Payments dated relative to today, so the trailing window holds in any year."""
    today = date.today()
    return [{"ex_date": (today - timedelta(days=d)).isoformat(), "amount": a}
            for d, a in days_and_amounts]


QUARTERLY = _paid((30, 0.51), (120, 0.51), (210, 0.51), (300, 0.51),
                  (365, 0.49), (400, 0.49))


def test_income_is_the_last_twelve_months_at_the_shares_held_now():
    """Four quarterly payments inside the window; the one exactly 365 days back
    is outside it, as on the dividend panel, so a quarterly payer is not
    counted five times in one year."""
    v = main.income_values(QUARTERLY, 100, 50.0, date.today())
    assert v["dividend_ttm"] == pytest.approx(2.04)
    assert v["dividend_payments_ttm"] == 4
    assert v["annual_income"] == pytest.approx(204.0)
    assert v["yield_on_cost_pct"] == pytest.approx(4.08)


def test_an_unreadable_history_is_not_a_company_that_paid_nothing():
    """None is "could not read"; an empty list is a real zero. Reading the first
    as the second would show a holding as paying nothing when it may pay
    plenty, which is the confusion FixtureProvider raises to prevent."""
    unread = main.income_values(None, 100, 50.0, date.today())
    assert all(v is None for v in unread.values())

    never = main.income_values([], 100, 50.0, date.today())
    assert never["annual_income"] == 0
    assert never["dividend_payments_ttm"] == 0
    assert never["yield_on_cost_pct"] == 0


def test_a_watchlist_row_has_no_income_and_a_zero_cost_has_no_yield_on_cost():
    assert main.income_values(QUARTERLY, 0, 50.0, date.today())["annual_income"] is None
    gift = main.income_values(QUARTERLY, 100, 0.0, date.today())
    assert gift["annual_income"] == pytest.approx(204.0)
    assert gift["yield_on_cost_pct"] is None


AAPL_PAID = _paid((40, 0.26), (130, 0.26), (220, 0.26), (310, 0.26))
TENCENT_PAID = _paid((200, 4.50))
COSTED = {"AAPL": (311.0, "USD", 10, 200.0), "0700.HK": (481.4, "HKD", 1000, 400.0)}


def test_income_converts_with_the_value_and_yield_on_cost_does_not(priced_portfolio):
    """AAPL's 1.04 a share on 10 shares is 10.40 US dollars, 81.12 at the peg.
    Its yield on cost is 1.04 on 200, the same in any currency. The per-share
    figure stays in dollars beside the dollar price and cost."""
    result = priced_portfolio(COSTED, PEG, {"AAPL": AAPL_PAID, "0700.HK": TENCENT_PAID})
    rows = {r["ticker"]: r for r in result["rows"]}
    assert rows["AAPL"]["annual_income"] == pytest.approx(81.12)
    assert rows["AAPL"]["yield_on_cost_pct"] == pytest.approx(0.52)
    assert rows["AAPL"]["dividend_ttm"] == pytest.approx(1.04)
    assert rows["0700.HK"]["annual_income"] == pytest.approx(4500.0)

    totals = result["totals"]
    assert totals["annual_income"] == pytest.approx(4581.12)
    # 4,581.12 on a value of 505,658 and a cost of 415,600.
    assert totals["income_yield_pct"] == pytest.approx(0.91)
    assert totals["yield_on_cost_pct"] == pytest.approx(1.10)
    assert totals["income_unavailable"] == []


def test_a_failed_history_withholds_the_income_total_and_names_the_holding(priced_portfolio):
    """Adding the holdings that could be read would print AAPL's 81 dollars as
    the income of a portfolio that is 95% Tencent. The value total does not
    depend on dividends and stays."""
    result = priced_portfolio(COSTED, PEG, {"AAPL": AAPL_PAID,
                                            "0700.HK": RuntimeError("Yahoo timed out")})
    rows = {r["ticker"]: r for r in result["rows"]}
    assert rows["AAPL"]["annual_income"] == pytest.approx(81.12)
    assert rows["0700.HK"]["annual_income"] is None
    assert rows["0700.HK"]["dividend_error"] == "Yahoo timed out"

    totals = result["totals"]
    assert totals["annual_income"] is None
    assert totals["income_yield_pct"] is None
    assert totals["yield_on_cost_pct"] is None
    assert totals["income_unavailable"] == ["0700.HK"]
    assert totals["market_value"] == pytest.approx(505_658.0)


def test_a_non_payer_counts_as_zero_rather_than_unknown(priced_portfolio):
    result = priced_portfolio({"TSLA": (400.0, "USD", 10, 300.0),
                               "0700.HK": (481.4, "HKD", 1000, 400.0)},
                              PEG, {"0700.HK": TENCENT_PAID})
    rows = {r["ticker"]: r for r in result["rows"]}
    assert rows["TSLA"]["annual_income"] == 0
    assert rows["TSLA"]["dividend_payments_ttm"] == 0
    assert result["totals"]["annual_income"] == pytest.approx(4500.0)


def test_yield_on_cost_needs_every_holdings_cost(priced_portfolio):
    """Over the holdings that have a cost, the numerator would still carry the
    income of the ones that do not. The income and its yield on value stay."""
    result = priced_portfolio(MIXED, PEG, {"AAPL": AAPL_PAID, "0700.HK": TENCENT_PAID})
    totals = result["totals"]
    assert totals["annual_income"] == pytest.approx(4581.12)
    assert totals["income_yield_pct"] == pytest.approx(0.91)
    assert totals["yield_on_cost_pct"] is None


def test_a_watchlist_row_is_never_asked_for_a_history(priced_portfolio):
    """No shares, no income: the request would be for nothing."""
    priced_portfolio({"KO": (94.18, "USD", 0, None), "0700.HK": (481.4, "HKD", 1000, 400.0)},
                     PEG, {"0700.HK": TENCENT_PAID})
    assert priced_portfolio.asked == ["0700.HK"]


# ── the total P&L with a holding that has no cost (2026-12-12) ───────
# The total cost summed the holdings that had one while the value summed all
# of them, so an uncosted holding's whole value was reported as gain. Measured
# live on 0939.HK before the fix: +80,332.95 against rows adding to +70,512.95.

def test_a_holding_without_a_cost_withholds_the_total_pnl_and_is_named(priced_portfolio):
    """0005.HK gained 25,360. The old total added 0939.HK's 9,820 of value on
    top, as if it had cost nothing, and printed 35,180."""
    result = priced_portfolio({"0005.HK": (123.4, "HKD", 400, 60.0),
                               "0939.HK": (9.82, "HKD", 1000, None)})
    totals = result["totals"]
    assert totals["unrealized_pnl"] is None
    assert totals["unrealized_pnl_pct"] is None
    assert totals["cost_value"] is None
    assert totals["cost_missing"] == ["0939.HK"]
    # Nothing else depends on the cost and nothing else moves.
    assert totals["market_value"] == pytest.approx(59_180.0)
    rows = {r["ticker"]: r for r in result["rows"]}
    assert rows["0005.HK"]["unrealized_pnl"] == pytest.approx(25_360.0)


def test_with_every_cost_the_total_pnl_is_the_sum_of_the_rows(priced_portfolio):
    """AAPL's 8,658 at the peg and Tencent's 81,400: 90,058 on 415,600."""
    result = priced_portfolio(COSTED, PEG)
    totals = result["totals"]
    assert totals["unrealized_pnl"] == pytest.approx(
        sum(r["unrealized_pnl"] for r in result["rows"]))
    assert totals["unrealized_pnl"] == pytest.approx(90_058.0)
    assert totals["unrealized_pnl_pct"] == pytest.approx(21.67)
    assert totals["cost_missing"] == []


def test_a_watchlist_row_without_a_cost_does_not_withhold_the_total(priced_portfolio):
    """Watching is not holding: no shares, no value, nothing for a cost to offset."""
    totals = priced_portfolio({"0005.HK": (123.4, "HKD", 400, 60.0),
                               "AAPL": (311.0, "USD", 0, None)}, PEG)["totals"]
    assert totals["unrealized_pnl"] == pytest.approx(25_360.0)
    assert totals["cost_missing"] == []


def test_a_holding_quoted_in_pence_is_not_counted_a_hundred_times(monkeypatch):
    """Yahoo answers `GBpHKD=X` with the rate for a pound, so 100 BP.L at 541.3p
    came to HK$547,579 where it is HK$5,476."""
    asked = []

    class Ticker:
        def __init__(self, symbol):
            asked.append(symbol)

        def history(self, period):
            import pandas as pd
            return pd.DataFrame({"Close": [10.116]})
    monkeypatch.setattr(dp.yf, "Ticker", Ticker)
    monkeypatch.setattr(dp, "_FX_CACHE", {})
    assert 541.3 * 100 * dp.fx_rate("GBp", "HKD") == pytest.approx(5475.79, abs=0.01)
    assert dp.fx_rate("GBP", "HKD") == 10.116
    assert asked == ["GBPHKD=X"]       # one rate serves both, and the pair is the real one
    assert dp.fx_rate("HKD", "ILA") == pytest.approx(1011.6)
    assert dp.fx_rate("GBP", "GBp") == 100 and dp.fx_rate("GBp", "GBP") == 0.01
