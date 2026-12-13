"""Scoring validation per docs/scoring-system-design.md §5.

Replaces the hand-run assert script. Everything here runs offline against
committed fixtures, so a regression in the anchor tables, the sector profiles or
the metric extraction fails a test instead of silently changing every score.

Regenerate the golden file after a *deliberate* methodology change:
    set UPDATE_GOLDEN=1 && backend\\.venv\\Scripts\\python.exe -m pytest backend/tests
Review the diff before committing it — that diff IS the record of what changed.
"""
from __future__ import annotations

import copy
import json
import os
from pathlib import Path

import pytest

from conftest import FIXTURES, as_served_after_2026_12_11, load_fundamentals, load_market_bars

from backend import financial_models as fm
from backend import statements
from backend import scoring
from backend import sector_weights

GOLDEN_PATH = Path(__file__).resolve().parent / "golden_scores.json"
UPDATING = os.environ.get("UPDATE_GOLDEN") == "1"


def _summary(card: dict) -> dict:
    """The parts of a card that must not drift silently."""
    return {
        "classification": card["classification"],
        "composite_score": card["composite_score"],
        "tier": card["tier"],
        "confidence": card["confidence"],
        "coverage_pct": card["coverage_pct"],
        "flags": sorted(card["flags"]),
        "pillars": {
            name: {"score": p["score"], "insufficient": p["insufficient"],
                   "metrics": {m: v["score"] for m, v in p["metrics"].items()}}
            for name, p in card["pillars"].items()
        },
    }


def _load_golden() -> dict:
    if GOLDEN_PATH.exists():
        return json.loads(GOLDEN_PATH.read_text(encoding="utf-8"))
    return {}


# ── 5.2 golden snapshots ─────────────────────────────────────────────

def test_a_burning_company_with_no_cash_is_scored_worst_not_excluded():
    """Zero cash is the worst reading this metric has, not a missing one.

    `and total_cash` could not tell a reported zero from an unreported row, so
    the company the metric exists to catch was dropped from coverage instead of
    scored. Measured on RIVN before the fix: one dollar of cash scored the
    Health pillar **32**, and zero dollars scored it **63** — the worst possible
    input producing a better answer than an almost identical better one.
    """
    def health(cash):
        f = load_fundamentals("RIVN")
        f["info"]["totalCash"] = cash
        card = scoring.score_company(f, market_bars=load_market_bars("RIVN"))
        return card["pillars"]["health"]

    zero, one = health(0), health(1)

    assert zero["metrics"]["cash_runway_q"]["raw"] == 0
    assert zero["metrics"]["cash_runway_q"]["score"] == 0
    # the ordering is no longer inverted: nothing does not beat almost nothing
    assert zero["score"] <= one["score"]
    assert zero["available_fraction"] == one["available_fraction"] == 1.0


def test_an_unreported_cash_balance_is_still_excluded():
    """The other half of the same distinction. `None` is not zero."""
    f = load_fundamentals("RIVN")
    f["info"]["totalCash"] = None
    card = scoring.score_company(f, market_bars=load_market_bars("RIVN"))

    assert "cash_runway_q" not in card["pillars"]["health"]["metrics"]
    assert "cash_runway_q" in card["missing_metrics"]


def test_an_unreported_debt_balance_is_not_a_company_without_debt():
    """The same distinction as the two above, on the other half of net debt.

    `(total_debt or 0)` read an absent debt balance as a company holding none,
    and the direction is the dangerous one: net debt collapses to `-cash`, which
    `max(net_debt, 0)` then clamps to 0.0 — the top anchor. Measured on O before
    the fix, the metric went **5.7151 -> 0.0000**, which is a metric score of
    **5.7 -> 100**: a REIT carrying the most leverage in the fixture set read as
    the least. `comps.py` guards both legs of this same subtraction for the EV
    bridge and states why; this is that guard, arriving in the scoring engine.
    """
    f = load_fundamentals("O")
    f["info"]["totalDebt"] = None
    card = scoring.score_company(f, market_bars=load_market_bars("O"))

    assert "net_debt_ebitda" not in card["pillars"]["health"]["metrics"]
    assert "net_debt_ebitda" in card["missing_metrics"]


