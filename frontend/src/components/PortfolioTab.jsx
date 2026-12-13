import { useCallback, useEffect, useState } from 'react';
import { del, get, post } from '../api';
import { big, num, profileName, todayIso, TIER_COLORS } from '../format';
import { rich, t } from '../i18n';
import { said } from '../sentences';
import TechnicalScreen from './TechnicalScreen';

/**
 * The latest ex-dividend date Yahoo has. It is as often behind today as ahead
 * of it — Yahoo keeps the last one until the next is announced — and the two
 * mean opposite things to a buyer, so a passed date is greyed and says so.
 */
function ExDividend({ row, today }) {
  const d = row.ex_dividend_date;
  if (!d) return '—';
  const passed = d < today;
  return (
    <span
      className={passed ? 'date-passed' : ''}
      title={row.dividend_payment_date
        ? t('paid {date}', { date: row.dividend_payment_date }) : undefined}
    >
      {d}
      {passed && ` ${t('passed')}`}
    </span>
  );
}

/** The next earnings date, or window, with Yahoo's own word on whether it is an estimate. */
function Earnings({ row, today }) {
  const start = row.earnings_date;
  if (!start) return '—';
  const end = row.earnings_date_end && row.earnings_date_end !== start ? row.earnings_date_end : null;
  const passed = (end ?? start) < today;
  return (
    <span className={passed ? 'date-passed' : ''}>
      {end ? t('{start} to {end}', { start, end }) : start}
      {row.earnings_date_estimated && ` ${t('est.')}`}
      {passed && ` ${t('passed')}`}
    </span>
  );
}

/**
 * What a holding paid over the last 12 months at the shares held now, and that
 * on the price paid. A history that could not be read is a dash with the reason
 * on hover, never a zero: "none" is kept for a company that paid nothing.
 */
function Income({ row }) {
  if (!row.shares) return '—';
  if (row.annual_income == null) {
    return <span title={said(row.dividend_error) ?? undefined}>—</span>;
  }
  if (row.dividend_payments_ttm === 0) return t('none');
  const paid = {
    amount: num(row.dividend_ttm, 4), currency: row.currency ?? '', n: row.dividend_payments_ttm,
  };
  return (
    <span
      title={paid.n === 1
        ? t('{amount} {currency} a share from {n} payment', paid)
        : t('{amount} {currency} a share from {n} payments', paid)}
    >
      {big(row.annual_income)}
      {row.yield_on_cost_pct != null
        && ` (${t('{pct}% on cost', { pct: row.yield_on_cost_pct.toFixed(1) })})`}
    </span>
  );
}

/**
 * Watchlist and holdings.
 *
 * A row with 0 shares is a watchlist entry; give it shares and a cost basis and
 * it becomes a position. Weights and concentration are computed over held
 * positions only — a watchlist name has no weight by definition.
 */
