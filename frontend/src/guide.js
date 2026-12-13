/**
 * "How to read this page" and the glossary, for the Scorecard and Financial
 * Models tabs (phase 3.3, 2026-12-12).
 *
 * Every sentence here restates something the code or the docs already say; none
 * is a new claim. Where a threshold is quoted, the comment beside it names where
 * it lives, so a change there has one more place to look. Thresholds that are
 * likely to move (the tier bands) are deliberately not quoted at all.
 */

import { msg } from './i18n';

/** Scorecard, top to bottom in the order the tab draws it. */
export const SCORECARD_GUIDE = [
  // scoring.CAVEAT
  msg('The score is a 0–100 snapshot of current fundamentals, valuation and price momentum, '
    + 'measured against hand-set healthy ranges. It is not a forecast.'),
  // scoring.TIERS; README "Limitations"
  msg('The letter is a fixed band of that score. Whether higher letters went on to return '
    + 'more has not been checked yet, which is what the tag beside it says.'),
  // sector_weights.py; ScreenerTab refuses to rank across profiles
  msg('Five pillars make up the score, weighted by the company’s profile: a bank is not '
    + 'scored on the metrics a software company is. Compare scores only within one profile.'),
  // scoring.score_company: confidence from coverage, a pillar under 40% is excluded
  msg('Confidence is the share of metrics that could be computed, weighted by pillar: HIGH from 85%, MEDIUM from '
    + '60%. A pillar with under 40% of its metrics is left out of the composite and says so.'),
  // FootballField
  msg('In the valuation range chart, each bar is one method’s range of fair values and the '
    + 'vertical rule is today’s price. A bar entirely to the right of the rule means that '
    + 'method sees the stock as cheap. Analyst targets are drawn for context and do not vote.'),
  // .not-scored and .analyst-context
  msg('Anything set off by a dashed line or tag is shown for you to judge and is not in the '
    + 'score: the forensic checks, the dividend panel and the analyst target.'),
];

/** Financial Models, top to bottom. */
export const MODELS_GUIDE = [
  // main.with_band
  msg('Each model leads with a fair-value range and gives its central estimate beneath it. '
    + 'The range comes from the model’s own sensitivity table and is the same bar the '
    + 'Scorecard draws for it.'),
  // sector_weights.valuation_model_for
  msg('Most companies get a discounted cash flow. Banks and insurers get an excess return model '
    + 'and REITs a dividend discount model, because a DCF does not fit them; a model that does '
    + 'not fit is struck out with the reason rather than given a number.'),
  // DcfAudit
  msg('The rows under the result show every input used and where it came from, how the '
    + 'terminal growth rate was set, and trust checks such as how much of the value lies '
    + 'beyond the forecast.'),
  msg('The assumptions can be edited and recalculated. A number moved until the answer looks '
    + 'right only tells you the price; the sensitivity tables show how far each assumption '
    + 'moves the result.'),
  // BaseYearPanel, bridge
  msg('The base-year panel shows whether the latest year was typical, and the bridge shows each '
    + 'step from enterprise value to a value per share.'),
  // RatioBar: same scale as the Scorecard
  msg('Each ratio has a 0–100 bar on the Scorecard’s scale for this company type. A dashed '
    + 'bar means the ratio is not scored for this type.'),
];

/**
 * Terms used on the two tabs, alphabetical. Each definition is how this app
 * computes or uses the term, which can be narrower than the textbook one.
 */
