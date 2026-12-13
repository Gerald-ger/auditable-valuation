"""Dividend history, cover and withholding, for the Scorecard's dividend panel.

Pure functions over two inputs: the dividend payments `provider.get_dividends`
returns (ex-date and amount per share, in the currency the shares trade in) and
the fundamentals payload the rest of the app already reads. Nothing here goes
to the network and nothing here feeds the score — the panel says so on screen,
the way the forensic checks do.

Three things in this module are choices rather than arithmetic, and each one is
written down where it is made:

* the trailing window is strict, so a payment exactly a year old is out;
* growth compares two trailing years rather than two calendar years;
* a withholding rate is proposed only where the listing and the company's
  address settle it, and otherwise the reader picks.
"""
from __future__ import annotations

from datetime import date, timedelta
from statistics import median

from backend import sector_weights, statements
from backend.data_provider import major_unit
from backend.financial_models import COMMON_DIVIDEND_ROWS, COMMON_INCOME_ROWS

# A strict 365 days: `end - 365 days < ex_date <= end`. Measured 2026-12-12 on
# KO, whose ex-dates fell on 2025-12-01 and 2026-12-01: an inclusive window
# counted both, summed five quarterly payments to 2.63 and reported a 2.8% yield
# where four payments make 2.12 and 2.25%. Quarterly payers land on the same
# calendar day often enough that this is the common case, not an edge.
TRAILING_DAYS = 365

# Full calendar years shown, plus the current year to date.
ANNUAL_YEARS = 10

GROWTH_YEARS = (5, 10)

# Yahoo's own indicated yield is a forward rate, the newest payment times the
# number a year usually has. It disagrees with the trailing yield whenever
# payments are uneven — HSBC's small quarterly and larger final put the two at
# 2.52% and 4.76% on 2026-12-12, a 1.9x gap that is correct on both sides. A
# dividend recorded in the wrong currency is a different size of gap: 7.8x
# between US and Hong Kong dollars, 100x between pence and pounds. Three sits
# between the two. It cannot see renminbi read as Hong Kong dollars, about
# 1.1x, and the panel's note does not claim it can.
YIELD_DISAGREEMENT = 3.0


def _day(s: str) -> date:
    return date.fromisoformat(s[:10])


def _years_before(d: date, years: int) -> date:
    """The same calendar day `years` earlier, with 29 February read as the 28th."""
    try:
        return d.replace(year=d.year - years)
    except ValueError:
        return d.replace(year=d.year - years, day=28)


def trailing(payments: list[dict], end: date) -> dict:
    """Dividends with an ex-date in the 365 days to `end`, strictly after the start."""
    start = end - timedelta(days=TRAILING_DAYS)
    inside = [p for p in payments if start < _day(p["ex_date"]) <= end]
    return {
        "amount": sum(p["amount"] for p in inside),
        "payments": len(inside),
        "from": (start + timedelta(days=1)).isoformat(),
        "to": end.isoformat(),
    }


def annual_totals(payments: list[dict], today: date) -> list[dict]:
    """Per calendar year of ex-date, oldest first, the current year marked partial.

    A year with no payment between the first payment and today is listed with a
    zero rather than skipped. HSBC paid nothing in 2020, on its regulator's
    instruction, and a table that went from 2019 to 2021 would hide the one
    year an income investor most needs to see.
    """
    if not payments:
        return []
    totals: dict[int, float] = {}
    counts: dict[int, int] = {}
    for p in payments:
        year = _day(p["ex_date"]).year
        totals[year] = totals.get(year, 0.0) + p["amount"]
        counts[year] = counts.get(year, 0) + 1
    first = min(totals)
    start = max(first, today.year - ANNUAL_YEARS)
    return [{"year": y, "total": totals.get(y, 0.0), "payments": counts.get(y, 0),
             "partial": y == today.year}
            for y in range(start, today.year + 1)]


def typical_payments(annual: list[dict]) -> int | None:
    """The usual number of payments in a full year, so the table can mark the others.

    Calendar years are lumpy for reasons that are not the dividend: CCB and
    ICBC moved from one payment a year to two in 2025 and so show three in
    that year, and Realty Income shows eleven in 2024 and thirteen in 2025
    because the ex-date for a January payment falls on either side of New
    Year. Marking the odd years tells
    the reader not to compare those totals at face value.
    """
    full = [a["payments"] for a in annual if not a["partial"] and a["payments"]]
    return round(median(full)) if full else None


def paid_every_year_since(payments: list[dict], today: date) -> int | None:
    """The first calendar year of the unbroken run of paying years up to now.

    "Paying since" the first record would mislead the way a first date usually
    does: Apple's first recorded dividend is 1987, and it paid nothing from
    1996 to 2011. This counts back from the latest full year — the current one
    is skipped while it has no payment yet, since an annual payer viewed in
    March has not missed anything — and stops at the first calendar year with
    none. None when the latest full year itself had none.
    """
    years = {_day(p["ex_date"]).year for p in payments}
    year = today.year if today.year in years else today.year - 1
    if year not in years:
        return None
    while year - 1 in years:
        year -= 1
    return year


