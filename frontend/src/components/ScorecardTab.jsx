import { useCallback, useEffect, useState } from 'react';
import { get, post, stream } from '../api';
import { num, big, pct, scoreColor, profileName, TIER_COLORS } from '../format';
import { gap, msg, rich, t } from '../i18n';
import { methodName, metricName, term } from '../names';
import { said } from '../sentences';
import ScoreHistory from './ScoreHistory';
import Debate from './Debate';
import DividendPanel from './DividendPanel';
import LowRateNote from './LowRateNote';
import { ReadingGuide, Glossary } from './Guide';
import { SCORECARD_GUIDE } from '../guide';

const capital = (word) => `${word[0].toUpperCase()}${word.slice(1)}`;

/**
 * A plain-language read of the card, composed from the pillars themselves.
 *
 * Deliberately computed rather than AI-written: it has to work with Ollama
 * offline, it must never state a figure the engine did not produce, and it must
 * say the same thing every time the same card is rendered.
 */
function verdict(card) {
  const scored = Object.entries(card.pillars)
    .filter(([, p]) => p.score !== null && !p.insufficient)
    .sort((a, b) => b[1].score - a[1].score);
  if (!scored.length) return null;

  const [bestName, best] = scored[0];
  const [worstName, worst] = scored[scored.length - 1];
  const parts = [t('{tier} overall at {score}/100.', {
    tier: term(card.tier_label), score: card.composite_score,
  })];
  if (scored.length > 1 && best.score - worst.score >= 10) {
    parts.push(t('{best} is the strongest pillar ({high}), {worst} the weakest ({low}).', {
      best: capital(term(bestName)), high: best.score, worst: term(worstName), low: worst.score,
    }));
  } else {
    parts.push(t('The five pillars are closely balanced ({low}-{high}).', {
      low: worst.score, high: best.score,
    }));
  }
  if (card.confidence !== 'HIGH') {
    parts.push(t('Confidence is {confidence}: only {pct}% of metrics available.', {
      confidence: term(card.confidence), pct: card.coverage_pct,
    }));
  }
  const excluded = Object.entries(card.pillars).filter(([, p]) => p.insufficient);
  if (excluded.length) {
    const pillars = excluded.map(([n]) => term(n)).join(t(' and '));
    parts.push(excluded.length === 1
      ? t('{pillars} was excluded from the composite.', { pillars })
      : t('{pillars} were excluded from the composite.', { pillars }));
  }
  return parts.join(gap());
}

/**
 * Why these five shares and not five equal ones, answered with this company's
 * own numbers.
 *
 * The percentages are read off the payload rather than written down here, so
 * this cannot disagree with the bars beside it after a profile changes — the
 * failure mode a hand-kept copy of `sector_weights.py` would have. The four
 * clauses explaining *why* the split moves by type are `docs/scoring-system-
 * design.md` §3's own sentence, and the bank-against-software-firm line is the
 * README's; neither is a rationale invented for a tooltip.
 *
 * What it deliberately does not do is recite a reason per profile. There are
 * thirteen of them, they would not fit, and a second copy of them here is one
 * more place for them to go stale. The pillar detail underneath already shows
 * which metrics the profile actually scored, which is the same argument made
 * with evidence instead of prose.
 */
function weightsTooltip(card) {
  const split = Object.entries(card.pillars)
    .map(([n, d]) => `${capital(term(n))} ${(d.weight * 100).toFixed(0)}%`)
    .join(' · ');
  return [
    t('The five pillars do not count equally, and the split comes from the company\'s '
      + 'type rather than being picked per company. {ticker} is scored as "{profile}": {split}.',
    { ticker: card.ticker, profile: profileName(card.classification), split }),
    t('Why it differs by type: sectors valued on intrinsic cash flow get more Valuation '
      + 'and Quality, capital-regulated financials move to P/B and ROE, income payers to '
      + 'yield and balance-sheet durability, pre-profit companies to growth and survival. '
      + 'A bank has no EV/EBITDA or free-cash-flow yield to score, so its profile drops '
      + 'them rather than grading it on the ratios that suit a software firm.'),
    t('The profile sets which metrics each pillar contains too — click a pillar to see '
      + 'the ones it scored. These percentages are the profile\'s: a pillar excluded for '
      + 'thin data has its share redistributed across the rest.'),
  ].join('\n\n');
}

