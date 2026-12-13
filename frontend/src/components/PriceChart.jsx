import { useEffect, useMemo, useRef, useState } from 'react';
import {
  createChart,
  CrosshairMode,
  CandlestickSeries,
  BarSeries,
  LineSeries,
  HistogramSeries,
  createSeriesMarkers,
} from 'lightweight-charts';
import { smaSeries, rsiSeries, macdSeries, rollingSdBand, windowSpan } from '../indicators';
import { toChartTime, drawingEpoch, drawingChartTime } from '../charttime';
import { eventStamp, groupEventsByBar, toDateStr } from '../events';
import { DrawingsPrimitive, snapToBar } from '../drawingPrimitive';
import { EARNINGS_COLOR, EarningsPrimitive, earningsPlacement } from '../earningsMarker';
import { todayIso } from '../format';
import { dateLocale, getLang, msg, t } from '../i18n';
import { said } from '../sentences';
import SearchBar from './SearchBar';
import { get, post, patch, del } from '../api';

// Operates on chart-space time, so the date shown on the axis, the date used to
// group event markers and the date in the hover legend cannot disagree.
const CHART_TYPES = [
  ['candles', msg('Candles')],
  ['line', msg('Line')],
  ['ohlc', 'OHLC'],
];
// Moving averages, in BARS — the charting convention. What each spans in time
// depends on the interval, which the legend names rather than leaves implied.
const MA_CONFIG = [
  [10, '#60a5fa'],
  [20, '#f0b90b'],
  [50, '#c084fc'],
];
const RSI_PERIOD = 14;
const MACD_FAST = 12;
const MACD_SLOW = 26;
const MACD_SIGNAL = 9;
// Dispersion band. 20 bars deliberately matches MA20 above, so the band is
// centred on a line the chart already draws instead of implying a second,
// invisible average. Only the edges are drawn for the same reason.
// Neutral grey on purpose: the MA colours mark lines you are meant to read as
// levels, and this is context rather than a level.
const SD_PERIOD = 20;
const SD_K = 2;
const SD_COLOR = 'rgba(148, 163, 184, 0.55)';
// Wheel gesture. The pan step is a share of the visible window rather than a
// bar count, so one notch moves the same *proportion* whether the chart holds
// 126 bars or 2,385 — a fixed bar count crawls on a max chart and leaps on a
// three-month one. Divided by 100 because a wheel notch is ~100 deltaY.
const WHEEL_PAN_FRACTION = 0.15;
const WHEEL_ZOOM_STEP = 0.9;

// lightweight-charts PriceScaleMode: 0 normal, 1 logarithmic, 2 percentage
const SCALE_MODES = [
  [msg('Lin'), 0, msg('Linear price scale')],
  [msg('Log'), 1, msg('Logarithmic: equal % moves get equal vertical distance')],
  ['%', 2, msg('Percentage change from the first visible bar')],
];

/**
 * Open the chart on the window that was *requested*, not on everything it holds.
 *
 * `/history` prepends up to 50 bars of lead-in so MA50, RSI and MACD exist at
 * the left edge instead of starting a third of the way in. Those bars are real
 * and stay scrollable — the series is given all of them, and panning left walks
 * into the run-up. What they must not do is widen the range: a plain
 * `fitContent()` would show 175 bars under a button labelled "6M", which is the
 * one thing the caller did not ask for.
 *
 * Falls back to `fitContent()` when there is no lead-in, which is not a special
 * case bolted on — `1d`, `5d` and `max` are served without one by design, and a
 * company listed inside the window gets none either.
 */
function fitDisplay(chart, warmup, total) {
  if (!chart) return;
  const ts = chart.timeScale();
  // half-bar padding on each side, which is what fitContent does at the edges
  if (warmup > 0 && total > warmup) ts.setVisibleLogicalRange({ from: warmup - 0.5, to: total - 0.5 });
  else ts.fitContent();
}

/**
 * Pane heights in pixels, which double as the stretch factors that produce
 * them.
 *
 * `setHeight()` does not do what its name says. Measured 2026-08-26 against
 * lightweight-charts 5.2: it is converted immediately into a stretch factor
 * against the panes existing *at that moment*, so calling it while panes are
 * still being added leaves each call diluted by every later one. Volume asked
 * for 110px and rendered at **27**; RSI asked for 95px, rendered at 84.5, and
 * fell to 27 as soon as MACD came on. The comment that used to sit above the
 * volume call said 110 was picked so the axis could fit intermediate ticks
 * rather than only the last-value badge. It never got them, and nothing failed.
 *
 * `setStretchFactor`, applied once after the last pane exists, is immune to
 * that ordering and is scale-invariant: measured on the live chart, `440/110/
 * 120` and `4/1/1.09` produce byte-identical rows (364/91/99 in a 584px box),
 * because only the ratio is read. Using the pixel figures directly therefore
 * costs nothing and keeps one set of numbers instead of two.
 *
 * Because the container below is exactly their sum plus the axis and the
 * separators, one stretch unit is one pixel there, so these are simultaneously
 * a ratio and a height. Full screen the container is the screen instead and the
 * same ratio still holds.
 *
 * `price` is 440 because that is what it measured at before this change. The
 * bug made the price pane *larger* than nominal by handing it the space it took
 * from volume, and dropping it back to the old nominal 370 would have been a
 * regression nobody asked for.
 *
 * `rsi` and `macd` are 120 rather than the old nominal 95 on one ground: RSI is
 * a fixed 0-100 oscillator, so under 100px a one-point move is less than a
 * pixel and cannot be drawn at all. 120 gives it 1.2px per point. MACD follows
 * for consistency, having no fixed scale of its own to argue from.
 */
const PANE = { price: 440, volume: 110, rsi: 120, macd: 120 };
/** The time axis is its own row, outside every pane, inside the container. */
const AXIS_H = 28;
/** Measured: one 1px row between each adjacent pair of panes. */
const SEP_H = 1;

/**
 * Marker categories, most-significant first. When several events land on one
 * bar the dot takes the colour of the highest-priority one, so an earnings
 * release is never hidden behind an insider filing.
 */
const EVENT_TYPES = [
  ['earnings', msg('Earnings'), EARNINGS_COLOR],
  ['material', msg('8-K event'), '#c084fc'],
  ['company', msg('Company news'), '#3b82f6'],
  ['macro', msg('Macro news'), '#f0b90b'],
  ['insider', msg('Insider'), '#8b98a5'],
];
const EVENT_COLOR = Object.fromEntries(EVENT_TYPES.map(([k, , c]) => [k, c]));
const EVENT_LABEL = Object.fromEntries(EVENT_TYPES.map(([k, l]) => [k, l]));
// Insider filings are the bulk of the SEC feed (217 of 278 for AAPL) and say
// little about price, so they start hidden rather than burying the chart.
const DEFAULT_TYPES = { earnings: true, material: true, company: true, macro: true, insider: false };

const OVERLAY_OPTS = { priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false };

const fmtVol = (v) => {
  if (v == null) return '—';
  if (v >= 1e9) return (v / 1e9).toFixed(2) + 'B';
  if (v >= 1e6) return (v / 1e6).toFixed(1) + 'M';
  if (v >= 1e3) return (v / 1e3).toFixed(0) + 'K';
  return String(Math.round(v));
};

const dominantType = (items) =>
  EVENT_TYPES.find(([key]) => items.some((i) => i.category === key))?.[0] ?? 'company';

// One empty map for every render without alerts, so the drawings derived from
// it do not change identity, and repaint, on each render.
const NO_ALERT_LINES = new Map();

