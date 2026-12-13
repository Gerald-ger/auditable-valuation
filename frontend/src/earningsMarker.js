/**
 * The next earnings date on the price chart (2026-12-13).
 *
 * The date is the quote's own, the one the Portfolio's Earnings column shows,
 * so the two cannot disagree. Measured on twelve names that day, it lay 23 to
 * 76 sessions past the last bar: always in the future, so never on a bar.
 *
 * lightweight-charts places a *time* only where some series has a point, and
 * nothing has a point in the future. It does place a *logical index* anywhere:
 * `logicalToCoordinate` is arithmetic on bar spacing and the right offset
 * (read in 5.2.0's own source), so slot `last + n` is a real x past the end.
 * The date is turned into that slot by counting weekdays on a daily chart and
 * weeks on a weekly one. Holidays are not taken out — there is no exchange
 * calendar here — so on a daily chart the line can sit a slot or two right of
 * the session it names. The label carries the exact date for that reason.
 *
 * Minute and hour charts get the label alone. A slot there is a bar of the
 * session, and a date weeks away is thousands of them by a count that varies
 * with the exchange's hours, so a line would be placed by a guess.
 *
 * The view is not widened to reach the date. A period button says how wide the
 * window is, and the date is often a quarter of a year out: a six-month chart
 * would give over half its width to blank space. Out of view, the label sits
 * at the pane's edge with an arrow pointing to where the line is.
 */
import { HALO_COLOR } from './drawingPrimitive';
import { t } from './i18n';

/** The colour of the chart's Earnings markers, so the two read as one thing. */
export const EARNINGS_COLOR = '#2ebd85';
const BAND_FILL = 'rgba(46, 189, 133, 0.12)';
const DASH = [4, 4];
const LABEL_Y = 14;
const LABEL_GAP = 6;

const DAY_MS = 86_400_000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const dayMs = (iso) => Date.parse(`${iso}T00:00:00Z`);

/** Weekdays after `from` up to and including `to`, both `YYYY-MM-DD`. */
export function weekdaysAfter(from, to) {
  let n = 0;
  for (let at = dayMs(from) + DAY_MS; at <= dayMs(to); at += DAY_MS) {
    const day = new Date(at).getUTCDay();
    if (day !== 0 && day !== 6) n += 1;
  }
  return n;
}

/** Whole weeks from a weekly bar's date to `to`: 0 is the bar's own week. */
export function weeksAfter(from, to) {
  return Math.floor((dayMs(to) - dayMs(from)) / (7 * DAY_MS));
}

/** The Portfolio's wording: a window reads "start to end", an estimate "est.". */
export function earningsLabel({ start, end, estimated }) {
  const when = end && end !== start ? t('{start} to {end}', { start, end }) : start;
  return estimated ? t('Next earnings {when} est.', { when }) : t('Next earnings {when}', { when });
}

/**
 * Where the next earnings date goes on these bars, or null for nowhere.
 *
 * `bars` are in chart space: a `YYYY-MM-DD` string on daily and weekly charts,
 * a number on minute and hour ones. `earnings` is `{start, end, estimated}`
 * from the quote. `today` is the reader's date, the one the Portfolio marks a
 * date "passed" against: a date that has passed is not the next one, so it is
 * not drawn.
 *
 * Returns `{label, from, to}`, where `from` and `to` are logical indices — bar
 * `i` is index `i`, and `last + n` is `n` slots past the last bar — or both
 * null on a minute or hour chart, which shows the label alone.
 */
export function earningsPlacement(bars, earnings, interval, today) {
  const start = earnings?.start;
  if (!bars?.length || !ISO_DATE.test(start ?? '')) return null;
  const end = ISO_DATE.test(earnings.end ?? '') && earnings.end !== start ? earnings.end : null;
  if ((end ?? start) < today) return null;
  const label = earningsLabel({ start, end, estimated: earnings.estimated });

  const lastTime = bars.at(-1).time;
  if (typeof lastTime !== 'string') return { label, from: null, to: null };

  const last = bars.length - 1;
  const weekly = interval === '1wk';
  const slot = (date) => {
    if (date > lastTime) return last + (weekly ? weeksAfter(lastTime, date) : weekdaysAfter(lastTime, date));
    // On or before the last bar, which for a date that has not passed is only
    // ever today: the bar of that session, or of the week that holds it.
    if (weekly) return bars.findLastIndex((b) => b.time <= date);
    return bars.findIndex((b) => b.time >= date);
  };
  const from = Math.max(0, slot(start));
  return { label, from, to: end ? Math.max(from, slot(end)) : from };
}