def growth(payments: list[dict], today: date, years: int) -> float | None:
    """Compound annual growth of the trailing-year dividend over `years` years.

    Two trailing years rather than two calendar years, for the reason
    `typical_payments` gives: CCB's calendar totals run 0.35 in 2020 and 0.64 in
    2025, 12.8% a year, while the trailing years ending 12 December run 0.39
    and 0.47, 3.7%. The second is the dividend; the first is mostly a schedule.

    None when the history does not cover the whole earlier year — a company
    that began paying inside it would show growth from a partial year — when
    nothing was paid then, or when nothing is paid now. The last is not a
    missing number but a stopped dividend, and the trailing figure beside it
    already says zero.
    """
    if not payments:
        return None
    then_end = _years_before(today, years)
    if _day(payments[0]["ex_date"]) > then_end - timedelta(days=TRAILING_DAYS):
        return None
    now = trailing(payments, today)["amount"]
    then = trailing(payments, then_end)["amount"]
    if then <= 0 or now <= 0:
        return None
    return (now / then) ** (1 / years) - 1


def kind_of(f: dict) -> str:
    """The scorecard's profile for this company, classified exactly as it does.

    With the period-verified FCF `scoring.score_company` passes, so the panel
    and the profile named on the same page cannot disagree about what kind of
    company this is.
    """
    fcf = statements.statement_fcf(f.get("cash_flow", {}) or {})
    return sector_weights.classify(f.get("info", {}) or {}, fcf[1] if fcf else None)


def cover(f: dict, kind: str | None = None, periods: int = 4) -> list[dict]:
    """Payout ratio and free-cash-flow cover per annual period, newest first.

    Both legs of each ratio come from one statement period, and from the
    statements rather than from the per-share history, so the currency the
    company reports in never meets the one its shares trade in: 0700.HK reports
    in renminbi and trades in Hong Kong dollars, and a ratio of two renminbi
    figures needs no exchange rate.

    Common dividends and common net income, read with the row orders the
    dividend discount and excess return models already use, so a preferred
    dividend is not counted as paid to the ordinary shareholder.

    Free cash flow is `statements.statement_fcf`'s levered measure, computed for
    each period here rather than only the newest: operating cash flow plus
    capital expenditure, both from the same period or neither. **Not for a bank
    or an insurer**, whose profiles already drop every FCF metric
    (`sector_weights`, "EV-, FCF- and working-capital metrics invalid"): their
    operating cash flow moves with deposits, loans and premiums. Measured
    2026-12-12, CCB's came to 14.9 times its 2025 dividend and 2.3 times its
    2024 one, and neither number is about the dividend.
    """
    cash_flow = f.get("cash_flow", {}) or {}
    income = f.get("income_statement", {}) or {}
    skip_fcf = kind in sector_weights.LEVERAGE_IS_STRUCTURAL
    out = []
    for period in sorted(cash_flow, reverse=True):
        paid = statements.value_at(cash_flow, period, *COMMON_DIVIDEND_ROWS)
        if paid is None:
            continue
        paid = abs(paid)
        net_income = statements.value_at(income, period, *COMMON_INCOME_ROWS)
        ocf = statements.value_at(cash_flow, period, "Operating Cash Flow",
                                  "Cash Flow From Continuing Operating Activities")
        capex = statements.value_at(cash_flow, period, "Capital Expenditure")
        fcf = (ocf + capex if ocf is not None and capex is not None and not skip_fcf
               else None)
        out.append({
            "period": period,
            "dividends_paid": paid,
            "net_income": net_income,
            # A payout against a loss is a negative number that reads as a
            # small one; the panel says "loss year" instead.
            "payout_ratio": paid / net_income
                            if net_income is not None and net_income > 0 else None,
            "fcf": fcf,
            "fcf_cover": fcf / paid if fcf is not None and paid else None,
        })
        if len(out) == periods:
            break
    return out


def cover_notes(kind: str, periods: list[dict]) -> list[str]:
    """What the two cover ratios cannot say for this company, in the panel's words.

    Measured on the fixtures 2026-12-12: Realty Income paid 276% of its 2025 net
    income and JPM's cash-flow statement has no capital expenditure line. Both
    are normal for the type, and an unexplained 276% or blank reads as alarm or
    as a fault.
    """
    notes = []
    if kind == "real_estate_reit":
        notes.append("A REIT's net income is after depreciation on its property, which "
                     "is not a cash cost, so paying out more than 100% of it is normal. "
                     "REITs report funds from operations for this; Yahoo does not carry it.")
    if kind in sector_weights.LEVERAGE_IS_STRUCTURAL:
        notes.append("No free cash flow cover for a bank or insurer: its operating cash "
                     "flow moves with deposits, loans and premiums, so the scorecard "
                     "leaves free cash flow out for this type too.")
    elif periods and all(p["fcf"] is None for p in periods):
        notes.append("No free cash flow cover: the cash-flow statement has no capital "
                     "expenditure line, as is usual for many REITs.")
    return notes


