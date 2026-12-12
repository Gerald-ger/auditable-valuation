"""The fair-value range the Financial Models tab leads with (phase 3.2, 2026-12-12).

The tab used to lead with one figure to two decimals. It now leads with a range
and gives the point second, and the range is the one the Scorecard's football
field draws for the same model. What these tests pin is that last part: the two
tabs must not be able to show one model with two different ranges, so each
model's range is checked against the football field's own row, computed from the
same result.
"""
from __future__ import annotations

import pytest

from conftest import load_fundamentals, market_bars_or_none

from backend import comps
from backend import data_provider
from backend import sector_weights
from backend import statements


@pytest.fixture
def main_offline(monkeypatch):
    """`backend.main` with the provider, peers, bars and price refresh stubbed.

    The same four stubs `test_intrinsic_endpoint.py` uses, for the reasons its
    fixture records: without the last one every call reaches yfinance through
    `with_fresh_price`, and the conftest guard fails the test.
    """
    from backend import main

    monkeypatch.setattr(main.provider, "get_fundamentals",
                        lambda ticker: load_fundamentals(ticker.replace(".", "_")))
    monkeypatch.setattr(main, "_peer_beta_inputs", lambda f: None)
    monkeypatch.setattr(main, "_market_bars", market_bars_or_none)
    monkeypatch.setattr(data_provider, "live_price", lambda ticker: None)
    return main


def _football_rows(ticker: str, result: dict) -> dict[str, dict]:
    """The football field's rows for this result, keyed by model.

    Classified the way `comps_endpoint` classifies, so a row is drawn or struck
    out exactly as the Scorecard would.
    """
    f = load_fundamentals(ticker.replace(".", "_"))
    fcf = statements.statement_fcf(f["cash_flow"])
    classification = sector_weights.classify(f["info"], fcf[1] if fcf else None)
    rows = comps.football_field(
        f, result.get("dcf"), {}, classification,
        excess_return=result.get("excess_return"),
        dividend_discount=result.get("dividend_discount"))
    prefixes = {"dcf": "DCF (", "excess_return": "Excess return (",
                "dividend_discount": "Dividend discount ("}
    return {model: row for row in rows for model, p in prefixes.items()
            if row["method"].startswith(p)}


@pytest.mark.parametrize("ticker, model", [("AAPL", "dcf"), ("MSFT", "dcf"),
                                           ("0700.HK", "dcf"), ("JPM", "excess_return")])
def test_the_range_is_the_scorecards_bar_for_the_same_model(main_offline, ticker, model):
    result = main_offline.analysis(ticker)
    band = result[model]["fair_value_band"]
    row = _football_rows(ticker, result)[model]

    assert band["low"] == pytest.approx(row["low"])
    assert band["high"] == pytest.approx(row["high"])
    # The basis is the bar's own label, so the tab can say what the range spans.
    assert row["method"] == f"{row['method'].split(' (')[0]} ({band['basis']})"
    assert band["low"] <= band["high"]


def test_a_refused_model_is_returned_as_it_is(main_offline):
    """O's dividend discount refuses at its regressed cost of equity, which is
    below its own pre-tax cost of debt (see test_intrinsic_endpoint). A refusal
    has no range to lead with and must not grow one."""
    ddm = main_offline.analysis("O")["dividend_discount"]
    assert ddm.get("error")
    assert "fair_value_band" not in ddm
    assert main_offline.with_band({"error": "refused"}, "dcf") == {"error": "refused"}
    assert main_offline.with_band(None, "dcf") is None


def test_a_what_if_carries_its_own_range(main_offline):
    """Recalculate replaces the panel's figures, range included, so the what-if
    endpoints must return one too, moved by the overrides."""
    from backend.main import DcfAssumptions, IntrinsicAssumptions

    base = main_offline.analysis("AAPL")["dcf"]["fair_value_band"]
    same = main_offline.custom_dcf("AAPL", DcfAssumptions())["fair_value_band"]
    assert same == base

    dearer = main_offline.custom_dcf("AAPL", DcfAssumptions(wacc_override=0.12))
    assert dearer["fair_value_band"]["high"] < base["high"]

    measured = main_offline.custom_intrinsic("JPM", IntrinsicAssumptions())["fair_value_band"]
    bank = main_offline.custom_intrinsic("JPM", IntrinsicAssumptions(roe=0.20))["fair_value_band"]
    assert "ROE x cost of equity" in bank["basis"]
    assert bank["low"] <= bank["high"]
    assert bank != measured
