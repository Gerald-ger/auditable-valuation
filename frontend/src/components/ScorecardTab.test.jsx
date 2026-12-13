/**
 * @vitest-environment jsdom
 *
 * The other tab a demo visitor sees, and the other one nothing exercised.
 *
 * `App.test.jsx` mocks this component out, so until now the only coverage of
 * the scorecard was of the engine that produces the numbers, never of the thing
 * that draws them. The two are not the same risk: `scoring.py` is pinned by
 * golden tests and cannot silently change a score, while this file has one
 * guard — `verdict()`'s `if (!scored.length) return null` — standing between a
 * low-coverage card, which `scoring.py` produces deliberately, and reading
 * `.score` off `undefined` inside render. `ErrorBoundary` would then unmount
 * the tab, which is the shape of failure `PortfolioTab.test.jsx` exists for.
 *
 * Every mock shape below was read out of the running engine in demo mode
 * (`main._score_and_record`, `main.comps_endpoint`, `main.score_history`)
 * rather than written from the component's point of view, so these test the
 * payloads the backend can actually send.
 */
import { afterEach, describe, it, expect, beforeEach, vi } from 'vitest';
import ScorecardTab from './ScorecardTab';
import { TIER_COLORS } from '../format';
import { setLang } from '../i18n';
import { render, flush } from '../test-utils';

/**
 * `get`, `post` and `stream` — this component's import line exactly. `stream`
 * has to be a function that invokes its callback rather than a bare promise, or
 * the narrative path would silently no-op; nothing here calls it, but a double
 * that cannot behave like its module is how the next test to try quietly passes.
 */
const { get, post, stream } = vi.hoisted(() => ({
  get: vi.fn(() => Promise.resolve({})),
  post: vi.fn(() => Promise.resolve({})),
  stream: vi.fn(async (path, body, onEvent) => { onEvent?.({ delta: '' }); }),
}));

vi.mock('../api', () => ({ get, post, stream }));

// Its own component with its own stream, and nothing here is about the debate.
vi.mock('./Debate', () => ({ default: () => null }));

/** A pillar, defaulted to one that counts toward the composite. */
const pillar = (over = {}) => ({
  score: 70, weight: 0.2, available_fraction: 1.0, insufficient: false,
  metrics: { roe: { raw: 1.6, score: 70 } },
  ...over,
});

/** `/score/{t}`, keys as `_score_and_record` returns them. */
const card = (over = {}) => ({
  ticker: 'AAPL', as_of: '2026-08-27T12:00:00+00:00', data_as_of: null,
  classification: 'general', dcf_applicable: true,
  composite_score: 65, tier: 'A', tier_label: 'Solid',
  confidence: 'HIGH', coverage_pct: 100,
  pillars: {
    valuation: pillar({ score: 22, weight: 0.2 }),
    quality: pillar({ score: 82, weight: 0.25 }),
    health: pillar({ score: 78, weight: 0.1 }),
    growth: pillar({ score: 67, weight: 0.3 }),
    momentum: pillar({ score: 79, weight: 0.15 }),
  },
  analyst_context: { target_mean: 324.01, analysts: 41, upside: 0.0418, recommendation: 'buy' },
  flags: [], missing_metrics: [], forensics: null,
  caveat: 'This score is a snapshot of current fundamentals.',
  ...over,
});

/** `/stock/{t}/comps`, keys as `comps_endpoint` returns them. */
const comps = (over = {}) => ({
  classification: 'general', dcf_applicable: true, current_price: 311.0,
  target: { ticker: 'AAPL', name: 'Apple Inc.' }, peers: [], failed_tickers: [], peers_used: 1,
  peer_medians: {}, peer_medians_n: {}, peer_operating_margin: null,
  implied_values: {}, implied_range: null, suppressed_multiples: {},
  football_field: [
    { method: 'DCF (sensitivity 25th–75th + growth)', low: 104.48, high: 142.84, mid: 122.26 },
    { method: 'Analyst targets', low: 215.0, high: 400.0, mid: 324.01, context_only: true },
  ],
  triangulation: null,
  ...over,
});

const history = (rows = []) => ({ ticker: 'AAPL', history: rows });

