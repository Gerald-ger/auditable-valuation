/**
 * The next earnings date on the price chart (2026-12-13): where it goes, and
 * what is painted there. The counts are worked by hand from a calendar: Friday
 * 2026-12-11 was the last session before the dates were read.
 */
import { describe, it, expect } from 'vitest';
import {
  weekdaysAfter, weeksAfter, earningsLabel, earningsPlacement, EarningsPrimitive,
} from './earningsMarker';

/** Daily bars, one per weekday, ending on `last`. */
function dailyBars(last, count) {
  const out = [];
  for (let t = Date.parse(`${last}T00:00:00Z`); out.length < count; t -= 86_400_000) {
    const day = new Date(t).getUTCDay();
    if (day !== 0 && day !== 6) out.unshift({ time: new Date(t).toISOString().slice(0, 10), close: 1 });
  }
  return out;
}

const DAILY = dailyBars('2026-12-11', 10); // Mon 11-30 .. Fri 12-11
const LAST = DAILY.length - 1;

describe('counting forward from the last bar', () => {
  it('counts weekdays after the first date, up to and including the second', () => {
    expect(weekdaysAfter('2026-12-11', '2026-12-14')).toBe(1); // Fri -> Mon
    expect(weekdaysAfter('2026-12-11', '2026-12-18')).toBe(5);
    expect(weekdaysAfter('2026-12-11', '2026-12-12')).toBe(0); // a Saturday
    expect(weekdaysAfter('2026-12-11', '2026-12-11')).toBe(0);
    expect(weekdaysAfter('2026-12-11', '2026-12-01')).toBe(0);
  });

  it('does not take out holidays, which is what the chart note says', () => {
    // JPM's date as read on 2026-12-13. Christmas and New Year's Day are both
    // weekdays and both counted: the sessions are 22, the slots 24.
    expect(weekdaysAfter('2026-12-11', '2027-01-14')).toBe(24);
    // 0939.HK, the furthest of the twelve
    expect(weekdaysAfter('2026-12-11', '2027-03-29')).toBe(76);
  });

  it('counts whole weeks from a weekly bar, its own week being 0', () => {
    expect(weeksAfter('2026-12-07', '2026-12-11')).toBe(0);
    expect(weeksAfter('2026-12-07', '2026-12-14')).toBe(1);
    expect(weeksAfter('2026-12-07', '2027-01-28')).toBe(7);
  });
});

describe('the label', () => {
  it('reads as the Portfolio does: a window as "start to end", an estimate "est."', () => {
    expect(earningsLabel({ start: '2027-01-28', end: '2027-01-28', estimated: true }))
      .toBe('Next earnings 2027-01-28 est.');
    expect(earningsLabel({ start: '2027-01-26', end: '2027-02-02', estimated: false }))
      .toBe('Next earnings 2027-01-26 to 2027-02-02');
    expect(earningsLabel({ start: '2027-01-14', end: null, estimated: null }))
      .toBe('Next earnings 2027-01-14');
  });
});

describe('where the date goes', () => {
  const at = (earnings, { bars = DAILY, interval = '1d', today = '2026-12-13' } = {}) =>
    earningsPlacement(bars, earnings, interval, today);

  it('puts a future date that many weekdays past the last bar', () => {
    expect(at({ start: '2026-12-16', end: '2026-12-16', estimated: true }))
      .toEqual({ label: 'Next earnings 2026-12-16 est.', from: LAST + 3, to: LAST + 3 });
  });

  it('spans a window from its first day to its last', () => {
    const p = at({ start: '2026-12-14', end: '2026-12-18', estimated: true });
    expect([p.from, p.to]).toEqual([LAST + 1, LAST + 5]);
  });

  it('draws nothing for a date that has passed, which is not the next one', () => {
    expect(at({ start: '2026-12-10', end: '2026-12-10' })).toBeNull();
  });

  it('keeps a window still open today, from its first session on the chart', () => {
    const p = at({ start: '2026-12-10', end: '2026-12-15' });
    expect(p.from).toBe(DAILY.findIndex((b) => b.time === '2026-12-10'));
    expect(p.to).toBe(LAST + 2);
  });

  it('puts a date that is today on today’s bar', () => {
    expect(at({ start: '2026-12-11' }, { today: '2026-12-11' }).from).toBe(LAST);
  });

  it('counts weeks on a weekly chart, and puts this week on its own bar', () => {
    const weekly = [{ time: '2026-11-30' }, { time: '2026-12-07' }];
    expect(at({ start: '2027-01-28' }, { bars: weekly, interval: '1wk' }).from).toBe(1 + 7);
    expect(at({ start: '2026-12-10' }, { bars: weekly, interval: '1wk', today: '2026-12-10' }).from)
      .toBe(1);
  });

  it('gives a minute or hour chart the label alone', () => {
    const intraday = [{ time: 1_765_400_000 }, { time: 1_765_400_060 }];
    expect(at({ start: '2027-01-28', estimated: true }, { bars: intraday, interval: '1m' }))
      .toEqual({ label: 'Next earnings 2027-01-28 est.', from: null, to: null });
  });

  it('draws nothing without a date, a well-formed date or bars', () => {
    expect(at(null)).toBeNull();
    expect(at({ start: null })).toBeNull();
    expect(at({ start: '28/01/2027' })).toBeNull();
    expect(at({ start: '2027-01-28' }, { bars: [] })).toBeNull();
  });

  it('ignores a malformed end rather than drawing a window to nowhere', () => {
    const p = at({ start: '2026-12-16', end: 'soon' });
    expect(p.label).toBe('Next earnings 2026-12-16');
    expect(p.to).toBe(p.from);
  });
});

