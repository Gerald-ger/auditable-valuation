/**
 * The technical screen's arithmetic (phase 5.2, 2026-12-13).
 *
 * Pinned: each figure is the chart's own (the same functions, the same bars);
 * a cross is dated to the bar where the order of the two averages flips; the
 * volume ratio is the latest bar against the twenty before it, not including
 * itself; and each threshold includes its boundary, as its label says.
 */
import { describe, it, expect } from 'vitest';
import { rsiSeries, smaSeries } from './indicators';
import {
  CROSS_WITHIN, FILTERS, NEAR_HIGH_PCT, RSI_HIGH, RSI_LOW, VOLUME_MULTIPLE,
  flagsFor, lastCross, relativeVolume, technicalRead,
} from './technicals';

const day = (i) => new Date(Date.UTC(2026, 0, 1) + i * 86400000).toISOString().slice(0, 10);
const series = (closes, volume = () => 1000) =>
  closes.map((close, i) => ({ time: day(i), open: close, high: close, low: close, close, volume: volume(i) }));

describe('the moving-average cross', () => {
  /*
   * Worked by hand with averages of 2 and 3 bars, so every value can be checked.
   * Closes 10 9 8 7 9 12 13:
   *   2-bar, from bar 1:  9.5  8.5  7.5  8     10.5   12.5
   *   3-bar, from bar 2:       9    8    8      9.33  11.33
   *   fast - slow:            -0.5 -0.5  0     +1.17  +1.17
   * Below, then level on bar 4, then above from bar 5: the cross is bar 5, one
   * session before the latest, and the level bar does not take the date.
   */
  it('dates a cross up to the bar where the fast average first sits above', () => {
    const bars = series([10, 9, 8, 7, 9, 12, 13]);
    expect(lastCross(bars, 2, 3)).toEqual({
      maState: 'above', crossDirection: 'up', crossDate: day(5), sessionsAgo: 1,
    });
  });

  it('dates a cross down the same way, on the latest bar as 0 sessions ago', () => {
    // 7 8 9 10 8 5: fast - slow is +0.5 +0.5 0 -1.17 from bar 2
    expect(lastCross(series([7, 8, 9, 10, 8, 5]), 2, 3)).toEqual({
      maState: 'below', crossDirection: 'down', crossDate: day(5), sessionsAgo: 0,
    });
  });

  it('reports the side with no cross when the order never flipped', () => {
    const rising = series(Array.from({ length: 120 }, (_, i) => 100 + i));
    expect(lastCross(rising)).toMatchObject({ maState: 'above', crossDirection: null, sessionsAgo: null });
  });

  it('does not count equal averages as a cross', () => {
    // Flat throughout: the two are equal on every bar, so there is no side at all.
    expect(lastCross(series(Array(80).fill(100)))).toMatchObject({ maState: null, sessionsAgo: null });
  });

  it('needs fifty bars before it says anything', () => {
    expect(lastCross(series(Array(49).fill(100))).maState).toBeNull();
  });
});

describe('relative volume', () => {
  it('is the latest bar over the average of the twenty before it', () => {
    const bars = series(Array(30).fill(100), (i) => (i === 29 ? 5000 : 1000));
    expect(relativeVolume(bars)).toBe(5);
  });

  it('leaves the latest bar out of its own average', () => {
    // twenty bars at 1000 then one at 3000: 3x, not 3000 / (23000/21)
    const bars = series(Array(21).fill(100), (i) => (i === 20 ? 3000 : 1000));
    expect(relativeVolume(bars)).toBe(3);
  });

  it('is absent with too few bars, a missing volume, or no trading before', () => {
    expect(relativeVolume(series(Array(20).fill(100)))).toBeNull();
    expect(relativeVolume(series(Array(21).fill(100), (i) => (i === 5 ? null : 1000)))).toBeNull();
    expect(relativeVolume(series(Array(21).fill(100), (i) => (i === 20 ? 10 : 0)))).toBeNull();
  });
});

describe('a reading', () => {
  it("is the chart's own RSI and averages at its last bar", () => {
    const closes = Array.from({ length: 300 }, (_, i) => 100 + 10 * Math.sin(i / 7) + i / 10);
    const bars = series(closes);
    const read = technicalRead(bars);
    expect(read.rsi).toBe(rsiSeries(bars, 14).at(-1).value);
    expect(read.asOf).toBe(bars.at(-1).time);
    expect(read.close).toBe(bars.at(-1).close);
    const above = smaSeries(bars, 20).at(-1).value > smaSeries(bars, 50).at(-1).value;
    expect(read.maState).toBe(above ? 'above' : 'below');
  });

  it('survives an empty series', () => {
    expect(technicalRead([])).toMatchObject({ asOf: null, close: null, rsi: null, relVolume: null });
  });
});

describe('the conditions', () => {
  const read = (over) => ({ rsi: 50, sessionsAgo: null, relVolume: 1, ...over });

  it('include each boundary, as the labels say', () => {
    expect(flagsFor(read({ rsi: RSI_HIGH }), null).overbought).toBe(true);
    expect(flagsFor(read({ rsi: RSI_LOW }), null).oversold).toBe(true);
    expect(flagsFor(read({ sessionsAgo: CROSS_WITHIN - 1 }), null).crossed).toBe(true);
    expect(flagsFor(read({ sessionsAgo: CROSS_WITHIN }), null).crossed).toBe(false);
    expect(flagsFor(read(), -NEAR_HIGH_PCT).nearHigh).toBe(true);
    expect(flagsFor(read(), -NEAR_HIGH_PCT - 0.01).nearHigh).toBe(false);
    expect(flagsFor(read({ relVolume: VOLUME_MULTIPLE }), null).volume).toBe(true);
  });

  it('meet nothing without a reading', () => {
    expect(Object.values(flagsFor(undefined, null)).some(Boolean)).toBe(false);
  });

  it('are named by their thresholds', () => {
    expect(FILTERS.map(([, label]) => label())).toEqual([
      'RSI ≤ 30', 'RSI ≥ 70', 'MA20/50 cross in the last 5 sessions',
      'Within 5% of the 52-week high', 'Volume ≥ 2× the 20-day average',
    ]);
  });
});