function route({ scoreBody = card(), compsBody = comps(), reject = null } = {}) {
  get.mockImplementation((path) => {
    if (reject && path.includes(reject)) return Promise.reject(new Error('boom'));
    if (path.includes('/history')) return Promise.resolve(history());
    if (path.includes('/peers')) return Promise.resolve({ suggested: [] });
    if (path.includes('/comps')) return Promise.resolve(compsBody);
    if (path.startsWith('/score/')) return Promise.resolve(scoreBody);
    return Promise.resolve({});
  });
}

async function mount(opts) {
  route(opts);
  const r = render(<ScorecardTab ticker="AAPL" aiOnline={false} />);
  await flush();
  await flush();   // comps is fetched after the first pair resolves
  return r;
}

beforeEach(() => {
  get.mockReset();
  post.mockReset();
  post.mockResolvedValue({});
});

describe('ScorecardTab', () => {
  it('colours the verdict edge by tier rather than by decoration', async () => {
    // The left edge used to be a fixed accent blue: the thickest left border in
    // the stylesheet and the only one carrying no information, while its
    // neighbours on this same tab use that edge for meaning. It now repeats the
    // tier the badge above states, from the same TIER_COLORS map.
    // jsdom normalises an inline hex to `rgb(...)`, so the expectation is
    // converted rather than the actual — comparing a hex against a hex here
    // would pass on a stylesheet that never applied it.
    const rgb = (hex) => `rgb(${[1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16))
      .join(', ')})`;
    const shown = async (tier) => {
      const { container } = await mount({ scoreBody: card({ tier }) });
      return container.querySelector('.verdict').style.borderLeftColor;
    };

    // Distinct tiers must give distinct edges, or the border is still decoration
    // wearing a tier's name. The first draft of this test passed `score:` where
    // the route helper reads `scoreBody:`, so every case silently fell back to
    // the default card's A and the two colours were the same one — caught only
    // because the equality assertion below failed rather than matched.
    const top = await shown('S');
    const bottom = await shown('D');
    expect(top).not.toBe(bottom);
    expect(top).toBe(rgb(TIER_COLORS.S));
    expect(bottom).toBe(rgb(TIER_COLORS.D));

    // A is #3b82f6, which is --accent, so the change is a no-op on an A. Pinned
    // because that is the reason this was safe to ship, not a coincidence.
    expect(await shown('A')).toBe(rgb('#3b82f6'));

    // No tier to report falls back to the neutral border, never to a colour
    // that would assert a grade the card does not have.
    expect(await shown(null)).toBe('var(--border)');
  });

  it('survives a card where no pillar is scored, instead of throwing past the guard', async () => {
    // scoring.py produces this deliberately for a ticker whose coverage is too
    // thin: every pillar `insufficient`, so `verdict()`'s `scored` array is
    // empty. Without its early return, `scored[0]` is undefined and `best.score`
    // throws inside render — taking the whole tab down through ErrorBoundary.
    const thin = Object.fromEntries(
      ['valuation', 'quality', 'health', 'growth', 'momentum'].map((k) =>
        [k, pillar({ score: null, insufficient: true, available_fraction: 0 })]),
    );
    const { container } = await mount({
      scoreBody: card({
        pillars: thin, composite_score: null, tier: null, tier_label: null,
        confidence: 'LOW', coverage_pct: 0,
      }),
    });

    // Rendered at all — the assertion that matters.
    expect(container.querySelector('.score-big')).not.toBeNull();
    // And the verdict withheld rather than composed from nothing.
    expect(container.querySelector('.panel.verdict')).toBeNull();
  });

  it('shows a scored-but-excluded pillar as excluded, not as a bar', async () => {
    // A pillar under 40% metric coverage carries a real score and contributes
    // nothing. Branching on `score === null` alone drew it full width, so it
    // could read 97 beside a composite it had no part in.
    const { container } = await mount({
      scoreBody: card({
        pillars: {
          ...card().pillars,
          momentum: pillar({ score: 97, insufficient: true, available_fraction: 0.2 }),
        },
      }),
    });

    const excluded = [...container.querySelectorAll('.pillar-row')]
      .find((row) => row.textContent.toLowerCase().includes('momentum'));
    expect(excluded).toBeDefined();
    expect(excluded.querySelector('.pillar-fill')).toBeNull();
    expect(excluded.querySelector('.pillar-missing')?.textContent)
      .toContain('excluded from the composite');
    // The number is still shown, so the reader can see what was left out.
    expect(excluded.querySelector('.pillar-score.excluded')?.textContent).toBe('97');
  });

  it('keeps the tab when the score-history fetch fails', async () => {
    // History is fetched separately and its rejection is swallowed on purpose.
    //
    // What catches a regression here is the run's exit code, not these
    // assertions. Measured: deleting the `.catch` leaves all four tests passing
    // and the summary reading "4 passed", while vitest exits 1 with "caught 1
    // unhandled error". The assertions below confirm the tab is intact; mounting
    // it against a rejecting fetch is what surfaces the rejection at all.
    const { container } = await mount({ reject: '/history' });

    expect(container.querySelector('.error-banner')).toBeNull();
    expect(container.querySelector('.score-big')).not.toBeNull();
    expect(container.querySelectorAll('.pillar-row').length).toBe(5);
  });

  it('names a method it cannot apply, rather than dropping it', async () => {
    // A bank or REIT gets `not_applicable` on the DCF row. The chart's own
    // early return only fires when `ranges` is empty, and this one is not — it
    // holds a row that cannot be drawn, which has to be accounted for in words
    // or it looks like the method was never tried.
    //
    // An earlier draft of this test also asserted no `NaN` reached any style
    // attribute, on the theory that an empty domain makes `Math.min(...[])`
    // Infinity and every coordinate NaN. It does — but nothing calls the scale
    // in that state: the overlap band is behind `t?.overlap`, the price rule
    // behind `currentPrice`, and the bars behind `drawn.map`. Forcing the scale
    // to return NaN outright left all four tests passing, which is how the
    // assertion was found to be unfalsifiable, and it was dropped rather than
    // kept as decoration.
    const { container } = await mount({
      compsBody: comps({
        current_price: null,
        triangulation: null,
        football_field: [{
          method: 'DCF (sensitivity 25th–75th + growth)', not_applicable: true,
          reason: 'Banks are valued on equity, not enterprise value.',
        }],
      }),
    });

    expect(container.querySelector('.ff-skipped')?.textContent)
      .toContain('Banks are valued on equity');
    expect(container.querySelector('.ff-bar')).toBeNull();
  });

  it('draws no axis when no row survives to set its scale', async () => {
    // The abandoned assertion described in the test above was right about the
    // cause and wrong about the reach. `Math.min(...[])` is Infinity and
    // `Math.max(...[])` is -Infinity, so on this same fixture `min` is
    // Infinity, `max` is -Infinity and their midpoint is NaN. The three guards
    // that test lists — `t?.overlap`, `currentPrice`, `drawn.map` — all protect
    // callers of `x()`. The axis ticks do not call `x()`; they read `min` and
    // `max` directly, and the axis row itself is a sibling of the `.map`, gated
    // only by the empty-`ranges` early return. So those three values reached
    // the DOM as visible text.
    //
    // Asserted on the element rather than on the text it held, because
    // `num(NaN)` is locale-dependent — 非數值 here, "NaN" on a US runner — and
    // this suite runs on three operating systems.
    const { container } = await mount({
      compsBody: comps({
        current_price: null,
        triangulation: null,
        football_field: [{
          method: 'DCF (sensitivity 25th–75th + growth)', not_applicable: true,
          reason: 'Banks are valued on equity, not enterprise value.',
        }],
      }),
    });

    expect(container.querySelector('.ff-axis')).toBeNull();
  });

  it('says a withheld fair value is not shown, which is not the same as not applicable', async () => {
    const { container } = await mount({
      compsBody: comps({
        football_field: [
          { method: 'DCF', not_applicable: true, reason: 'Does not apply to a financials bank.' },
          {
            method: 'Excess return', not_applicable: true, withheld: true,
            reason: 'The cost of equity (3.49%) is only 0.99 percentage points above the growth.',
          },
        ],
      }),
    });
    const notes = [...container.querySelectorAll('.ff-skipped')].map((el) => el.textContent);
    expect(notes[0]).toContain('DCF: not applicable.');
    expect(notes[1]).toContain('Excess return: not shown. The cost of equity (3.49%)');
  });

  it('says a fair value is likely too high where the risk-free rate is below growth', async () => {
    // 0700.HK live on 2026-12-13. The row's method carries its basis in brackets,
    // which belongs on the bar and not in a sentence.
    const lowRate = {
      risk_free_rate: 0.0092, terminal_growth: 0.025, currency: 'CNY',
      fair_value: 755.61, fair_value_at_rate: 587.08,
    };
    const bar = { method: 'DCF (sensitivity 25th–75th + growth)', low: 600, high: 900, mid: 755 };
    const { container, unmount } = await mount({
      compsBody: comps({ football_field: [{ ...bar, low_rate: lowRate }] }),
    });
    const note = container.querySelector('.notice-banner').textContent;
    expect(note).toContain('The DCF fair value is likely too high.');
    expect(note).toContain('is 0.92%, below the 2.50%');
    expect(note).toContain('it would be 587.08 and not 755.61.');
    unmount();

    const without = await mount({
      compsBody: comps({ football_field: [{ ...bar, low_rate: null }] }),
    });
    expect(without.container.querySelector('.notice-banner')).toBeNull();
  });

  it('says which unit it is in when the exchange quotes in pence', async () => {
    const { container, unmount } = await mount({
      compsBody: comps({ price_unit: { quoted: 'GBp', shown: 'GBP' } }),
    });
    expect(container.textContent).toContain('quotes this share in GBp, a hundredth of 1 GBP.');
    unmount();
    const without = await mount({ compsBody: comps({ price_unit: null }) });
    expect(without.container.textContent).not.toContain('a hundredth of');
  });

  it('names the two methods that actually disagreed, rather than assuming a DCF', async () => {
    // The note under a LOW verdict used to read "A discounted cash flow and
    // trading comps measure different things". That was safe while a DCF was
    // the only intrinsic model — a bank could not reach a conviction verdict at
    // all, because peer multiples were the only method that scored and one
    // method is not a triangulation. Since 2026-08-29 a bank gets an excess
    // return bar, so the sentence became reachable for a company whose
    // triangulation contains no DCF at all.
    const { container } = await mount({
      compsBody: comps({
        classification: 'financials_bank',
        dcf_applicable: false,
        football_field: [
          { method: 'DCF', not_applicable: true, reason: 'Does not apply to a financials bank.' },
          { method: 'Excess return (ROE x cost of equity, 25th-75th)', low: 285, high: 385, mid: 331 },
          { method: 'Peer multiples (implied)', low: 240, high: 260, mid: 250 },
        ],
        triangulation: {
          conviction: 'LOW', midpoint_spread: 0.32, diverged: true,
          methods_scored: ['Excess return (ROE x cost of equity, 25th-75th)',
                           'Peer multiples (implied)'],
          anchors: {
            low_method: 'Peer multiples (implied)', low_mid: 250,
            high_method: 'Excess return (ROE x cost of equity, 25th-75th)', high_mid: 331,
          },
        },
      }),
    });

    const note = container.querySelector('.muted-note')?.textContent ?? '';
    expect(note).toContain('measure different things');
    expect(note).toContain('Excess return');
    expect(note).toContain('Peer multiples');
    // The claim that would have been false for this company.
    expect(note).not.toContain('discounted cash flow');
  });

  it('names the multiple it refused, rather than only drawing a narrower bar', async () => {
    // `suppressed_multiples` has been in the payload since the operating-margin
    // transfer rule was added, and reached this row as `suppressed` — and
    // nothing ever rendered it. A reader saw a bar narrower than the peer count
    // implied, with no way to learn which multiple was missing or on what
    // grounds. The backend comment beside it says suppression is "recorded
    // rather than silent"; it was recorded and still silent.
    const { container } = await mount({
      compsBody: comps({
        football_field: [{
          method: 'Peer multiples (implied)', low: 240, high: 260, mid: 250,
          suppressed: {
            peer_ev_revenue: 'Operating margin 30.0% against a peer median of 8.0% — '
                             + 'a revenue multiple does not transfer across that gap.',
          },
        }],
      }),
    });

    const text = container.textContent;
    expect(text).toContain('EV/Revenue');
    expect(text).toContain('does not transfer across that gap');
  });
});

