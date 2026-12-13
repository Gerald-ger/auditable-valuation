import { useEffect, useState } from 'react';
import { get } from '../api';
import { num } from '../format';
import {
  CROSS_WITHIN, FAST_MA, FILTERS, SLOW_MA, VOLUME_WINDOW, flagsFor, technicalRead,
} from '../technicals';
import { rich, t } from '../i18n';
import { said } from '../sentences';

// Charts read at once. The backend fans its own batch work out four wide
// because Yahoo throttles bursts; a watchlist read the same way presses no harder.
const AT_ONCE = 4;

/** Run `work` over `items`, at most `limit` at a time. */
async function inTurn(items, limit, work) {
  let next = 0;
  const lane = async () => {
    while (next < items.length) await work(items[next++]);
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, lane));
}

function crossText(read) {
  if (!read.maState) return '—';
  const side = read.maState === 'above'
    ? t('MA{n} above', { n: FAST_MA }) : t('MA{n} below', { n: FAST_MA });
  if (read.sessionsAgo == null) return t('{side}, no cross in the last year', { side });
  const n = read.sessionsAgo;
  let when = t('on the latest session');
  if (n > 0) when = n === 1 ? t('{n} session ago', { n }) : t('{n} sessions ago', { n });
  return read.crossDirection === 'up'
    ? t('{side}, crossed up {when}', { side, when })
    : t('{side}, crossed down {when}', { side, when });
}

const signedPct = (v) => (v == null ? '—' : `${v > 0 ? '+' : ''}${v.toFixed(1)}%`);

/**
 * The watchlist and holdings, read for RSI, the MA20/50 cross, the distance
 * from the 52-week high and unusual volume (phase 5.2, 2026-12-13).
 *
 * A screen, not a signal: every threshold is a convention, none is tested
 * against what followed, and the note under the table says so. The figures
 * come from the chart's own bars and functions (see technicals.js), so a click
 * through to the Tracker shows each one at the right-hand end of the 1y chart.
 */
