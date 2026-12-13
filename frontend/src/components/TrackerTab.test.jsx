/**
 * @vitest-environment jsdom
 *
 * One decision in this component, and it is not visible in what it renders: when
 * a reload starts, does the chart stay mounted?
 *
 * It has to. `PriceChart`'s root is the element passed to `requestFullscreen`,
 * and the Fullscreen API ends full screen when its element leaves the document.
 * Swapping the chart for a "Loading…" placeholder does exactly that, so before
 * 2026-08-20 choosing a period full screen threw you back to the page —
 * measured in Chrome: one click and `.chart-panel` was gone from the DOM.
 *
 * `PriceChart` is stubbed with a mount counter rather than rendered. The real one
 * needs `lightweight-charts`, which cannot run under jsdom (see the docblock in
 * PriceChart.test.jsx), and a stub is what makes "was it unmounted?" answerable
 * at all — the question is about TrackerTab's rendering decision, not the chart.
 */
import { act } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import TrackerTab from './TrackerTab';
import { render, click, flush } from '../test-utils';

const { api, chart } = vi.hoisted(() => ({
  // Both return promises in `../api`, and so must the double: `vi.fn()` returns
  // undefined, and a `.then`/`.catch` on that throws inside whatever listener
  // called it — unhandled, so vitest passes the test and exits 1 anyway. That
  // shape cost CI runs #38 and #39. Tests override `get` per case.
  api: { get: vi.fn(() => Promise.resolve({})), stream: vi.fn(() => Promise.resolve()),
    post: vi.fn(() => Promise.resolve({})), del: vi.fn(() => Promise.resolve({})) },
  chart: { mounts: 0, unmounts: 0, props: null },
}));

vi.mock('../api', () => api);
// Its own component with its own fetches, and nothing here is about chat.
vi.mock('./ChatBox', () => ({ default: () => null }));
vi.mock('./PriceChart', async () => {
  const { useEffect } = await import('react');
  // Named, and capitalised, because it really is a component: the linter's
  // rules-of-hooks check keys off the name to decide whether `useEffect` is
  // legal here, and an arrow assigned straight to `default` has none.
  const PriceChartStub = (props) => {
    chart.props = props;
    useEffect(() => {
      chart.mounts += 1;
      return () => { chart.unmounts += 1; };
    }, []);
    return <div className="chart-panel" />;
  };
  return { default: PriceChartStub };
});

const BARS = Array.from({ length: 5 }, (_, i) => ({
  time: `2026-01-0${i + 1}`, open: 1, high: 2, low: 0, close: 1, volume: 10,
}));

const QUOTE = { ticker: 'AAPL', name: 'Apple', exchange: 'NasdaqGS',
  price: 100, previous_close: 99, currency: 'USD' };

/**
 * Every endpoint the tab reaches for, with `/history` under the caller's control.
 * `quote` and `events` are functions rather than promises: a rejected promise
 * made here, before the component attaches a handler, is reported as unhandled.
 */
function serve({
  history = { bars: BARS, interval: '1d', warmup_bars: 0 },
  quote = () => Promise.resolve(QUOTE),
  events = () => Promise.resolve({ events: [], filings_supported: true }),
} = {}) {
  api.get.mockImplementation((url) => {
    if (url.includes('/quote')) return quote();
    if (url.includes('/history')) return Promise.resolve(history);
    if (url.includes('/events')) return events();
    return Promise.resolve({});
  });
}

const periodButton = (container, label) =>
  [...container.querySelectorAll('.period-picker button')].find((b) => b.textContent === label);

beforeEach(() => {
  vi.clearAllMocks();
  chart.mounts = 0;
  chart.unmounts = 0;
  chart.props = null;
});

describe('the first load', () => {
  it('shows a placeholder while there is nothing to draw yet', async () => {
    serve();
    const { container, unmount } = render(<TrackerTab ticker="AAPL" aiOnline={false} />);
    // No full screen is possible with no chart, so the placeholder costs nothing
    // here and is better than an empty pane.
    expect(container.querySelector('.empty-state.loading')).not.toBeNull();
    expect(container.querySelector('.chart-panel')).toBeNull();

    await flush();
    expect(container.querySelector('.chart-panel')).not.toBeNull();
    unmount();
  });
});