describe('a forensic check read from a substitute row', () => {
  // `forensics.forensic_checks` on the AAPL fixture with the three rows Yahoo
  // stopped serving on 2026-12-11 removed, which is what live data now looks
  // like. `terms`, `tests` and `thresholds` are left out: nothing renders them.
  const REVENUE = 'Operating Revenue in place of Total Revenue, which is not reported';
  const SHARES = 'period-end share count in place of average shares, which are not reported';
  const forensics = (substitutes = { z: [REVENUE], f: [REVENUE, SHARES], issuance: [SHARES] }) => ({
    altman_z: { applicable: true, value: 11.8, band: 'safe', substitutes: substitutes.z },
    piotroski_f: {
      applicable: true, value: 8, out_of: 9, band: 'strong', substitutes: substitutes.f,
    },
    accrual_ratio: { applicable: true, value: 0.0015, band: 'low' },
    net_share_issuance: {
      applicable: true, value: -0.0227, band: 'buyback',
      shares_now: 14773260000.0, shares_prior: 15116786000.0, substitutes: substitutes.issuance,
    },
    note: 'Computed from the same statements as the score, but deliberately not scored into it.',
  });
  const lines = (container, label) => {
    const row = [...container.querySelectorAll('.forensic-table tr')].find((tr) =>
      tr.querySelector('.forensic-label').textContent.startsWith(label));
    return [...row.querySelectorAll('.forensic-substitute')].map((s) => s.textContent);
  };

  it('names each substitute, one line each, under the check that read it', async () => {
    const { container } = await mount({ scoreBody: card({ forensics: forensics() }) });
    expect(lines(container, 'Altman Z')).toEqual([`uses ${REVENUE}`]);
    expect(lines(container, 'Piotroski F')).toEqual([`uses ${REVENUE}`, `uses ${SHARES}`]);
    expect(lines(container, 'Net share issuance')).toEqual([`uses ${SHARES}`]);
    // reads neither row, so carries no list and says nothing
    expect(lines(container, 'Accrual ratio')).toEqual([]);
  });

  it('says nothing when every row was read as reported', async () => {
    const { container } = await mount({
      scoreBody: card({ forensics: forensics({ z: [], f: [], issuance: [] }) }),
    });
    expect(container.querySelector('.forensic-table')).not.toBeNull();
    expect(container.querySelector('.forensic-substitute')).toBeNull();
  });
});

