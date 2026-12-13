/**
 * @vitest-environment jsdom
 *
 * The tab with the most ways to be handed a hole, and no test until now.
 *
 * `App.test.jsx` mocks this component out rather than rendering it, so nothing
 * exercised it at all — including in demo mode, where it is one of only two tabs
 * that answer in full and therefore half of everything a visitor sees.
 *
 * What these pin is the *blast radius* of a missing number, not the arithmetic.
 * `financial_models.py` returns `{"error": ...}` and nothing else for three real
 * conditions — no positive free cash flow, no market cap, and WACC at or below
 * terminal growth — and `RIVN.json` and `O.json` are committed precisely because
 * they hit the first two. A single unguarded `dcf.assumptions.beta` on that
 * shape throws inside render, and `ErrorBoundary` then unmounts the whole tab.
 * That is the failure `PortfolioTab.test.jsx` exists to prevent a repeat of; the
 * guards here are the same shape and were equally untested.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import ModelsTab from './ModelsTab';
import { act } from 'react';
import { render, flush, click } from '../test-utils';
import { setLang } from '../i18n';

/**
 * `get` and `post` only. This component's import line is
 * `import { get, post } from '../api'` — supplying `del` or `stream` as well
 * would be surface for functions it never calls, and a double that does not
 * match its module is how a missing method throws unhandled inside a listener
 * while the run still reports a pass.
 */
const { get, post } = vi.hoisted(() => ({
  get: vi.fn(() => Promise.resolve({})),
  post: vi.fn(() => Promise.resolve({})),
}));

vi.mock('../api', () => ({ get, post }));

/**
 * The `dcf` block, defaulted to an ordinary valuation that ran.
 *
 * `over` is spread first and the two nested objects merged after it, so an
 * override of one assumption keeps the rest. Written the other way round the
 * trailing spread silently replaces the whole merged `assumptions`, which is how
 * the first draft handed the component a `beta_source` of undefined.
 */
const DCF_BASE = {
  assumptions: {
    base_fcf: 9.0e10, fcf_source: 'cash_flow_statement', fcf_period: '2023-09-30',
    growth_rate_year1: 0.08, growth_source: 'analyst_consensus_fwd',
    terminal_growth: 0.025, terminal_growth_source: 'platform_default',
    tax_rate: 0.21, projection_years: 10,
    risk_free_rate: 0.043, risk_free_source: 'us_treasury_10y',
    beta: 1.15, beta_source: 'computed',
    equity_risk_premium: 0.0431, equity_risk_premium_source: 'damodaran_2026_01',
    cost_of_equity: 0.0925, wacc_used: 0.0905, weight_equity: 0.97,
    currency: 'USD', reporting_currency: 'USD', fx_basis: 'single_currency',
  },
  enterprise_value: 3.2e12, net_debt: -5.0e10, equity_value: 3.25e12,
  fair_value_per_share: 210.5, current_price: 227.5, upside_pct: -7.4,
  diagnostics: { net_debt_assumed_zero: [] },
  // Both grids, populated. `dcf_valuation` has four return paths -- three
  // `{"error": ...}` dicts and one full result -- and the full one always
  // carries these, so `null` here would be a shape the backend cannot send.
  // The first draft used null and crashed the render; the crash was the mock's
  // fault, not the component's, and the component is right to rely on it.
  sensitivity: {
    terminal_growth_cols: [0.02, 0.0225, 0.025, 0.0275, 0.03],
    rows: [0.0805, 0.0855, 0.0905, 0.0955, 0.1005].map((wacc) => ({
      wacc,
      // A cell is null wherever that WACC/growth pair is non-viable (w <= g).
      values: [190.1, 198.2, 205.0, 212.4, null],
    })),
  },
  growth_sensitivity: {
    growth_rates: [0.04, 0.06, 0.08, 0.1, 0.12],
    values: [190.2, 198.1, 210.5, 224.0, 240.1],
  },
};

const dcf = (over = {}) => ({
  ...DCF_BASE,
  ...over,
  assumptions: { ...DCF_BASE.assumptions, ...(over.assumptions ?? {}) },
  diagnostics: { ...DCF_BASE.diagnostics, ...(over.diagnostics ?? {}) },
});

/** `/stock/{t}/analysis`, shaped as `financial_models.full_analysis` returns it. */
const analysis = (over = {}) => ({
  ticker: 'AAPL',
  company: {
    longName: 'Apple Inc.', sector: 'Technology', industry: 'Consumer Electronics',
    currency: 'USD', marketCap: 3.5e12,
  },
  // All six groups with every key, read out of `full_analysis` on the committed
  // AAPL fixture rather than guessed. A partial `ratios` is not a shape the
  // backend can send -- the first draft omitted `dupont` and the render threw on
  // `ratios.dupont.asset_turnover`, which is the mock being wrong, not the tab.
  ratios: {
    liquidity: { current_ratio: 0.98, quick_ratio: 0.9 },
    solvency: {
      debt_to_equity: 1.45, interest_coverage: 28.5,
      interest_coverage_period: '2023-09-30', net_debt: -5.0e10,
    },
    profitability: {
      gross_margin: 0.46, operating_margin: 0.31, net_margin: 0.25, roa: 0.28, roe: 1.6,
    },
    market: {
      pe_trailing: 30, pe_forward: 27, price_to_book: 45, ev_to_ebitda: 22,
      ev_to_revenue: 8, peg_ratio: 2.1, dividend_yield: 0.005,
    },
    dupont: {
      net_margin: 0.25, asset_turnover: 1.1, equity_multiplier: 5.7, roe_composed: 1.57,
    },
    growth: { revenue_growth: 0.08, earnings_growth: 0.12 },
    // Not a group: None whenever Total Revenue was read, as on every fixture.
    revenue_substitute: null,
  },
  dcf: dcf(),
  revenue_trend: [
    { period: '2022-09-24', revenue: 3.943e11 },
    { period: '2023-09-30', revenue: 3.833e11 },
  ],
  ...over,
});

/**
 * The two intrinsic models a DCF cannot replace, read out of `full_analysis` on
 * the committed fixtures rather than guessed — JPM through
 * `excess_returns_valuation` with its market bars, O through
 * `dividend_discount_valuation` without them.
 *
 * Without bars for O deliberately. With them its beta regresses to 0.4263 and
 * the model refuses, which is what production serves and what REFUSED_DDM below
 * pins. That leaves the *valued* dividend branch unreachable from any committed
 * fixture, so it would ship rendered by nothing — which is the whole reason this
 * shape is written out here.
 */
