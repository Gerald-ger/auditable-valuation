import { useEffect, useState } from 'react';
import { get } from '../api';
import { num, pct } from '../format';

/**
 * Dividends: what was paid, how fast it grew, what covers it, and what a Hong
 * Kong resident keeps after tax withheld at source.
 *
 * Its own request, `/stock/{t}/dividends`, rather than a field on the score, so
 * a dividend feed that fails empties this panel and leaves the scorecard
 * standing. Nothing here feeds the score, and the title says so in the same
 * dashed tag the forensic checks use.
 *
 * The withholding choice is the reader's. The backend proposes a rate only when
 * the listing and Yahoo's address for the company settle it (a US company, or a
 * Hong Kong company listed in Hong Kong); for anything else — an H share and a
 * Cayman-incorporated mainland company both read "China" — it proposes none,
 * the selector opens on "Before tax", and the panel says why.
 */
const BEFORE_TAX = 'before';

function TaxChoice({ withholding, value, onChange }) {
  const options = withholding?.options ?? [];
  const chosen = options.find((o) => o.key === value);
  return (
    <div className="dividend-tax">
      <label>
        Tax withheld for a Hong Kong resident
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map((o) => (
            <option key={o.key} value={o.key}>{o.label}</option>
          ))}
          <option value={BEFORE_TAX}>Before tax</option>
        </select>
      </label>
      <div className="forensic-hint">
        {withholding?.default
          ? `Proposed because the company is ${withholding.basis}.`
          : `Choose the one that applies. ${withholding?.basis ?? ''}.`}
        {chosen && <> Source: {chosen.source}.</>}{' '}
        Hong Kong does not tax dividends itself, so what is withheld abroad is the
        whole tax.
      </div>
    </div>
  );
}