describe('why the pillars are weighted the way they are', () => {
  /**
   * The panel already shows each pillar's share as "x20%" and the profile name
   * in the score meta, and says nothing about where either came from. The
   * tooltip answers that with this company's own numbers rather than a
   * paragraph the reader has to take on trust — which is also what stops it
   * going stale when a profile changes, since the percentages are read off the
   * payload rather than written down here.
   */
  it('explains the split with the profile and the weights this company got', async () => {
    const { container } = await mount({});
    const why = container.querySelector('.pillar-why');
    expect(why).not.toBeNull();

    const tip = why.getAttribute('title');
    // The profile it was scored under, named rather than implied.
    expect(tip).toContain('general');
    // ...and the actual split, so a generic blurb cannot pass this.
    expect(tip).toContain('Valuation 20%');
    expect(tip).toContain('Growth 30%');
    expect(tip).toContain('Momentum 15%');
  });

  it('reads the weights off the payload rather than hard-coding one profile', async () => {
    // A bank: different profile, different split. Nothing in the tooltip may
    // survive unchanged from the case above except the reasoning.
    const { container } = await mount({
      scoreBody: card({
        classification: 'financials_bank',
        pillars: {
          valuation: pillar({ score: 60, weight: 0.3 }),
          quality: pillar({ score: 60, weight: 0.3 }),
          health: pillar({ score: 60, weight: 0.2 }),
          growth: pillar({ score: 60, weight: 0.1 }),
          momentum: pillar({ score: 60, weight: 0.1 }),
        },
      }),
    });
    const tip = container.querySelector('.pillar-why').getAttribute('title');
    expect(tip).toContain('financials bank');
    expect(tip).toContain('Valuation 30%');
    expect(tip).toContain('Growth 10%');
  });
});