const EXCESS_RETURN = {
  book_value_of_equity: 342393000000.0, excess_return_pv: 218866798790.29,
  terminal_value_pv: 317325754526.54, equity_value: 878585553316.83,
  fair_value_per_share: 330.52, current_price: 359.24, upside_pct: -8.0,
  assumptions: {
    currency: 'USD', reporting_currency: 'USD', stage1_years: 1, stage2_years: 9,
    cost_of_equity_used: 0.0877, cost_of_equity_source: 'capm',
    terminal_growth: 0.025, terminal_growth_source: 'platform_default',
    fx_basis: 'single_currency', fx_rate_used: null,
    roe: 0.1580465153533972, roe_periods: 4, roe_latest: 0.1626230676444904,
    retention_ratio: 0.6954317278912959, growth_rate_explicit: 0.10991056125941125,
  },
  diagnostics: {
    excess_spread: 0.070347, implied_terminal_payout: 0.841819, current_payout: 0.304568,
    price_to_book: 2.789, book_value_per_share: 128.81, tangible_share_of_book: 0.8117,
    fair_value_latest_roe: 346.32, terminal_value_share: 0.361178, terminal_value_high: false,
  },
  sensitivity: {
    roe_cols: [0.138047, 0.148047, 0.158047, 0.168047, 0.178047],
    rows: [
      { cost_of_equity: 0.0777, values: [325.43, 364.49, 405.59, 448.8, 494.2] },
      { cost_of_equity: 0.0827, values: [292.83, 327.86, 364.71, 403.44, 444.13] },
    ],
  },
};

const DIVIDEND_DISCOUNT = {
  dividend_per_share: 3.12738, dividend_pv: 25.9219, terminal_value_pv: 43.5857,
  fair_value_per_share: 69.51, current_price: 62.7, upside_pct: 10.9,
  assumptions: {
    currency: 'USD', reporting_currency: 'USD', stage1_years: 1, stage2_years: 9,
    cost_of_equity_used: 0.0751, cost_of_equity_source: 'capm',
    terminal_growth: 0.025, terminal_growth_source: 'platform_default',
    fx_basis: 'single_currency', fx_rate_used: null,
    growth_rate_explicit: 0.044256116949842994, growth_periods: 3,
    dividend_per_share: 3.12738, dividend_period: '2025-12-31',
  },
  diagnostics: {
    terminal_value_share: 0.627064, terminal_value_high: false,
    growth_mean_yoy: 0.044504, share_count_growth: 0.4145,
    cost_of_equity_headroom: 0.0021, cost_of_debt_pre_tax: 0.073,
    implied_cost_of_equity: 0.080481, trailing_dividend_yield: 0.049878,
    payout_of_ffo_proxy: [
      { period: '2024-12-31', payout_of_ffo_proxy: 0.8299 },
      { period: '2025-12-31', payout_of_ffo_proxy: 0.8153 },
    ],
  },
  sensitivity: {
    terminal_growth_cols: [0.02, 0.0225, 0.025, 0.0275, 0.03],
    rows: [
      // The two rows production marks refused on O — their cost of equity sits
      // under the 7.30% pre-tax cost of debt above — and one that clears it, so
      // a test can tell the two renderings apart.
      { cost_of_equity: 0.0651, below_cost_of_debt: true,
        values: [78.63, 82.57, 87.01, 92.03, 97.76] },
      { cost_of_equity: 0.0701, below_cost_of_debt: true,
        values: [70.7, 73.82, 77.29, 81.16, 85.51] },
      { cost_of_equity: 0.0751, below_cost_of_debt: false,
        values: [64.21, 66.73, 69.51, 72.57, 75.98] },
    ],
  },
  growth_sensitivity: {
    growth_rates: [0.014256, 0.029256, 0.044256, 0.059256, 0.074256],
    values: [61.08, 65.17, 69.51, 74.1, 78.97],
  },
};

/** What production actually serves for O: the model declines to price it. */
const REFUSED_DDM = {
  error: "Cost of equity (6.20%) is below this company's pre-tax cost of debt "
    + '(7.30%). A lender ranks ahead of a shareholder, so the discount rate this '
    + 'model would apply to every dividend is not one the company could raise '
    + 'equity at — no fair value is reported rather than one built on it.',
};

/** A scorecard, only as much of one as this tab reads off it. */
const card = (over = {}) => ({
  classification: 'general', dcf_applicable: true,
  pillars: {
    valuation: { score: 55, metrics: { pe_trailing: { raw: 30, score: 50 } } },
    quality: { score: 82, metrics: { roe: { raw: 1.6, score: 70 } } },
  },
  ...over,
});

/** Route by path, the way the component's two independent fetches arrive. */
function route({ analysisBody = analysis(), scoreBody = card(), reject = null }) {
  get.mockImplementation((path) => {
    if (reject && path.includes(reject)) return Promise.reject(new Error('boom'));
    if (path.includes('/analysis')) return Promise.resolve(analysisBody);
    if (path.startsWith('/score/')) return Promise.resolve(scoreBody);
    return Promise.resolve({});
  });
}

async function mount(opts = {}) {
  route(opts);
  const r = render(<ModelsTab ticker="AAPL" />);
  await flush();
  return r;
}

beforeEach(() => {
  get.mockReset();
  post.mockReset();
  post.mockResolvedValue({});
});