export default function PriceChart({
  bars: rawBars = [], events, filingsSupported = true, interval = '1d', ticker = '',
  warmupBars = 0,
  // Which period `bars` was fetched for, which is *not* `period` below. The
  // button changes the moment it is clicked and the bars land ~1.3s later, so
  // for the length of that fetch the two disagree — and only this one describes
  // what is actually on screen. `period` drives the full-screen picker, where
  // the pressed button has to light up immediately; this drives anything that
  // reasons about the window the bars represent.
  barsPeriod,
  // Only used full screen, where the page's own copies of these are unreachable:
  // the fullscreen element is this panel, and nothing outside it is rendered.
  loading = false, periods = [], period, onPeriod, saved = [], onTicker,
  // Price alerts on horizontal lines (2026-12-13): which of this chart's lines
  // carry one ('armed' or 'fired', keyed by drawing id), the Alert button's
  // action, and a call after a line is moved or deleted, since its alert moves
  // or goes with it. Without `onAlertLine` there is no Alert button.
  alertLines = NO_ALERT_LINES, onAlertLine, onDrawingsChanged,
  // The next earnings date from the quote, `{start, end, estimated}`, or null
  // (2026-12-13). Drawn on the price pane; see `earningsMarker.js`.
  earnings = null,
}) {
  // What is drawn on the canvas is text too, and is not redrawn by React: the
  // labels below and the chart itself are rebuilt when this changes.
  const lang = getLang();
  // Shift once, here, so every downstream consumer — the series, the volume
  // pane, event grouping, the crosshair legend — works in one time space.
  const bars = useMemo(
    () => rawBars.map((b) => ({ ...b, time: toChartTime(b.time) })),
    [rawBars],
  );
  const containerRef = useRef(null);
  const chartRef = useRef(null);
  const seriesRef = useRef(null);
  const markersRef = useRef(null);
  const groupsRef = useRef(new Map());
  // The element that goes fullscreen: toolbars and chart together, because a
  // chart you cannot change the interval of is not much use full screen.
  const panelRef = useRef(null);

  /**
   * The pane proportions and time-scale margins the reader set by hand, carried
   * across the rebuilds that a ticker, period or indicator change forces.
   *
   * All three tear the chart down, because the construction effect depends on
   * `bars` and `show`, and every rebuild re-applied the constants. So dragging
   * a pane separator or picking a zoom lasted exactly until the next stock.
   * Measured 2026-08-26: a period change rebuilds in ~1.3s, a ticker change
   * ~1.6s, an indicator toggle ~24ms, and all three reset the panes to
   * identical fresh-construction values.
   *
   * Stretch factors, never heights. `getHeight()` returns `[556, 0, 0]` on this
   * build while the panes visibly render 442.5/27/84.5, and an earlier attempt
   * at this feature captured that figure and fed it back in as a stretch
   * factor. Pixels in, ratio out: the price pane grew every rebuild — 1130,
   * 1360, 1710, 1940, 2290 — while the other three collapsed to zero.
   * `getStretchFactor()` reads back exactly what was written, so it round-trips.
   *
   * A ref rather than state, because reading it must not re-run the effect that
   * reads it. Not localStorage either: it is asked to survive a rebuild, not a
   * reload, and a stored layout would silently outlive any later change to the
   * defaults above.
   */
  // `barsPeriod` is the window the zoom above was measured in, so the restore
  // can tell a rebuild that kept the window from one that changed it. The prop
  // and not `period`, because a rebuild during the fetch measures the zoom
  // against the bars still on screen, and stamping those with the button's new
  // period would make a stale figure look current. `undefined` rather than
  // `null`, so a caller that passes neither compares equal to itself and keeps
  // the restore it has always had.
  const layoutRef = useRef({
    stretch: {}, barSpacing: null, rightOffset: null, barsPeriod: undefined,
  });

  const [chartEpoch, setChartEpoch] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  // One switch for two behaviours that mean the same thing to a reader: the
  // crosshair sticking to OHLC values, and a drawing endpoint landing on one.
  // Splitting them would mean explaining why the pointer snaps and the line
  // does not.
  const [magnet, setMagnet] = useState(true);
  // Read by the construction effect, which must not *depend* on `magnet`: a
  // dependency there would rebuild the chart — and discard the reader's pan and
  // zoom — every time the toggle was pressed. The effect below applies the
  // change to the live chart instead.
  const magnetRef = useRef(magnet);
  magnetRef.current = magnet;
  const [hoverBar, setHoverBar] = useState(null);
  // Where the cursor is, so the OHLC readout can follow it instead of sitting
  // in a corner the eye has to travel to.
  const [hoverAt, setHoverAt] = useState(null); // {x, y}
  // The moving end of a half-placed trendline, in chart space.
  const [preview, setPreview] = useState(null);
  const previewRef = useRef(null);
  // `{price}` while the pointer is over the chart with the magnet on. A ref
  // rather than state for the same reason the preview is one: it changes on
  // every pointer move, and re-rendering the component for each would repaint
  // the toolbar and the readout to move one line.
  const crosshairRef = useRef(null);
  previewRef.current = preview;
  // Whether a drawing is under the pointer, which is the only thing the cursor
  // shape needs that CSS cannot work out for itself.
  const [hovering, setHovering] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [hoverEvents, setHoverEvents] = useState(null); // {x, date, items} — preview only
  const [pinned, setPinned] = useState(null); // {x, date, items} — clickable
  const [chartType, setChartType] = useState('candles');
  const [scaleMode, setScaleMode] = useState(0);
  // sd defaults off: it is new, and a band that appears unannounced on a chart
  // people already read would be a change of meaning rather than an addition.
  const [show, setShow] = useState({ ma: true, volume: true, rsi: true, macd: false, sd: false });
  const [types, setTypes] = useState(DEFAULT_TYPES);

  // ── drawings ──────────────────────────────────────────────────────
  // State holds the **stored** form — integer UTC epochs, exactly what the API
  // returns — and `chartDrawings` below converts to chart space for rendering.
  // It was the other way round until 2026-08-20, converting once at load, which
  // sent date strings to an integer column and placed a drawing nowhere after a
  // change of period.
  const [drawings, setDrawings] = useState([]);
  const [tool, setTool] = useState('cursor');
  const [selectedId, setSelectedId] = useState(null);
  const [pending, setPending] = useState(null); // first click of a trendline
  const drawingsRef = useRef(drawings);
  const selectedRef = useRef(selectedId);
  const primitiveRef = useRef(null);
  selectedRef.current = selectedId;

  // Which representation this series addresses its x-axis in. Read from the bars
  // rather than from `interval`, so it follows the data even if the two disagree.
  const intraday = typeof bars[0]?.time === 'number';

  /**
   * The drawings in chart space, derived rather than stored.
   *
   * `drawings` state holds exactly what the API holds — integer epochs — and the
   * conversion happens here, on every render that changes the series. It used to
   * happen once at load, which meant a drawing fetched on the 1-year chart kept
   * daily-shaped times after switching to 5-day and was placed nowhere.
   */
  const chartDrawings = useMemo(() => drawings.map((d) => {
    const alert = d.kind === 'hline' ? alertLines.get(d.id) : undefined;
    return {
      ...d,
      t1: drawingChartTime(d.t1, intraday),
      t2: drawingChartTime(d.t2, intraday),
      // The line's own label is its price; one carrying an alert says so, so
      // which lines will notify can be read off the chart.
      ...(alert && {
        label: `${d.label || d.p1.toFixed(2)} · ${alert === 'fired' ? t('alert fired') : t('alert')}`,
      }),
    };
  }), [drawings, intraday, alertLines, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  drawingsRef.current = chartDrawings;
  // The stored form, for the persistence calls, which must never send chart space.
  const storedRef = useRef(drawings);
  storedRef.current = drawings;
  // Read through a ref by the pointer handlers, which are bound once per tool
  // change and would otherwise call the function from the render they were bound in.
  const onDrawingsChangedRef = useRef(onDrawingsChanged);
  onDrawingsChangedRef.current = onDrawingsChanged;

  // Where the next earnings date goes, read by the pane primitive on each paint
  // through a ref, so a date that changes repaints rather than rebuilds.
  const today = todayIso();
  const earningsAt = useMemo(
    () => earningsPlacement(bars, earnings, interval, today),
    [bars, earnings, interval, today, lang], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const earningsAtRef = useRef(earningsAt);
  earningsAtRef.current = earningsAt;
  const earningsPrimitiveRef = useRef(null);
  useEffect(() => { earningsPrimitiveRef.current?.update(); }, [earningsAt]);

  useEffect(() => {
    if (!ticker) return;
    let live = true;
    get(`/stock/${ticker}/drawings`)
      .then((r) => { if (live) setDrawings(r.drawings ?? []); })
      .catch(() => { if (live) setDrawings([]); });
    // Cleared up front rather than left to the response. Until 2026-08-20 a
    // ticker change remounted this component, so all three started empty for
    // free; now that it survives one, the previous name's lines would stay on
    // screen — drawn over a different company's prices — until the fetch
    // returned. `preview` matters for the same reason: the primitive reads it
    // unconditionally, so a half-drawn line would outlive the stock it was
    // being drawn on.
    setDrawings([]);
    setSelectedId(null);
    setPending(null);
    setPreview(null);
    // Same hazard, same reason: the primitive reads this unconditionally, so a
    // price measured on the previous company would be drawn against this one's
    // scale until the pointer next moved. It is a ref rather than state, so it
    // is cleared here rather than through a setter.
    crosshairRef.current = null;
    return () => { live = false; };
  }, [ticker]);

  const allGroups = useMemo(() => groupEventsByBar(bars, events ?? []), [bars, events]);
  const visibleGroups = useMemo(
    () =>
      allGroups
        .map((g) => ({ ...g, items: g.items.filter((i) => types[i.category]) }))
        .filter((g) => g.items.length),
    [allGroups, types],
  );
  const available = useMemo(() => {
    const counts = {};
    for (const g of allGroups) for (const i of g.items) counts[i.category] = (counts[i.category] ?? 0) + 1;
    return counts;
  }, [allGroups]);

  // ── chart construction ────────────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current || !bars.length) return;

    /**
     * How tall the chart should be right now.
     *
     * Normally the sum of the panes that are switched on. Full screen it is
     * whatever the row is given instead — the panel is a flex column there and
     * `.chart-wrap` takes the remaining space, so the height follows the screen
     * rather than a constant that would leave a band of empty page under it.
     *
     * `clientHeight` can be 0 for a frame or two after entering fullscreen,
     * before layout settles; falling back to the stacked height keeps the chart
     * from collapsing in that window.
     *
     * Declared inside the effect deliberately. As a component-scope function it
     * is rebuilt every render, so it would have to join this effect's
     * dependencies — and this effect *recreates the chart*, which would throw
     * away the reader's pan and zoom on any state change at all.
     */
    /*
     * Which panes this build will have, in order. Also the height, and it is
     * computed from `PANE` alone and never from anything captured.
     *
     * That is the whole guard against the runaway described on `layoutRef`: if
     * the container is a pure function of which indicators are switched on,
     * then no measurement of a previous build can feed into the next one, and a
     * drag can only redistribute the box rather than grow it.
     */
    const activeRoles = ['price',
      ...(show.volume ? ['volume'] : []),
      ...(show.rsi ? ['rsi'] : []),
      ...(show.macd ? ['macd'] : [])];

    /*
     * Both captured once: the cleanup at the bottom reads them, and reading
     * `ref.current` there is a lint error because for a ref pointing at a DOM
     * node it may have changed by then. Neither of these can. `layoutRef` holds
     * one object for the life of the component, and the panel outlives this
     * effect, which re-runs on data rather than on unmount.
     */
    const layout = layoutRef.current;
    const panel = panelRef.current;

    /** The reader's proportion for this pane, else its default. */
    const paneW = (role) => layout.stretch[role] ?? PANE[role];

    const chartHeight = () => {
      const stacked =
        activeRoles.reduce((a, r) => a + PANE[r], 0)
        + AXIS_H + SEP_H * (activeRoles.length - 1);
      // This panel specifically, not "something on the page is fullscreen": the
      // flex height below only exists under `.chart-panel:fullscreen`, so if a
      // different element went fullscreen the parent would still be auto-height
      // and measuring it would pin the chart to whatever it already was.
      if (document.fullscreenElement !== panelRef.current) return stacked;
      return containerRef.current?.parentElement?.clientHeight || stacked;
    };

    const intraday = typeof bars[0]?.time === 'number';
    const chart = createChart(containerRef.current, {
      height: chartHeight(),
      localization: { locale: dateLocale() },
      layout: {
        background: { color: 'transparent' },
        textColor: '#9fb0c3',
        panes: { separatorColor: 'rgba(120,140,160,0.2)' },
      },
      grid: {
        vertLines: { color: 'rgba(120,140,160,0.08)' },
        horzLines: { color: 'rgba(120,140,160,0.08)' },
      },
      // Magnet snaps the crosshair to the bar instead of floating between
      // values; toggleable since 2026-08-20, because it is the wrong mode for
      // reading the price at an arbitrary point rather than at a bar.
      //
      // **`MagnetOHLC`, not `Magnet`.** Until 2026-08-31 this passed the bare
      // `1`, which is `CrosshairMode.Magnet` — documented by the library as
      // sticking to "the close price of OHLC-based series". The toolbar button
      // beside it has always claimed the crosshair "sticks to open/high/low/
      // close", which is `MagnetOHLC` and is `3`. The tooltip described the
      // mode the reader wanted and the chart was given the other one; a magic
      // number is how the two drifted apart without either looking wrong, so
      // the name is used now.
      // **The price line is hidden while the magnet is on, deliberately.**
      // Neither magnet mode can be told which series to snap to — checked in
      // lightweight-charts 5.2.0's own typings, where the only related option
      // picks a *price scale* — and both are documented as snapping to "the
      // price value of a single-value series", which is what an MA overlay is.
      // With three moving averages and a dispersion band drawn, the line
      // therefore settles on whichever is nearer the pointer, while the readout
      // beside it reports the bar. A line pointing at one price under a number
      // saying another is worse than no line, so it is not drawn.
      //
      // `labelVisible` goes with it. The price-axis label is drawn at the same
      // snapped price, so hiding only the line would move the defect onto the
      // axis rather than remove it.
      //
      // `Normal` in both states, and the reason is a fact worth writing down:
      // **`CrosshairMode` only decides the price snap, never the time snap.**
      // Traced through the library's own `Magnet.align`, which early-returns for
      // `Normal` and never touches the bar index in any mode — so the vertical
      // line lands on the bar whatever this says, and a magnet mode here would
      // only govern a horizontal line that is hidden. The snapped line is drawn
      // by `DrawingsPrimitive` instead; see `crosshairShape`.
      crosshair: {
        mode: CrosshairMode.Normal,
        horzLine: { visible: !magnetRef.current, labelVisible: !magnetRef.current },
      },
      // Both wheel behaviours off: the library maps a *vertical* wheel to zoom
      // only (`deltaY` -> zoomTime, gated on handleScale.mouseWheel) and pans
      // on `deltaX` alone, so "wheel pans" cannot be expressed in its options.
      // Done by hand below instead, and doing half of it here would mean two
      // handlers fighting over the same gesture.
      handleScale: { mouseWheel: false },
      handleScroll: { mouseWheel: false },
      timeScale: {
        borderColor: 'rgba(120,140,160,0.2)',
        timeVisible: intraday,
        secondsVisible: false,
        rightOffset: 6, // breathing room so the newest marker is not clipped
      },
      rightPriceScale: { borderColor: 'rgba(120,140,160,0.2)', mode: scaleMode },
    });
    chartRef.current = chart;
    markersRef.current = null;

    // What the crosshair may snap to: the prices this chart type actually
    // draws. Built once per construction rather than per pointer move, and
    // only where it differs — `snapToBar` reads open/high/low/close off each
    // bar and skips the ones that are absent, so a close-only bar snaps to the
    // close by the same code path.
    const snapBars = chartType === 'line'
      ? bars.map((b) => ({ time: b.time, close: b.close }))
      : bars;

    let series;
    if (chartType === 'line') {
      series = chart.addSeries(LineSeries, { color: '#3b82f6', lineWidth: 2 });
      series.setData(bars.map((b) => ({ time: b.time, value: b.close })));
    } else if (chartType === 'ohlc') {
      series = chart.addSeries(BarSeries, {
        upColor: '#2ebd85',
        downColor: '#f6465d',
        thinBars: false,
      });
      series.setData(bars);
    } else {
      series = chart.addSeries(CandlestickSeries, {
        upColor: '#2ebd85',
        downColor: '#f6465d',
        wickUpColor: '#2ebd85',
        wickDownColor: '#f6465d',
        borderVisible: false,
      });
      series.setData(bars);
    }
    seriesRef.current = series;

    // drawings live on the price series so they pan and zoom with it
    const primitive = new DrawingsPrimitive({
      getDrawings: () => drawingsRef.current,
      getSelectedId: () => selectedRef.current,
      getPreview: () => previewRef.current,
      getCrosshair: () => crosshairRef.current,
    });
    series.attachPrimitive(primitive);
    primitiveRef.current = primitive;

    // On the price pane, not the series: it marks a date, not a price.
    const earningsPrimitive = new EarningsPrimitive(() => earningsAtRef.current);
    chart.panes()[0].attachPrimitive(earningsPrimitive);
    earningsPrimitiveRef.current = earningsPrimitive;

    if (show.ma) {
      for (const [period, color] of MA_CONFIG) {
        // period is in BARS, so the line is as smooth as the bars are fine and
        // starts `period` bars in — there is no warm-up history behind the left
        // edge, which is the one visible difference from a vendor chart
        const data = smaSeries(bars, period);
        if (!data.length) continue;
        chart.addSeries(LineSeries, { color, lineWidth: 1.5, ...OVERLAY_OPTS }).setData(data);
      }
    }

    // Both edges share one period with MA20, so they start on the same bar and
    // the band cannot drift half a bar away from the line it is centred on.
    if (show.sd) {
      const { upper, lower } = rollingSdBand(bars, SD_PERIOD, SD_K);
      for (const data of [upper, lower]) {
        if (!data.length) continue;
        chart
          .addSeries(LineSeries, { color: SD_COLOR, lineWidth: 1, ...OVERLAY_OPTS })
          .setData(data);
      }
    }

    let paneIdx = 1;
    /*
     * Which indicator each pane index actually holds. `activeRoles` above is
     * what `show` asks for; this is what got built, and they differ when MACD
     * is switched on for a window too short to produce a value. Restoring by
     * index would then hand one indicator's proportion to another.
     */
    const paneRoles = ['price'];
    // Volume gets its own pane and its own visible axis. Overlaid on the price
    // pane it shared the frame with the price scale, so 53M volume bars sat
    // beside axis labels reading ~310 and were read against the wrong scale.
    if (show.volume) {
      const vol = chart.addSeries(
        HistogramSeries,
        { priceFormat: { type: 'volume' }, priceLineVisible: false, title: t('Volume') },
        paneIdx,
      );
      vol.priceScale().applyOptions({ scaleMargins: { top: 0.15, bottom: 0.02 } });
      vol.setData(
        bars.map((b) => ({
          time: b.time,
          value: b.volume ?? 0,
          color: b.close >= b.open ? 'rgba(46,189,133,0.55)' : 'rgba(246,70,93,0.55)',
        })),
      );
      paneRoles.push('volume');
      paneIdx += 1;
    }
    if (show.rsi) {
      const rsi = chart.addSeries(
        LineSeries,
        { color: '#f0b90b', lineWidth: 1.5, priceLineVisible: false, title: `RSI ${RSI_PERIOD}` },
        paneIdx,
      );
      rsi.setData(rsiSeries(bars, RSI_PERIOD));
      for (const [price, color] of [[70, 'rgba(246,70,93,0.45)'], [30, 'rgba(46,189,133,0.45)']]) {
        rsi.createPriceLine({ price, color, lineWidth: 1, lineStyle: 2, axisLabelVisible: false });
      }
      paneRoles.push('rsi');
      paneIdx += 1;
    }
    if (show.macd) {
      const { macd, signal, hist } = macdSeries(bars, MACD_FAST, MACD_SLOW, MACD_SIGNAL);
      if (macd.length) {
        chart.addSeries(HistogramSeries, { ...OVERLAY_OPTS }, paneIdx).setData(hist);
        chart
          .addSeries(LineSeries, { color: '#3b82f6', lineWidth: 1.5, priceLineVisible: false, title: 'MACD' }, paneIdx)
          .setData(macd);
        chart
          .addSeries(LineSeries, { color: '#f0b90b', lineWidth: 1, ...OVERLAY_OPTS }, paneIdx)
          .setData(signal);
        paneRoles.push('macd');
        paneIdx += 1;
      }
    }

    fitDisplay(chart, warmupBars, bars.length);

    // Once, after the last pane. See PANE for why this is not setHeight, and
    // why the raw pixel figures are a valid ratio to pass here.
    try {
      const panes = chart.panes();
      paneRoles.forEach((role, i) => panes[i]?.setStretchFactor(paneW(role)));
    } catch { /* pane API optional */ }

    /*
     * Zoom and right margin are restored. Scroll position deliberately is not.
     *
     * `barSpacing` is pixels per bar and `rightOffset` is bars of blank space
     * past the newest one; both mean the same thing on any dataset. "Bars 120
     * to 180" does not — after a change of ticker or period those indices point
     * at different dates, and carrying them over would open a new stock parked
     * somewhere arbitrary. Restoring only these two lands the reader on the
     * newest bars at the zoom and margin they chose, which is what not having
     * to set it up again actually means. `fitDisplay` above still owns the
     * first view of the session, when there is nothing yet to restore.
     *
     * Not across a change of *period*, though, and that exception is the whole
     * point of the comparison below. `barSpacing` is pixels per bar, and the
     * period buttons are a statement about how many bars to show: 1y holds
     * roughly half the bars of 2y, so re-applying 2y's spacing draws the
     * shorter window at the wider one's scale and leaves the right-hand side
     * of the chart empty. Every other rebuild — a ticker, an indicator, the
     * chart type, the price-scale mode — asks for the same window and keeps
     * the zoom. A period change *is* the reader saying how wide the window
     * should be, so restoring over it overrules the control they just pressed.
     *
     * Leaving `fitDisplay` to own that case makes the button do what people
     * were already doing by hand afterwards: the double-click at `onDblClick`
     * is the same call, so it now produces the same result rather than
     * repairing this one.
     *
     * `barsPeriod` and not `period`, and the difference is not pedantry. The
     * button changes on click; the bars arrive ~1.3s later. Anything that
     * rebuilds inside that window — an indicator, the chart type, the scale
     * mode — measures its zoom against the bars still on screen, which belong
     * to the *old* window. Comparing the button's period would stamp that
     * measurement as belonging to the new one, and the restore would then fire
     * on the arriving bars with a figure taken from the window they replaced.
     */
    const { barSpacing, rightOffset } = layoutRef.current;
    if (layoutRef.current.barsPeriod === barsPeriod
        && (barSpacing != null || rightOffset != null)) {
      chart.timeScale().applyOptions({
        ...(barSpacing != null && { barSpacing }),
        ...(rightOffset != null && { rightOffset }),
      });
    }
    // Recorded here rather than beside the capture in the teardown: this runs
    // with the window the chart is being built *from*, where a cleanup carries
    // whichever render it closed over. Same answer, one less thing to reason
    // about.
    layoutRef.current.barsPeriod = barsPeriod;

    const volByTime = new Map(bars.map((b) => [String(b.time), b.volume]));
    const onMove = (param) => {
      if (!param.time || !param.point) {
        crosshairRef.current = null;
        setHoverBar(null);
        setHoverAt(null);
        setHoverEvents(null);
        return;
      }
      const date = toDateStr(param.time);
      const barData = param.seriesData.get(series);

      // The price line the chart cannot draw itself. `snapToBar` is the same
      // function the drawing tools use, so this line and a line drawn by hand
      // land on the same price rather than on two rules that agree by accident.
      // Only with the magnet on: with it off the chart draws its own, free line
      // and a second one here would be two answers to one question.
      // **No `primitive.update()` here, deliberately.** The library has already
      // scheduled the repaint: `setAndSaveCurrentPosition` calls its own
      // `cursorUpdate()` *before* firing the event this handler is subscribed
      // to, and a Cursor-level paint redraws the top canvas — the layer this
      // primitive draws on — unconditionally. Asking again would not make the
      // line appear sooner; `requestUpdate` is wired to `fullUpdate`, so it
      // would raise that repaint from Cursor to Full and redraw every pane's
      // background and grid, every series, and the price scales, on every
      // mousemove, for a layer that was going to be redrawn anyway.
      //
      // `snapBars` rather than `bars`: a line chart plots the close and nothing
      // else, so snapping to a high would put this line at a level that is
      // nowhere on screen and disagree with the readout beside it.
      const raw = magnetRef.current ? series.coordinateToPrice(param.point.y) : null;
      crosshairRef.current = raw == null
        ? null
        : { price: snapToBar(snapBars, param.time, raw).price };

      setHoverAt(param.point);
      setHoverBar(barData ? { date, volume: volByTime.get(String(param.time)), ...barData } : null);
      // Exact bar lookup — every event is snapped onto a bar, so the dot and the
      // preview can no longer disagree about which dates have events.
      const group = groupsRef.current.get(String(param.time));
      setHoverEvents(group ? { x: param.point.x, date: group.date, items: group.items } : null);
    };
    chart.subscribeCrosshairMove(onMove);

    // Click to pin. The hover preview is pointer-events:none so it cannot be
    // clicked; the pinned panel is the interactive one. This is what stopped
    // the flashing: previously the popup sat under the cursor, stole the
    // mousemove, the chart reported "cursor left", the popup unmounted, the
    // chart got the cursor back — repeating forever.
    chart.subscribeClick((param) => {
      if (!param.time || !param.point) return;
      const group = groupsRef.current.get(String(param.time));
      setPinned(group ? { x: param.point.x, date: group.date, items: group.items } : null);
    });

    const resize = () => {
      // The fullscreen fallback below defers this by a frame, and a queued frame
      // can outlive the effect that scheduled it: leave full screen, unmount in
      // the same frame, and this ran against a null ref. Found by the tests
      // added on 2026-08-20, which enter full screen and then unmount.
      const el = containerRef.current;
      if (!el) return;
      chart.applyOptions({ width: el.clientWidth, height: chartHeight() });
    };
    resize();
    window.addEventListener('resize', resize);

    /**
     * Resize from the box actually changing, not from an event that precedes it.
     *
     * Entering or leaving fullscreen fires no `resize`. Listening to
     * `fullscreenchange` and measuring — even a frame later, which is what this
     * did first — reads the layout while the browser is still reflowing back to
     * the page, so on the way *out* the chart kept its fullscreen width and the
     * proportions stayed wrong until something else rebuilt it. Clicking MA
     * appeared to fix it because that recreates the chart.
     *
     * A ResizeObserver on the parent has no timing to get wrong: it reports the
     * size after layout, whatever caused it — fullscreen, window, or a panel
     * opening beside it. It also cannot feed back on itself, and that is worth
     * stating since observing an element whose size you then set usually can:
     * windowed, `chartHeight()` returns a constant, so the second pass is a
     * no-op; fullscreen, `.chart-wrap` is `flex: 1` and takes its height from
     * the panel rather than from the chart inside it.
     *
     * Guarded because jsdom has no ResizeObserver — the same gap that makes this
     * suite mock the chart wholesale. `fullscreenchange` stays as the fallback
     * for that case only.
     */
    const wrap = containerRef.current.parentElement;
    let observer = null;
    if (typeof ResizeObserver !== 'undefined' && wrap) {
      observer = new ResizeObserver(() => resize());
      observer.observe(wrap);
    }
    const onFullscreenChange = () => requestAnimationFrame(resize);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    const onDblClick = () => fitDisplay(chart, warmupBars, bars.length);
    const el = containerRef.current;
    el.addEventListener('dblclick', onDblClick);

    /**
     * Wheel pans; Ctrl (or Cmd) + wheel zooms.
     *
     * Both library wheel behaviours are off, so this owns the gesture outright
     * — including `preventDefault`, which the library only calls on the events
     * it handles. Without it the page would scroll under the chart.
     *
     * The trade was chosen deliberately: while the pointer is over the chart the
     * page can no longer be scrolled with the wheel. That is how charting tools
     * behave and it is the cost of the gesture doing something useful here.
     *
     * `deltaX` is folded in for trackpads, which send horizontal scroll for the
     * same intent.
     */
    const onWheel = (e) => {
      const ts = chart.timeScale();
      const range = ts.getVisibleLogicalRange?.();
      if (!range) return;
      if (e.cancelable) e.preventDefault();
      const span = range.to - range.from;
      if (e.ctrlKey || e.metaKey) {
        const factor = e.deltaY > 0 ? 1 / WHEEL_ZOOM_STEP : WHEEL_ZOOM_STEP;
        const mid = (range.from + range.to) / 2;
        const half = (span / 2) * factor;
        ts.setVisibleLogicalRange({ from: mid - half, to: mid + half });
        return;
      }
      // in bars, so one notch moves the same share of the window at any zoom
      const step = (e.deltaY + e.deltaX) * WHEEL_PAN_FRACTION * span / 100;
      ts.setVisibleLogicalRange({ from: range.from + step, to: range.to + step });
    };
    el.addEventListener('wheel', onWheel, { passive: false });

    setChartEpoch((e) => e + 1);
    return () => {
      /*
       * Read the layout back before the chart goes: the next build is
       * milliseconds away and these are the reader's own adjustments.
       *
       * Rescaled onto `PANE`'s scale rather than stored raw, so that a pane
       * switched on later can take its default from the same number line as
       * the ones already carrying a dragged value. Untouched panes come back
       * through this arithmetic as exactly their `PANE` figure, which is what
       * keeps repeated rebuilds from drifting.
       *
       * Skipped while this panel is fullscreen: the container is the screen
       * there, so the proportions belong to a box the reader is about to leave.
       */
      if (document.fullscreenElement !== panel) {
        try {
          const panes = chart.panes();
          const got = paneRoles.map((_, i) => panes[i]?.getStretchFactor());
          const sum = got.reduce((a, b) => a + (b > 0 ? b : 0), 0);
          const nominal = paneRoles.reduce((a, r) => a + PANE[r], 0);
          if (sum > 0) {
            paneRoles.forEach((role, i) => {
              if (got[i] > 0) layout.stretch[role] = (got[i] / sum) * nominal;
            });
          }
        } catch { /* pane API optional */ }
      }
      try {
        const ts = chart.timeScale().options();
        layout.barSpacing = ts.barSpacing;
        layout.rightOffset = ts.rightOffset;
      } catch { /* time scale options optional under the test double */ }

      window.removeEventListener('resize', resize);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      observer?.disconnect();
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('dblclick', onDblClick);
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
      markersRef.current = null;
      primitiveRef.current = null;
      earningsPrimitiveRef.current = null;
    };
  }, [bars, chartType, show, scaleMode, warmupBars, lang]);

  // ── markers, updated without rebuilding the chart ─────────────────
  // Kept in its own effect so toggling a filter does not recreate the chart and
  // throw away the zoom/pan the user set up.
  useEffect(() => {
    groupsRef.current = new Map(visibleGroups.map((g) => [String(g.time), g]));
    if (!seriesRef.current) return;
    const markers = visibleGroups.map((g) => ({
      time: g.time,
      position: 'aboveBar',
      color: EVENT_COLOR[dominantType(g.items)],
      shape: 'circle',
      size: g.items.length > 2 ? 1.3 : 0.9,
      text: g.items.length > 1 ? String(g.items.length) : undefined,
    }));
    if (markersRef.current) markersRef.current.setMarkers(markers);
    else markersRef.current = createSeriesMarkers(seriesRef.current, markers);
  }, [visibleGroups, chartEpoch]);

  // a pinned panel for a bar that got filtered away would dangle
  useEffect(() => {
    if (pinned && !groupsRef.current.has(String(pinned.time ?? ''))) {
      const still = visibleGroups.find((g) => g.date === pinned.date);
      setPinned(still ? { ...pinned, items: still.items } : null);
    }
  }, [visibleGroups]); // eslint-disable-line react-hooks/exhaustive-deps

  // Windows count bars, so an indicator is missing only when the chart holds
  // fewer bars than its window — which now takes a very short series rather
  // than merely a short period.
  const unavailable = [];
  if (show.ma && bars.length) {
    const missing = MA_CONFIG.filter(([p]) => bars.length <= p);
    if (missing.length) unavailable.push(missing.map(([p]) => `MA${p}`).join('/'));
  }
  if (show.sd && bars.length && bars.length <= SD_PERIOD) unavailable.push(`±${SD_K} SD(${SD_PERIOD})`);
  if (show.rsi && bars.length && bars.length <= RSI_PERIOD) unavailable.push(`RSI(${RSI_PERIOD})`);
  if (show.macd && bars.length && bars.length <= MACD_SLOW) {
    unavailable.push(`MACD(${MACD_FAST},${MACD_SLOW},${MACD_SIGNAL})`);
  }

  // ── drawing interaction ───────────────────────────────────────────
  // Raw pointer events on the container rather than the chart's click
  // subscription, because dragging a handle needs move/up as well as down —
  // and while a tool is active or a handle is held, the chart's own pan/zoom
  // has to be switched off or the canvas fights the cursor for the gesture.
  useEffect(() => {
    const el = containerRef.current;
    const chart = chartRef.current;
    const primitive = primitiveRef.current;
    if (!el || !chart || !primitive || !ticker) return undefined;

    // Spelled out per sub-option rather than as a bare boolean. `handleScale:
    // true` sets *every* member including `mouseWheel`, which would re-enable
    // the library's own wheel-to-zoom and silently undo the pan gesture — the
    // first time the reader picked a tool and put it back.
    const armed = tool !== 'cursor';
    chart.applyOptions({
      handleScroll: { mouseWheel: false, pressedMouseMove: !armed,
                      horzTouchDrag: !armed, vertTouchDrag: !armed },
      handleScale: { mouseWheel: false, pinch: !armed,
                     axisPressedMouseMove: !armed, axisDoubleClickReset: !armed },
    });

    let drag = null; // {id, handle}

    const localPoint = (e) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const persistMove = (d) => {
      // `d` comes from `storedRef`, which holds the API's own shape, so the
      // times need no conversion here. They did while state was kept in chart
      // space, and `fromChartTime` passed date strings through unchanged — which
      // is how a daily-chart drag sent a string to an integer column.
      patch(`/stock/${ticker}/drawings/${d.id}`, {
        t1: d.t1, p1: d.p1, t2: d.t2, p2: d.p2,
      })
        .then(() => onDrawingsChangedRef.current?.())
        .catch(() => {}); // a failed save must not break the gesture
    };

    // Every placed or dragged point goes through here, so the crosshair and the
    // line it is used to draw agree about where a bar is.
    const at = (x, y) => {
      const raw = primitive.toDataPoint(x, y);
      return magnet ? snapToBar(bars, raw.time, raw.price) : raw;
    };

    const onDown = (e) => {
      const { x, y } = localPoint(e);
      const { time, price } = at(x, y);

      if (tool === 'cursor') {
        const hit = primitive.hitTest(x, y);
        setSelectedId(hit?.id ?? null);
        if (hit) {
          drag = hit;
          setDragging(true);
          chart.applyOptions({
            handleScroll: { mouseWheel: false, pressedMouseMove: false },
            handleScale: { mouseWheel: false, pinch: false },
          });
          e.preventDefault();
        }
        primitive.update();
        return;
      }
      if (price == null) return;

      if (tool === 'hline') {
        post(`/stock/${ticker}/drawings`, { kind: 'hline', p1: price })
          .then(({ id }) => setDrawings((cur) => [...cur, { id, kind: 'hline', p1: price }]))
          .catch(() => {});
        setTool('cursor');
        return;
      }
      if (tool === 'trendline') {
        if (time == null) return;
        if (!pending) {
          setPending({ t1: time, p1: price });
          return;
        }
        const body = {
          kind: 'trendline',
          t1: drawingEpoch(pending.t1), p1: pending.p1,
          t2: drawingEpoch(time), p2: price,
        };
        // Refused rather than posted when either end will not resolve to an
        // epoch. The API answers 422 for that and the catch below is silent, so
        // without this the line would simply never appear and say nothing.
        if (body.t1 == null || body.t2 == null) return;
        post(`/stock/${ticker}/drawings`, body)
          .then(({ id }) => setDrawings((cur) => [...cur, { id, ...body }]))
          .catch(() => {});
        setPending(null);
        setPreview(null);
        setTool('cursor');
      }
    };

    const onMove = (e) => {
      const { x, y } = localPoint(e);

      if (!drag) {
        // Two things that only need the pointer's position: what the cursor
        // should look like, and where the half-placed trendline currently ends.
        if (tool === 'cursor') {
          setHovering(primitive.hitTest(x, y) != null);
        } else if (pending) {
          const p = at(x, y);
          setPreview(p.time == null || p.price == null
            ? null
            : { t1: pending.t1, p1: pending.p1, t2: p.time, p2: p.price });
        }
        return;
      }

      const { time, price } = at(x, y);
      if (price == null) return;
      // Captured before the updater, and that is the whole point.
      //
      // `drag` is a mutable closure variable that `onUp` sets to null, and React
      // runs a functional update during the *render* phase rather than when it
      // is queued. Release the pointer quickly enough after a move and the order
      // becomes: move queues the update -> up nulls `drag` -> React runs the
      // updater -> `drag.id` throws **during render**, which the error boundary
      // catches as "This panel failed to render". Intermittent by nature: it
      // needs the release to beat the render, which is exactly what the end of a
      // fast drag looks like.
      //
      // Reading a mutable variable inside an updater makes the update impure —
      // it depends on when React chooses to run it. Closing over the value
      // instead makes the queued update mean what it meant when it was queued.
      const target = drag;
      // stored form: chart time converted on the way in, exactly as a freshly
      // placed point is
      const epoch = drawingEpoch(time);
      setDrawings((cur) => cur.map((d) => {
        if (d.id !== target.id) return d;
        if (d.kind === 'hline') return { ...d, p1: price };
        if (target.handle === 0) return { ...d, t1: epoch ?? d.t1, p1: price };
        if (target.handle === 1) return { ...d, t2: epoch ?? d.t2, p2: price };
        return d;
      }));
      primitive.update();
    };

    const onUp = () => {
      if (drag) {
        const moved = storedRef.current.find((d) => d.id === drag.id);
        if (moved) persistMove(moved);
        drag = null;
        setDragging(false);
        // Restored as objects, not `true`: `handleScale: true` would re-enable
        // `mouseWheel` and hand the wheel back to the library's zoom, quietly
        // undoing the pan gesture the first time anyone dragged a line.
        chart.applyOptions({
          handleScroll: { mouseWheel: false, pressedMouseMove: true },
          handleScale: { mouseWheel: false, pinch: true },
        });
      }
    };

    // Esc abandons a half-drawn trendline and clears a selection. Without it the
    // only way out of a pending line was to switch tool, which is not where
    // anyone looks for "cancel".
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setPending(null);
        setPreview(null);
        setSelectedId(null);
        setTool('cursor');
      }
    };

    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('keydown', onKey);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('keydown', onKey);
    };
  }, [tool, pending, ticker, chartEpoch, magnet, bars]);

  // repaint whenever the drawing set, the selection or the preview changes —
  // the derived set, so a line's alert label appears the moment it is set
  useEffect(() => { primitiveRef.current?.update(); }, [chartDrawings, selectedId, preview]);

  // Applied rather than rebuilt: recreating the chart to change one option
  // would throw away the pan and zoom the reader had set up.
  useEffect(() => {
    chartRef.current?.applyOptions({
      crosshair: {
        mode: CrosshairMode.Normal,
        horzLine: { visible: !magnet, labelVisible: !magnet },
      },
    });
    // Without this the line drawn here would stay on screen beside the chart's
    // own until the next pointer move — two price lines saying two things, for
    // however long the reader leaves the pointer still after clicking.
    if (!magnet) {
      crosshairRef.current = null;
      primitiveRef.current?.update();
    }
  }, [magnet, chartEpoch]);

  // ── fullscreen ────────────────────────────────────────────────────
  // `fullscreenchange` is the source of truth, not the button: Esc, the browser
  // menu and F11 all leave without going through it, and a flag set on click
  // would then disagree with the screen.
  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === panelRef.current);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.();
      return;
    }
    // Rejects when the gesture is not trusted or the browser refuses; nothing to
    // recover, and throwing here would take the toolbar down with it.
    panelRef.current?.requestFullscreen?.().catch(() => {});
  };

  function deleteSelected() {
    if (selectedId == null) return;
    del(`/stock/${ticker}/drawings/${selectedId}`)
      .then(() => onDrawingsChangedRef.current?.())
      .catch(() => {});
    setDrawings((cur) => cur.filter((d) => d.id !== selectedId));
    setSelectedId(null);
  }

  function clearDrawings() {
    del(`/stock/${ticker}/drawings`)
      .then(() => onDrawingsChangedRef.current?.())
      .catch(() => {});
    setDrawings([]);
    setSelectedId(null);
  }

  // The Alert button applies to a selected horizontal line without one.
  const selected = drawings.find((d) => d.id === selectedId);
  const selectedAlert = selected ? alertLines.get(selected.id) : undefined;
  const canAlert = selected?.kind === 'hline' && !selectedAlert;

  const toggle = (key) => setShow((s) => ({ ...s, [key]: !s[key] }));
  const toggleType = (key) => setTypes((t) => ({ ...t, [key]: !t[key] }));

  const zoom = (factor) => {
    const ts = chartRef.current?.timeScale();
    const range = ts?.getVisibleLogicalRange();
    if (!range) return;
    const mid = (range.from + range.to) / 2;
    const half = ((range.to - range.from) / 2) * factor;
    ts.setVisibleLogicalRange({ from: mid - half, to: mid + half });
  };

  const totalShown = visibleGroups.reduce((n, g) => n + g.items.length, 0);

  // What the pointer says it will do if you press now. Ordered by precedence:
  // a live drag beats a hover, and an armed tool beats both.
  const cursorMode = dragging ? 'grabbing'
    : tool !== 'cursor' ? 'draw'
      : hovering ? 'grab' : 'default';

  return (
    <div className="chart-panel" ref={panelRef}>
      {/* Which chart you are looking at — the stock and the range — as opposed
          to how it is drawn, which the toolbars below already cover. Rendered
          only full screen because both controls exist on the page already, and
          two live copies of the same picker on one screen is worse than none. */}
      {fullscreen && (
        <div className="chart-toolbar fullscreen-bar">
          {onTicker && <SearchBar value={ticker} saved={saved} onSelect={onTicker} />}
          {onPeriod && periods.length > 0 && (
            <span className="period-picker">
              {periods.map((p) => (
                <button
                  key={p}
                  className={p === period ? 'active' : ''}
                  onClick={() => onPeriod(p)}
                >
                  {p}
                </button>
              ))}
            </span>
          )}
        </div>
      )}
      <div className="chart-toolbar">
        <span className="seg-group">
          {CHART_TYPES.map(([key, label]) => (
            <button
              key={key}
              className={`seg ${chartType === key ? 'active' : ''}`}
              onClick={() => setChartType(key)}
            >
              {t(label)}
            </button>
          ))}
        </span>
        <span className="seg-group">
          {[
            ['ma', 'MA', null],
            ['volume', t('Volume'), null],
            ['rsi', 'RSI', null],
            ['macd', 'MACD', null],
            // Named for what it is. "Bollinger Bands" would carry a
            // trading-signal claim; these lines only say how far price sits
            // from its own recent mean.
            ['sd', '±2 SD',
              t('Price ±{k} standard deviations of the last {n} bars, '
                + 'centred on MA{n}. A measure of how wide this name has been '
                + 'trading lately, not a signal: about 88% of closes sit inside, so a '
                + 'touch happens roughly twice a month and means little on its own.',
              { k: SD_K, n: SD_PERIOD })],
          ].map(([key, label, title]) => (
            <button
              key={key}
              title={title ?? undefined}
              className={`seg ${show[key] ? 'active' : ''}`}
              onClick={() => toggle(key)}
            >
              {label}
            </button>
          ))}
        </span>
        <span className="seg-group">
          {SCALE_MODES.map(([label, mode, title]) => (
            <button
              key={label}
              title={t(title)}
              className={`seg ${scaleMode === mode ? 'active' : ''}`}
              onClick={() => setScaleMode(mode)}
            >
              {t(label)}
            </button>
          ))}
        </span>
        <span className="seg-group">
          <button className="seg" title={t('Zoom in')} onClick={() => zoom(0.7)}>＋</button>
          <button className="seg" title={t('Zoom out')} onClick={() => zoom(1.4)}>－</button>
          <button
            className="seg"
            title={warmupBars > 0
              ? t('Back to the selected range (or double-click the chart). Pan left for the indicator run-up.')
              : t('Fit all data (or double-click the chart)')}
            onClick={() => fitDisplay(chartRef.current, warmupBars, bars.length)}
          >
            {t('Reset')}
          </button>
        </span>
        <span className="seg-group">
          <button
            className={`seg ${magnet ? 'active' : ''}`}
            title={magnet
              ? t('Magnet on: the price line and any line you draw snap to a bar’s open, high, low or close — never to a moving average. Click to read prices at any point instead.')
              : t('Magnet off: the price line and new lines follow the pointer exactly.')}
            onClick={() => setMagnet((m) => !m)}
          >
            {t('Magnet')}
          </button>
          <button
            className={`seg ${fullscreen ? 'active' : ''}`}
            title={fullscreen ? t('Leave full screen (Esc)') : t('Full screen')}
            onClick={toggleFullscreen}
          >
            {fullscreen ? t('Exit') : t('Full screen')}
          </button>
        </span>
        {show.ma && (
          <span className="ma-legend">
            {MA_CONFIG.map(([p, color]) => (
              <span
                key={p}
                className={`ma-chip ${bars.length <= p ? 'ma-chip-unavailable' : ''}`}
                title={
                  bars.length <= p
                    ? t('Needs {n} bars; this chart has {have}.', { n: p, have: bars.length })
                    : t('{n}-bar average ≈ {span} at {interval} bars',
                      { n: p, span: windowSpan(p, interval), interval })
                }
              >
                <span className="ma-swatch" style={{ background: color }} />
                MA{p}
              </span>
            ))}
            {/* MA50 is 50 minutes here and 50 days on the 5y chart. Naming the
                unit in the legend is what stops the same label meaning two
                things without saying so. */}
            <span
              className="ma-basis"
              title={t('Indicator windows count bars. At {interval} bars, MA50 spans ≈ {span}.',
                { interval, span: windowSpan(50, interval) })}
            >
              {t('bars @ {interval}', { interval })}
            </span>
          </span>
        )}
      </div>

      {unavailable.length > 0 && (
        <div className="chart-note">
          {unavailable.length === 1
            ? t('{names} needs more bars than this '
              + 'chart holds ({n}). Windows are measured in bars, so a longer period, or a '
              + 'finer interval, fills them.', { names: unavailable[0], n: bars.length })
            : t('{names} need more bars than this '
              + 'chart holds ({n}). Windows are measured in bars, so a longer period, or a '
              + 'finer interval, fills them.', { names: unavailable.join(', '), n: bars.length })}
        </div>
      )}

      <div className="chart-toolbar draw-toolbar">
        <span className="filter-label">{t('Draw')}</span>
        <span className="seg-group">
          {[
            ['cursor', t('Cursor'), t('Select and drag existing lines')],
            ['trendline', t('Trendline'), t('Click the start, then the end')],
            ['hline', t('Horiz line'), t('Click once to place a price level')],
          ].map(([key, label, hint]) => (
            <button
              key={key}
              className={`seg ${tool === key ? 'active' : ''}`}
              title={hint}
              onClick={() => { setTool(key); setPending(null); setPreview(null); }}
            >
              {label}
            </button>
          ))}
        </span>
        <button className="seg" disabled={selectedId == null} onClick={deleteSelected}>
          {t('Delete')}
        </button>
        {onAlertLine && (
          <button
            className="seg"
            disabled={!canAlert}
            title={selectedAlert
              ? t('This line already has an alert; it is listed under Price alerts')
              : t('Alert me when the price reaches the selected horizontal line')}
            onClick={() => onAlertLine(selectedId)}
          >
            {selectedAlert ? t('Alert set') : t('Alert')}
          </button>
        )}
        <button className="seg" disabled={!drawings.length} onClick={clearDrawings}>
          {t('Clear all')}
        </button>
        <span className="chart-note draw-hint">
          {pending
            ? t('Click the end point to finish the trendline.')
            : tool === 'trendline'
              ? t('Click the start point.')
              : tool === 'hline'
                ? t('Click a price level.')
                : t('{n} saved · your lines are stored and read by the AI outlook and chat.',
                  { n: drawings.length })}
        </span>
      </div>

      <div className="chart-toolbar event-filter">
        <span className="filter-label">{t('Markers')}</span>
        {EVENT_TYPES.map(([key, label, color]) => {
          const count = available[key] ?? 0;
          return (
            <button
              key={key}
              className={`chip ${types[key] && count ? 'on' : ''}`}
              disabled={!count}
              onClick={() => toggleType(key)}
              title={count
                ? t('{n} {kind} events in range', { n: count, kind: t(label) })
                : t('No {kind} events for this ticker', { kind: t(label) })}
            >
              <span className="chip-dot" style={{ background: color }} />
              {t(label)}
              <span className="chip-count">{count}</span>
            </button>
          );
        })}
        <span className="chart-note filter-note">
          {totalShown === 1
            ? t('1 marker shown · click a dot to open its stories')
            : t('{n} markers shown · click a dot to open its stories', { n: totalShown })}
          {!filingsSupported
            && ` · ${t('SEC filings are US-only, so this ticker has news markers only')}`}
          {/* Only where the count is by weekday. A weekly slot is a week
              whatever its holidays, and a minute or hour chart has no line. */}
          {interval === '1d' && earningsAt?.from > bars.length - 1
            && ` · ${t('the next earnings line is placed by counting weekdays, so holidays are not taken out')}`}
        </span>
      </div>

      <div className="chart-wrap">
        {loading && <div className="chart-loading">{t('Loading…')}</div>}
        {hoverBar && (
          <div
            className="chart-legend chart-legend-follow"
            /* Follows the pointer, offset up-left of it so the readout is not
               under the hand. Flips to the other side within 300px of the right
               edge and below the cursor near the top, so it never leaves the
               pane — the reason both offsets are computed rather than fixed. */
            style={hoverAt ? {
              left: Math.max(4, Math.min(hoverAt.x + 14,
                (containerRef.current?.clientWidth ?? 600) - 300)),
              top: Math.max(4, hoverAt.y - 30),
            } : undefined}
          >
            {hoverBar.date}
            {hoverBar.open !== undefined ? (
              <>
                {' '}O {hoverBar.open?.toFixed(2)} H {hoverBar.high?.toFixed(2)} L{' '}
                {hoverBar.low?.toFixed(2)} C {hoverBar.close?.toFixed(2)}
              </>
            ) : (
              <> {hoverBar.value?.toFixed(2)}</>
            )}
            {' '}V {fmtVol(hoverBar.volume)}
          </div>
        )}
        <div ref={containerRef} className={`chart-canvas cursor-${cursorMode}`} />

        {hoverEvents && !pinned && (
          <div
            className="news-preview"
            style={{ left: Math.min(hoverEvents.x, (containerRef.current?.clientWidth ?? 400) - 320) }}
          >
            <div className="news-popup-date">
              {hoverEvents.items.length === 1
                ? t('1 event · {date} (click to open)', { date: hoverEvents.date })
                : t('{n} events · {date} (click to open)',
                  { n: hoverEvents.items.length, date: hoverEvents.date })}
            </div>
            {hoverEvents.items.slice(0, 3).map((n, i) => (
              <div key={i} className="news-preview-row">
                <span className="chip-dot" style={{ background: EVENT_COLOR[n.category] }} />
                {said(n.title)}
              </div>
            ))}
            {hoverEvents.items.length > 3 && (
              <div className="news-preview-row muted-note">{t('+{n} more…', { n: hoverEvents.items.length - 3 })}</div>
            )}
          </div>
        )}

        {pinned && (
          <div
            className="news-popup"
            style={{ left: Math.min(pinned.x, (containerRef.current?.clientWidth ?? 400) - 340) }}
          >
            <div className="news-popup-date">
              {pinned.items.length === 1
                ? t('{date} · 1 event', { date: pinned.date })
                : t('{date} · {n} events', { date: pinned.date, n: pinned.items.length })}
              <button className="popup-close" onClick={() => setPinned(null)} title={t('Close this list')}>
                ✕
              </button>
            </div>
            <div className="news-popup-scroll">
              {pinned.items.map((n, i) => {
                const stamp = eventStamp(n);
                return (
                  <a key={i} href={n.url} target="_blank" rel="noreferrer" className="news-item">
                    <span className="news-meta">
                      <span className="news-tag" style={{ color: EVENT_COLOR[n.category] }}>
                        {EVENT_LABEL[n.category] && t(EVENT_LABEL[n.category]).toUpperCase()}
                      </span>
                      <span title={stamp.title}>{stamp.text}</span> · {n.publisher || t('news')}
                    </span>
                    {said(n.title)}
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