function AnnualTable({ annual, typical, currency }) {
  const top = Math.max(...annual.map((a) => a.total), 0);
  return (
    <table className="comps-table dividend-years">
      <thead>
        <tr><th>Year</th><th>Per share ({currency})</th><th>Payments</th><th /></tr>
      </thead>
      <tbody>
        {annual.map((a) => {
          // Only a full year can be "unusual"; the current one is still filling.
          const odd = !a.partial && typical !== null && a.payments !== typical;
          return (
            <tr key={a.year} className={a.partial ? 'row-watchlist' : ''}>
              <td>{a.partial ? `${a.year} to date` : a.year}</td>
              <td>{num(a.total, 3)}</td>
              <td className={odd ? 'dividend-odd' : ''}>
                {a.payments}
                {odd && <span className="forensic-hint">usually {typical}</span>}
              </td>
              <td className="dividend-bar-cell">
                <span
                  className="dividend-bar"
                  style={{ width: top > 0 ? `${(a.total / top) * 100}%` : 0 }}
                />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function CoverTable({ cover }) {
  return (
    <table className="comps-table forensic-table">
      <thead>
        <tr><th>Fiscal year to</th><th>Payout</th><th>Free cash flow cover</th></tr>
      </thead>
      <tbody>
        {cover.map((c) => (
          <tr key={c.period}>
            <td>{c.period}</td>
            <td className="forensic-value">
              {c.payout_ratio !== null && c.payout_ratio !== undefined
                ? pct(c.payout_ratio, 0)
                : c.net_income !== null && c.net_income !== undefined && c.net_income <= 0
                  ? <span className="forensic-na">loss year</span>
                  : '—'}
            </td>
            <td className={`forensic-value ${c.fcf_cover !== null && c.fcf_cover < 1 ? 'down' : ''}`}>
              {c.fcf_cover !== null && c.fcf_cover !== undefined ? `${num(c.fcf_cover, 1)}×` : '—'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function DividendPanel({ ticker }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [tax, setTax] = useState(BEFORE_TAX);

  useEffect(() => {
    let live = true;
    get(`/stock/${ticker}/dividends`)
      .then((d) => {
        if (!live) return;
        setData(d);
        setTax(d?.withholding?.default ?? BEFORE_TAX);
      })
      .catch((e) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [ticker]);

  const title = (
    <div className="panel-title">
      Dividends
      <span className="not-scored">not included in the score</span>
    </div>
  );

  if (error) {
    return (
      <div className="panel">
        {title}
        <div className="chart-note">Dividend data unavailable: {error}</div>
      </div>
    );
  }
  // `cover` is the one field every answer carries, so its absence means the
  // request has not answered yet rather than "no dividends".
  if (!data || !Array.isArray(data.cover)) {
    return (
      <div className="panel">
        {title}
        <div className="chart-note">Loading dividends…</div>
      </div>
    );
  }

  const h = data.history;
  const rate = data.withholding?.options?.find((o) => o.key === tax)?.rate;
  const net = h?.trailing_yield !== null && h?.trailing_yield !== undefined && rate !== undefined
    ? h.trailing_yield * (1 - rate)
    : null;
  const ccy = data.currency ?? '';

  return (
    <div className="panel">
      {title}
      {h ? (
        <>
          <div className="dividend-stats">
            <div>
              <div className="dividend-label">Last 12 months</div>
              <div className="dividend-figure">{num(h.trailing.amount, 3)} {ccy}</div>
              <div className="forensic-hint">
                {h.trailing.payments} payment{h.trailing.payments === 1 ? '' : 's'},
                {' '}{h.trailing.from} to {h.trailing.to}
              </div>
            </div>
            <div>
              <div className="dividend-label">Trailing yield</div>
              <div className="dividend-figure">{pct(h.trailing_yield, 2)}</div>
              <div className="forensic-hint">
                {net === null ? 'before tax' : `${pct(net, 2)} after tax withheld`}
              </div>
            </div>
            <div>
              <div className="dividend-label">Growth a year</div>
              <div className="dividend-figure">
                {pct(h.growth['5y'], 1)}
                <span className="score-outof">5 yr</span>
              </div>
              <div className="forensic-hint">10 yr: {pct(h.growth['10y'], 1)}</div>
            </div>
            <div>
              <div className="dividend-label">Ex-dividend date</div>
              <div className="dividend-figure">{data.ex_dividend_date ?? '—'}</div>
              <div className="forensic-hint">
                {data.ex_dividend_upcoming === true && 'upcoming'}
                {data.ex_dividend_upcoming === false && 'latest, already passed'}
                {data.payment_date && ` · paid ${data.payment_date}`}
              </div>
            </div>
          </div>

          <TaxChoice withholding={data.withholding} value={tax} onChange={setTax} />

          <AnnualTable annual={h.annual} typical={h.typical_payments} currency={ccy} />

          <div className="chart-note">
            Per share by ex-date, in {ccy || 'the trading currency'} as Yahoo reports
            it; a dividend declared in renminbi or US dollars is Yahoo&rsquo;s
            conversion, and special dividends are included.{' '}
            {h.paid_every_year_since
              ? `Paid in every calendar year since ${h.paid_every_year_since}`
              : 'Nothing paid in the last full calendar year'}
            {h.first_ex_date.slice(0, 4) !== String(h.paid_every_year_since)
              && `; first dividend on record ${h.first_ex_date.slice(0, 4)}`}
            . Growth compares the latest 12 months with
            the same 12 months five and ten years earlier, so a change in how many
            payments fall in a calendar year does not read as a raise.
            {h.years_without_dividend.length > 0 && (
              <>
                {' '}
                <span className="down">
                  No dividend in {h.years_without_dividend.join(', ')}; growth measured
                  from a restart overstates the trend.
                </span>
              </>
            )}
            {h.yields_disagree && (
              <>
                {' '}
                <span className="down">
                  Yahoo&rsquo;s own indicated yield is {pct(h.vendor_yield, 2)}, more
                  than three times away from the trailing figure. Check the
                  company&rsquo;s dividend announcements before relying on either.
                </span>
              </>
            )}
          </div>
        </>
      ) : (
        <div className="chart-note">{data.history_note}</div>
      )}

      {data.cover.length > 0 && (
        <>
          <div className="dividend-subtitle">From the annual statements</div>
          <CoverTable cover={data.cover} />
          <div className="chart-note">
            Payout is dividends paid to ordinary shareholders over net income. Free
            cash flow cover is operating cash flow less capital spending, over the
            same dividends; under 1× means that year&rsquo;s dividend was not covered.
            {data.cover_notes?.map((n) => (
              <span key={n}> {n}</span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