describe('the dividend panel on the scorecard', () => {
  it('fails on its own: a dividend feed that errors leaves the card standing', async () => {
    // The panel has its own request for this reason; see main.dividends_endpoint.
    const { container, unmount } = await mount({ reject: '/dividends' });
    await flush();
    expect(get).toHaveBeenCalledWith('/stock/AAPL/dividends');
    expect(container.querySelector('.score-banner')).not.toBeNull();
    expect(container.textContent).toContain('Dividend data unavailable: boom');
    unmount();
  });
});

/**
 * Phase 3.2, 2026-12-12. A letter grade reads as a rating, and this one has
 * never been checked against what followed (README "Limitations"). The tag
 * says so where the grade is, not only in the docs.
 */
describe('the tier says it is untested', () => {
  it('sits beside the tier and explains itself on hover', async () => {
    const { container } = await mount({});
    const tag = container.querySelector('.score-big .untested-tag');
    expect(tag?.textContent).toBe('Not yet tested against returns');
    expect(tag.title).toContain('two quarters of the score history');
  });

  it('is absent when there is no tier to qualify', async () => {
    const thin = Object.fromEntries(
      ['valuation', 'quality', 'health', 'growth', 'momentum'].map((k) =>
        [k, pillar({ score: null, insufficient: true, available_fraction: 0 })]),
    );
    const { container } = await mount({
      scoreBody: card({ pillars: thin, composite_score: null, tier: null, tier_label: null,
                        confidence: 'LOW', coverage_pct: 0 }),
    });
    expect(container.querySelector('.untested-tag')).toBeNull();
  });
});