function PillarBar({ name, data }) {
  const [open, setOpen] = useState(false);
  // A pillar can carry a real score and still be dropped from the composite when
  // under 40% of its metrics are available (scoring.py marks it `insufficient`).
  // Branching on `score === null` alone drew a full-width bar for those, so a
  // pillar could read 97 while contributing nothing — a composite the user
  // could not reconcile with what was on screen.
  if (data.score === null || data.insufficient)
    return (
      <div className="pillar-row">
        <div className="pillar-head">
          <span className="pillar-name">
            {term(name)} <span className="pillar-weight">×{(data.weight * 100).toFixed(0)}%</span>
          </span>
          {data.score !== null && <span className="pillar-score excluded">{data.score}</span>}
        </div>
        <span className="pillar-missing">
          {data.score === null
            ? t('no metrics available, weight redistributed')
            : t('only {pct}% of metrics available, excluded from the composite, weight redistributed',
              { pct: (data.available_fraction * 100).toFixed(0) })}
        </span>
      </div>
    );
  return (
    <div className="pillar-row" onClick={() => setOpen(!open)}>
      <div className="pillar-head">
        <span className="pillar-name">
          {term(name)} <span className="pillar-weight">×{(data.weight * 100).toFixed(0)}%</span>
        </span>
        <span className="pillar-score" style={{ color: scoreColor(data.score) }}>
          {data.score}
        </span>
      </div>
      <div className="pillar-track">
        <div
          className="pillar-fill"
          style={{ width: `${data.score}%`, background: scoreColor(data.score) }}
        />
      </div>
      {open && (
        <table className="metric-detail">
          <tbody>
            {Object.entries(data.metrics).map(([m, v]) => (
              <tr key={m}>
                <td>{metricName(m)}</td>
                {/* A scored metric whose raw value does not exist: interest
                    coverage on an issuer with no interest expense. The note
                    says so rather than printing a ratio no statement supports,
                    and rather than the em-dash a null would otherwise render,
                    which would read as 'not reported' beside a score of 100. */}
                <td>{v.note ? term(v.note) : num(v.raw, 3)}</td>
                <td style={{ color: scoreColor(v.score) }}>{v.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

/**
 * How far our number is from the price, as arithmetic rather than as a verdict.
 *
 * The residual is labelled unexplained and left that way. It is not a modelling
 * error to be absorbed — it is the market pricing a longer advantage period, a
 * lower discount rate or a higher terminal cash conversion than a ten-year fade
 * to 2.5% can express. Naming the size of that bet is the output. Closing it by
 * tuning would turn the DCF into an expensive way of displaying the price.
 */
function PriceGapBridge({ bridge }) {
  const above = bridge.residual_direction === 'market_above';
  return (
    <div className="gap-bridge">
      <div className="gap-bridge-title">{t('Why our value differs from the price')}</div>
      <table className="gap-bridge-table">
        <tbody>
          {bridge.steps.map((s) => (
            <tr key={s.label} className={s.kind === 'adjustment' ? 'gap-adj' : ''}>
              <td>{s.kind === 'adjustment' ? '+ ' : ''}{said(s.label)}</td>
              <td>{s.kind === 'adjustment' && s.value > 0 ? '+' : ''}{num(s.value)}</td>
            </tr>
          ))}
          <tr className="gap-subtotal">
            <td>{t('= adjusted value')}</td>
            <td>{num(bridge.adjusted)}</td>
          </tr>
          <tr>
            <td>{t('Market price')}</td>
            <td>{num(bridge.price)}</td>
          </tr>
          <tr className="gap-residual">
            <td>{t('Unexplained gap')}</td>
            <td>
              {bridge.residual > 0 ? '+' : ''}{num(bridge.residual)}
              {bridge.residual_pct != null
                && <span className="muted-note"> ({bridge.residual_pct > 0 ? '+' : ''}
                  {bridge.residual_pct}%)</span>}
            </td>
          </tr>
        </tbody>
      </table>
      <div className="chart-note">
        {t('This gap is not a rounding error in the model. It is a disagreement.')}{gap()}
        {above
          ? t('To pay today’s price you have to believe at least one of: the company’s advantage '
            + 'runs well beyond our ten-year window, the right discount rate is below our CAPM '
            + 'figure, or terminal cash conversion exceeds today’s.')
          : rich('The market is paying <b>less</b> than our adjusted value, so the disagreement '
            + 'runs the other way: it is pricing a shorter runway, a higher required return, or a '
            + 'risk the accounts do not carry.')}{gap()}
        {t('We leave it unexplained rather than close it, because a model tuned until it agreed '
          + 'with the price would only be telling you the price.')}
      </div>
    </div>
  );
}

/**
 * The analyst target, shown beneath the pillars and scored by none of them.
 *
 * It sits here rather than somewhere quieter on purpose: this is the panel a
 * reader consults to find out what moved the grade, so it is the one place
 * worth saying that this number did not. The football field already treats
 * analyst targets as context; the pillars now agree.
 */
function AnalystContext({ data }) {
  if (!data || data.target_mean == null) return null;
  const pct = data.upside == null ? null : (data.upside * 100).toFixed(1);
  const facts = [
    data.analysts != null && t('{n} analysts', { n: data.analysts }),
    data.recommendation && term(data.recommendation),
    data.upside == null && data.analysts != null && data.analysts < 4 && t('too few for a range'),
  ].filter(Boolean).join(' · ');
  return (
    <div className="analyst-context">
      <div className="analyst-context-head">
        <span>{t('Analyst target')}</span>
        <span className="analyst-context-value">
          {num(data.target_mean)}
          {pct !== null && <> · {rich('<b>{pct}%</b> vs price', { pct: `${pct > 0 ? '+' : ''}${pct}` })}</>}
        </span>
      </div>
      <div className="analyst-context-note">
        {facts && <>{t('{facts}.', { facts })}{gap()}</>}
        {rich('<b>not included in any score.</b> A target price is a twelve-month forecast of '
          + 'where the stock will trade, not an estimate of what the business is worth, and '
          + 'published targets sit above price on average. Shown so you can see it; excluded so '
          + 'it cannot quietly move your grade.')}
      </div>
    </div>
  );
}

// Narrower than this and a bar would render as nothing, so it is held open —
// and marked, since a bar wider than its data misleads exactly where the data
// is thinnest.
const MIN_BAR_WIDTH = 1.5;

// `implied_values` keys as a reader would name them. Only the two EV multiples
// can currently be suppressed, but the map covers the whole set so a new
// suppression rule does not have to remember to add a label — the fallback
// prints the raw payload key, which is worse than nothing on a chart.
const MULTIPLE_LABELS = {
  peer_ev_ebitda: 'EV/EBITDA',
  peer_ev_revenue: msg('EV/Revenue'),
  peer_forward_pe: msg('Forward P/E'),
  peer_trailing_pe: msg('Trailing P/E'),
  peer_price_to_book: msg('P/B'),
};

/**
 * Valuation ranges against the current price.
 *
 * Rebuilt for readability: the price line was previously redrawn inside every
 * row, so it read as a per-row tick rather than one reference; it is now a
 * single rule spanning the plot, with a labelled scale underneath and an
 * explicit verdict per method, since "is the price inside this range?" is the
 * only question the chart exists to answer.
 */
function FootballField({ ranges, currentPrice, triangulation: tri, priceUnit }) {
  if (!ranges.length) return <div className="chart-note">{t('No valuation ranges available.')}</div>;
  const drawn = ranges.filter((r) => !r.not_applicable);
  const skipped = ranges.filter((r) => r.not_applicable);
  // The scale belongs to the methods that carry a verdict. Analyst targets are
  // excluded from the overlap and the conviction grade, and were still setting
  // both ends of the axis: measured 2026-08-12 across eight tickers they set the
  // high end on six and were the widest bar on five — up to 87% of the plot,
  // against a voting peer bar at 5.9%. A row that cannot vote must not frame the
  // picture. The envelope, where a method has one, still sets the domain so the
  // outer spread does not fall off the edge of its own chart.
  const scaled = drawn.filter((r) => !r.context_only);
  const domain = scaled.length ? scaled : drawn;
  const lows = domain.map((r) => r.envelope_low ?? r.low).concat(currentPrice ?? []);
  const highs = domain.map((r) => r.envelope_high ?? r.high).concat(currentPrice ?? []);
  const min = Math.min(...lows) * 0.92;
  const max = Math.max(...highs) * 1.05;
  const x = (v) => ((v - min) / (max - min)) * 100;

  /**
   * Bar geometry in plot percent, clipped to the axis.
   *
   * A context row can now run past either edge, and a genuinely narrow range
   * would otherwise render as nothing. Both cases are drawn *and* marked: a cut
   * edge is squared off, and a bar held open at MIN_BAR_WIDTH is outlined,
   * because a bar wider than its data is a lie the reader cannot see. The exact
   * numbers print in the right-hand column regardless.
   */
  const geom = (lo, hi) => {
    const l = x(lo);
    const h = x(hi);
    const left = Math.max(l, 0);
    const right = Math.min(h, 100);
    const width = right - left;
    return {
      visible: width >= 0 && right > 0 && left < 100,
      left,
      width: Math.max(width, MIN_BAR_WIDTH),
      clipLeft: l < 0,
      clipRight: h > 100,
      exaggerated: width < MIN_BAR_WIDTH,
    };
  };

  // spelled out: "above" alone left it ambiguous whether the price or the range
  // was the thing sitting above
  const verdictFor = (r) => {
    if (!currentPrice) return null;
    if (currentPrice < r.low) return [t('price below'), 'up'];
    if (currentPrice > r.high) return [t('price above'), 'down'];
    return [t('in range'), ''];
  };

  return (
    <div className="ff-chart">
      <div className="ff-plot">
        {/* The agreement zone sits under the bars rather than beside them: the
            spec calls it "the defensible fair-value band", and a reader should
            see it as the place the methods land on, not as a fourth method. */}
        {tri?.overlap && (
          <div
            className="ff-overlap"
            style={{
              left: `calc(var(--ff-label) + var(--ff-gap) + (100% - var(--ff-label) - var(--ff-range) - var(--ff-gap) * 2) * ${x(tri.overlap.low) / 100})`,
              width: `calc((100% - var(--ff-label) - var(--ff-range) - var(--ff-gap) * 2) * ${(x(tri.overlap.high) - x(tri.overlap.low)) / 100})`,
            }}
            title={t('Methods agree between {low} and {high}', {
              low: num(tri.overlap.low), high: num(tri.overlap.high),
            })}
          />
        )}
        {currentPrice && (
          // the rule must line up with the track, which is inset by the label and
          // range columns — so position it against those explicit widths
          <div
            className="ff-price-rule"
            style={{
              left:
                'calc(var(--ff-label) + var(--ff-gap) + ' +
                `(100% - var(--ff-label) - var(--ff-range) - var(--ff-gap) * 2) * ${x(currentPrice) / 100})`,
            }}
          >
            <span className="ff-price-tag">{num(currentPrice)}</span>
          </div>
        )}
        {drawn.map((r) => {
          const v = verdictFor(r);
          const hasEnvelope = r.envelope_low != null && r.envelope_high != null
            && (r.envelope_low < r.low || r.envelope_high > r.high);
          return (
            <div key={r.method} className={`ff-row ${r.context_only ? 'ff-row-context' : ''}`}>
              <span className="ff-label" title={r.context_only
                ? t('Context only: a target is a forecast of the price, not a valuation of the business. Excluded from the agreement zone.')
                : undefined}
              >
                {methodName(r.method)}
                {r.independent === false && <span className="ff-tag" title={t("This method's growth rate comes from analyst consensus, so it is not independent of the analyst-target row.")}>{t('shared input')}</span>}
                {r.context_only && <span className="ff-tag not-scored">{t('context')}</span>}
                {/* The range does not vote, but its width measures how much
                    informed forecasters disagree — which nothing else here
                    captures, and which was previously discarded outright. */}
                {r.dispersion_band && (
                  <span
                    className={`ff-tag disp-${r.dispersion_band}`}
                    title={t('{n} analysts span {pct}% of the mean target, {band} agreement. Measured across 20 large caps this ranges from 15% to 106%.', {
                      n: r.analysts, pct: (r.dispersion * 100).toFixed(0), band: term(r.dispersion_band),
                    })}
                  >
                    {term(r.dispersion_band)} ±{(r.dispersion * 100).toFixed(0)}%
                  </span>
                )}
                {/* the peer count overstates support when a peer's multiple was
                    negative or missing and dropped out of that median */}
                {r.peers_min != null && r.peers_min < (r.peers_used ?? 0) && (
                  <span
                    className="ff-tag"
                    title={t('{n} peers resolved, but the thinnest multiple plotted rests on only {min}.', {
                      n: r.peers_used, min: r.peers_min,
                    })}
                  >
                    {t('{min}/{n} peers', { n: r.peers_used, min: r.peers_min })}
                  </span>
                )}
              </span>
              <div className="ff-track">
                {/* the outer spread of the method, drawn behind the core so a
                    single multiple that does not transfer cannot silently set
                    the width the verdict is read from */}
                {hasEnvelope && (() => {
                  const e = geom(r.envelope_low, r.envelope_high);
                  return e.visible && (
                    <div
                      className={`ff-envelope ${e.clipLeft ? 'clip-left' : ''} ${e.clipRight ? 'clip-right' : ''}`}
                      style={{ left: `${e.left}%`, width: `${e.width}%` }}
                      title={t('Full spread {low}-{high} across {n} multiples', {
                        low: num(r.envelope_low), high: num(r.envelope_high), n: r.multiples_used,
                      })}
                    />
                  );
                })()}
                {(() => {
                  const b = geom(r.low, r.high);
                  return b.visible && (
                    <div
                      className={`ff-bar ${b.clipLeft ? 'clip-left' : ''} ${b.clipRight ? 'clip-right' : ''} ${b.exaggerated ? 'ff-bar-exaggerated' : ''}`}
                      style={{ left: `${b.left}%`, width: `${b.width}%` }}
                      title={!b.exaggerated ? undefined : r.degenerate
                        ? t('Held open to stay visible: the actual range is {low} to {high}, a single estimate with no width at all', { low: num(r.low), high: num(r.high) })
                        : t('Held open to stay visible: the actual range is {low} to {high}', { low: num(r.low), high: num(r.high) })}
                    />
                  );
                })()}
                {r.mid != null && x(r.mid) >= 0 && x(r.mid) <= 100 && (
                  <div className="ff-mid" style={{ left: `${x(r.mid)}%` }} title={t('Mid {value}', { value: num(r.mid) })} />
                )}
              </div>
              <span className="ff-range">
                {num(r.low)}-{num(r.high)}
                {v && <span className={`ff-verdict ${v[1]}`}>{v[0]}</span>}
              </span>
            </div>
          );
        })}
        {/* An axis needs a domain. When every row is `not_applicable` and there
            is no price, `lows` is empty, `Math.min(...[])` is Infinity and
            `Math.max(...[])` is -Infinity — so this row rendered ∞, a
            locale-dependent NaN and -∞ as its three tick labels. The bars and
            the price rule are already behind their own guards; this one was
            a sibling of the `.map` and gated only by `ranges` being non-empty.
            `Number.isFinite` rather than a length check on `lows`, because it
            also catches a domain that is present but carries a null bound. */}
        {Number.isFinite(min) && Number.isFinite(max) && (
          <div className="ff-row ff-axis">
            <span className="ff-label" />
            <div className="ff-track">
              <span className="ff-tick" style={{ left: '0%' }}>{num(min)}</span>
              <span className="ff-tick mid" style={{ left: '50%' }}>{num((min + max) / 2)}</span>
              <span className="ff-tick end" style={{ left: '100%' }}>{num(max)}</span>
            </div>
            <span className="ff-range" />
          </div>
        )}
      </div>
      {/* A method that does not apply is named and struck out rather than
          dropped: a missing row reads as missing data, and the reason is the
          most useful thing on the chart for a bank or a REIT. `withheld` is the
          other case: the model fits and its answer is not worth printing. */}
      {skipped.map((r) => (
        <div key={r.method} className="chart-note ff-skipped">
          {r.withheld
            ? rich('<b>{method}:</b> not shown. {why}', { method: methodName(r.method), why: said(r.reason) })
            : rich('<b>{method}:</b> not applicable. {why}', { method: methodName(r.method), why: said(r.reason) })}
        </div>
      ))}
      {drawn.map((r) => r.low_rate && (
        <LowRateNote key={`${r.method}-rate`} method={r.method.split(' (')[0]} note={r.low_rate} />
      ))}

      {/* The two bars turn enterprise value into equity by different bridges,
          and both are correct — the peer multiples are the vendor's, whose EV is
          market cap + debt − cash, so inverting it is the only consistent move.
          The backend supplies this only when a DCF bar was actually drawn, i.e.
          only when the chart is inviting the comparison. See comps.ev_implied:
          this was on the TODO list as a defect until the "fix" was measured and
          turned out to double-count. */}
      {drawn.map((r) => r.equity_basis_note && (
        <div key={`${r.method}-basis`} className="chart-note">
          {rich('<b>{method}:</b> {why}', { method: methodName(r.method), why: said(r.equity_basis_note) })}
        </div>
      ))}

      {/* A multiple the backend computed a median for and then declined to
          apply. The reason has been in the payload since the operating-margin
          transfer rule was written — whose own comment says suppression is
          "recorded rather than silent" — and nothing rendered it until now, so
          the bar was simply narrower than the peer count implied and no reader
          could tell which multiple was missing or why. */}
      {drawn.flatMap((r) => Object.entries(r.suppressed ?? {}).map(([key, why]) => (
        <div key={`${r.method}-${key}`} className="chart-note ff-skipped">
          {rich('<b>{method}:</b> not used. {why}', { method: t(MULTIPLE_LABELS[key] ?? key), why: said(why) })}
        </div>
      )))}

      {/* The arithmetic, ahead of every verdict on this panel. A reader who
          disagrees with a grade has nowhere to go; a reader who disagrees with a
          line in a bridge can point at the line. */}
      {tri?.price_gap_bridge && <PriceGapBridge bridge={tri.price_gap_bridge} />}

      {/* The conviction grade led this note until it was measured across eleven
          tickers and came back LOW or None on all of them — a three-band grade
          with one value in practice. It still computes, because "these two
          methods systematically disagree" is true and worth saying once, but the
          spread and the two back-solves below are what actually vary, so they
          lead now. */}
      {tri?.conviction && (
        <div className="chart-note">
          {tri.overlap
            ? rich('The methods agree between <b>{low}</b> and <b>{high}</b>. That band, not any '
              + 'single bar, is the defensible fair value.',
            { low: num(tri.overlap.low), high: num(tri.overlap.high) })
            : rich('<b>The methods do not overlap at all.</b> No price is considered fair by both '
              + '{low} and {high}, so this chart cannot give you a fair value, only what the '
              + 'disagreement is about.',
            { low: methodName(tri.anchors?.low_method), high: methodName(tri.anchors?.high_method) })}
          {tri.midpoint_spread != null && (
            <>{gap()}{rich('Midpoints sit <b>{pct}%</b> apart ({low} {lowMid} vs {high} {highMid}), '
              + '<grade>{conviction} conviction</grade>.', {
              pct: (tri.midpoint_spread * 100).toFixed(0),
              low: methodName(tri.anchors?.low_method), lowMid: num(tri.anchors?.low_mid),
              high: methodName(tri.anchors?.high_method), highMid: num(tri.anchors?.high_mid),
              conviction: term(tri.conviction),
              grade: (words) => (
                <span className={`ff-conviction ${tri.conviction.toLowerCase()}`}>{words}</span>
              ),
            })}</>
          )}
          {tri.conviction === 'LOW' && (
            <span className="muted-note">
              {gap()}{t('{low} and {high} measure different things, so LOW is the usual reading '
                + 'here rather than a warning about this company in particular. The figures below '
                + 'are the ones that vary.',
              { low: methodName(tri.anchors?.low_method), high: methodName(tri.anchors?.high_method) })}
            </span>
          )}
          {/* Separate axis of uncertainty: conviction says whether the methods
              agree, this says whether the forecasters do. */}
          {tri.analyst_dispersion_band && (() => {
            const spread = {
              n: tri.analysts, pct: (tri.analyst_dispersion * 100).toFixed(0),
              band: term(tri.analyst_dispersion_band),
            };
            return (
              <>{gap()}{tri.analyst_dispersion_band === 'wide'
                ? rich('Separately, {n} analysts span <b>{pct}%</b> of their own mean, <b>{band}</b> '
                  + 'agreement on the outlook, so the forecast itself is contested, not just the '
                  + 'valuation method.', spread)
                : rich('Separately, {n} analysts span <b>{pct}%</b> of their own mean, <b>{band}</b> '
                  + 'agreement on the outlook.', spread)}</>
            );
          })()}
        </div>
      )}

      {/* Why the DCF and the market differ, named. Measured across eighteen
          large caps, half the time there is no gap worth explaining — so when
          there is one, saying which assumption carries it is the useful act. */}
      {tri?.price_reconciliation?.reason && tri.price_reconciliation.verdict !== 'aligned' && (
        <div className={`chart-note ff-divergence ff-recon-${tri.price_reconciliation.verdict}`}>
          {rich('<b>Why the DCF differs from the price:</b> {why}', { why: said(tri.price_reconciliation.reason) })}
        </div>
      )}

      {/* The whole point of the divergent case: name the assumption, because
          averaging two anchors that disagree by half is false precision. */}
      {tri?.diverged && tri?.reconciling_growth != null && (
        <div className="chart-note ff-divergence">
          {tri.growth_source === 'analyst_consensus_fwd'
            ? rich('<b>What separates them:</b> the DCF compounds at <b>{pct}%</b> taken from '
              + 'analyst consensus.', { pct: (tri.growth_used * 100).toFixed(1) })
            : rich('<b>What separates them:</b> the DCF compounds at <b>{pct}%</b>.',
              { pct: (tri.growth_used * 100).toFixed(1) })}{gap()}
          {rich('It agrees with the peer multiples at <b>{pct}%</b>. So the question is not which '
            + 'bar to believe. It is whether this company grows faster than {pct}% a year. Decide '
            + 'that, and the chart resolves itself.',
          { pct: (tri.reconciling_growth * 100).toFixed(1) })}
        </div>
      )}

      {/* Second, independent reading of the same disagreement. The DCF sits
          below comps on most companies because a 2.5% perpetuity cannot express
          a 20x+ multiple — not because those companies are expensive. Naming the
          growth today's price already assumes says which of the two it is. */}
      {tri?.market_implied_terminal_growth != null && (() => {
        const growth = {
          pct: (tri.market_implied_terminal_growth * 100).toFixed(2),
          gdp: (tri.nominal_gdp_growth * 100).toFixed(0),
        };
        return (
          <div className="chart-note ff-divergence">
            {tri.market_implied_growth_high
              ? rich('<b>What today’s price already assumes:</b> to justify it with a perpetuity, '
                + 'free cash flow has to compound at <b>{pct}%</b> forever, above the {gdp}% an '
                + 'economy grows long-run. The market is pricing growth above the economy in '
                + 'perpetuity; the DCF cannot express that, which is most of why the two bars '
                + 'disagree.', growth)
              : rich('<b>What today’s price already assumes:</b> to justify it with a perpetuity, '
                + 'free cash flow has to compound at <b>{pct}%</b> forever, below the {gdp}% an '
                + 'economy grows long-run, so the price needs nothing unusual to hold. Here the gap '
                + 'between the bars is about the forecast, not the terminal assumption.', growth)}
          </div>
        );
      })()}

      {currentPrice && (
        <div className="chart-note">
          {t('Bars are the fair-value range each method produces; the tick inside a bar is its '
            + 'midpoint, and the faint outer bar is the method’s full spread where it has one. The '
            + 'vertical rule is today’s price ({price}). A bar sitting entirely to its right means '
            + 'that method sees the stock as cheap.', { price: num(currentPrice) })}
        </div>
      )}
      {priceUnit && (
        <div className="chart-note">
          {t('The exchange quotes this share in {quoted}, a hundredth of 1 {shown}. The prices and '
            + 'values on this page are in {shown}.', priceUnit)}
        </div>
      )}
    </div>
  );
}

/**
 * Forensic checks — shown beside the score, deliberately not inside it.
 *
 * Each row prints its published threshold next to the value, because these
 * only mean anything against their own literature: a Piotroski 6 is
 * "middling" and a 7 is "strong", and nothing on the card would tell you that
 * otherwise. Checks that do not apply say so with the reason rather than
 * rendering a dash the reader has to interpret.
 *
 * Module scope, and it has to stay here. This was declared inside ScorecardTab's
 * body until 2026-08-18, which makes it a new function *identity* on every
 * parent render — React reconciles by element type, so the whole subtree was
 * unmounted and rebuilt rather than diffed. ScorecardTab re-renders on every
 * keystroke in the peer box and on every streamed narrative token, so ~20 DOM
 * nodes were torn down and recreated per character. Nothing user-visible broke
 * because the panel holds no state, no effects and nothing focusable — which is
 * exactly why it went unnoticed. It closes over nothing from the parent, so
 * moving it out is a pure relocation; the props were already just `{ data }`.
 */
function ForensicPanel({ data }) {
  const bandClass = (band) =>
    ({ safe: 'good', strong: 'good', buyback: 'good', low: 'good',
       distress: 'bad', weak: 'bad', dilution: 'bad', high: 'bad' })[band] ?? 'neutral';

  const rows = [
    { key: 'altman_z', label: t('Altman Z'),
      hint: t('bankruptcy risk · safe > 2.99, distress < 1.81'),
      render: (c) => c.value.toFixed(2) },
    { key: 'piotroski_f', label: t('Piotroski F'),
      hint: t('fundamental improvement · strong ≥ 7, weak ≤ 2'),
      render: (c) => `${c.value} / ${c.out_of}` },
    { key: 'accrual_ratio', label: t('Accrual ratio'),
      hint: t('(net income − operating cash flow) / avg assets · lower is better'),
      render: (c) => `${(c.value * 100).toFixed(1)}%` },
    { key: 'net_share_issuance', label: t('Net share issuance'),
      hint: t('year-on-year diluted share count · negative is a buyback'),
      render: (c) => `${c.value > 0 ? '+' : ''}${(c.value * 100).toFixed(1)}%` },
  ];

  return (
    <div className="panel">
      <div className="panel-title">
        {t('Forensic checks')}
        <span className="not-scored">{t('not included in the score')}</span>
      </div>
      <table className="comps-table forensic-table">
        <tbody>
          {rows.map(({ key, label, hint, render }) => {
            const c = data[key];
            return (
              <tr key={key}>
                <td className="forensic-label">
                  {label}
                  <span className="forensic-hint">{hint}</span>
                  {/* A row Yahoo stopped serving on 2026-12-11, read from its
                      substitute. Under the hint it qualifies, one line each,
                      because the net issuance hint still says "diluted" and
                      this is what tells the reader it is not. */}
                  {c.applicable &&
                    c.substitutes?.map((s) => (
                      <span key={s} className="forensic-hint forensic-substitute">
                        {t('uses {what}', { what: term(s) })}
                      </span>
                    ))}
                </td>
                <td className="forensic-value">
                  {c.applicable ? render(c) : <span className="forensic-na">{t('n/a')}</span>}
                </td>
                <td className={`forensic-band ${c.applicable ? bandClass(c.band) : 'neutral'}`}>
                  {c.applicable ? term(c.band) : said(c.note)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="chart-note">{said(data.note)}</div>
    </div>
  );
}

export default function ScorecardTab({ ticker, aiOnline }) {
  const [card, setCard] = useState(null);
  const [comps, setComps] = useState(null);
  const [peerInput, setPeerInput] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [narrative, setNarrative] = useState(null);
  const [narrativeBusy, setNarrativeBusy] = useState(false);
  const [history, setHistory] = useState([]);
  const [watched, setWatched] = useState(false);

  // useCallback so the effect below can depend on it honestly. As a plain
  // function it was rebuilt every render, so listing it would have re-fetched on
  // every render and leaving it out was the lint warning this file shipped with.
  // Its only changing input is `ticker`, so the identity now moves exactly when
  // the effect's own dependency does — same behaviour, one fewer suppression.
  const loadComps = useCallback(async (peers) => {
    const q = peers ? `?peer_list=${encodeURIComponent(peers)}` : '';
    setComps(await get(`/stock/${ticker}/comps${q}`));
  }, [ticker]);

  useEffect(() => {
    if (!ticker) return;
    setLoading(true);
    setError(null);
    setCard(null);
    setComps(null);
    setNarrative(null);
    setHistory([]);
    setWatched(false);
    (async () => {
      try {
        const [scoreCard, peerSuggest] = await Promise.all([
          get(`/score/${ticker}`),
          get(`/stock/${ticker}/peers`),
        ]);
        setCard(scoreCard);
        setPeerInput(peerSuggest.suggested.join(', '));
        // after scoring, so today's snapshot is already in the series
        get(`/score/${ticker}/history`)
          .then((h) => setHistory(h.history))
          .catch(() => setHistory([]));
        await loadComps(peerSuggest.suggested.join(','));
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [ticker, loadComps]);

  async function explain() {
    setNarrativeBusy(true);
    setNarrative('');
    try {
      await stream(`/score/${ticker}/narrative`, {}, (e) => {
        if (e.error) setNarrative(t('Error: {message}', { message: said(e.message) }));
        else setNarrative((prev) => (prev ?? '') + e.delta);
      });
    } catch (e) {
      setNarrative(t('Error: {message}', { message: said(e.message) }));
    } finally {
      setNarrativeBusy(false);
    }
  }

  async function addToWatchlist() {
    try {
      await post('/portfolio/position', { ticker, shares: 0 });
      setWatched(true);
    } catch (e) {
      setError(e.message);
    }
  }

  if (!ticker) return <div className="empty-state">{t('Enter a ticker above to build a scorecard.')}</div>;
  if (loading) return <div className="empty-state loading">{t('Scoring fundamentals, valuation and momentum…')}</div>;
  if (error) return <div className="error-banner">{said(error)}</div>;
  if (!card) return null;

  return (
    <div>
      <ReadingGuide items={SCORECARD_GUIDE} />
      <div className="panel score-banner">
        {/* `color`, not `background`, since 2026-12-12: the badge tints its
            surface and edge from the letter's colour (see .tier-badge). */}
        <div
          className="tier-badge"
          style={{ color: TIER_COLORS[card.tier] ?? 'var(--muted)' }}
        >
          {card.tier ?? '—'}
        </div>
        <div>
          <div className="score-big">
            {card.composite_score ?? '—'}
            <span className="score-outof">/100 · {term(card.tier_label)}</span>
            {/* Beside the tier because a letter grade reads as a rating, and
                this one has never been checked against what followed: README
                "Limitations" and docs/scoring-system-design.md §5. Not the
                dashed .not-scored tag, which on this tab means "shown but not
                in the score"; the tier is the score. The bands are not restated
                here, so they cannot drift from scoring.TIERS. */}
            {card.tier && (
              <span
                className="untested-tag"
                title={t('The tiers are fixed bands of a score built from hand-set curves. '
                  + 'Whether higher tiers went on to return more has not been checked: '
                  + 'that needs about two quarters of the score history this app records '
                  + 'each time a stock is scored.')}
              >
                {t('Not yet tested against returns')}
              </span>
            )}
          </div>
          <div className="score-meta">
            {t('{ticker} · profile: {profile} · confidence {confidence} (coverage {pct}%)', {
              ticker: card.ticker, profile: profileName(card.classification),
              confidence: term(card.confidence), pct: card.coverage_pct,
            })}
            {card.flags.length > 0
              && ` · ${t('flags: {list}', { list: card.flags.map(term).join(t(', ')) })}`}
          </div>
        </div>
        <div className="banner-actions">
          <button onClick={addToWatchlist} disabled={watched}>
            {watched ? t('✓ On watchlist') : t('+ Watchlist')}
          </button>
          <button className="primary" onClick={explain} disabled={narrativeBusy || !aiOnline}>
            {narrativeBusy ? t('Explaining…') : aiOnline ? t('Explain with AI') : t('AI offline')}
          </button>
        </div>
      </div>

      {/* The left edge carries the tier, from the same map the badge above is
          filled with. It was a fixed accent blue until 2026-08-30, which made
          it the thickest left border in the stylesheet and the only one saying
          nothing — while its neighbours on this same tab use that edge for
          meaning: gold where the valuation methods diverge, red and green for
          the reconciliation verdict. A design hook flagged it as a decorative
          side-tab; the sharper objection was that it was decoration sitting
          among signals. A's colour is #3b82f6, which is `--accent`, so this
          changes nothing on an A and only diverges on S, B, C and D. */}
      {verdict(card) && (
        <div
          className="panel verdict"
          style={{ borderLeftColor: TIER_COLORS[card.tier] ?? 'var(--border)' }}
        >
          {verdict(card)}
        </div>
      )}

      {narrative !== null && (
        <div className="panel outlook-text">
          {narrative}
          {narrativeBusy && <span className="debate-cursor" />}
        </div>
      )}

      <div className="score-grid">
        <div className="panel">
          <div className="panel-title">
            {t('Pillar breakdown (click a pillar for metric detail)')}
            {/* A tag rather than a title on the heading itself, because a
                tooltip nobody can see is not one. Same shape and the same
                `cursor: help` as the football field's tags, which are how this
                page already says "there is an explanation behind this". */}
            <span className="pillar-why" title={weightsTooltip(card)}>{t('why these weights?')}</span>
          </div>
          {Object.entries(card.pillars).map(([name, data]) => (
            <PillarBar key={name} name={name} data={data} />
          ))}
          <AnalystContext data={card.analyst_context} />
        </div>

        <div className="panel">
          <div className="panel-title">{t('Valuation range (football field)')}</div>
          {comps ? (
            <FootballField
              ranges={comps.football_field}
              currentPrice={comps.current_price}
              triangulation={comps.triangulation}
              priceUnit={comps.price_unit}
            />
          ) : (
            <div className="chart-note">{t('Loading ranges…')}</div>
          )}
        </div>
      </div>

      {card.forensics && <ForensicPanel data={card.forensics} />}

      {/* After the forensic checks because it is the same kind of panel —
          shown beside the score, not in it — and fetched on its own so a
          dividend feed that fails cannot take the card down. */}
      <DividendPanel ticker={ticker} />

      <div className="panel">
        <div className="panel-title">
          {t('Peer comparison')}
          <span className="peer-edit">
            <input
              value={peerInput}
              onChange={(e) => setPeerInput(e.target.value)}
              placeholder={t('Peer tickers, comma-separated')}
            />
            <button onClick={() => loadComps(peerInput)}>{t('Apply')}</button>
          </span>
        </div>
        {comps && comps.peers.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table className="comps-table">
              <thead>
                <tr>
                  <th>{t('Company')}</th><th>{t('Mkt cap')}</th><th>{t('P/E fwd')}</th>
                  <th>EV/EBITDA</th><th>{t('EV/Rev')}</th><th>{t('P/B')}</th><th>PEG</th>
                  <th>{t('Op margin')}</th><th>{t('Rev growth')}</th>
                </tr>
              </thead>
              <tbody>
                {[comps.target, ...comps.peers].map((r, i) => (
                  <tr key={r.ticker} className={i === 0 ? 'comps-target' : ''}>
                    <td>{r.ticker}</td>
                    <td>{big(r.market_cap)}</td>
                    <td>{num(r.pe_forward, 1)}</td>
                    <td>{num(r.ev_to_ebitda, 1)}</td>
                    <td>{num(r.ev_to_revenue, 1)}</td>
                    <td>{num(r.price_to_book, 1)}</td>
                    <td>{num(r.peg_ratio, 2)}</td>
                    <td>{pct(r.operating_margin)}</td>
                    <td>{pct(r.revenue_growth)}</td>
                  </tr>
                ))}
                <tr className="comps-median">
                  <td>{t('Peer median')}</td>
                  <td>—</td>
                  <td>{num(comps.peer_medians.pe_forward, 1)}</td>
                  <td>{num(comps.peer_medians.ev_to_ebitda, 1)}</td>
                  <td>{num(comps.peer_medians.ev_to_revenue, 1)}</td>
                  <td>{num(comps.peer_medians.price_to_book, 1)}</td>
                  <td>{num(comps.peer_medians.peg_ratio, 2)}</td>
                  <td>—</td>
                  <td>—</td>
                </tr>
              </tbody>
            </table>
            {comps.failed_tickers.length > 0 && (
              <div className="chart-note">{t('No data for: {list}', { list: comps.failed_tickers.join(', ') })}</div>
            )}
          </div>
        ) : (
          <div className="chart-note">
            {t('No peer suggestions for this ticker. Type peer tickers above and Apply.')}
          </div>
        )}
      </div>

      <div className="panel">
        <div className="panel-title">{t('Score history (composite vs price when scored)')}</div>
        <ScoreHistory history={history} />
      </div>

      <Debate ticker={ticker} aiOnline={aiOnline} />

      <div className="caveat">{said(card.caveat)}</div>

      <Glossary />
    </div>
  );
}