describe('ModelsTab', () => {
  it('contains a refused DCF to its own panel, and renders the rest of the tab', async () => {
    // The exact string financial_models.py returns when there is no positive FCF.
    const message = 'No positive free cash flow available for a DCF.';
    const { container } = await mount({
      analysisBody: analysis({ dcf: { error: message } }),
    });

    expect(container.querySelector('.error-banner')?.textContent).toBe(message);

    // The blast radius is the assertion. A DCF that could not run must cost the
    // DCF panel and nothing else — the company header and the ratio tables are
    // computed from `ratios`, which arrived intact.
    expect(container.querySelector('.company-header')).not.toBeNull();
    expect(container.querySelector('.ratio-grid')).not.toBeNull();

    // And no figure from the absent valuation leaked out as a blank or a zero.
    expect(container.querySelector('.dcf-result')).toBeNull();
  });

  it('reads as sentences: one year is singular, and no space before a comma', async () => {
    // 2026-12-13. Both were on every DCF: "1 explicit years", and a chip
    // followed by " , which is above 4.0% long-run nominal GDP".
    const body = (years) => analysis({ dcf: dcf({
      assumptions: { stage1_years: years, stage2_years: 9 },
      diagnostics: { market_implied_terminal_growth: 0.07, market_implied_growth_high: true,
        nominal_gdp_growth: 0.04 },
    }) });
    const one = await mount({ analysisBody: body(1) });
    const text = one.container.querySelector('.dcf-panel').textContent;
    expect(text).toContain('1 explicit year + 9-year fade to terminal');
    expect(text).toContain('perpetual growth, which is above');
    one.unmount();
    const two = await mount({ analysisBody: body(2) });
    expect(two.container.querySelector('.dcf-panel').textContent).toContain('2 explicit years + 9-year');
    two.unmount();
  });

  it('leaves an unavailable upside uncoloured rather than green', async () => {
    // `upside_pct` is null whenever fx_basis is 'rate_unavailable': the model ran,
    // but its answer is in a currency the price cannot be compared against.
    // `null >= 0` is true in JS, so the naive ternary paints it as a gain.
    const { container } = await mount({
      analysisBody: analysis({
        dcf: dcf({
          upside_pct: null,
          assumptions: { fx_basis: 'rate_unavailable', currency: 'HKD' },
        }),
      }),
    });

    const upside = [...container.querySelectorAll('.dcf-big')]
      .find((el) => el.textContent.includes('%'));
    expect(upside).toBeDefined();
    expect(upside.className).not.toMatch(/\b(up|down)\b/);
  });

  it('keeps the tab when the scorecard fetch fails, since it is the enhancement', async () => {
    // The two fetches are independent on purpose: the quality bars beside each
    // ratio come from /score, and the component's own comment says a failure
    // there "must not blank the tab". Nothing pinned that it still does not.
    //
    // What catches a regression here is the run's exit code, not these
    // assertions. Measured: deleting the `.catch` leaves all four tests passing
    // and the summary reading "4 passed", while vitest exits 1 with "caught 1
    // unhandled error". The assertions below confirm the tab is intact; mounting
    // it against a rejecting fetch is what surfaces the rejection at all.
    const { container } = await mount({ reject: '/score/' });

    expect(container.querySelector('.error-banner')).toBeNull();
    expect(container.querySelector('.ratio-grid')).not.toBeNull();
  });

  it('leaves an unavailable intrinsic upside uncoloured rather than green', async () => {
    // `null >= 0` is true in JS, so the obvious expression paints a withheld
    // comparison green. The DCF panel already carries this guard and a test for
    // it; the new panel reproduced the guard and, until a mutation said so,
    // nothing here would have noticed if it were dropped.
    const { container } = await mount({
      analysisBody: analysis({
        excess_return: {
          ...EXCESS_RETURN,
          upside_pct: null,
          assumptions: { ...EXCESS_RETURN.assumptions, fx_basis: 'rate_unavailable' },
        },
      }),
    });
    const upside = [...container.querySelectorAll('.intrinsic-panel .dcf-big')]
      .find((el) => el.textContent.includes('%'));
    expect(upside).toBeTruthy();
    expect(upside.className).not.toMatch(/\b(up|down)\b/);
    // And the reason the comparison is missing is stated, not left blank.
    expect(container.querySelector('.intrinsic-panel').textContent).toContain(
      'withheld rather than made across two units',
    );
  });

  it('says an unreported debt balance moved the discount rate, not only the bridge', async () => {
    // The chip named the equity bridge and stopped there, but the same absent
    // field is read a second time by `_wacc` as the debt leg of the capital
    // structure weights. Measured on the fixtures, that second reading alone
    // moves fair value -12.3% (0002.HK) to +22.8% (O) — O in the opposite
    // direction from the rest, because its cost of debt exceeds its cost of
    // equity, so dropping the debt weight *lowers* its WACC.
    const { container } = await mount({
      analysisBody: analysis({
        dcf: dcf({ diagnostics: { net_debt_assumed_zero: ['total_debt'] } }),
      }),
    });
    const chip = [...container.querySelectorAll('.warn-chip')]
      .find((n) => n.textContent.includes('not reported'));

    expect(chip).toBeDefined();
    expect(chip.textContent).toContain('equity bridge');
    expect(chip.textContent).toMatch(/WACC|discount rate/);
  });

  it('does not claim a moved discount rate when only the cash leg is unreported', async () => {
    // The half that keeps the sentence true rather than merely longer. `_wacc`
    // never reads `totalCash` — measured, a missing cash balance moves WACC by
    // exactly 0.00pp — so it belongs to the bridge alone. This passes before the
    // change as well as after: it is here to stop the new clause being made
    // unconditional, which a mutation confirms it does.
    const { container } = await mount({
      analysisBody: analysis({
        dcf: dcf({ diagnostics: { net_debt_assumed_zero: ['total_cash'] } }),
      }),
    });
    const chip = [...container.querySelectorAll('.warn-chip')]
      .find((n) => n.textContent.includes('not reported'));

    expect(chip).toBeDefined();
    expect(chip.textContent).toContain('equity bridge');
    expect(chip.textContent).not.toMatch(/WACC|discount rate/);
  });

  it('claims no conversion when the statements are already in the traded currency', async () => {
    // `reporting_currency` is always sent, so gating the footnote on its mere
    // presence would print "converted from USD at —" on every US company.
    // Caught by mutation only after the fixtures started carrying the field.
    const { container } = await mount({
      analysisBody: analysis({ excess_return: EXCESS_RETURN }),
    });
    const panel = container.querySelector('.intrinsic-panel');
    expect(panel.textContent).not.toContain('converted from');
    expect(panel.textContent).not.toContain('unit-free');
  });

  it('prints the risk-free ceiling it did not apply, and what it would have cost', async () => {
    // Until 2026-08-31 a CNY reporter's terminal growth was silently cut to its
    // sovereign yield — 1.10% for 0700.HK against a 9.39% year-one consensus,
    // worth 539.04 against 652.41. The rate is reported instead of applied now,
    // and the entire point of that trade is that the reader sees the figure that
    // was dropped. Applying the anchor without showing the ceiling would be the
    // same silent behaviour with a different default.
    const { container } = await mount({
      analysisBody: analysis({
        dcf: dcf({
          assumptions: {
            terminal_growth: 0.025, terminal_growth_source: 'platform_default',
            terminal_growth_anchor: 0.025, risk_free_rate: 0.011,
            terminal_growth_ceilings: { nominal_gdp_growth: 0.04, risk_free_rate: 0.011 },
            terminal_growth_alternative: {
              ceiling: 'risk_free_rate', rate: 0.011,
              fair_value_per_share: 539.04, upside_pct: 12.0, refused: null,
            },
          },
        }),
      }),
    });
    const text = container.querySelector('.dcf-panel').textContent;
    expect(text).toContain('reported here rather than');
    expect(text).toContain('539.04');
  });

  it('shows a withheld DCF as a notice, with the way to get a figure', async () => {
    // Not the error banner: nothing failed, and a rate of the reader's own runs.
    const message = 'The WACC (2.94%) is only 0.44 percentage points above the 2.50% growth.';
    const { container } = await mount({
      analysisBody: analysis({ dcf: { error: message, withheld: 'narrow_spread' } }),
    });
    const panel = container.querySelector('.dcf-panel');
    expect(panel.querySelector('.notice-banner').textContent).toBe(message);
    expect(panel.querySelector('.error-banner')).toBeNull();
    expect(panel.textContent).toContain('Type a WACC or a terminal growth rate above');
    expect(panel.querySelector('.dcf-result')).toBeNull();
  });

  it('offers no rate to type where the statements predate a merger', async () => {
    // Any rate would divide one company's cash flow by two companies' shares.
    const refused = { error: 'There are 1.85 times as many shares now.', withheld: 'shares_issued' };
    const { container } = await mount({
      analysisBody: analysis({ dcf: refused, excess_return: refused }),
    });
    expect(container.querySelector('.dcf-panel .notice-banner').textContent).toContain('1.85 times');
    expect(container.querySelector('.intrinsic-panel .notice-banner').textContent).toContain('1.85 times');
    expect(container.textContent).not.toContain('to see what the model gives');
    expect(container.textContent).not.toContain('does not apply to this company type');
  });

  it('prints a cell below zero as nothing left, not as a negative price', async () => {
    const { container } = await mount({
      analysisBody: analysis({
        dcf: dcf({
          sensitivity: { ...DCF_BASE.sensitivity, rows: [{ wacc: 0.0655, values: [-13.2, 0, 4.1, 9, null] }] },
        }),
      }),
    });
    const cells = [...container.querySelectorAll('.dcf-panel .sens-table tbody tr')][0];
    expect([...cells.querySelectorAll('td')].slice(1).map((td) => td.textContent))
      .toEqual(['≤ 0', '≤ 0', '4.1', '9', '—']);
  });

  it('does not tell a bank whose value is withheld that no model fits it', async () => {
    const { container } = await mount({
      analysisBody: analysis({
        excess_return: { error: 'The cost of equity (3.49%) is too close.', withheld: 'narrow_spread' },
      }),
    });
    const panel = container.querySelector('.intrinsic-panel');
    expect(panel.textContent).toContain('Type a cost of equity or a terminal growth rate below');
    expect(panel.textContent).not.toContain('does not apply to this company type');
    expect(panel.querySelectorAll('input').length).toBe(3);
  });

  it('warns under the headline of either model when the rate is below growth', async () => {
    const low = {
      reporting_currency: 'CNY', terminal_growth_alternative: {
        ceiling: 'risk_free_rate', rate: 0.0092, fair_value_per_share: 140.15, upside_pct: 170.3,
      },
    };
    const { container } = await mount({
      analysisBody: analysis({
        dcf: dcf({ assumptions: { ...low, wacc: 0.0905 } }),
        excess_return: {
          ...EXCESS_RETURN,
          assumptions: { ...EXCESS_RETURN.assumptions, ...low, cost_of_equity: 0.0877 },
        },
      }),
    });
    const bank = container.querySelector('.intrinsic-panel .notice-banner').textContent;
    expect(bank).toContain('The Excess return fair value is likely too high.');
    expect(bank).toContain('it would be 140.15 and not 330.52.');
    expect(container.querySelector('.dcf-panel .low-rate-note').textContent)
      .toContain('The DCF fair value is likely too high.');
  });

  it('leaves that warning off a DCF that does not apply to the company', async () => {
    const { container } = await mount({
      scoreBody: card({ dcf_applicable: false, classification: 'financials_bank' }),
      analysisBody: analysis({
        dcf: dcf({
          assumptions: {
            wacc: 0.0905, reporting_currency: 'CNY',
            terminal_growth_alternative: { rate: 0.0092, fair_value_per_share: 805.93 },
          },
        }),
      }),
    });
    const panel = container.querySelector('.dcf-panel');
    expect(panel.textContent).toContain('does not apply to a financials bank');
    expect(panel.querySelector('.low-rate-note')).toBeNull();
  });

  it('drops that warning once the reader types a discount rate, and not before', async () => {
    // Recalculate always sends the WACC box, which holds the platform's own rate
    // to one decimal, so a small difference is rounding and not a choice.
    const at = (used) => dcf({
      assumptions: {
        wacc: 0.0664, wacc_used: used, reporting_currency: 'CNY',
        terminal_growth_alternative: { rate: 0.0092, fair_value_per_share: 587.08 },
      },
    });
    const rounded = await mount({ analysisBody: analysis({ dcf: at(0.066) }) });
    expect(rounded.container.querySelector('.dcf-panel .notice-banner')).not.toBeNull();
    rounded.unmount();
    const typed = await mount({ analysisBody: analysis({ dcf: at(0.1) }) });
    expect(typed.container.querySelector('.dcf-panel .notice-banner')).toBeNull();
  });

  it('names the unit on a bridge whose figures were converted', async () => {
    // The one fx_basis no fixture exercised. The bridge figures are converted at
    // the output boundary — the excess return model did not do that until P5a
    // found it — so the footnote may only claim a conversion that happened, and
    // the unit has to be on screen beside the numbers rather than inferred.
    const { container } = await mount({
      analysisBody: analysis({
        excess_return: {
          ...EXCESS_RETURN,
          assumptions: {
            ...EXCESS_RETURN.assumptions,
            currency: 'HKD', reporting_currency: 'CNY',
            fx_basis: 'converted', fx_rate_used: 1.1,
          },
        },
      }),
    });
    const panel = container.querySelector('.intrinsic-panel');
    const titles = [...panel.querySelectorAll('.sens-title')].map((el) => el.textContent);
    expect(titles.some((t) => t.includes('HKD') && t.includes('aggregate'))).toBe(true);
    expect(panel.textContent).toContain('converted from CNY at 1.1');
    expect(panel.textContent).toContain('the ratios are unit-free and are not');
  });

  it('names the unit as per share for the dividend model', async () => {
    const { container } = await mount({
      analysisBody: analysis({ dividend_discount: DIVIDEND_DISCOUNT }),
    });
    const titles = [...container.querySelectorAll('.intrinsic-panel .sens-title')]
      .map((el) => el.textContent);
    expect(titles.some((t) => t.includes('USD per share'))).toBe(true);
    expect(titles.some((t) => t.includes('aggregate'))).toBe(false);
  });

  /**
   * React skips `onChange` when the value it last wrote matches the one being
   * assigned, so setting `.value` directly is swallowed on a controlled input.
   * Going through the prototype setter is what makes it see the change — the
   * same helper `PortfolioTab.test.jsx` needs, for the same reason.
   */
  const setValue = (input, value) => {
    const setter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype, 'value').set;
    act(() => {
      setter.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  };

  const recalcWith = async (container, values) => {
    const inputs = [...container.querySelectorAll('.intrinsic-panel input')];
    values.forEach((v, i) => v !== null && setValue(inputs[i], v));
    await act(async () => {
      click(container.querySelector('.intrinsic-panel button'));
    });
  };

  it('sends a bank its own driver, as a fraction, and omits the other model\'s', async () => {
    const { container } = await mount({
      analysisBody: analysis({ excess_return: EXCESS_RETURN }),
    });
    post.mockResolvedValue({ ...EXCESS_RETURN, fair_value_per_share: 401.5 });

    // Driver, terminal growth, cost of equity — the third left blank.
    await recalcWith(container, ['18', '2', null]);

    expect(post).toHaveBeenCalledWith('/stock/AAPL/intrinsic', {
      roe: 0.18,
      terminal_growth: 0.02,
      // Blank means measured, the convention the DCF controls already use.
      cost_of_equity: null,
    });
    // `growth_rate` is the other model's input and the endpoint refuses a body
    // carrying it, so it must not be sent at all rather than sent as null.
    expect(Object.keys(post.mock.calls[0][1])).not.toContain('growth_rate');
    // And the answer on screen is the one that came back, not the one loaded.
    expect(container.querySelector('.intrinsic-panel').textContent).toContain('401.5');
  });

  it('sends a REIT dividend growth rather than a return on equity', async () => {
    const { container } = await mount({
      analysisBody: analysis({ dividend_discount: DIVIDEND_DISCOUNT }),
    });
    post.mockResolvedValue(DIVIDEND_DISCOUNT);

    await recalcWith(container, ['6', null, '9']);

    expect(post).toHaveBeenCalledWith('/stock/AAPL/intrinsic', {
      growth_rate: 0.06, terminal_growth: null, cost_of_equity: 0.09,
    });
    expect(Object.keys(post.mock.calls[0][1])).not.toContain('roe');
  });

  it('keeps the controls on a refusal, which is the only way out of one', async () => {
    // O's model declines at its regressed beta. If the inputs lived below the
    // refusal branch the one company type that most needs them would be the
    // only one never shown them — so the escape hatch is asserted, not assumed.
    const { container } = await mount({
      analysisBody: analysis({ dividend_discount: REFUSED_DDM }),
    });
    expect(container.querySelector('.intrinsic-panel .notice-banner')).not.toBeNull();
    expect(container.querySelectorAll('.intrinsic-panel input')).toHaveLength(3);

    post.mockResolvedValue(DIVIDEND_DISCOUNT);
    await recalcWith(container, [null, null, '9']);

    expect(post).toHaveBeenCalledWith('/stock/AAPL/intrinsic', {
      growth_rate: null, terminal_growth: null, cost_of_equity: 0.09,
    });
    // The refusal is replaced by the valuation it was standing in for.
    const panel = container.querySelector('.intrinsic-panel');
    expect(panel.querySelector('.notice-banner')).toBeNull();
    expect(panel.textContent).toContain('69.51');
  });

  it('shows a rejected request instead of blanking the panel', async () => {
    // The endpoint 400s a body that names the wrong model's input. That has to
    // read as an answer, not as an empty tab — the same treatment a model's own
    // refusal gets, and the failure `ErrorBoundary` would otherwise turn into an
    // unmounted tab.
    const { container } = await mount({
      analysisBody: analysis({ excess_return: EXCESS_RETURN }),
    });
    post.mockRejectedValue(new Error('roe is not an input to the dividend discount model'));

    await recalcWith(container, ['18', null, null]);

    const panel = container.querySelector('.intrinsic-panel');
    expect(panel.querySelector('.notice-banner').textContent).toContain('roe is not an input');
    expect(panel.querySelectorAll('input')).toHaveLength(3);
  });

  it('offers the measured figures as placeholders so blank is not blank', async () => {
    const { container } = await mount({
      analysisBody: analysis({ excess_return: EXCESS_RETURN }),
    });
    const inputs = [...container.querySelectorAll('.intrinsic-panel input')];

    expect(inputs.map((el) => el.placeholder)).toEqual(['15.80', '2.50', '8.77']);
    expect(inputs.every((el) => el.value === '')).toBe(true);
  });

  it('strikes out the rates the model refuses instead of pricing them', async () => {
    // The grid sweeps +/-1pp around a cost of equity that clears this REIT's
    // pre-tax cost of debt by 21bp, so two of its rows land under it. They were
    // painted green-and-red like any other answer while the panel's own refusal
    // banner said the model will not price at such a rate — one screen, two
    // opposite claims about one number.
    const { container } = await mount({
      analysisBody: analysis({ dividend_discount: DIVIDEND_DISCOUNT }),
    });
    // Scoped twice over: the DCF panel below draws a sensitivity table of its
    // own, and this panel draws a second one for the growth sweep.
    const grid = container.querySelector('.intrinsic-panel .sens-table');
    const rows = [...grid.querySelectorAll('tbody tr')];
    expect(rows).toHaveLength(3);

    const voided = rows.filter((r) => r.className.includes('sens-row-void'));
    expect(voided.map((r) => r.querySelector('td').textContent)).toEqual(['6.51%', '7.01%']);

    // Struck out, not hidden: the numbers are still readable, they just stop
    // claiming the company is cheap. 78.63 is above the 62.70 price and would
    // otherwise be painted as upside.
    expect(voided[0].textContent).toContain('78.63');
    voided.forEach((r) => [...r.querySelectorAll('td')].forEach((td) => {
      expect(td.className).not.toContain('cell-up');
      expect(td.className).not.toContain('cell-down');
    }));

    // And the row that clears the cost of debt is still coloured, or this test
    // would pass just as well against a table that never colours anything.
    const live = rows.find((r) => !r.className.includes('sens-row-void'));
    expect(live.querySelectorAll('.cell-up, .cell-down').length).toBe(5);

    expect(container.textContent).toContain('own pre-tax cost of debt');
  });

  it('renders no intrinsic panel for a company whose DCF applies', async () => {
    // The AAPL shape: `full_analysis` gates both keys to null off their own
    // company type, and the mock leaves them undefined, which is the same
    // question asked a second way. Neither may produce a panel — an empty shell
    // above the DCF would read as a model that ran and found nothing.
    const { container } = await mount({});
    expect(container.querySelector('.intrinsic-panel')).toBeNull();
    expect(container.querySelector('.dcf-result')).not.toBeNull();
  });

  it('values a bank on excess return, above the DCF panel that cannot', async () => {
    const { container } = await mount({
      analysisBody: analysis({ excess_return: EXCESS_RETURN }),
      scoreBody: card({ classification: 'financials_bank', dcf_applicable: false }),
    });
    const panel = container.querySelector('.intrinsic-panel');
    expect(panel).not.toBeNull();
    expect(panel.textContent).toContain('Excess return');
    expect(panel.textContent).toContain('330.52');
    expect(panel.textContent).toContain('-8%');

    // Above, not below. The DCF panel carries the banner saying it does not
    // apply here, so meeting it first would answer the reader's question with
    // the model that has no answer.
    // Keyed on `.dcf-panel` rather than on `.dcf-controls`: this panel now
    // carries controls of its own, styled by the same class, so the input row
    // stopped being the thing that identifies the DCF.
    const panels = [...container.querySelectorAll('.panel')];
    expect(panels.indexOf(panel)).toBeLessThan(
      panels.findIndex((el) => el.classList.contains('dcf-panel')),
    );

    // Aggregate, and abbreviated as such — the other model's bridge is per share
    // and runs in tens, which is the contrast the shared formatter has to keep.
    expect(panel.textContent).toContain('342.39B');
    // The grid is the model's own axis, not the DCF's.
    expect(panel.querySelector('.sens-table thead').textContent).toContain('ROE');
    // ...and the one-dimensional ROE sweep is deliberately not drawn beside it:
    // it is the middle row of that grid, which is why comps declines to union it.
    expect(panel.querySelectorAll('.sens-table')).toHaveLength(1);
  });

  it('prices a REIT on its dividends, with the sweep the grid cannot reach', async () => {
    const { container } = await mount({
      analysisBody: analysis({ dividend_discount: DIVIDEND_DISCOUNT }),
      scoreBody: card({ classification: 'real_estate_reit', dcf_applicable: false }),
    });
    const panel = container.querySelector('.intrinsic-panel');
    expect(panel.textContent).toContain('Dividend discount');
    expect(panel.textContent).toContain('69.51');
    expect(panel.textContent).toContain('+10.9%');
    // Per share from the first line: the bridge starts at the declared dividend
    // and its period, not at an aggregate distribution.
    expect(panel.textContent).toContain('3.13');
    expect(panel.textContent).toContain('2025-12-31');

    // Two grids here and one for the bank, and the asymmetry is the point.
    expect(panel.querySelectorAll('.sens-table')).toHaveLength(2);
    expect(panel.textContent).toContain('dividend growth rate');
  });

  it('colours each grid cell against the price, not against itself', async () => {
    // The grid's only visual claim: which assumptions put fair value above what
    // the market charges. Painting every cell one colour left all 196 tests
    // green — found by mutation, so the discrimination is asserted here rather
    // than assumed from the class names existing.
    const { container } = await mount({
      analysisBody: analysis({ excess_return: EXCESS_RETURN }),
    });
    const firstRow = container.querySelectorAll('.intrinsic-panel .sens-table tbody tr')[0];
    const cells = [...firstRow.querySelectorAll('td')].slice(1);

    // 325.43 sits below the 359.24 price and the other four above it.
    expect(cells.map((c) => c.className)).toEqual([
      'cell-down', 'cell-up', 'cell-up', 'cell-up', 'cell-up',
    ]);
    expect(cells[0].textContent).toBe('325.43');
  });

  it('shows a refusal as the answer rather than an empty panel', async () => {
    const { container } = await mount({
      analysisBody: analysis({ dividend_discount: REFUSED_DDM }),
      scoreBody: card({ classification: 'real_estate_reit', dcf_applicable: false }),
    });
    const panel = container.querySelector('.intrinsic-panel');
    expect(panel).not.toBeNull();
    expect(panel.querySelector('.notice-banner').textContent).toContain(
      'below this company',
    );
    // Nothing that would need `assumptions` to exist. An `{"error": ...}` dict
    // has no other key, and a single unguarded read of one throws inside render
    // and takes the whole tab down with it — the failure this file exists for.
    expect(panel.querySelector('.dcf-result')).toBeNull();
    expect(panel.querySelector('.sens-table')).toBeNull();
  });

  it('labels the intrinsic figures in the currency the model reports', async () => {
    // The company header says HKD; the model says USD. Printing an unlabelled
    // number under a header in the other unit is the bug the DCF panel already
    // carries a comment about.
    const { container } = await mount({
      analysisBody: analysis({
        company: { longName: 'X', sector: 'S', industry: 'I', currency: 'HKD', marketCap: 1e9 },
        excess_return: EXCESS_RETURN,
      }),
    });
    const labels = [...container.querySelectorAll('.intrinsic-panel .dcf-label')]
      .map((el) => el.textContent);
    expect(labels).toContain('Fair value / share USD');
    expect(labels).toContain('Current price USD');
  });

  it('draws no NaN into the revenue chart when there is one period, or none', async () => {
    // `Math.min(...[])` is Infinity, and a one-point line has no span to divide
    // by. Both reach the SVG as coordinate strings rather than as an exception,
    // so only the rendered attribute shows the difference.
    const one = await mount({
      analysisBody: analysis({ revenue_trend: [{ period: '2023-09-30', revenue: 3.8e11 }] }),
    });
    const points = one.container.querySelector('.rev-spark polyline')?.getAttribute('points');
    expect(points ?? '').not.toMatch(/NaN|Infinity/);
    one.unmount();

    const none = await mount({ analysisBody: analysis({ revenue_trend: [] }) });
    expect(none.container.querySelector('.rev-spark')).toBeNull();
    expect(none.container.textContent).toContain('No revenue history available.');
  });
});

describe('a revenue row read from its substitute', () => {
  // `statements.REVENUE_SUBSTITUTE`, as `ratio_analysis` sends it once Yahoo
  // serves no Total Revenue, which it has not since 2026-12-11.
  const SUBSTITUTE = 'Operating Revenue in place of Total Revenue, which is not reported';
  const served = () => {
    const base = analysis();
    return analysis({ ratios: { ...base.ratios, revenue_substitute: SUBSTITUTE } });
  };
  const dupontCard = (container) =>
    [...container.querySelectorAll('.ratio-card')].find((c) =>
      c.textContent.includes('DuPont'));
  const revenuePanel = (container) => container.querySelector('.rev-trend')?.closest('.panel');

  it('names it under the DuPont card and under the revenue chart', async () => {
    const { container } = await mount({ analysisBody: served() });
    expect(dupontCard(container).querySelector('.ratio-card-note')?.textContent).toBe(
      `Net margin and asset turnover use ${SUBSTITUTE}.`);
    expect(revenuePanel(container).querySelector('.revenue-row-note')?.textContent).toBe(
      `Plotted from ${SUBSTITUTE}.`);
  });

  it('says nothing when Total Revenue was read', async () => {
    const { container } = await mount();
    expect(dupontCard(container).querySelector('.ratio-card-note')).toBeNull();
    expect(revenuePanel(container).querySelector('.revenue-row-note')).toBeNull();
    expect(container.textContent).not.toContain('in place of');
  });
});

describe('the intrinsic panel\'s audit rows', () => {
  /**
   * `.dcf-audit-row > .dcf-label` is pinned to **92px** in `index.css`, sized
   * for the DCF's labels — "Inputs used", "Trust checks" — which are two words
   * and whose prose lives in the sibling span beside them. The excess-return
   * and dividend-discount panels reuse the same row but put their explanatory
   * note *inside* the label, so a sentence is force-wrapped into 92px of
   * uppercase letter-spaced text.
   *
   * Measured in Chrome against the real stylesheet, 2026-08-31: "Spread over
   * cost of equity — claimed to persist forever …" is 142 characters and wrapped
   * to **15 lines**, a 278px-tall row, while the value column beside it was
   * 1104px wide holding the five characters "7.03%".
   *
   * Every note in this panel is an `<em>` and the only other `<em>` in the file
   * is in a `.chart-note`, so "no `<em>` inside a `.dcf-label`" is exactly the
   * property, not a proxy for it.
   */
  it('keeps the prose out of the 92px label column', async () => {
    const { container } = await mount({
      analysisBody: analysis({
        excess_return: {
          ...EXCESS_RETURN,
          // Lights up the fourth note, which is conditional on the flag and so
          // is unreachable from the fixture as committed.
          diagnostics: { ...EXCESS_RETURN.diagnostics, terminal_value_high: true },
        },
      }),
    });
    expect(container.querySelectorAll('.dcf-audit-row')).not.toHaveLength(0);
    expect(container.querySelectorAll('.dcf-label em')).toHaveLength(0);
  });

  it('keeps each note, beside its value where the DCF puts its prose', async () => {
    const { container } = await mount({
      analysisBody: analysis({ excess_return: EXCESS_RETURN }),
    });
    const row = [...container.querySelectorAll('.dcf-audit-row')].find(
      (r) => r.querySelector('.dcf-label')?.textContent.trim() === 'Return on equity');
    expect(row).toBeTruthy();
    expect(row.lastElementChild.textContent).toContain('mean of 4 reported periods');
  });

  /**
   * The 92px column is the DCF's, and it fits the DCF's two-word labels. These
   * panels' labels run to 31 characters, so they still wrapped to three lines
   * after the prose moved out. Widening the shared rule would have made the DCF
   * pay for it — its value column, which holds a paragraph, would lose 138px.
   *
   * The width lives in `index.css` and jsdom has no layout engine, so what is
   * checkable here is the wiring: the two blocks that need it carry the class
   * and the DCF's block does not. Measured separately in Chrome: the widest
   * label is "Payout the terminal phase needs" at 211px under Segoe UI, 233px
   * under Arial and Liberation Sans, 239px under Verdana — which is where the
   * 240px in the stylesheet comes from.
   */
  it('widens its own label column and leaves the DCF panel alone', async () => {
    const { container } = await mount({
      analysisBody: analysis({ excess_return: EXCESS_RETURN }),
    });
    const blocks = [...container.querySelectorAll('.dcf-audit')];
    const wide = blocks.filter((n) => n.classList.contains('dcf-audit-intrinsic'));
    expect(wide).toHaveLength(2);

    const dcfBlock = blocks.find((n) => n.textContent.includes('Inputs used'));
    expect(dcfBlock).toBeTruthy();
    expect(dcfBlock.classList.contains('dcf-audit-intrinsic')).toBe(false);
  });
});

/**
 * Phase 3.2, 2026-12-12. Each model leads with the range its own grid supports
 * and gives the central figure second. The range arrives on the payload as
 * `fair_value_band` (`main.with_band`), the same numbers the Scorecard's bar
 * draws, so these only check that the tab leads with it and falls back cleanly.
 */
describe('the fair value leads with its range', () => {
  const figure = (panel) => {
    const first = panel.querySelector('.dcf-result > div');
    return {
      label: first.querySelector('.dcf-label').textContent,
      big: first.querySelector('.dcf-big').textContent,
      sub: first.querySelector('.dcf-sub'),
    };
  };
  const upside = (panel) => [...panel.querySelectorAll('.dcf-result .dcf-label')]
    .map((el) => el.textContent).find((t) => t.startsWith('Upside'));

  it('shows the DCF range first and the central estimate beneath it', async () => {
    const band = { low: 196.6, high: 206.85, basis: 'sensitivity 25th–75th + growth' };
    const { container } = await mount({
      analysisBody: analysis({ dcf: { ...DCF_BASE, fair_value_band: band } }),
    });
    const panel = container.querySelector('.dcf-result').parentElement;
    const f = figure(panel);
    expect(f.label).toBe('Fair value range / share USD');
    expect(f.big).toBe('196.6–206.85');
    expect(f.sub.textContent).toBe('central estimate 210.5');
    expect(f.sub.title).toBe('Range: sensitivity 25th–75th + growth, as on the Scorecard');
    expect(upside(panel)).toBe('Upside to central estimate');
  });

  it('does the same for a bank, in the currency its model reports', async () => {
    const band = { low: 309.45, high: 405.59, basis: 'ROE x cost of equity, 25th-75th' };
    const { container } = await mount({
      analysisBody: analysis({
        company: { longName: 'X', sector: 'S', industry: 'I', currency: 'HKD', marketCap: 1e9 },
        excess_return: { ...EXCESS_RETURN, fair_value_band: band },
      }),
    });
    const f = figure(container.querySelector('.intrinsic-panel'));
    expect(f.label).toBe('Fair value range / share USD');
    expect(f.big).toBe('309.45–405.59');
    expect(f.sub.textContent).toBe('central estimate 330.52');
  });

  it('falls back to the single figure, under its old label, when there is no range', async () => {
    const { container } = await mount({
      analysisBody: analysis({ dcf: { ...DCF_BASE, fair_value_band: null } }),
    });
    const panel = container.querySelector('.dcf-result').parentElement;
    const f = figure(panel);
    expect(f.label).toBe('Fair value / share USD');
    expect(f.big).toBe('210.5');
    expect(f.sub).toBeNull();
    expect(upside(panel)).toBe('Upside');
  });
});

describe('how to read the models', () => {
  it('opens with a closed reading guide and ends with a closed glossary', async () => {
    const { container } = await mount({});
    const guides = [...container.querySelectorAll('details.guide')];
    expect(guides.map((d) => d.querySelector('summary').textContent))
      .toEqual(['How to read this page', 'Glossary']);
    expect(guides.every((d) => !d.open)).toBe(true);
    expect(guides[0].textContent).toContain('central estimate');
  });
});

describe('in Chinese', () => {
  afterEach(() => setLang('en'));

  // Every branch of the DCF panel that has words in it, in as few mounts as they
  // can share one. The text is checked rather than the calls to t(): those are
  // i18n.test.js's, and it cannot see a sentence that was never passed to one.
  const FULL = dcf({
    fair_value_band: { low: 180, high: 240, basis: 'sensitivity 25th–75th + growth' },
    assumptions: {
      beta_reported: 0.17, beta_reported_credible: false, beta_r_squared: 0.03,
      beta_confidence_interval: [0.08, 0.49], beta_regressed: 0.2888, beta: 0.3,
      risk_free_source: 'hkgb_10y_less_spread', equity_risk_premium_market: 'Hong Kong',
      equity_risk_premium_source: 'mature_market',
      credit_spread: 0.0085, interest_coverage: 9.1, interest_coverage_period: '2023-09-30',
      fcf_sbc: 1.2e10, sbc_basis: 'statement_sbc', stage1_years: 1, stage2_years: 9,
      fx_basis: 'converted', reporting_currency: 'CNY', currency: 'HKD', fx_rate_used: 1.17,
      price_as_of: 1796000000, price_delayed_by_minutes: 15,
      terminal_growth_anchor: 0.025,
      terminal_growth_ceilings: { nominal_gdp_growth: 0.04, risk_free_rate: 0.0092 },
      terminal_growth_alternative: { rate: 0.0092, fair_value_per_share: 140.2 },
    },
    diagnostics: {
      net_debt_assumed_zero: ['total_debt', 'total_cash'], terminal_value_share: 0.81,
      terminal_value_high: true, terminal_spread: 0.031, cost_of_equity_below_debt: true,
      cost_of_debt_pre_tax: 0.0384, implied_exit_ev_ebitda: 13.7, current_ev_ebitda: 9.4,
      market_implied_terminal_growth: 0.07, market_implied_growth_high: true,
      nominal_gdp_growth: 0.04,
      equity_bridge: {
        period: '2025-12-31', disappeared: ['preferred'], fair_value_including_associates: 800.9,
        per_share: { minority_interest: -11.3, preferred: -2, marked_securities: 82.6, associates_at_cost: 45.3 },
      },
      base_year: {
        periods: 4, ratio_to_mean: 1.2, driver: 'operating_cash', driver_note: 'both_adverse',
        operating_delta: 0.048, capex_delta: 0.034, mean_fcf_margin: 0.24, mean_sbc_margin: 0.036,
        fair_value_normalised: 190, fair_value_normalised_upside_pct: -16.5,
        history: [{ period: '2025-12-31', operating_margin_cash: 0.4, capex_to_revenue: 0.15, fcf_margin: 0.25, sbc_to_revenue: 0.034 }],
      },
      base_fcf_quality: {
        anomalous: true, conversion: 0.4, reference: 1.1, deviation: -0.6, normalised_fcf: 8e10,
        bridge: [{ label: 'Operating cash flow, as reported', value: 9e10 }],
      },
    },
  });

  /** Text and tooltips with two English words in a row, which no name here has. */
  function english(container) {
    const tips = [...container.querySelectorAll('[title], [placeholder]')]
      .map((el) => el.title || el.placeholder);
    container.querySelectorAll('.glossary-en, .company-header').forEach((el) => el.remove());
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walker.nextNode()) texts.push(walker.currentNode.data);
    expect(texts.length).toBeGreaterThan(80);
    return [...texts, ...tips].filter((s) => /\b[A-Za-z]{2,} [A-Za-z]{2,}\b/.test(s));
  }

  it('has no English sentence of its own left on the DCF panel', async () => {
    setLang('zh-Hant');
    const ratios = {
      ...analysis().ratios,
      revenue_substitute: 'Operating Revenue in place of Total Revenue, which is not reported',
    };
    const first = await mount({ analysisBody: analysis({ dcf: FULL, ratios }) });
    expect(first.container.querySelector('.low-rate-note')).not.toBeNull();
    expect(english(first.container)).toEqual([]);
    first.unmount();

    // The other side of each either/or above.
    const other = dcf({
      fair_value_band: { low: 180, high: 240, basis: 'sensitivity range' },
      assumptions: {
        ...FULL.assumptions, fx_basis: 'rate_unavailable', terminal_growth_source: 'user',
        beta_source: 'peer_median_relevered', beta_reported_credible: true, fcf_period: null,
        fcf_source: 'info_freecashflow', price_delayed_by_minutes: null, interest_coverage_period: null,
      },
      diagnostics: {
        ...FULL.diagnostics, net_debt_assumed_zero: ['total_cash'], market_implied_growth_high: false,
        implied_exit_ev_ebitda: 7, cost_of_equity_below_debt: false,
        equity_bridge: { period: '2025-12-31', per_share: {}, disappeared: [] },
        base_year: { ...FULL.diagnostics.base_year, ratio_to_mean: 1.01 },
      },
    });
    const second = await mount({
      analysisBody: analysis({ dcf: other, revenue_trend: [] }),
      scoreBody: card({ dcf_applicable: false, classification: 'real_estate_reit' }),
    });
    expect(english(second.container)).toEqual([]);
  });

  it('nor on the two models a DCF cannot replace, valued or refused', async () => {
    setLang('zh-Hant');
    const bodies = [
      { excess_return: { ...EXCESS_RETURN, assumptions: { ...EXCESS_RETURN.assumptions, fx_basis: 'converted', reporting_currency: 'CNY', fx_rate_used: 1.17 } } },
      { dividend_discount: { ...DIVIDEND_DISCOUNT, diagnostics: { ...DIVIDEND_DISCOUNT.diagnostics, terminal_value_high: true }, assumptions: { ...DIVIDEND_DISCOUNT.assumptions, fx_basis: 'rate_unavailable', cost_of_equity_source: 'user' } } },
      { dividend_discount: REFUSED_DDM, dcf: { error: 'WACC (2.00%) must exceed terminal growth (2.50%).' } },
      {
        excess_return: {
          withheld: 'narrow_spread',
          error: 'The cost of equity (3.49%) is only 0.99 percentage points above the 2.50% growth this model assumes for ever. The model divides by that gap. With a rate one point lower and growth half a point higher there is no answer, and a small change in either moves the result a great deal, so no fair value is given.',
        },
        dcf: {
          withheld: 'narrow_spread',
          error: 'The WACC (2.36%) is not above the 2.50% growth this model assumes for ever. The model divides by that gap. With a rate one point lower and growth half a point higher there is no answer, and a small change in either moves the result a great deal, so no fair value is given.',
        },
      },
    ];
    for (const body of bodies) {
      const { container, unmount } = await mount({
        analysisBody: analysis(body),
        scoreBody: card({ dcf_applicable: false, classification: 'financials_bank' }),
      });
      expect(english(container)).toEqual([]);
      unmount();
    }
  });
});