export default function TechnicalScreen({ rows, demo, onChart }) {
  const key = rows.map((r) => r.ticker).join(',');
  // ticker -> { read } or { error }. Kept across a reload of the same list, so a
  // position edited above does not blank the table while it is read again.
  const [reads, setReads] = useState({});
  const [pending, setPending] = useState(0);
  const [active, setActive] = useState(() => new Set());

  useEffect(() => {
    if (demo || !key) return undefined;
    let live = true;
    const tickers = key.split(',');
    setPending(tickers.length);
    inTurn(tickers, AT_ONCE, (symbol) => get(`/stock/${symbol}/history?period=1y`)
      .then((h) => ({ read: technicalRead(h.bars ?? []) }))
      .catch((e) => ({ error: e.message }))
      .then((result) => {
        if (!live) return;
        setReads((cur) => ({ ...cur, [symbol]: result }));
        setPending((n) => n - 1);
      }));
    return () => { live = false; };
  }, [key, demo]);

  if (demo) {
    return (
      <div className="panel">
        <div className="panel-title">{t('Technical screen')}</div>
        <div className="notice-banner">
          {rich('<b>Not available in demo mode.</b> The capture carries weekly closes only, and '
            + 'every figure here needs daily bars with their volume.')}
        </div>
      </div>
    );
  }

  const table = rows.map((r) => {
    const result = reads[r.ticker];
    return { row: r, result, flags: flagsFor(result?.read, r.from_52w_high_pct) };
  });
  const counts = Object.fromEntries(FILTERS.map(([k]) => [k, table.filter((x) => x.flags[k]).length]));
  const shown = table.filter((x) => [...active].every((k) => x.flags[k]));
  const toggle = (k) => setActive((cur) => {
    const next = new Set(cur);
    if (next.has(k)) next.delete(k); else next.add(k);
    return next;
  });
  const hit = (on) => (on ? 'screen-hit' : '');

  return (
    <div className="panel technical-screen">
      <div className="panel-title">
        {t('Technical screen')}
        <span className="chart-note">
          {pending > 0
            ? t('Reading {n} of {total} charts…', { n: pending, total: rows.length })
            : t('{n} read', { n: rows.length })}
        </span>
      </div>
      <div className="screen-filters">
        {FILTERS.map(([k, label]) => (
          <button
            key={k}
            type="button"
            className={`chip ${active.has(k) ? 'on' : ''}`}
            aria-pressed={active.has(k)}
            onClick={() => toggle(k)}
          >
            {label()} <span className="chip-count">{counts[k]}</span>
          </button>
        ))}
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table className="comps-table technical-table">
          <thead>
            {/* The 52-week column comes first because it is the one figure that
                is not read from the chart: it arrives with the portfolio row, so
                it is shown, and counted, while the chart is still loading. */}
            <tr>
              <th>{t('Ticker')}</th><th>{t('From 52-week high')}</th><th>{t('Close')}</th>
              <th>RSI(14)</th><th>MA{FAST_MA} vs MA{SLOW_MA}</th>
              <th>{t('Volume vs {n}-day avg', { n: VOLUME_WINDOW })}</th>
            </tr>
          </thead>
          <tbody>
            {shown.map(({ row, result, flags }) => (
              <tr key={row.ticker}>
                <td className="screener-ticker" onClick={() => onChart?.(row.ticker)}>{row.ticker}</td>
                <td className="figure-cell">
                  <span className={hit(flags.nearHigh)}
                    title={row.fifty_two_week_high != null
                      ? t('52-week high {price}', { price: num(row.fifty_two_week_high) }) : undefined}>
                    {signedPct(row.from_52w_high_pct)}
                  </span>
                </td>
                {!result ? (
                  <td colSpan={4} className="chart-note">{t('Reading the chart…')}</td>
                ) : result.error ? (
                  <td colSpan={4} className="chart-note">{t('Chart unavailable: {why}', { why: said(result.error) })}</td>
                ) : (
                  <>
                    <td className="figure-cell">
                      {num(result.read.close)} <span className="chart-note">{result.read.asOf}</span>
                    </td>
                    <td className="figure-cell">
                      <span className={hit(flags.oversold || flags.overbought)}>
                        {result.read.rsi == null ? '—' : result.read.rsi.toFixed(2)}
                      </span>
                    </td>
                    <td>
                      <span className={hit(flags.crossed)} title={result.read.crossDate
                        ? t('Crossed on {date}', { date: result.read.crossDate }) : undefined}>
                        {crossText(result.read)}
                      </span>
                    </td>
                    <td className="figure-cell">
                      <span className={hit(flags.volume)}>
                        {result.read.relVolume == null ? '—' : `${result.read.relVolume.toFixed(2)}×`}
                      </span>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {active.size > 0 && (
        <div className="chart-note">
          {t('{n} of {total} meet every condition selected.', { n: shown.length, total: rows.length })}
        </div>
      )}
      <div className="chart-note">
        {rich('RSI and the two averages are computed from the same daily bars, with the same '
          + 'functions, as the Tracker’s 1y chart, so each matches its right-hand end; '
          + 'click a ticker to open it. The 52-week high is Yahoo’s, from traded prices: '
          + 'the chart’s bars are adjusted for dividends, so on a payer its highest bar '
          + 'sits a little lower. Volume compares the latest session with the {volume} '
          + 'before it, and while the market is open that session is still in progress, so the '
          + 'ratio reads low until the close. A cross counts if it happened in the last '
          + '{within} sessions, the latest included. <strong>The thresholds are '
          + 'conventions</strong> (RSI 30 and 70 are the chart’s own bands), and none '
          + 'has been tested against what followed.', { volume: VOLUME_WINDOW, within: CROSS_WITHIN })}
      </div>
    </div>
  );
}