def test_an_unreported_cash_balance_leaves_net_debt_unknown_too():
    """The mirror leg. Absent cash overstates net debt rather than flattering it,
    which makes it the quieter half — and the reason both are guarded rather
    than only the one that was noticed first.

    On 0700.HK before the fix: **0.0000 -> 1.4362**, a company in a genuine net
    cash position reading as one carrying 1.44x EBITDA of debt.
    """
    f = load_fundamentals("0700_HK")
    f["info"]["totalCash"] = None
    card = scoring.score_company(f, market_bars=load_market_bars("0700_HK"))

    assert "net_debt_ebitda" not in card["pillars"]["health"]["metrics"]
    assert "net_debt_ebitda" in card["missing_metrics"]


def test_a_reported_net_cash_position_is_still_scored_at_zero():
    """The anti-placebo half: 0.0 is a real reading and must survive the guard.

    0700.HK holds more cash than debt, so `max(net_debt, 0)` is legitimately
    0.0 and legitimately scores 100. A guard that dropped this would trade one
    wrong answer for another, and would be indistinguishable from the defect
    above by looking at the output alone — which is exactly why that defect was
    invisible.
    """
    f = load_fundamentals("0700_HK")
    card = scoring.score_company(f, market_bars=load_market_bars("0700_HK"))
    cell = card["pillars"]["health"]["metrics"]["net_debt_ebitda"]

    assert cell["raw"] == 0.0
    assert cell["score"] == 100
    assert "net_debt_ebitda" not in card["missing_metrics"]


def test_debt_exactly_equal_to_cash_is_a_reading_not_an_absence():
    """The one point where `if net_debt` and `if net_debt is not None` diverge.

    Found by mutation: swapping the guard to a truthiness test left all 807
    tests green, because every fixture's net debt is either clearly positive or
    clearly negative and both are truthy. Exactly zero — debt matched to the
    dollar by cash — is the single input that separates them, and it is the
    reading the metric's top anchor is literally about. No fixture has it, so it
    is constructed here.
    """
    f = load_fundamentals("MSFT")
    f["info"]["totalCash"] = f["info"]["totalDebt"]
    card = scoring.score_company(f, market_bars=load_market_bars("MSFT"))
    cell = card["pillars"]["health"]["metrics"]["net_debt_ebitda"]

    assert cell["raw"] == 0.0
    assert cell["score"] == 100
    assert "net_debt_ebitda" not in card["missing_metrics"]


def test_invested_capital_is_unknown_when_either_leg_is_unreported():
    """ROIC's denominator is the same subtraction, so it inherits the same flaw.

    `equity + (debt or 0) - (cash or 0)` is wrong whichever leg goes missing, but
    not in the same direction — a first draft of this docstring claimed it
    flattered both ways, and the measurement it cited disproves it. Against a
    true 0.2699 on MSFT: a missing `totalDebt` shrinks the denominator to
    `equity - cash` and reads **0.3650**; a missing `totalCash` grows it to
    `equity + debt` and reads **0.2337**. Refusing is what is true in both.
    """
    for missing in ("totalDebt", "totalCash"):
        f = load_fundamentals("MSFT")
        f["info"][missing] = None
        card = scoring.score_company(f, market_bars=load_market_bars("MSFT"))

        assert "roic" not in card["pillars"]["quality"]["metrics"], missing
        assert "roic" in card["missing_metrics"], missing


def test_no_interest_expense_scores_top_without_inventing_a_ratio():
    """EBIT over zero has no value; the company it describes has no burden.

    Before the fix a debt-free issuer lost the metric altogether — AAPL's Health
    pillar fell 78 to 71 and its composite 65 to 64 — while an issuer paying a
    single dollar of interest scored 100. The raw stays `None` because the ratio
    genuinely does not exist: printing the top anchor in its place would put a
    multiple on screen that no statement supports.
    """
    f = load_fundamentals("AAPL")
    reported = [p for p in f["income_statement"]
                if f["income_statement"][p].get("Interest Expense") is not None]
    assert reported, "fixture reports no interest expense to zero out"
    for p in reported:
        f["income_statement"][p]["Interest Expense"] = 0.0

    card = scoring.score_company(f, market_bars=load_market_bars("AAPL"))
    cell = card["pillars"]["health"]["metrics"]["interest_coverage"]

    assert cell["raw"] is None
    assert cell["note"] == "no interest expense"
    assert cell["score"] == max(s for _, s in scoring.METRIC_ANCHORS["interest_coverage"])
    assert "no_interest_expense" in card["flags"]
    assert "interest_coverage" not in card["missing_metrics"]


def test_an_unreported_interest_row_is_still_excluded():
    """`(None, None)` is a company we cannot read, not one without debt."""
    f = load_fundamentals("AAPL")
    for p in list(f["income_statement"]):
        f["income_statement"][p].pop("Interest Expense", None)

    card = scoring.score_company(f, market_bars=load_market_bars("AAPL"))

    assert "interest_coverage" not in card["pillars"]["health"]["metrics"]
    assert "interest_coverage" in card["missing_metrics"]
    assert "no_interest_expense" not in card["flags"]