# What a Hong Kong resident has withheld at source, by where the paying company
# is incorporated. Hong Kong does not tax dividends itself, so for a resident
# the amount withheld abroad is the whole tax. Checked 2026-12-12.
WITHHOLDING = {
    "none": {
        "rate": 0.0,
        "label": "No tax withheld",
        "source": "Hong Kong levies no withholding tax on dividends "
                  "(Financial Services and the Treasury Bureau, Prevailing tax policy)",
    },
    "h_share": {
        "rate": 0.10,
        "label": "H share, incorporated in mainland China: 10%",
        "source": "Guo Shui Han [2011] No. 348; the Mainland and Hong Kong "
                  "double taxation arrangement caps dividends at 10%",
    },
    "us_company": {
        "rate": 0.30,
        "label": "US company: 30%",
        "source": "IRS Publication 515, 30% on US-source dividends to a non-resident; "
                  "the US has no income tax treaty with Hong Kong",
    },
}


def default_withholding(ticker: str, country: str | None) -> tuple[str | None, str]:
    """(key into WITHHOLDING, why) — or (None, why not) when the inputs cannot settle it.

    Two cases are settled. A US listing of a company Yahoo places in the United
    States pays US-source dividends. A Hong Kong listing of a company Yahoo
    places in Hong Kong has no tax withheld by Hong Kong, which is the only
    jurisdiction involved for a company incorporated there.

    Everything else is left to the reader, and the commonest case is the
    reason. Yahoo's `country` is an address, not a place of incorporation: it
    reads "China" for China Construction Bank, an H share that withholds 10%,
    and for Tencent, incorporated in the Cayman Islands, which withholds
    nothing. Guessing would put one of them wrong by ten points of tax.
    """
    t = ticker.upper()
    if "." not in t and country == "United States":
        return "us_company", ("listed in the US, and Yahoo places the company in "
                              "the United States")
    if t.endswith(".HK") and country == "Hong Kong":
        return "none", ("listed in Hong Kong, and Yahoo places the company in "
                        "Hong Kong; if it is incorporated elsewhere, choose again")
    return None, ("Yahoo gives the company's address, not where it is incorporated, "
                  "and that decides the tax: an H share withholds 10%, most other "
                  "Hong Kong listings nothing")


def summarise(f: dict, raw: dict | None, today: date,
              history_note: str | None = None) -> dict:
    """The panel's payload. `raw` is `provider.get_dividends` output, or None."""
    info = f.get("info", {}) or {}
    price = info.get("currentPrice") or info.get("regularMarketPrice")
    history = None
    if raw is not None:
        # The payments are in the unit the exchange quotes in and the price here
        # is in the currency itself: 5.05 pence against 5.44 pounds.
        per = major_unit(raw.get("currency"))[1]
        payments = sorted(({**p, "amount": round(p["amount"] / per, 8)}
                           for p in raw.get("payments", []) if p.get("amount")),
                          key=lambda p: p["ex_date"])
        if payments:
            annual = annual_totals(payments, today)
            last12 = trailing(payments, today)
            trailing_yield = last12["amount"] / price if price else None
            vendor = raw.get("vendor_yield")
            history = {
                "first_ex_date": payments[0]["ex_date"],
                "paid_every_year_since": paid_every_year_since(payments, today),
                "last_ex_date": payments[-1]["ex_date"],
                "annual": annual,
                "typical_payments": typical_payments(annual),
                # Named rather than left to the table, because a growth rate
                # measured from a suspension is true and misleading at once:
                # HSBC's five-year figure on 2026-12-12 is 28.0% a year, from
                # the 2021 restart after paying nothing in 2020.
                "years_without_dividend": [a["year"] for a in annual
                                           if not a["partial"] and not a["payments"]],
                "trailing": last12,
                "trailing_yield": trailing_yield,
                "growth": {f"{n}y": growth(payments, today, n) for n in GROWTH_YEARS},
                "vendor_yield": vendor,
                "yields_disagree": bool(
                    trailing_yield and vendor
                    and not 1 / YIELD_DISAGREEMENT <= trailing_yield / vendor
                    <= YIELD_DISAGREEMENT),
            }
        elif history_note is None:
            history_note = "Yahoo records no dividend for this company."

    ex_date = raw.get("ex_dividend_date") if raw else None
    default, basis = default_withholding(f.get("ticker", ""),
                                         raw.get("country") if raw else None)
    kind = kind_of(f)
    periods = cover(f, kind)
    return {
        "ticker": f.get("ticker"),
        "currency": info.get("currency"),
        "price": price,
        "history": history,
        "history_note": history_note,
        "ex_dividend_date": ex_date,
        "ex_dividend_upcoming": _day(ex_date) > today if ex_date else None,
        "payment_date": raw.get("payment_date") if raw else None,
        "cover": periods,
        "cover_notes": cover_notes(kind, periods),
        "withholding": {
            "options": [{"key": k, **v} for k, v in WITHHOLDING.items()],
            "default": default,
            "basis": basis,
        },
    }