describe('reloading with a chart already on screen', () => {
  it('keeps the chart mounted, because unmounting it would end full screen', async () => {
    serve();
    const { container, unmount } = render(<TrackerTab ticker="AAPL" aiOnline={false} />);
    await flush();
    /**
     * Counted across the click rather than from zero. The very first load
     * already builds the chart, drops it and builds it again — `loading` starts
     * false, so the opening render draws an empty chart before the effect marks
     * it busy. That is unchanged from before this test existed and is not what
     * is being asserted; what matters is that a *reload* moves neither counter.
     */
    const built = chart.mounts;
    const torn = chart.unmounts;

    // never resolves: hold the component in the state a real fetch passes through
    api.get.mockReturnValue(new Promise(() => {}));
    click(periodButton(container, '5d'));

    expect(chart.unmounts).toBe(torn); // not taken out of the document
    expect(chart.mounts).toBe(built); // and not rebuilt behind a placeholder
    expect(container.querySelector('.chart-panel')).not.toBeNull();
    expect(container.querySelector('.empty-state.loading')).toBeNull();
    unmount();
  });

  it('tells the chart it is busy, so it can say so itself', async () => {
    serve();
    const { container, unmount } = render(<TrackerTab ticker="AAPL" aiOnline={false} />);
    await flush();
    expect(chart.props.loading).toBe(false);

    api.get.mockReturnValue(new Promise(() => {}));
    click(periodButton(container, '5d'));
    expect(chart.props.loading).toBe(true);
    unmount();
  });
});

describe('what the chart is given', () => {
  it('hands down everything the full-screen bar needs to change chart', async () => {
    // Full screen, the page's own picker and search box are unreachable — the
    // panel is the fullscreen element and nothing outside it renders. These
    // props are how the chart offers them instead.
    const onTicker = vi.fn();
    serve();
    const { unmount } = render(
      <TrackerTab ticker="AAPL" aiOnline={false} saved={['MSFT']} onTicker={onTicker} />);
    await flush();

    expect(chart.props.periods).toEqual(['1d', '5d', '1mo', '3mo', '6mo', '1y', '2y', '5y', 'max']);
    expect(chart.props.period).toBe('1y');
    expect(typeof chart.props.onPeriod).toBe('function');
    expect(chart.props.saved).toEqual(['MSFT']);
    expect(chart.props.onTicker).toBe(onTicker);
    unmount();
  });

  it('passes the period the chart reported back, so the two cannot disagree', async () => {
    serve();
    const { container, unmount } = render(<TrackerTab ticker="AAPL" aiOnline={false} />);
    await flush();

    click(periodButton(container, '5d'));
    expect(chart.props.period).toBe('5d');
    await flush();
    expect(api.get).toHaveBeenCalledWith('/stock/AAPL/history?period=5d');
    unmount();
  });

  it("gives the chart the quote's next earnings date, the one the Portfolio lists", async () => {
    serve({ quote: () => Promise.resolve({ ...QUOTE,
      earnings_date: '2027-01-28', earnings_date_end: '2027-01-28', earnings_date_estimated: true }) });
    const { unmount } = render(<TrackerTab ticker="AAPL" aiOnline={false} />);
    await flush();
    expect(chart.props.earnings)
      .toEqual({ start: '2027-01-28', end: '2027-01-28', estimated: true });
    unmount();
  });

  it('gives it none when the quote has no date', async () => {
    serve();
    const { unmount } = render(<TrackerTab ticker="AAPL" aiOnline={false} />);
    await flush();
    expect(chart.props.earnings).toBeNull();
    unmount();
  });
});

/**
 * Markers and headlines are enrichment. Measured 2026-12-11, live: yfinance
 * 1.5.2's news call raised on every ticker, `/events` answered 502, and since it
 * shared a Promise.all with the quote and the bars the tab rendered one error
 * line and nothing else.
 */