@pytest.mark.parametrize("stem", sorted(FIXTURES))
def test_golden_score_snapshot(stem):
    # Bars injected, never fetched — the suite stays offline, and these now
    # drive both the beta regression and the relative-strength metric, so a
    # golden taken without them would pin the fallback path instead.
    card = scoring.score_company(load_fundamentals(stem),
                                 market_bars=load_market_bars(stem))
    actual = _summary(card)
    golden = _load_golden()

    if UPDATING:
        golden[stem] = actual
        GOLDEN_PATH.write_text(json.dumps(golden, indent=1, sort_keys=True), encoding="utf-8")
        pytest.skip(f"golden updated for {stem}")

    assert stem in golden, (
        f"No golden entry for {stem}. Run with UPDATE_GOLDEN=1 to create it."
    )
    assert actual == golden[stem]


# ── FCF source regression (the bug this suite was written for) ────────

@pytest.mark.parametrize("stem", ["MSFT", "AAPL", "XOM", "0700_HK"])
def test_fcf_metrics_use_the_cash_flow_statement(stem):
    """info["freeCashflow"] is a single quarter for some issuers (MSFT 0.244x,
    GOOGL 0.309x of the annual statement) and annual for others. Using it
    rescaled fcf_yield and made fcf_conversion a mixed-basis ratio.
    """
    f = load_fundamentals(stem)
    raw, flags = scoring.extract_metrics(f)
    statement = statements.statement_fcf(f["cash_flow"])
    assert statement is not None, "fixture must exercise the statement path"

    mcap = f["info"]["marketCap"]
    # FCF comes off the statements and market cap off the market, so a
    # cross-currency issuer needs the numerator converted before the division —
    # 0700.HK reports CNY and trades HKD.
    fx, _ = fm.statement_to_market_fx(f["info"].get("currency"),
                                      f["info"].get("financialCurrency"))
    assert raw["fcf_yield"] == pytest.approx(statement[1] * fx / mcap, rel=1e-9)
    assert "fcf_from_info_unverified_period" not in flags


def test_fcf_conversion_legs_share_one_period():
    """FCF over net income is only a conversion rate if both legs are annual."""
    f = load_fundamentals("MSFT")
    raw, _ = scoring.extract_metrics(f)
    period, fcf = statements.statement_fcf(f["cash_flow"])
    net_income = statements.value_at(f["income_statement"], period,
                              "Net Income", "Net Income Common Stockholders")
    assert net_income is not None
    assert raw["fcf_conversion"] == pytest.approx(fcf / net_income, rel=1e-9)
    # the old info-based value was ~0.244x of this; guard the magnitude
    assert raw["fcf_conversion"] > 3 * (f["info"]["freeCashflow"] / net_income)


def test_fcf_conversion_is_dropped_when_the_period_cannot_be_verified(empty_fundamentals):
    """FCF from info["freeCashflow"] has no verified period, so pairing it with
    annual net income would recreate the mixed-basis ratio this guards against."""
    f = copy.deepcopy(empty_fundamentals)
    f["info"] = {"freeCashflow": 1e9, "marketCap": 1e10}
    f["income_statement"] = {"2025-12-31": {"Net Income": 5e8}}
    raw, flags = scoring.extract_metrics(f)
    assert raw["fcf_yield"] == pytest.approx(0.1)      # yield still computable
    assert raw["fcf_conversion"] is None               # conversion is not
    assert "fcf_from_info_unverified_period" in flags


def test_fcf_conversion_flags_a_period_mismatch(empty_fundamentals):
    """Statement FCF exists but that period has no net income — drop, don't mix."""
    f = copy.deepcopy(empty_fundamentals)
    f["info"] = {"marketCap": 1e10}
    f["cash_flow"] = {"2025-12-31": {"Operating Cash Flow": 2e9,
                                     "Capital Expenditure": -1e9}}
    f["income_statement"] = {"2024-12-31": {"Net Income": 5e8}}  # different period
    raw, flags = scoring.extract_metrics(f)
    assert raw["fcf_conversion"] is None
    assert "fcf_conversion_period_mismatch" in flags