export const GLOSSARY = [
  // ScorecardTab forensic hint
  [msg('Accrual ratio'), msg('Net income minus operating cash flow, divided by average assets. Lower is '
    + 'better: earnings backed by cash rather than by accounting entries.')],
  // ScorecardTab forensic hint
  [msg('Altman Z'), msg('A bankruptcy-risk score built from five financial ratios. Above '
    + '2.99 is read as safe, below 1.81 as distress.')],
  // main.BETA_PERIOD, data_provider.home_index; docs/limitations.md "Beta"
  [msg('Beta'), msg('How far the share price moves with its home index (the S&P 500, or the Hang Seng '
    + 'for a Hong Kong listing), from five years of weekly returns. R² says how much of the '
    + 'movement the index explains; a low R² means a weak measurement.')],
  // FairValue. Not "inside the range": comps._clamped_mid exists because a
  // quartile band need not contain the model's own answer.
  [msg('Central estimate'), msg('A model’s answer at its base assumptions, shown beneath the '
    + 'fair-value range. It need not sit at the middle of the range.')],
  // financial_models: capm
  [msg('Cost of equity'), msg('The return shareholders require: the risk-free rate plus beta times the '
    + 'equity risk premium.')],
  // financial_models.dcf_valuation; docs/features.md
  [msg('DCF (discounted cash flow)'), msg('Values the business by forecasting its free cash flow and '
    + 'discounting it at WACC. Here: one explicit year at the forecast rate, then a nine-year '
    + 'fade to terminal growth.')],
  // financial_models.dividend_discount_valuation
  [msg('Dividend discount model'), msg('Used for REITs: the present value of the dividend per share, '
    + 'grown and then discounted at the cost of equity.')],
  // financial_models ratios.dupont
  [msg('DuPont'), msg('Return on equity split into net margin × asset turnover × equity '
    + 'multiplier, showing whether it comes from profitability, efficiency or leverage.')],
  [msg('Enterprise value'), msg('What the operating business is worth to everyone with a claim on it. '
    + 'Taking away net debt and the other claims gives the value to shareholders.')],
  // dividends.py
  [msg('Ex-dividend date'), msg('Shares bought on or after this date do not receive the next dividend.')],
  // financial_models.excess_returns_valuation
  [msg('Excess return model'), msg('Used for banks and insurers: book equity plus the present value of '
    + 'the return on equity earned above the cost of equity.')],
  // dividends.cover
  [msg('FCF cover'), msg('Free cash flow divided by dividends paid. Below 1× the dividend was not '
    + 'covered by that year’s free cash flow.')],
  // statements.statement_fcf
  [msg('Free cash flow'), msg('Operating cash flow less capital expenditure.')],
  // main.portfolio concentration
  [msg('HHI (Herfindahl index)'), msg('The sum of the squared portfolio weights: one divided by the '
    + 'number of holdings when they are equal, 1.0 when everything is in one.')],
  // DcfAudit trust checks
  [msg('Implied growth'), msg('The perpetual growth rate today’s price would need, read against '
    + 'long-run nominal GDP.')],
  // dividends.cover
  [msg('Payout ratio'), msg('Dividends paid divided by net income. Not shown in a loss year.')],
  // ScorecardTab forensic hint
  [msg('Piotroski F'), msg('Nine pass-or-fail tests of profitability, leverage and efficiency. 7 or '
    + 'more is strong, 2 or less weak.')],
  // sector_weights.classify
  [msg('Profile'), msg('The company type, such as bank, REIT or pre-profit, that sets which metrics '
    + 'are scored and how the pillars are weighted.')],
  // comps._dcf_band
  [msg('Sensitivity table'), msg('Fair value across a grid of two assumptions. The fair-value range is '
    + 'its middle half (25th to 75th percentile), widened where the growth sweep or a '
    + 'normalised base year reaches further.')],
  // financial_models: terminal growth held under ceilings
  [msg('Terminal growth'), msg('The rate cash flows are assumed to grow at forever after the forecast, '
    + 'held below long-run nominal GDP.')],
  // financial_models terminal_value_high (> 0.75)
  [msg('Terminal value share'), msg('The part of the value that lies beyond the forecast. Above 75% '
    + 'is flagged: the answer then rests mostly on the terminal assumptions.')],
  // dividends.trailing
  [msg('Trailing yield'), msg('Dividends with an ex-date in the last 12 months, divided by the price.')],
  // financial_models._wacc
  [msg('WACC'), msg('The cost of equity and the after-tax cost of debt, weighted by market '
    + 'capitalisation and debt.')],
  // main.income_values
  [msg('Yield on cost'), msg('Dividends per share over the last 12 months, divided by the price you '
    + 'paid per share.')],
];
