/**
 * The whole sentences the backend sends inside its answers (phase 3.5, part 3).
 *
 * The backend writes English only, with the figures already in. A sentence is
 * recognised here by its fixed words, its values are lifted out, and the Chinese
 * one is filled with them. So the API stays the same for every reader, and a
 * sentence this does not know shows as it was sent.
 *
 * backend/tests/test_sentences.py reads this list and the Python it comes from,
 * in both directions: a template no line of Python can produce fails, and so
 * does a sentence in the Python that is in neither this list nor the test's own
 * list of those no page shows.
 *
 * Short words (pillars, bands, flags) are in names.js.
 */
import { getLang, msg, t } from './i18n';

export const SENTENCES = [
  // ── financial_models: why there is no fair value ──
  msg('There are {ratio} times as many shares now as on the balance sheet of {period}, the last full-year statements. A merger paid for in shares does that. The figures this model starts from are from before and the shares are from after, so a value per share would mix two companies. It can be worked out again once the next annual report is in.'),
  msg('{claims}, so nothing is left for a share. A share cannot be worth less than zero: this says the model does not fit the company at these rates, and no fair value is given.'),
  msg('This model puts the whole business at {value}bn {currency}, less than the {debt}bn of net debt and other claims that come before shareholders'),
  msg('The returns this model expects below the cost of equity use up the whole of the book value'),
  msg('The {label} ({rate}) is only {gap} percentage points above the {growth} growth this model assumes for ever.'),
  msg('The {label} ({rate}) is not above the {growth} growth this model assumes for ever.'),
  msg('The model divides by that gap. With a rate one point lower and growth half a point higher there is no answer, and a small change in either moves the result a great deal, so no fair value is given.'),
  msg('No positive free cash flow available — DCF not applicable (see reference doc: use relative valuation instead).'),
  msg('No market capitalisation reported, so the equity and debt weights cannot be formed and there is no WACC to discount at — DCF not applicable.'),
  msg('WACC ({rate}) must exceed terminal growth ({growth}).'),
  msg('Cost of equity ({rate}) must exceed terminal growth ({growth}).'),
  msg('No period reports positive common equity together with net income, so return on equity cannot be measured — excess return model not applicable. A negative-equity issuer is an option on recovering solvency rather than a going concern earning a stable spread.'),
  msg('No period reports a dividend against positive earnings, so the retention ratio that drives book-value growth cannot be measured — excess return model not applicable.'),
  msg('Retention ratio of {ratio} is outside {low} to {high} — the payout figure is not describing a payout, so the growth it implies cannot be used.'),
  msg('Fewer than two periods report a dividend against a share count, so a dividend growth rate cannot be measured — dividend discount model not applicable.'),
  msg('Measured dividend growth of {growth} is outside {low} to {high} — the dividend series is not describing a growth rate.'),
  msg("Cost of equity ({rate}) is below this company's pre-tax cost of debt ({debt}). A lender ranks ahead of a shareholder, so the discount rate this model would apply to every dividend is not one the company could raise equity at — no fair value is reported rather than one built on it."),

  // ── financial_models.base_fcf_quality: the rows of the working-capital bridge ──
  msg('Operating cash flow, as reported'),
  msg('Less the reported working-capital movement'),
  msg('Plus a normal working-capital movement (median of other years)'),
  msg('Less capital expenditure'),

  // ── financial_models.reconcile_to_price ──
  msg('The DCF and the market are within 10% of each other.'),
  msg('The published consensus of {published} fell outside the range this model will accept as data, so it was rejected and {used} used instead.'),
  msg('Neither a consensus nor a trailing figure was available, so an assumed {used} was used.'),
  msg('This DCF is not running on a forecast for this company; read the fair value as indicative only.'),
  msg('The DCF sits {direction} the price, but only on the terminal assumption: at {growth} terminal growth — below the {gdp} an economy grows — the two agree. This is a disagreement about the forecast, not about the price.'),
  msg('The DCF sits {direction} the price, but {growth} near-term growth closes it, against a {consensus} consensus.'),
  msg('The DCF sits {direction} the price, but {growth} near-term growth closes it.'),
  msg('The gap is about how fast this company grows, which is researchable.'),
  msg('Nothing defensible closes this gap: it would take {terminal} — against the {gdp} an economy grows — or {near}. The market is pricing something a perpetuity cannot express, so the DCF and the multiples will not agree here and neither is simply wrong.'),
  msg('{growth} terminal growth'),
  msg('no reachable terminal growth'),
  msg('{growth} near-term growth against a {consensus} consensus'),
  msg('no near-term growth rate this model will accept'),

  // ── comps ──
  msg('{leg} is not reported, so net debt is unknown — an enterprise value cannot be bridged to an equity one without it, and assuming the missing side is zero would move the result by the whole of it.'),
  msg('Operating margin {own} against a peer median of {peers} — a revenue multiple does not transfer across that gap.'),
  msg('A discounted-cash-flow valuation does not apply to a {type}.'),
  msg('The excess return bar values it instead.'),
  msg('The dividend discount bar values it instead.'),
  msg("Converted to equity by subtracting net debt only, because these are the data vendor's multiples and its enterprise value does not deduct non-operating assets. The DCF bar uses a fuller bridge, since it discounts operating cash flows and those assets sit outside them — applying that same bridge here would count them twice."),
  msg('Our DCF fair value, on the reported base year'),
  msg("If the base year ran at this company's own {years}-year average margin ({ratio}x today)"),

  // ── scoring, forensics ──
  msg('This score is a snapshot of current fundamentals, valuation and price momentum against heuristic healthy ranges. It is NOT a prediction or a guarantee of future returns; it does not model catalysts, competitive shifts, or macro regime changes. Coverage and data quality limits apply. Decision support only — not financial advice.'),
  msg('Z is calibrated on manufacturers; a bank has no working-capital or sales term.'),
  msg("Z reads the normal shape of an asset-heavy, levered, low-turnover business as distress. Altman's Z'' variant covers these and is not implemented."),
  msg('No total assets reported.'),
  msg('Statements and shares are in different currencies and no exchange rate was available, so the market-value term cannot be put on one basis.'),
  msg('Missing inputs: {inputs}.'),
  msg('Four of the nine tests need current ratio and gross margin, which a bank does not report.'),
  msg('Needs two annual periods; fewer were reported.'),
  msg('Only {n} of 9 tests computable.'),
  msg('Needs net income and operating cash flow in one period.'),
  msg('Needs two periods of share count.'),
  msg('Computed from the same statements as the score, but deliberately not scored into it — published thresholds are shown so you apply them yourself. See docs/scoring-system-design.md §5.6.'),

  // ── dividends ──
  msg("A REIT's net income is after depreciation on its property, which is not a cash cost, so paying out more than 100% of it is normal. REITs report funds from operations for this; Yahoo does not carry it."),
  msg('No free cash flow cover for a bank or insurer: its operating cash flow moves with deposits, loans and premiums, so the scorecard leaves free cash flow out for this type too.'),
  msg('No free cash flow cover: the cash-flow statement has no capital expenditure line, as is usual for many REITs.'),
  msg('Yahoo records no dividend for this company.'),
  msg("The demo's captured data has no dividend history; the app installed on your own computer reads it live."),
  msg('Dividend history unavailable: {why}'),

  // ── data_provider._filing_title: an SEC filing's marker on the chart ──
  msg('10-K annual report'),
  msg('10-Q quarterly report (period {period})'),
  msg('10-Q quarterly report'),
  msg('8-K material event (items {items})'),
  msg('8-K material event'),
  msg('Form {form} insider transaction'),

  // ── what a request can be refused with ──
  msg('Data provider error: {why}'),
  msg("No data for ticker '{ticker}'"),
  msg("No price history for '{ticker}'"),
  msg('{ticker} is not one of the demo tickers'),
  msg('No tickers supplied.'),
  msg('Too many tickers ({n}); limit is {max}.'),
  msg('Ticker is required.'),
  msg('Price alerts are not available in demo mode: its prices are frozen, so an alert could never fire.'),
  msg("Could not read a price for '{ticker}', so there is no telling which side of the level it is on. Try again in a minute."),
  msg('{ticker} is at {level} now, so an alert there has nothing to wait for.'),
  msg("Only a horizontal line can carry an alert: a trendline's level changes with every bar."),
  msg('That line already has an alert.'),
  msg('The level must be a positive price.'),
  msg('Demo mode uses committed fixtures and reaches no vendor, so a key would do nothing — and this may not be your machine.'),
  msg('An empty key is not a key. Use the delete path to remove one.'),
  msg('OpenBB is not installed in this environment, so a key cannot be verified — and this refuses to store one it could not check.'),
  msg('{path} exists but could not be read as JSON ({why}). Fix or delete it by hand — refusing to overwrite it, because it may hold credentials for other providers.'),
  msg('{path} is valid JSON but not an object.'),
  msg('Local AI unreachable ({why}). Install/start Ollama first (see README).'),
];