def test_fcf_falls_back_to_info_with_a_flag(empty_fundamentals):
    """When the statement lacks both legs, the info value is still used — but
    the card must say so rather than pretending the period is verified."""
    f = copy.deepcopy(empty_fundamentals)
    f["info"] = {"freeCashflow": 1e9, "marketCap": 1e10}
    raw, flags = scoring.extract_metrics(f)
    assert raw["fcf_yield"] == pytest.approx(0.1)
    assert "fcf_from_info_unverified_period" in flags


# ── 5.1 determinism ──────────────────────────────────────────────────

@pytest.mark.parametrize("stem", sorted(FIXTURES))
def test_identical_input_gives_identical_score(stem):
    a = scoring.score_company(load_fundamentals(stem), market_bars=load_market_bars(stem))
    b = scoring.score_company(load_fundamentals(stem), market_bars=load_market_bars(stem))
    a.pop("as_of"), b.pop("as_of")
    assert json.dumps(a, sort_keys=True) == json.dumps(b, sort_keys=True)


@pytest.mark.parametrize("stem", sorted(FIXTURES))
def test_scoring_does_not_mutate_provider_output(stem):
    """The TTL cache in data_provider shares one dict between requests, so
    scoring must treat its input as read-only."""
    f = load_fundamentals(stem)
    before = json.dumps(f, sort_keys=True)
    scoring.score_company(f)
    assert json.dumps(f, sort_keys=True) == before


# ── 5.4 degenerate inputs ────────────────────────────────────────────

def test_all_none_produces_no_score(empty_fundamentals):
    card = scoring.score_company(empty_fundamentals)
    assert card["composite_score"] is None
    assert card["coverage_pct"] == 0
    assert card["confidence"] == "LOW"


def test_negative_earnings_classifies_pre_profit(empty_fundamentals):
    f = copy.deepcopy(empty_fundamentals)
    f["info"] = {"currentPrice": 10, "marketCap": 1e9, "trailingEps": -2.0,
                 "freeCashflow": -5e7, "sector": "Technology", "industry": "Software"}
    card = scoring.score_company(f)
    assert card["classification"] == "pre_profit_growth"
    assert card["confidence"] != "HIGH", "pre-profit confidence must be capped"


def test_absurd_values_are_winsorized(empty_fundamentals):
    f = copy.deepcopy(empty_fundamentals)
    f["info"] = {"currentPrice": 10, "marketCap": 1e9, "trailingPE": 4000,
                 "forwardPE": 4000, "trailingEps": 0.0025, "sector": "Technology",
                 "industry": "Software", "enterpriseToEbitda": 99999}
    card = scoring.score_company(f)  # must not crash
    for pillar in card["pillars"].values():
        for metric in pillar["metrics"].values():
            assert 0 <= metric["score"] <= 100


def test_negative_equity_skips_debt_to_equity(empty_fundamentals):
    f = copy.deepcopy(empty_fundamentals)
    f["info"] = {"currentPrice": 10, "marketCap": 1e9, "totalDebt": 5e8,
                 "sector": "Technology", "industry": "Software"}
    f["balance_sheet"] = {"2025-12-31": {"Stockholders Equity": -1e8, "Total Assets": 1e9}}
    _, flags = scoring.extract_metrics(f)
    assert "debt_equity_skipped_negative_equity" in flags


# ── 5.3 sector profile substitutions ─────────────────────────────────

def test_bank_profile_drops_invalid_metrics():
    card = scoring.score_company(load_fundamentals("JPM"))
    assert card["classification"] == "financials_bank"
    used = {m for p in card["pillars"].values() for m in p["metrics"]}
    for invalid in ("ev_ebitda", "current_ratio", "fcf_yield", "dcf_upside_pct"):
        assert invalid not in used, f"bank profile must drop {invalid}"


def test_reit_profile_uses_ffo_not_ev_ebitda():
    card = scoring.score_company(load_fundamentals("O"))
    assert card["classification"] == "real_estate_reit"
    used = {m for p in card["pillars"].values() for m in p["metrics"]}
    assert "ffo_yield" in used
    assert "ev_ebitda" not in used


def test_hk_listing_scores_without_usd_assumptions():
    card = scoring.score_company(load_fundamentals("0700_HK"))
    assert card["composite_score"] is not None
    assert card["coverage_pct"] > 0


# ── composite integrity ──────────────────────────────────────────────

