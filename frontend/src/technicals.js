/**
 * The technical screen's reading of one ticker (phase 5.2, 2026-12-13).
 *
 * Computed from the bars `/stock/{t}/history?period=1y` returns, which is the
 * request the Tracker's 1y chart makes, with the chart's own functions. So each
 * figure is the one at the right-hand end of that chart. That matters most for
 * RSI: Wilder's smoothing depends on where it starts, so a second
 * implementation fed a different stretch of history would disagree with the
 * chart by a little, and this one cannot.
 *
 * The 52-week high is not read from these bars. They are adjusted for
 * dividends, and the high everyone quotes is the traded one; the backend sends
 * the quote's own figure with each portfolio row (`main.from_high_pct`).
 */
import { rsiSeries, smaSeries } from './indicators';
import { t } from './i18n';

export const RSI_PERIOD = 14;
// The two averages the Tracker draws besides MA10, so any cross reported here
// can be seen on the chart.
export const FAST_MA = 20;
export const SLOW_MA = 50;
export const VOLUME_WINDOW = 20;

// Fixed conventions, not tuned values. None has been tested against what
// followed, and the panel says so.
export const RSI_HIGH = 70;          // the chart's upper RSI band
export const RSI_LOW = 30;           // and its lower one
export const CROSS_WITHIN = 5;       // sessions, the latest included
export const NEAR_HIGH_PCT = 5;      // within this far below the 52-week high
export const VOLUME_MULTIPLE = 2;    // times the average of the 20 sessions before

/**
 * Where the fast average stands against the slow one, and its latest cross.
 *
 * `sessionsAgo` counts bars after the one the cross happened on, so 0 is a
 * cross on the latest bar. A day on which the two are exactly equal changes
 * nothing: the cross is dated to the bar where the order actually flips.
 */
export function lastCross(bars, fast = FAST_MA, slow = SLOW_MA) {
  const f = smaSeries(bars, fast);
  const s = smaSeries(bars, slow);
  // Both series start at index `period - 1` of `bars`, so the slow one's i-th
  // point lines up with the fast one's (i + slow - fast)-th.
  const offset = slow - fast;
  let side = 0;
  let cross = null;
  for (let i = 0; i < s.length; i++) {
    const sign = Math.sign(f[i + offset].value - s[i].value);
    if (sign === 0) continue;
    if (side !== 0 && sign !== side) cross = { index: i, direction: sign > 0 ? 'up' : 'down' };
    side = sign;
  }
  return {
    maState: side > 0 ? 'above' : side < 0 ? 'below' : null,
    crossDirection: cross?.direction ?? null,
    crossDate: cross ? s[cross.index].time : null,
    sessionsAgo: cross ? s.length - 1 - cross.index : null,
  };
}

/**
 * The latest bar's volume over the average of the VOLUME_WINDOW bars before it.
 * While the market is open the latest bar is a session in progress, so this
 * reads low until the close; the panel says so.
 */
export function relativeVolume(bars, window = VOLUME_WINDOW) {
  if (bars.length < window + 1) return null;
  const latest = bars[bars.length - 1].volume;
  const before = bars.slice(-window - 1, -1).map((b) => b.volume);
  if (latest == null || before.some((v) => v == null)) return null;
  const mean = before.reduce((a, b) => a + b, 0) / window;
  return mean > 0 ? latest / mean : null;
}

/** Everything the screen shows for one ticker, from its 1y daily bars. */
export function technicalRead(bars) {
  const last = bars[bars.length - 1];
  return {
    asOf: last?.time ?? null,
    close: last?.close ?? null,
    rsi: rsiSeries(bars, RSI_PERIOD).at(-1)?.value ?? null,
    ...lastCross(bars),
    relVolume: relativeVolume(bars),
  };
}

/** Which of the screen's conditions a reading meets. */
export function flagsFor(read, fromHighPct) {
  return {
    oversold: read?.rsi != null && read.rsi <= RSI_LOW,
    overbought: read?.rsi != null && read.rsi >= RSI_HIGH,
    crossed: read?.sessionsAgo != null && read.sessionsAgo < CROSS_WITHIN,
    nearHigh: fromHighPct != null && fromHighPct >= -NEAR_HIGH_PCT,
    volume: read?.relVolume != null && read.relVolume >= VOLUME_MULTIPLE,
  };
}

/**
 * The filter chips, in the order shown, each named by its threshold. The names
 * are functions because the language can change after this file is read.
 */
export const FILTERS = [
  ['oversold', () => `RSI ≤ ${RSI_LOW}`],
  ['overbought', () => `RSI ≥ ${RSI_HIGH}`],
  ['crossed', () => t('MA{fast}/{slow} cross in the last {n} sessions',
    { fast: FAST_MA, slow: SLOW_MA, n: CROSS_WITHIN })],
  ['nearHigh', () => t('Within {n}% of the 52-week high', { n: NEAR_HIGH_PCT })],
  ['volume', () => t('Volume ≥ {x}× the {n}-day average', { x: VOLUME_MULTIPLE, n: VOLUME_WINDOW })],
];