/** Words that only ever arrive inside one of the sentences above. */
export const VALUES = [
  msg('cost of equity'), msg('above'), msg('below'), msg('Total debt'), msg('Cash'),
  // forensics.altman_z, the names of its terms
  msg('working_capital_assets'), msg('retained_earnings_assets'), msg('ebit_assets'),
  msg('equity_liabilities'), msg('sales_assets'),
];

// Read once. A template is matched from where the text stands and has to end at a
// space or at the end, because the backend also puts two or three of them one
// after another. The one with the most fixed words wins: "{growth} terminal
// growth" would otherwise match inside a longer sentence.
const FORMS = SENTENCES.map((template) => {
  const parts = template.split(/\{(\w+)\}/);
  const fixed = parts.filter((_, i) => i % 2 === 0);
  const escaped = parts.map((p, i) => (i % 2 ? '(.+?)' : p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  return {
    template,
    holes: parts.filter((_, i) => i % 2),
    weight: fixed.join('').length,
    // A value at the very end is all of the rest, not its first word.
    pattern: new RegExp(fixed.at(-1) ? `^${escaped.join('')}(?=\\s|$)`
      : `^${escaped.join('').replace(/\?\)$/, ')')}$`, 's'),
  };
}).sort((a, b) => b.weight - a.weight);

/** A value lifted out of a sentence: a word, a list of words, or a sentence itself. */
function value(raw) {
  // str() of a Python KeyError puts quotes round its message.
  const text = raw.replace(/^(['"])(.*)\1$/s, '$2');
  const word = t(text);
  if (word !== text) return word;
  return /^\w+(, \w+)+$/.test(text) ? text.split(', ').map((term) => t(term)).join('、') : said(text);
}

/** A sentence from the backend in the current language, or as it was sent. */
export function said(text) {
  if (getLang() === 'en' || typeof text !== 'string') return text;
  const out = [];
  let rest = text.trim();
  while (rest) {
    let hit = null;
    const form = FORMS.find((f) => { hit = f.pattern.exec(rest); return hit; });
    if (!form) return text;
    out.push(t(form.template, Object.fromEntries(form.holes.map((h, i) => [h, value(hit[i + 1])]))));
    rest = rest.slice(hit[0].length).trimStart();
  }
  return out.join('');
}