@pytest.mark.parametrize("stem", sorted(FIXTURES))
def test_composite_excludes_insufficient_pillars(stem):
    """The composite must be reproducible from the pillars the UI shows as
    counted — this is the backend half of the ScorecardTab display bug."""
    card = scoring.score_company(load_fundamentals(stem))
    if card["composite_score"] is None:
        pytest.skip("no composite for this fixture")
    usable = {n: p for n, p in card["pillars"].items()
              if p["score"] is not None and not p["insufficient"]}
    total_w = sum(p["weight"] for p in usable.values())
    expected = round(sum(p["weight"] * p["score"] for p in usable.values()) / total_w)
    assert card["composite_score"] == expected


@pytest.mark.parametrize("stem", sorted(FIXTURES))
def test_tier_matches_composite(stem):
    card = scoring.score_company(load_fundamentals(stem))
    if card["composite_score"] is None:
        assert card["tier"] is None
        return
    expected = next(t for floor, t, _ in scoring.TIERS if card["composite_score"] >= floor)
    assert card["tier"] == expected


# ── denominator-sign guards: a broken ratio must not score as cheap ──
#
# The ascending anchor tables read "lower = better" for these metrics, so a
# sign flip in the denominator clipped the ratio to the *best* anchor: a
# negative-EBITDA company scored 100 on EV/EBITDA, a negative-book company 100
# on P/B, a negative-equity company 100 on ROE. Measured on synthetic clones
# 2026-08-09: valuation pillar +10, composite +3, in exactly the wrong
# direction. The goldens cannot police this — no fixture carries a negative
# denominator — so these tests pin the guards directly.

def _minimal(info, balance=None):
    return {"ticker": "SYN", "info": info, "estimates": {},
            "income_statement": {}, "balance_sheet": balance or {}, "cash_flow": {}}


def test_negative_ev_ebitda_is_excluded_not_scored_cheap():
    m, _ = scoring.extract_metrics(_minimal({"enterpriseToEbitda": -8.0}))
    assert m["ev_ebitda"] is None


def test_ev_ebitda_dropped_when_reported_ebitda_is_negative():
    """yfinance can serve a stale positive ratio next to a negative EBITDA."""
    m, _ = scoring.extract_metrics(_minimal({"enterpriseToEbitda": 9.0,
                                             "ebitda": -5_000_000_000}))
    assert m["ev_ebitda"] is None


def test_positive_ev_ebitda_still_scores():
    m, _ = scoring.extract_metrics(_minimal({"enterpriseToEbitda": 9.0,
                                             "ebitda": 5_000_000_000}))
    assert m["ev_ebitda"] == 9.0


def test_negative_price_to_book_is_excluded():
    m, _ = scoring.extract_metrics(_minimal({"priceToBook": -2.1}))
    assert m["p_b"] is None


def test_roe_dropped_and_flagged_on_negative_equity():
    balance = {"2025-12-31": {"Stockholders Equity": -10_000_000_000.0}}
    m, flags = scoring.extract_metrics(_minimal({"returnOnEquity": 0.85}, balance))
    assert m["roe"] is None
    assert "roe_skipped_negative_equity" in flags


def test_roe_kept_on_positive_equity():
    balance = {"2025-12-31": {"Stockholders Equity": 10_000_000_000.0}}
    m, flags = scoring.extract_metrics(_minimal({"returnOnEquity": 0.25}, balance))
    assert m["roe"] == 0.25
    assert "roe_skipped_negative_equity" not in flags


# ── a suspended dividend is a zero, not a missing value ──────────────
#
# yfinance omits dividendYield for a non-payer instead of sending 0, and None
# means "unreported" to piecewise_score — so the metric left the pillar average
# rather than scoring its 20-point floor, which raised the average it left
# behind. Measured on JPM 2026-08-10 before the fix: valuation 58 paying 1.68%,
# 51 paying 0.10%, and 60 paying nothing at all. Both fixtures whose profile
# scores this metric are payers, so the goldens cannot police it.

def test_a_non_payer_scores_the_yield_floor_rather_than_being_skipped():
    m, _ = scoring.extract_metrics(_minimal({}))
    assert m["dividend_yield"] == 0.0
    assert scoring.piecewise_score(
        m["dividend_yield"], scoring.METRIC_ANCHORS["dividend_yield"]) == 20


def test_dividend_yield_keeps_the_percent_convention():
    """yfinance reports 1.68 for a 1.68% yield, not 0.0168."""
    m, _ = scoring.extract_metrics(_minimal({"dividendYield": 1.68}))
    assert m["dividend_yield"] == pytest.approx(0.0168)


