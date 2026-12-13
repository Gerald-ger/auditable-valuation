/**
 * The short fixed words the backend sends inside its answers, marked for
 * translation here because no component writes them (phase 3.5, part 2).
 *
 * The lists exist to be read by i18n.test.js, which checks that each word has a
 * translation, and by names.test.js, which checks each against the backend file
 * it comes from. `term()` is what the page calls; a word that is in no list
 * shows as it was sent.
 *
 * Whole sentences from the backend are not here. They are part 3.
 */
import { msg, t } from './i18n';

export const WORDS = {
  // store.PILLARS
  pillars: [msg('valuation'), msg('quality'), msg('health'), msg('growth'), msg('momentum')],
  // scoring.TIERS
  tiers: [msg('Strong'), msg('Solid'), msg('Mixed'), msg('Weak'), msg('Fragile')],
  // scoring.score_company: confidence. comps.triangulate: conviction
  confidence: [msg('HIGH'), msg('MEDIUM'), msg('LOW')],
  // scoring.METRIC_ANCHORS, with the underscores out
  metrics: [
    msg('earnings yield fwd'), msg('fcf yield'), msg('ev ebitda'), msg('p b'), msg('ev sales'),
    msg('dcf upside pct'), msg('valuation upside pct'), msg('dividend yield'), msg('ffo yield'),
    msg('roe'), msg('roa'), msg('roic'), msg('operating margin'), msg('gross margin'),
    msg('fcf conversion'), msg('net debt ebitda'), msg('interest coverage'), msg('current ratio'),
    msg('debt equity'), msg('cash runway q'), msg('equity assets'), msg('revenue growth'),
    msg('revenue cagr 3y'), msg('earnings growth'), msg('pe gap'), msg('price vs 200dma'),
    msg('range 52w pos'), msg('rel 52w change'), msg('analyst upside'),
  ],
  // scoring.extract_metrics and score_company
  flags: [
    msg('fcf_from_info_unverified_period'), msg('fx_rate_unavailable'),
    msg('shares_issued_since_statements'),
    msg('roe_skipped_negative_equity'), msg('fcf_conversion_period_mismatch'),
    msg('no_interest_expense'), msg('debt_equity_skipped_negative_equity'),
    msg('rel_52w_change_from_vendor_scalars'), msg('ffo_yield_is_proxy'),
    msg('revenue_cagr_from_operating_revenue'), msg('dividend_yield_assumed_zero'),
    msg('dupont_leverage_cap_applied'),
  ],
  // scoring.score_company, in place of a ratio that does not exist
  notes: [msg('no interest expense'), msg('nothing left for shareholders')],
  // forensics.py
  bands: [
    msg('safe'), msg('grey'), msg('distress'), msg('strong'), msg('middling'), msg('weak'),
    msg('low'), msg('high'), msg('buyback'), msg('flat'), msg('dilution'),
  ],
  // comps.football_field: the method, and what its range was built from
  methods: [
    msg('DCF'), msg('Excess return'), msg('Dividend discount'), msg('Peer multiples'),
    msg('Analyst targets'),
  ],
  bases: [
    msg('sensitivity 25th–75th'), msg('sensitivity range'), msg('growth'),
    msg('growth (downside only)'), msg('growth (upside only)'), msg('base year'),
    msg('ROE x cost of equity, 25th-75th'), msg('ROE x cost of equity'),
    msg('cost of equity x terminal growth, 25th-75th'), msg('cost of equity x terminal growth'),
    msg('dividend growth'), msg('dividend growth (downside only)'),
    msg('dividend growth (upside only)'), msg('implied'),
  ],
  // comps.football_field: how far the analysts' targets are spread
  dispersion: [msg('tight'), msg('moderate'), msg('wide')],
  // statements.REVENUE_SUBSTITUTE, SHARES_SUBSTITUTE: shown after "uses"
  substitutes: [
    msg('Operating Revenue in place of Total Revenue, which is not reported'),
    msg('period-end share count in place of average shares, which are not reported'),
  ],
  // dividends.WITHHOLDING and default_withholding: set inside the panel's own sentences
  withholding: [
    msg('No tax withheld'),
    msg('H share, incorporated in mainland China: 10%'),
    msg('US company: 30%'),
    msg('Hong Kong levies no withholding tax on dividends (Financial Services and the Treasury Bureau, Prevailing tax policy)'),
    msg('Guo Shui Han [2011] No. 348; the Mainland and Hong Kong double taxation arrangement caps dividends at 10%'),
    msg('IRS Publication 515, 30% on US-source dividends to a non-resident; the US has no income tax treaty with Hong Kong'),
    msg('listed in the US, and Yahoo places the company in the United States'),
    msg('listed in Hong Kong, and Yahoo places the company in Hong Kong; if it is incorporated elsewhere, choose again'),
    msg("Yahoo gives the company's address, not where it is incorporated, and that decides the tax: an H share withholds 10%, most other Hong Kong listings nothing"),
  ],
};

/**
 * Where an input of a model came from, by the key the backend sends. A key that
 * is not here shows as its own name with the underscores out.
 */
export const SOURCES = {
  // data_provider.risk_free_rate. "last good" is still the right currency's own
  // curve, read from the copy kept for when the publisher does not answer.
  us_treasury_10y: msg('US 10Y'),
  cgb_10y_less_spread: msg('China 10Y − default spread'),
  cgb_10y_stored_less_spread: msg('China 10Y − default spread (last good)'),
  hkgb_10y_less_spread: msg('Hong Kong 10Y − default spread'),
  hkgb_10y_stored_less_spread: msg('Hong Kong 10Y − default spread (last good)'),
  usd_proxy: msg('USD proxy'),
  platform_default: msg('platform default'),
  // financial_models.equity_risk_premium_for
  mature_market: msg('mature market'),
  // financial_models.resolve_beta
  computed: msg('computed'),
  reported: msg('reported'),
  peer_median: msg('peer median'),
  peer_median_relevered: msg('peer median relevered'),
  default: msg('neutral default'),
  // the terminal growth rate's
  user: msg('user'),
};

// market_risk_premiums.json, and the legs a bridge can be missing
export const OTHERS = [
  msg('United States'), msg('Hong Kong'), msg('China'), msg('total debt'), msg('total cash'),
  msg('minority interest'), msg('preferred'), msg('marked securities'), msg('associates at cost'),
];

// Yahoo's `recommendationKey`, which no backend file spells out.
export const RECOMMENDATIONS = [
  msg('strong_buy'), msg('buy'), msg('hold'), msg('underperform'), msg('sell'),
];

/** One of the words above in the current language. */
export const term = (word) => t(word);

/** A scored metric by its key: `fcf_yield`. */
export const metricName = (key) => term(key.replaceAll('_', ' '));

/**
 * A row of the football field: "DCF (sensitivity 25th–75th + growth)". The part
 * in brackets names what set the edges of the range, and the backend joins as
 * many as applied, so the pieces are translated and not the combinations.
 */
export function methodName(method) {
  const [, name, basis] = /^(.*?) \((.*)\)$/.exec(method ?? '') ?? [];
  if (!basis) return term(method);
  return t('{name} ({basis})', { name: term(name), basis: basisName(basis) });
}

/** What set the edges of a range: "sensitivity 25th–75th + growth". */
export function basisName(basis) {
  return basis.split(' + ').map(term).join(' + ');
}

/** A key the backend names a source by: `platform_default`. */
export const sourceName = (key) => term(SOURCES[key] ?? key.replaceAll('_', ' '));
