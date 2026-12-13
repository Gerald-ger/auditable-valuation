import { useEffect, useState } from 'react';
import { get } from '../api';
import { num, pct } from '../format';
import { gap, t } from '../i18n';
import { term } from '../names';
import { said } from '../sentences';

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
        {t('Tax withheld for a Hong Kong resident')}
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map((o) => (
            <option key={o.key} value={o.key}>{term(o.label)}</option>
          ))}
          <option value={BEFORE_TAX}>{t('Before tax')}</option>
        </select>
      </label>
      <div className="forensic-hint">
        {withholding?.default
          ? t('Proposed because the company is {why}.', { why: term(withholding.basis) })
          : t('Choose the one that applies. {why}.', { why: term(withholding?.basis ?? '') })}{gap()}
        {chosen && <>{t('Source: {source}.', { source: term(chosen.source) })}{gap()}</>}
        {t('Hong Kong does not tax dividends itself, so what is withheld abroad is the whole tax.')}
      </div>
    </div>
  );
}

function AnnualTable({ annual, typical, currency }) {
  const top = Math.max(...annual.map((a) => a.total), 0);
  return (
    <table className="comps-table dividend-years">
      <thead>
        <tr>
          <th>{t('Year')}</th><th>{t('Per share ({currency})', { currency })}</th>
          <th>{t('Payments')}</th><th />
        </tr>
      </thead>
      <tbody>
        {annual.map((a) => {
          // Only a full year can be "unusual"; the current one is still filling.
          const odd = !a.partial && typical !== null && a.payments !== typical;
          return (
            <tr key={a.year} className={a.partial ? 'row-watchlist' : ''}>
              <td>{a.partial ? t('{year} to date', { year: a.year }) : a.year}</td>
              <td>{num(a.total, 3)}</td>
              <td className={odd ? 'dividend-odd' : ''}>
                {a.payments}
                {odd && <span className="forensic-hint">{t('usually {n}', { n: typical })}</span>}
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
        <tr><th>{t('Fiscal year to')}</th><th>{t('Payout')}</th><th>{t('Free cash flow cover')}</th></tr>
      </thead>
      <tbody>
        {cover.map((c) => (
          <tr key={c.period}>
            <td>{c.period}</td>
            <td className="forensic-value">
              {c.payout_ratio !== null && c.payout_ratio !== undefined
                ? pct(c.payout_ratio, 0)
                : c.net_income !== null && c.net_income !== undefined && c.net_income <= 0
                  ? <span className="forensic-na">{t('loss year')}</span>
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

/** Since when a dividend was paid every year, and the first on record where that is earlier. */
function paidSince(h) {
  const first = h.first_ex_date.slice(0, 4);
  const since = h.paid_every_year_since;
  if (!since) return t('Nothing paid in the last full calendar year; first dividend on record {first}.', { first });
  return first === String(since)
    ? t('Paid in every calendar year since {since}.', { since })
    : t('Paid in every calendar year since {since}; first dividend on record {first}.', { since, first });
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
      {t('Dividends')}
      <span className="not-scored">{t('not included in the score')}</span>
    </div>
  );

  if (error) {
    return (
      <div className="panel">
        {title}
        <div className="chart-note">{t('Dividend data unavailable: {why}', { why: said(error) })}</div>
      </div>
    );
  }
  // `cover` is the one field every answer carries, so its absence means the
  // request has not answered yet rather than "no dividends".
  if (!data || !Array.isArray(data.cover)) {
    return (
      <div className="panel">
        {title}
        <div className="chart-note">{t('Loading dividends…')}</div>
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
              <div className="dividend-label">{t('Last 12 months')}</div>
              <div className="dividend-figure">{num(h.trailing.amount, 3)} {ccy}</div>
              <div className="forensic-hint">
                {h.trailing.payments === 1
                  ? t('{n} payment, {from} to {to}', { n: 1, from: h.trailing.from, to: h.trailing.to })
                  : t('{n} payments, {from} to {to}', {
                    n: h.trailing.payments, from: h.trailing.from, to: h.trailing.to,
                  })}
              </div>
            </div>
            <div>
              <div className="dividend-label">{t('Trailing yield')}</div>
              <div className="dividend-figure">{pct(h.trailing_yield, 2)}</div>
              <div className="forensic-hint">
                {net === null ? t('before tax') : t('{pct} after tax withheld', { pct: pct(net, 2) })}
              </div>
            </div>
            <div>
              <div className="dividend-label">{t('Growth a year')}</div>
              <div className="dividend-figure">
                {pct(h.growth['5y'], 1)}
                <span className="score-outof">{t('5 yr')}</span>
              </div>
              <div className="forensic-hint">{t('10 yr: {pct}', { pct: pct(h.growth['10y'], 1) })}</div>
            </div>
            <div>
              <div className="dividend-label">{t('Ex-dividend date')}</div>
              <div className="dividend-figure">{data.ex_dividend_date ?? '—'}</div>
              <div className="forensic-hint">
                {data.ex_dividend_upcoming === true && t('upcoming')}
                {data.ex_dividend_upcoming === false && t('latest, already passed')}
                {data.payment_date && ` · ${t('paid {date}', { date: data.payment_date })}`}
              </div>
            </div>
          </div>

          <TaxChoice withholding={data.withholding} value={tax} onChange={setTax} />

          <AnnualTable annual={h.annual} typical={h.typical_payments} currency={ccy} />

          <div className="chart-note">
            {t('Per share by ex-date, in {currency} as Yahoo reports it; a dividend declared in '
              + 'renminbi or US dollars is Yahoo’s conversion, and special dividends are included.',
            { currency: ccy || t('the trading currency') })}{gap()}
            {paidSince(h)}{gap()}
            {t('Growth compares the latest 12 months with the same 12 months five and ten years '
              + 'earlier, so a change in how many payments fall in a calendar year does not read '
              + 'as a raise.')}
            {h.years_without_dividend.length > 0 && (
              <>
                {gap()}
                <span className="down">
                  {t('No dividend in {years}; growth measured from a restart overstates the trend.',
                    { years: h.years_without_dividend.join(t(', ')) })}
                </span>
              </>
            )}
            {h.yields_disagree && (
              <>
                {gap()}
                <span className="down">
                  {t('Yahoo’s own indicated yield is {pct}, more than three times away from the '
                    + 'trailing figure. Check the company’s dividend announcements before relying '
                    + 'on either.', { pct: pct(h.vendor_yield, 2) })}
                </span>
              </>
            )}
          </div>
        </>
      ) : (
        <div className="chart-note">{said(data.history_note)}</div>
      )}

      {data.cover.length > 0 && (
        <>
          <div className="dividend-subtitle">{t('From the annual statements')}</div>
          <CoverTable cover={data.cover} />
          <div className="chart-note">
            {t('Payout is dividends paid to ordinary shareholders over net income. Free cash flow '
              + 'cover is operating cash flow less capital spending, over the same dividends; under '
              + '1× means that year’s dividend was not covered.')}
            {data.cover_notes?.map((n) => (
              <span key={n}>{gap()}{said(n)}</span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