@pytest.mark.parametrize("yield_pct,expected_order", [(1.68, 2), (0.10, 1), (None, 0)])
def test_cutting_the_dividend_never_improves_the_valuation_pillar(yield_pct, expected_order):
    """The inversion itself: the pillar must be monotonic in the yield.

    Parametrised so the failure names which rung broke; `expected_order` is only
    used to sort the results the test collects below.
    """
    f = load_fundamentals("JPM")
    f["info"]["dividendYield"] = yield_pct
    card = scoring.score_company(f)
    assert card["pillars"]["valuation"]["metrics"]["dividend_yield"]["score"] == (
        {2: 51, 1: 22, 0: 20}[expected_order])


def test_the_valuation_pillar_falls_monotonically_with_the_dividend():
    def pillar(yield_pct):
        f = load_fundamentals("JPM")
        f["info"]["dividendYield"] = yield_pct
        return scoring.score_company(f)["pillars"]["valuation"]["score"]

    paying, token, none = pillar(1.68), pillar(0.10), pillar(None)
    assert paying > token >= none, (
        f"a dividend cut must not improve valuation: {paying} -> {token} -> {none}")


def test_the_assumed_zero_is_flagged_only_where_the_metric_counts():
    """Every non-payer would otherwise carry this flag, including profiles that
    never score a dividend — RIVN's pre_profit_growth among them."""
    bank = load_fundamentals("JPM")
    bank["info"]["dividendYield"] = None
    assert "dividend_yield_assumed_zero" in scoring.score_company(bank)["flags"]

    tech = load_fundamentals("RIVN")   # pre_profit_growth: no dividend metric
    assert tech["info"].get("dividendYield") is None
    assert "dividend_yield_assumed_zero" not in scoring.score_company(tech)["flags"]


def test_a_reported_yield_raises_no_assumption_flag():
    assert "dividend_yield_assumed_zero" not in scoring.score_company(
        load_fundamentals("O"))["flags"]


# ── cash runway burns free cash flow, not operating cash flow ────────
#
# Dividing cash by operating outflow alone ignored capital expenditure, which
# for a pre-profit manufacturer is most of the burn. RIVN 2025: operating
# outflow 0.78bn against 1.71bn of capex, so runway read 27.3 quarters — past
# the top anchor at 20, scoring 100 — where the free-cash-flow burn gives 8.5
# quarters and 63. Overstated by 3.2x on the metric its Health pillar leans
# hardest on, and the single largest contributor to RIVN's 74/Tier A.

def _burning(ocf, capex, cash):
    return _minimal({"totalCash": cash}) | {
        "cash_flow": {"2025-12-31": {"Operating Cash Flow": ocf,
                                     "Capital Expenditure": capex}}}


def test_runway_burns_free_cash_flow_not_operating_cash_flow():
    # cash 800, operating burn 100/yr, capex 300/yr -> free burn 400/yr = 100/q
    m, _ = scoring.extract_metrics(_burning(-100.0, -300.0, 800.0))
    assert m["cash_runway_q"] == pytest.approx(8.0)      # not 32, which OCF alone gives


def test_runway_legs_come_from_one_period():
    """A capex figure from a different year is not this year's burn rate."""
    f = _minimal({"totalCash": 800.0}) | {"cash_flow": {
        "2025-12-31": {"Operating Cash Flow": -100.0},        # no capex leg
        "2024-12-31": {"Operating Cash Flow": -100.0, "Capital Expenditure": -300.0}}}
    m, _ = scoring.extract_metrics(f)
    assert m["cash_runway_q"] == pytest.approx(8.0)      # the 2024 pair, not a mix


def test_a_company_burning_only_because_it_is_building_gets_no_runway():
    """Trigger and rate ask different questions on purpose.

    Capex is discretionary in a way that operating burn is not: a company whose
    operations fund themselves can stop building and survive, so it does not
    have a runway problem to measure. One whose operations do not fund
    themselves cannot stop operating.
    """
    m, _ = scoring.extract_metrics(_burning(+50.0, -300.0, 800.0))
    assert m["cash_runway_q"] is None


def test_no_runway_without_a_cash_balance():
    assert scoring.extract_metrics(_burning(-100.0, -300.0, None))[0]["cash_runway_q"] is None


def test_rivn_runway_is_the_measured_free_cash_flow_burn():
    f = load_fundamentals("RIVN")
    m, _ = scoring.extract_metrics(f)
    period, fcf = statements.statement_fcf(f["cash_flow"])
    assert m["cash_runway_q"] == pytest.approx(
        f["info"]["totalCash"] / (abs(fcf) / 4), rel=1e-9)
    assert 8 < m["cash_runway_q"] < 9        # 8.5 quarters; was 27.3 on OCF alone


# ── the DuPont ROE cap, and where it does not belong ─────────────────