describe('how to read the scorecard', () => {
  it('opens with a closed reading guide and ends with a closed glossary', async () => {
    const { container } = await mount({});
    const guides = [...container.querySelectorAll('details.guide')];
    expect(guides.map((d) => d.querySelector('summary').textContent))
      .toEqual(['How to read this page', 'Glossary']);
    expect(guides.every((d) => !d.open)).toBe(true);
    // Above the score, so it is the first thing a new reader can reach for.
    expect(container.firstElementChild.firstElementChild).toBe(guides[0]);
  });
});

/**
 * Phase 3.5, part 2, 2026-12-13. Every branch that writes text is switched on:
 * a pillar with no score and one excluded, flags, a method refused, two methods
 * that disagree, both bridges, the forensic checks and a score history. The
 * backend's sentences are real ones since part 3, so one that is shown without
 * going through said() fails here as well.
 */
describe('the scorecard in Chinese', () => {
  afterEach(() => setLang('en'));

  const DCF = 'DCF (sensitivity 25th–75th + growth)';
  const PEERS = 'Peer multiples (implied)';
  const everything = {
    scoreBody: card({
      classification: 'financials_bank', confidence: 'MEDIUM', coverage_pct: 72,
      flags: ['fx_rate_unavailable', 'ffo_yield_is_proxy'],
      pillars: {
        ...card().pillars,
        quality: pillar({ score: 82, weight: 0.25, metrics: { interest_coverage: { raw: null, score: 100, note: 'no interest expense' } } }),
        growth: pillar({ score: null, insufficient: true, available_fraction: 0 }),
        momentum: pillar({ score: 97, insufficient: true, available_fraction: 0.2 }),
      },
      analyst_context: { target_mean: 324, analysts: 3, upside: null, recommendation: 'strong_buy' },
      forensics: {
        altman_z: { applicable: true, value: 2.5, band: 'grey', substitutes: ['Operating Revenue in place of Total Revenue, which is not reported'] },
        piotroski_f: { applicable: true, value: 5, out_of: 9, band: 'middling' },
        accrual_ratio: { applicable: true, value: 0.15, band: 'high' },
        net_share_issuance: { applicable: false, note: 'Needs two periods of share count.' },
        note: 'Computed from the same statements as the score, but deliberately not scored into it — published thresholds are shown so you apply them yourself. See docs/scoring-system-design.md §5.6.',
      },
      caveat: 'This score is a snapshot of current fundamentals, valuation and price momentum against heuristic healthy ranges. It is NOT a prediction or a guarantee of future returns; it does not model catalysts, competitive shifts, or macro regime changes. Coverage and data quality limits apply. Decision support only — not financial advice.',
    }),
    compsBody: comps({
      peers: [{ ticker: 'MSFT' }], failed_tickers: ['XYZ'],
      price_unit: { quoted: 'GBp', shown: 'GBP' },
      football_field: [
        {
          method: DCF, low: 104, high: 143, mid: 122, independent: false, degenerate: false,
          low_rate: {
            risk_free_rate: 0.0092, terminal_growth: 0.025, currency: 'CNY',
            fair_value: 122, fair_value_at_rate: 101,
          },
        },
        { method: 'Excess return (ROE x cost of equity, 25th-75th)', not_applicable: true, reason: 'A discounted-cash-flow valuation does not apply to a financials bank. The excess return bar values it instead.' },
        { method: 'Dividend discount', not_applicable: true, withheld: true, reason: 'The cost of equity (3.49%) is not above the 3.50% growth this model assumes for ever.' },
        {
          method: PEERS, low: 240, high: 260, mid: 250, envelope_low: 200, envelope_high: 300,
          peers_used: 6, peers_min: 2, multiples_used: 4, equity_basis_note: "Converted to equity by subtracting net debt only, because these are the data vendor's multiples and its enterprise value does not deduct non-operating assets. The DCF bar uses a fuller bridge, since it discounts operating cash flows and those assets sit outside them — applying that same bridge here would count them twice.",
          suppressed: { peer_ev_revenue: 'Operating margin 32.2% against a peer median of 6.8% — a revenue multiple does not transfer across that gap.' },
        },
        { method: 'Analyst targets', low: 215, high: 400, mid: 324, context_only: true, analysts: 41, dispersion: 0.57, dispersion_band: 'wide' },
      ],
      triangulation: {
        conviction: 'LOW', midpoint_spread: 1.05, diverged: true, overlap: null,
        anchors: { low_method: DCF, low_mid: 122, high_method: PEERS, high_mid: 250 },
        analyst_dispersion_band: 'wide', analyst_dispersion: 0.57, analysts: 41,
        price_reconciliation: { verdict: 'reconcilable', reason: 'The DCF sits below the price, but 11.20% near-term growth closes it, against a 8.7% consensus. The gap is about how fast this company grows, which is researchable.' },
        growth_used: 0.06, growth_source: 'analyst_consensus_fwd', reconciling_growth: 0.14,
        market_implied_terminal_growth: 0.051, market_implied_growth_high: true, nominal_gdp_growth: 0.04,
        price_gap_bridge: {
          steps: [{ label: 'Our DCF fair value, on the reported base year', value: 122, kind: 'start' }], adjusted: 122, price: 311,
          residual: 189, residual_pct: 154.9, residual_direction: 'market_above',
        },
      },
    }),
  };

  it('has no English sentence of its own left, in the text or in a tooltip', async () => {
    setLang('zh-Hant');
    const { container, unmount } = await mount(everything);
    const tips = [...container.querySelectorAll('[title], [placeholder]')]
      .map((el) => el.title || el.placeholder);
    // The glossary keeps the English term beside the Chinese one on purpose.
    container.querySelectorAll('.glossary-en').forEach((el) => el.remove());
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walker.nextNode()) texts.push(walker.currentNode.data);

    expect(texts.length).toBeGreaterThan(150);
    expect(tips.length).toBeGreaterThan(8);
    // Two English words in a row. Latin names that stay are one word, or joined
    // by a digit or a slash: DCF, EV/EBITDA, Altman Z, Piotroski F.
    const english = /\b[A-Za-z]{2,} [A-Za-z]{2,}\b/;
    const kept = /Yahoo|football field|IRS Publication/;
    expect([...texts, ...tips].filter((s) => english.test(s) && !kept.test(s))).toEqual([]);
    unmount();
  });

  it('composes the summary and names the methods in Chinese', async () => {
    setLang('zh-Hant');
    const { container, unmount } = await mount(everything);
    expect(container.querySelector('.verdict').textContent).toBe(
      '綜合評分 65/100，整體穩健。最強的支柱是質素（82），最弱是估值（22）。'
      + '信心度中：只有 72% 的指標可用。增長、動力不計入綜合評分。');
    expect(container.querySelector('.score-meta').textContent).toContain('類型：銀行');
    expect(container.querySelector('.ff-conviction').className).toContain('low');
    expect(container.querySelector('.ff-conviction').textContent).toBe('一致程度低');
    expect(container.textContent).toContain('EV/收入：沒有採用。');
    unmount();
  });
});