describe('when the markers cannot be had', () => {
  const FILING = { title: '10-Q', date: '2026-11-01', category: 'earnings' };

  it('still draws the quote and the chart when the events call fails outright', async () => {
    serve({ events: () => Promise.reject(new Error('Data provider error: Yahoo said no')) });
    const { container, unmount } = render(<TrackerTab ticker="AAPL" aiOnline={false} />);
    await flush();

    expect(container.querySelector('.error-banner')).toBeNull();
    expect(container.querySelector('.quote-strip')).not.toBeNull();
    expect(container.querySelector('.chart-panel')).not.toBeNull();
    expect(chart.props.events).toEqual([]);
    const notices = container.querySelectorAll('.events-unavailable');
    expect(notices).toHaveLength(1);
    expect(notices[0].textContent).toContain('Yahoo said no');
    unmount();
  });

  it('keeps the filing markers when only the news failed, and says which', async () => {
    serve({ events: () => Promise.resolve({ events: [FILING], filings_supported: true,
      unavailable: { news: 'Data provider error: down' } }) });
    const { container, unmount } = render(<TrackerTab ticker="AAPL" aiOnline={false} />);
    await flush();

    expect(chart.props.events).toEqual([FILING]);
    const notices = container.querySelectorAll('.events-unavailable');
    expect(notices).toHaveLength(1);
    expect(notices[0].textContent).toContain('no news markers');
    unmount();
  });

  it('does not say a company has no news when the news call failed', async () => {
    // The two are the same empty list, and only one of them is about the company.
    serve({ events: () => Promise.resolve({ events: [], filings_supported: true,
      unavailable: { news: 'Data provider error: down' } }) });
    const { container, unmount } = render(<TrackerTab ticker="AAPL" aiOnline={false} />);
    await flush();

    expect(container.textContent).toContain('News could not be loaded.');
    expect(container.textContent).not.toContain('No news available');
    unmount();
  });

  it('says nothing is missing when nothing is', async () => {
    serve(); // no `unavailable` at all, as from a backend older than the page
    const { container, unmount } = render(<TrackerTab ticker="AAPL" aiOnline={false} />);
    await flush();

    expect(container.querySelector('.events-unavailable')).toBeNull();
    expect(container.textContent).toContain('No news available for this ticker.');
    unmount();
  });

  it('still reports a failed quote the way it always has, in place of the tab', async () => {
    // Unchanged on purpose: this commit is about the enrichment, not the core.
    serve({ quote: () => Promise.reject(new Error('Data provider error: no such ticker')) });
    const { container, unmount } = render(<TrackerTab ticker="AAPL" aiOnline={false} />);
    await flush();

    expect(container.querySelector('.error-banner').textContent).toContain('no such ticker');
    unmount();
  });
});

describe('price alerts', () => {
  /**
   * Phase 5.1, 2026-12-13. The list is App's; this tab tells the chart which of
   * its lines carry one, turns the chart's Alert press into a request, and
   * shows a refusal under the alert form rather than dropping it.
   */
  const ALERTS = [
    { id: 1, ticker: 'AAPL', level: 110, drawing_id: 7, triggered_at: null,
      last_price: 100, waits_for: 'rise' },
    { id: 2, ticker: 'AAPL', level: 90, drawing_id: 8, triggered_at: '2026-12-13T06:03:00+00:00',
      last_price: 89, triggered_price: 89, waits_for: null },
    { id: 3, ticker: 'MSFT', level: 400, drawing_id: 9, triggered_at: null,
      last_price: 390, waits_for: 'rise' },
    { id: 4, ticker: 'AAPL', level: 120, drawing_id: null, triggered_at: null,
      last_price: 100, waits_for: 'rise' },
  ];

  it("tells the chart which of this ticker's lines carry an alert", async () => {
    serve();
    const { unmount } = render(<TrackerTab ticker="AAPL" aiOnline={false} alerts={ALERTS} />);
    await flush();
    expect([...chart.props.alertLines]).toEqual([[7, 'armed'], [8, 'fired']]);
    unmount();
  });

  it("turns the chart's Alert press into a request for that line", async () => {
    serve();
    const onAlerts = vi.fn();
    api.post.mockResolvedValue({ alerts: ALERTS });
    const { unmount } = render(
      <TrackerTab ticker="AAPL" aiOnline={false} alerts={[]} onAlerts={onAlerts} />);
    await flush();
    await act(async () => { chart.props.onAlertLine(7); });
    expect(api.post).toHaveBeenCalledWith('/alerts', { ticker: 'AAPL', drawing_id: 7 });
    expect(onAlerts).toHaveBeenCalledWith(ALERTS);
    unmount();
  });

  it('shows a refusal under the alert form', async () => {
    serve();
    api.post.mockRejectedValue(new Error('That line already has an alert.'));
    const { container, unmount } = render(<TrackerTab ticker="AAPL" aiOnline={false} />);
    await flush();
    await act(async () => { chart.props.onAlertLine(7); });
    expect(container.querySelector('.alerts-panel .alert-error').textContent)
      .toBe('That line already has an alert.');
    unmount();
  });

  it('rereads the list when a line moves or goes, since its alert follows', async () => {
    serve();
    const onAlerts = vi.fn();
    const { unmount } = render(
      <TrackerTab ticker="AAPL" aiOnline={false} onAlerts={onAlerts} />);
    await flush();
    api.get.mockResolvedValue({ alerts: ALERTS });
    await act(async () => { chart.props.onDrawingsChanged(); });
    expect(api.get).toHaveBeenCalledWith('/alerts');
    expect(onAlerts).toHaveBeenCalledWith(ALERTS);
    unmount();
  });
});