def test_a_bank_is_not_penalised_for_being_a_bank():
    """JPM's equity multiplier is 12.2 because deposit-funded intermediation is
    what a bank is. Capping its ROE cost 8 points on the metric its Quality
    pillar leans hardest on and flagged it for financial engineering."""
    card = scoring.score_company(load_fundamentals("JPM"))
    ratios = fm.ratio_analysis(load_fundamentals("JPM"))

    assert ratios["dupont"]["equity_multiplier"] > 4      # the cap's trigger
    assert card["pillars"]["quality"]["metrics"]["roe"]["score"] > 70
    assert "dupont_leverage_cap_applied" not in card["flags"]


def test_the_cap_still_fires_where_leverage_is_a_choice():
    """AAPL's 148% ROE sits on an equity base buybacks have nearly erased. That
    is exactly what the guard is for, and it must keep working."""
    card = scoring.score_company(load_fundamentals("AAPL"))
    assert card["pillars"]["quality"]["metrics"]["roe"]["score"] == 70
    assert "dupont_leverage_cap_applied" in card["flags"]


def test_a_reit_is_still_capped():
    """Structurally levered, but a REIT lifting ROE with debt is a real concern
    rather than a regulatory floor — so it is deliberately not exempt."""
    assert "real_estate_reit" not in sector_weights.LEVERAGE_IS_STRUCTURAL


# ── rows Yahoo stopped serving on 2026-12-11 ─────────────────────────

def test_revenue_cagr_is_still_scored_once_total_revenue_is_gone():
    """XOM because its revenue is shrinking: that is the company whose growth
    pillar the missing metric flattered most, 94 against 73 live."""
    f = load_fundamentals("XOM")
    before = scoring.score_company(f)
    after = scoring.score_company(as_served_after_2026_12_11(f))

    def cagr(card):
        return card["pillars"]["growth"]["metrics"]["revenue_cagr_3y"]["raw"]

    assert cagr(before) < 0
    assert cagr(after) == pytest.approx(cagr(before))
    assert "revenue_cagr_from_operating_revenue" in after["flags"]
    assert "revenue_cagr_from_operating_revenue" not in before["flags"]


def test_a_profile_that_does_not_score_revenue_cagr_is_not_told_about_it():
    """Live on 2026-12-12 the first draft put this flag on JPM, 0005.HK and
    AIG, whose profiles never score the metric. A flag on a card is a claim
    about that card's score, the rule `dividend_yield_assumed_zero` follows."""
    card = scoring.score_company(as_served_after_2026_12_11(load_fundamentals("JPM")))
    scored = {m for p in card["pillars"].values() for m in p["metrics"]}
    assert "revenue_cagr_3y" not in scored | set(card["missing_metrics"])
    assert "revenue_cagr_from_operating_revenue" not in card["flags"]


def test_revenue_cagr_never_runs_from_one_row_to_the_other():
    """O is the fixture where the two rows differ. With Total Revenue missing
    from the newest year only, a year-by-year fallback would run the CAGR from
    FY2022 Total Revenue to FY2025 Operating Revenue, a rate O never had.
    Total Revenue is still reported, so it is the only row read."""
    f = load_fundamentals("O")
    inc = f["income_statement"]
    del inc[max(inc)]["Total Revenue"]
    m, _ = scoring.extract_metrics(f)
    total = [inc[p]["Total Revenue"] for p in sorted(inc)
             if inc[p].get("Total Revenue") is not None]
    assert len(total) == 3
    assert m["revenue_cagr_3y"] == pytest.approx((total[-1] / total[0]) ** 0.5 - 1)
    assert "revenue_cagr_from_operating_revenue" not in scoring.score_company(f)["flags"]


# ── DCF applicability travels with the card ──────────────────────────

@pytest.mark.parametrize("stem,applicable", [
    ("AAPL", True), ("MSFT", True), ("XOM", True), ("0700_HK", True),
    ("JPM", False),    # no CFO - CapEx to speak of
    ("O", False),      # capex is property acquisition, not maintenance
    ("RIVN", False),   # pre-profit: no positive FCF to discount
])
def test_dcf_applicability_matches_the_profile(stem, applicable):
    """The Financial Models tab reads this to avoid showing O a -63% upside with
    the same weight as a valid one. It must follow the profile, not whether the
    model happened to return a number."""
    card = scoring.score_company(load_fundamentals(stem))
    assert card["dcf_applicable"] is applicable
    # the flag must track the profile's metric list, which is what scored plus
    # what the profile wanted and could not compute
    active = {m for p in card["pillars"].values() for m in p["metrics"]}
    active |= set(card["missing_metrics"])
    assert ("dcf_upside_pct" in active) is applicable