export default function PortfolioTab({ onPick, onChart, demo }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ ticker: '', shares: '', cost_basis: '', note: '' });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await get('/portfolio'));
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function save(e) {
    e.preventDefault();
    if (!form.ticker.trim()) return;
    try {
      await post('/portfolio/position', {
        ticker: form.ticker.trim().toUpperCase(),
        shares: Number(form.shares) || 0,
        cost_basis: form.cost_basis === '' ? null : Number(form.cost_basis),
        note: form.note || null,
      });
      setForm({ ticker: '', shares: '', cost_basis: '', note: '' });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(ticker) {
    try {
      await del(`/portfolio/position/${ticker}`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading && !data) return <div className="empty-state loading">{t('Pricing your positions…')}</div>;

  const rows = data?.rows ?? [];
  const totals = data?.totals ?? {};
  const conc = data?.concentration ?? {};
  // Only the rows that reach the totals, because the warning below is about the
  // totals. Truthy market_value is the same test main.portfolio() uses to build
  // `held`, so it excludes a watchlist row (no shares) and an unpriced one alike;
  // either would otherwise contribute a currency to a sum it is absent from. Read
  // over every row, this fired on a portfolio of five USD holdings because a
  // watched HK name was listed beneath them.
  const currencies = [
    ...new Set(rows.filter((r) => r.market_value).map((r) => r.currency).filter(Boolean)),
  ];
  // Every money figure the backend converted is in `totals.currency`; when it
  // could not price a currency it withholds the totals, leaves the rows as
  // reported, and names what it could not price. The suffix follows that: a
  // column labelled HKD when the numbers are not is worse than no label.
  const unpriced = totals.unconverted_currencies ?? [];
  // Holdings whose dividend history could not be read; the income total is
  // withheld while there are any (see main.portfolio).
  const noIncome = totals.income_unavailable ?? [];
  const unit = totals.currency ? ` (${totals.currency})` : '';
  const today = todayIso();

  return (
    <div>
      <div className="panel">
        <div className="panel-title">{t('Add or update a position')}</div>
        <form className="position-form" onSubmit={save}>
          <label>
            {t('Ticker')}
            <input
              value={form.ticker}
              onChange={(e) => setForm({ ...form, ticker: e.target.value })}
              placeholder="AAPL"
            />
          </label>
          <label>
            {t('Shares')}
            <input
              type="number"
              step="any"
              value={form.shares}
              onChange={(e) => setForm({ ...form, shares: e.target.value })}
              placeholder={t('0 = watch only')}
            />
          </label>
          <label>
            {t('Cost basis / share')}
            <input
              type="number"
              step="any"
              value={form.cost_basis}
              onChange={(e) => setForm({ ...form, cost_basis: e.target.value })}
              placeholder={t('optional')}
            />
          </label>
          <label className="grow">
            {t('Note')}
            <input
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              placeholder={t('optional')}
            />
          </label>
          <button className="primary" type="submit">{t('Save')}</button>
        </form>
      </div>

      {error && <div className="error-banner">{said(error)}</div>}

      {rows.length === 0 ? (
        <div className="empty-state">
          {t('Nothing tracked yet. Add a ticker above, or use “+ Watchlist” on the Scorecard tab.')}
        </div>
      ) : (
        <>
          <div className="panel portfolio-totals">
            <div>
              <div className="dcf-label">{t('Market value')}{unit}</div>
              <div className="dcf-big">{big(totals.market_value)}</div>
            </div>
            <div>
              <div className="dcf-label">{t('Unrealized P&L')}{unit}</div>
              {/* null >= 0 is true in JS, so an unavailable total rendered
                  green. Same bug already fixed on the DCF upside chip. */}
              <div
                className={`dcf-big ${
                  totals.unrealized_pnl == null ? '' : totals.unrealized_pnl >= 0 ? 'up' : 'down'
                }`}
              >
                {totals.unrealized_pnl == null
                  ? '—'
                  : `${totals.unrealized_pnl >= 0 ? '+' : ''}${big(totals.unrealized_pnl)}`}
                {totals.unrealized_pnl_pct !== null &&
                  totals.unrealized_pnl_pct !== undefined && (
                    <span className="score-outof">
                      {totals.unrealized_pnl_pct >= 0 ? '+' : ''}
                      {totals.unrealized_pnl_pct}%
                    </span>
                  )}
                {/* Withheld rather than summed: a holding with no cost used to
                    add its whole value to this total as gain. */}
                {totals.unrealized_pnl == null && totals.cost_missing?.length > 0 && (
                  <span className="score-outof">
                    {t('needs a cost for {tickers}', { tickers: totals.cost_missing.join(', ') })}
                  </span>
                )}
              </div>
            </div>
            <div>
              <div className="dcf-label">{t('Dividends, last 12 months')}{unit}</div>
              <div className="dcf-big">
                {big(totals.annual_income)}
                {totals.income_yield_pct != null && (
                  <span
                    className="score-outof"
                    title={totals.yield_on_cost_pct == null
                      ? t('Yield on cost needs a cost basis for every holding')
                      : undefined}
                  >
                    {t('{pct}% yield', { pct: totals.income_yield_pct })}
                    {totals.yield_on_cost_pct != null
                      && `, ${t('{pct}% on cost', { pct: totals.yield_on_cost_pct })}`}
                  </span>
                )}
              </div>
            </div>
            <div>
              <div className="dcf-label">{t('Holdings')}</div>
              <div className="dcf-big">
                {totals.holdings}
                <span className="score-outof">{t('+{n} watching', { n: totals.watchlist_only })}</span>
              </div>
            </div>
            <div>
              <div className="dcf-label">{t('Top weight')}</div>
              <div className="dcf-big">
                {conc.top_weight_pct ? `${conc.top_weight_pct}%` : '—'}
                {conc.top3_weight_pct && (
                  <span className="score-outof">{t('top 3: {pct}%', { pct: conc.top3_weight_pct })}</span>
                )}
              </div>
            </div>
            <div>
              <div className="dcf-label">{t('Concentration (HHI)')}</div>
              <div className="dcf-big">{conc.hhi ?? '—'}</div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-title">{t('Positions and watchlist')}</div>
            <div style={{ overflowX: 'auto' }}>
              <table className="comps-table">
                <thead>
                  <tr>
                    {/* Price and cost are per-share quotes in the holding's own
                        market and stay in its own currency; value and P&L are
                        converted, so only those two carry the unit. */}
                    <th>{t('Ticker')}</th><th>{t('Shares')}</th><th>{t('Price')}</th><th>{t('Cost')}</th>
                    <th>{t('Value')}{unit}</th><th>{t('Weight')}</th><th>{t('P&L')}{unit}</th>
                    <th>{t('Dividends 12m')}{unit}</th><th>{t('Score')}</th><th>{t('Ex-dividend')}</th>
                    <th>{t('Earnings')}</th><th>{t('Note')}</th><th />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.ticker} className={r.shares ? '' : 'row-watchlist'}>
                      <td className="screener-ticker" onClick={() => onPick?.(r.ticker)}>
                        {r.ticker}
                        {r.quote_error && <span className="down" title={said(r.quote_error)}> ⚠</span>}
                      </td>
                      <td>{r.shares || '—'}</td>
                      <td>{num(r.price)}</td>
                      <td>{num(r.cost_basis)}</td>
                      <td>{r.market_value ? big(r.market_value) : '—'}</td>
                      <td>{r.weight_pct ? `${r.weight_pct.toFixed(1)}%` : '—'}</td>
                      {/* The two P&L fields have different null conditions — a
                          zero cost basis has a real gain and no percentage
                          return (see position_values in main.py). Reading the
                          percentage off the absolute one's guard threw, and
                          because the throw is inside this render the
                          ErrorBoundary took the add/edit form down with the
                          table, leaving no way to correct the position. */}
                      <td className={`figure-cell ${r.unrealized_pnl > 0 ? 'up' : r.unrealized_pnl < 0 ? 'down' : ''}`}>
                        {r.unrealized_pnl == null
                          ? '—'
                          : `${big(r.unrealized_pnl)}${
                              r.unrealized_pnl_pct == null
                                ? ''
                                : ` (${r.unrealized_pnl_pct >= 0 ? '+' : ''}${r.unrealized_pnl_pct.toFixed(1)}%)`
                            }`}
                      </td>
                      <td className="figure-cell"><Income row={r} /></td>
                      {/* The profile sits beside the number, not in its own
                          column, because the table already carries thirteen. Without
                          it these composites read as one scale: RIVN's 74 lands
                          next to AAPL's 67 and they are outputs of different
                          formulas — the comparison ScreenerTab refuses to make. */}
                      <td>
                        {r.score !== null && r.score !== undefined ? (
                          <>
                            <span
                              className="tier-chip"
                              style={{ background: TIER_COLORS[r.tier] ?? 'var(--border)' }}
                              title={t('scored {date}', { date: r.score_as_of })}
                            >
                              {r.score}
                            </span>
                            {r.classification && (
                              <span className="screener-profile">
                                {profileName(r.classification)}
                              </span>
                            )}
                          </>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="date-cell"><ExDividend row={r} today={today} /></td>
                      <td className="date-cell"><Earnings row={r} today={today} /></td>
                      <td className="screener-profile">{r.note}</td>
                      <td>
                        <button className="row-remove" onClick={() => remove(r.ticker)}>
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="chart-note">
              {t('Scores come from the last time you ran the Scorecard or Screener on that ticker; '
                + 'they are not refreshed here. Click a ticker to open it.')}{' '}
              {/* Same wording as ScreenerTab, deliberately: two tabs must not
                  describe the same limitation differently. */}
              {rich('<strong>Scores are not comparable across company types</strong>. The profile '
                + 'beside each one names the formula that produced it, and two profiles score '
                + 'different metrics on different weights. Compare within a type; across types, '
                + 'open the scorecards and compare pillars.')}{' '}
              {t('Dividends are each holding’s payments over the last 12 months times '
                + 'the shares you hold now, before withholding tax: a record of what was '
                + 'paid, not a forecast.')}{' '}
              {demo
                ? t("The demo's captured data carries no dividend history, ex-dividend or earnings dates.")
                : t('Dates are the latest Yahoo has: a passed ex-dividend date means the '
                  + 'next one is not announced yet, and an earnings date marked est. is '
                  + 'Yahoo’s estimate rather than the company’s announcement.')}
              {!demo && noIncome.length > 0 && (
                <>
                  {' '}
                  <span className="down">
                    {noIncome.length === 1
                      ? t('No dividend history for {tickers}: the dividend total is '
                        + 'withheld rather than added without it.', { tickers: noIncome[0] })
                      : t('No dividend history for {tickers}: the dividend total is '
                        + 'withheld rather than added without them.', { tickers: noIncome.join(', ') })}
                  </span>
                </>
              )}
              {/* This used to read "totals add face values without FX conversion,
                  so the aggregate is indicative only". It was accurate until the
                  totals were converted and is false now — and a caveat that
                  outlives the defect it describes teaches the reader to ignore
                  the next one. */}
              {unpriced.length > 0 ? (
                <>
                  {' '}
                  <span className="down">
                    {t('No exchange rate for {currencies}: the totals are withheld '
                      + 'rather than added across units, and each row is shown in its own '
                      + 'currency.', { currencies: unpriced.join(', ') })}
                  </span>
                </>
              ) : currencies.length > 1 && (
                <>
                  {' '}
                  <span>
                    {t('Holdings span {currencies}; value, cost, P&L and dividends '
                      + 'are converted to {currency} at today’s rate. Price and '
                      + 'cost per share stay in each holding’s own currency.',
                    { currencies: currencies.join(', '), currency: totals.currency })}
                  </span>
                </>
              )}
            </div>
          </div>

          <TechnicalScreen rows={rows} demo={demo} onChart={onChart} />
        </>
      )}
    </div>
  );
}