class EarningsRenderer {
  constructor(source) {
    this._source = source;
  }

  draw(target) {
    target.useBitmapCoordinateSpace((scope) => {
      const shape = this._source.shape();
      if (!shape) return;
      const ctx = scope.context;
      const ratio = scope.horizontalPixelRatio;
      const vRatio = scope.verticalPixelRatio;
      const height = scope.bitmapSize.height;
      ctx.save();

      if (shape.kind === 'line') {
        if (shape.x2 > shape.x1) {
          ctx.fillStyle = BAND_FILL;
          ctx.fillRect(shape.x1 * ratio, 0, (shape.x2 - shape.x1) * ratio, height);
        }
        ctx.setLineDash(DASH.map((n) => n * ratio));
        ctx.lineWidth = Math.max(1, Math.floor(ratio));
        ctx.strokeStyle = EARNINGS_COLOR;
        for (const x of shape.x2 > shape.x1 ? [shape.x1, shape.x2] : [shape.x1]) {
          ctx.beginPath();
          ctx.moveTo(Math.round(x * ratio) + 0.5, 0);
          ctx.lineTo(Math.round(x * ratio) + 0.5, height);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }

      ctx.font = `${11 * vRatio}px system-ui, sans-serif`;
      const textWidth = ctx.measureText(shape.text).width / ratio;
      let x;
      let align;
      if (shape.kind === 'line') {
        // After the line when it fits, else before it, so the label is never
        // cut off by the pane's right edge.
        const fits = shape.x2 + LABEL_GAP + textWidth <= shape.width - LABEL_GAP;
        x = fits ? shape.x2 + LABEL_GAP : shape.x1 - LABEL_GAP;
        align = fits ? 'left' : 'right';
      } else if (shape.kind === 'left') {
        x = LABEL_GAP;
        align = 'left';
      } else {
        x = shape.width - LABEL_GAP;
        align = 'right';
      }
      ctx.textAlign = align;
      ctx.lineWidth = 3 * vRatio;
      ctx.strokeStyle = HALO_COLOR;
      ctx.strokeText(shape.text, x * ratio, LABEL_Y * vRatio);
      ctx.fillStyle = EARNINGS_COLOR;
      ctx.fillText(shape.text, x * ratio, LABEL_Y * vRatio);
      ctx.restore();
    });
  }
}

/**
 * Draws the placement on the price pane. A pane primitive rather than a second
 * series primitive: it marks a date, not a price, so it belongs to no series.
 * `getPlacement` is read on every paint, so a new date needs no rebuild.
 */
export class EarningsPrimitive {
  constructor(getPlacement) {
    this._getPlacement = getPlacement;
    this._chart = null;
    this._requestUpdate = null;
    this._renderer = new EarningsRenderer(this);
    this._views = [{ renderer: () => this._renderer, zOrder: () => 'top' }];
  }

  attached({ chart, requestUpdate }) {
    this._chart = chart;
    this._requestUpdate = requestUpdate;
  }

  detached() {
    this._chart = null;
    this._requestUpdate = null;
  }

  update() {
    this._requestUpdate?.();
  }

  paneViews() {
    return this._views;
  }

  /**
   * What to paint, in pane pixels: `kind` is 'line' (with `x1`, `x2`), 'right'
   * or 'left' for a line out of view on that side, or 'tag' for a chart that
   * has no line. `text` is the label as painted, arrow included.
   */
  shape() {
    const p = this._getPlacement();
    if (!p || !this._chart) return null;
    const ts = this._chart.timeScale();
    const width = ts.width();
    if (p.from == null) return { kind: 'tag', text: p.label, width };
    const x1 = ts.logicalToCoordinate(p.from);
    const x2 = ts.logicalToCoordinate(p.to);
    if (x1 == null || x2 == null) return { kind: 'tag', text: p.label, width };
    if (x1 > width) return { kind: 'right', text: `${p.label} →`, width };
    if (x2 < 0) return { kind: 'left', text: `← ${p.label}`, width };
    return { kind: 'line', text: p.label, x1, x2, width };
  }
}