# ── analyst opinion is shown, never scored ───────────────────────────
#
# The football field treats analyst targets as context and excludes them from
# voting. These pin the scoring side to the same answer, so the two cannot drift
# apart again — the drift is what made the platform answer one question two ways.

@pytest.mark.parametrize("stem", sorted(FIXTURES))
def test_analyst_upside_is_scored_in_no_pillar(stem):
    """Not "not in V" — not in *any* pillar, for *any* company type.

    Asserting only against the valuation pillar would pass if the metric were
    quietly moved back into momentum, which is the arrangement that produced the
    sign conflict recorded above sector_weights.BASE_METRICS.
    """
    card = scoring.score_company(load_fundamentals(stem))
    for name, pillar in card["pillars"].items():
        assert "analyst_upside" not in pillar.get("metrics", {}), (
            f"{stem}: analyst_upside is being scored inside the {name} pillar")


@pytest.mark.parametrize("stem", sorted(FIXTURES))
def test_analyst_opinion_survives_as_context(stem):
    """Removed from scoring is not removed from the page."""
    ctx = scoring.score_company(load_fundamentals(stem))["analyst_context"]
    info = load_fundamentals(stem)["info"]
    assert ctx["target_mean"] == info.get("targetMeanPrice")
    assert ctx["analysts"] == info.get("numberOfAnalystOpinions")


def test_the_analyst_target_cannot_move_a_grade():
    """The whole point, stated as a test: doubling the consensus target changes
    nothing about the score.

    Before this change, a target 2x today's price scored 100 on a metric worth a
    fifth of the valuation pillar. The composite is now invariant to it.
    """
    f = load_fundamentals("AAPL")
    base = scoring.score_company(f)

    doubled = load_fundamentals("AAPL")
    doubled["info"]["targetMeanPrice"] = doubled["info"]["currentPrice"] * 2
    moved = scoring.score_company(doubled)

    assert moved["composite_score"] == base["composite_score"]
    assert moved["pillars"]["valuation"]["score"] == base["pillars"]["valuation"]["score"]
    # but it must still be visible, and visibly different
    assert moved["analyst_context"]["upside"] != base["analyst_context"]["upside"]


def test_the_four_analyst_gate_still_applies_to_the_context_figure():
    f = load_fundamentals("AAPL")
    f["info"]["numberOfAnalystOpinions"] = 3
    ctx = scoring.score_company(f)["analyst_context"]
    assert ctx["upside"] is None, "a 'range' from three analysts is not a range"
    assert ctx["analysts"] == 3, "the count itself must stay on screen"


def test_a_value_below_zero_scores_the_least_and_is_not_dropped():
    """Dropped, the metric would lift the company that owes more than the model
    says it is worth: DUK 47 to 50, and a tier (2026-12-13)."""
    f, bars = load_fundamentals("XOM"), load_market_bars("XOM")
    refused = {"error": "x", "withheld": "below_zero", "equity_per_share": -61.94}
    cell = scoring.score_company(f, dcf=refused, market_bars=bars)
    worst = scoring.score_company(f, dcf={"upside_pct": -148.8}, market_bars=bars)
    assert cell["composite_score"] == worst["composite_score"]
    metric = cell["pillars"]["valuation"]["metrics"]["dcf_upside_pct"]
    assert metric["raw"] is None and metric["note"] == "nothing left for shareholders"
    assert metric["score"] == worst["pillars"]["valuation"]["metrics"]["dcf_upside_pct"]["score"]
    # Any other refusal is still a gap.
    other = scoring.score_company(f, dcf={"error": "x", "withheld": "narrow_spread"},
                                  market_bars=bars)
    assert "dcf_upside_pct" in other["missing_metrics"]


def test_a_merger_drops_the_yields_that_would_mix_two_companies():
    f, bars = load_fundamentals("XOM"), load_market_bars("XOM")
    before = scoring.score_company(f, market_bars=bars)
    assert "fcf_yield" in before["pillars"]["valuation"]["metrics"]
    filed = f["balance_sheet"][max(f["balance_sheet"])]["Ordinary Shares Number"]
    f["info"]["sharesOutstanding"] = filed * 1.85
    after = scoring.score_company(f, market_bars=bars)
    assert "shares_issued_since_statements" in after["flags"]
    assert {"fcf_yield", "dcf_upside_pct"} <= set(after["missing_metrics"])