/** A primitive attached to a stand-in chart whose slots are 10px apart. */
function primitiveAt(placement, { width = 600, offset = 0 } = {}) {
  const p = new EarningsPrimitive(() => placement);
  p.attached({
    chart: { timeScale: () => ({ width: () => width, logicalToCoordinate: (i) => i * 10 + offset }) },
    requestUpdate: () => {},
  });
  return p;
}

/** Paints through a canvas stand-in that records text, rectangles and strokes. */
function paint(primitive) {
  const log = { text: [], rects: [], lines: 0 };
  const ctx = new Proxy({}, {
    get(target, key) {
      if (key in target) return target[key];
      if (key === 'fillText') return (text, x, y) => log.text.push({ text, x, y, align: target.textAlign });
      if (key === 'fillRect') return (...r) => log.rects.push(r);
      if (key === 'measureText') return (text) => ({ width: text.length * 6 });
      if (key === 'moveTo') return () => { log.lines += 1; };
      return () => {};
    },
  });
  primitive.paneViews()[0].renderer().draw({
    useBitmapCoordinateSpace: (fn) => fn({
      context: ctx, horizontalPixelRatio: 1, verticalPixelRatio: 1, bitmapSize: { width: 600, height: 400 },
    }),
  });
  return log;
}

describe('what is painted', () => {
  const ONE = { label: 'Next earnings 2027-01-28 est.', from: 20, to: 20 };

  it('draws a line in view with its label after it', () => {
    const p = primitiveAt(ONE);
    expect(p.shape()).toMatchObject({ kind: 'line', x1: 200, x2: 200 });
    const log = paint(p);
    expect(log.lines).toBe(1);
    expect(log.rects).toHaveLength(0);
    expect(log.text).toEqual([{ text: ONE.label, x: 206, y: 14, align: 'left' }]);
  });

  it('puts the label before a line too near the right edge to fit it after', () => {
    const log = paint(primitiveAt({ ...ONE, from: 55, to: 55 }));
    expect(log.text[0]).toMatchObject({ x: 544, align: 'right' });
  });

  it('shades a window and draws both its edges', () => {
    const log = paint(primitiveAt({ ...ONE, from: 20, to: 24 }));
    expect(log.rects).toEqual([[200, 0, 40, 400]]);
    expect(log.lines).toBe(2);
  });

  it('pins the label to the right edge, with an arrow, while the line is out of view there', () => {
    const p = primitiveAt({ ...ONE, from: 70, to: 70 });
    expect(p.shape().kind).toBe('right');
    const log = paint(p);
    expect(log.lines).toBe(0);
    expect(log.text).toEqual([{ text: `${ONE.label} →`, x: 594, y: 14, align: 'right' }]);
  });

  it('pins it to the left edge when the reader has panned past the line', () => {
    const log = paint(primitiveAt(ONE, { offset: -1000 }));
    expect(log.text).toEqual([{ text: `← ${ONE.label}`, x: 6, y: 14, align: 'left' }]);
  });

  it('shows the label alone, without an arrow, on a chart that has no line', () => {
    const log = paint(primitiveAt({ label: ONE.label, from: null, to: null }));
    expect(log.lines).toBe(0);
    expect(log.text).toEqual([{ text: ONE.label, x: 594, y: 14, align: 'right' }]);
  });

  it('paints nothing with no date, or before it is attached', () => {
    expect(paint(primitiveAt(null)).text).toHaveLength(0);
    expect(new EarningsPrimitive(() => ONE).shape()).toBeNull();
  });
});
