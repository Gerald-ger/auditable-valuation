/**
 * @vitest-environment jsdom
 *
 * The technical screen on the Portfolio tab (phase 5.2, 2026-12-13).
 *
 * Pinned: each ticker is read through the request the 1y chart makes; no more
 * than four are read at once; the conditions filter the table together, and a
 * row still being read or that failed is not counted as meeting any; the same
 * list reloaded is not read again; a click opens the chart; and demo mode, which
 * has no daily bars, says so rather than reading anything.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import TechnicalScreen from './TechnicalScreen';
import { render, click, flush } from '../test-utils';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('../api', () => ({ get }));

const day = (i) => new Date(Date.UTC(2026, 0, 1) + i * 86400000).toISOString().slice(0, 10);
/** 80 bars rising a point a day: RSI 100, MA20 above MA50 and never crossed. */
const RISING = Array.from({ length: 80 }, (_, i) => ({
  time: day(i), open: 100 + i, high: 100 + i, low: 100 + i, close: 100 + i,
  volume: i === 79 ? 3000 : 1000,
}));
/** 80 bars falling a point a day: RSI 0. */
const FALLING = RISING.map((b, i) => ({ ...b, close: 300 - i, volume: 1000 }));

const ROWS = [
  { ticker: 'AAPL', from_52w_high_pct: -3.2, fifty_two_week_high: 360.83 },
  { ticker: '0005.HK', from_52w_high_pct: -27.3, fifty_two_week_high: 169.7 },
];

function serve(byTicker) {
  get.mockImplementation((url) => {
    const t = url.split('/')[2];
    const bars = byTicker[t];
    return bars instanceof Error ? Promise.reject(bars) : Promise.resolve({ bars, warmup_bars: 0 });
  });
}

const rowFor = (container, ticker) => [...container.querySelectorAll('tbody tr')]
  .find((tr) => tr.querySelector('td').textContent === ticker);
const chip = (container, start) => [...container.querySelectorAll('.screen-filters button')]
  .find((b) => b.textContent.startsWith(start));

beforeEach(() => {
  get.mockReset();
});

describe('reading', () => {
  it('reads each ticker through the request the 1y chart makes', async () => {
    serve({ AAPL: RISING, '0005.HK': FALLING });
    const { container, unmount } = render(<TechnicalScreen rows={ROWS} />);
    await flush();
    expect(get.mock.calls.map(([u]) => u).sort()).toEqual([
      '/stock/0005.HK/history?period=1y', '/stock/AAPL/history?period=1y',
    ]);
    const aapl = rowFor(container, 'AAPL').textContent;
    expect(aapl).toContain('179');           // the last close
    expect(aapl).toContain('100.00');        // RSI, every day a gain, as the chart prints it
    expect(aapl).toContain('MA20 above, no cross in the last year');
    expect(aapl).toContain('-3.2%');
    expect(aapl).toContain('3.00×');
    expect(container.querySelector('.panel-title').textContent).toContain('2 read');
    unmount();
  });

  it('reads no more than four at once', async () => {
    const waiting = [];
    let open = 0;
    let most = 0;
    get.mockImplementation(() => {
      open += 1;
      most = Math.max(most, open);
      return new Promise((resolve) => waiting.push(() => { open -= 1; resolve({ bars: RISING }); }));
    });
    const rows = ['A', 'B', 'C', 'D', 'E', 'F'].map((ticker) => ({ ticker }));
    const { container, unmount } = render(<TechnicalScreen rows={rows} />);
    await flush();
    expect(most).toBe(4);
    expect(container.querySelector('.panel-title').textContent).toContain('Reading 6 of 6');
    while (waiting.length) {
      waiting.shift()();
      await flush();
    }
    expect(get).toHaveBeenCalledTimes(6);
    expect(most).toBe(4);
    unmount();
  });

  it('says which chart could not be read and goes on with the rest', async () => {
    serve({ AAPL: RISING, '0005.HK': new Error('No price history') });
    const { container, unmount } = render(<TechnicalScreen rows={ROWS} />);
    await flush();
    expect(rowFor(container, '0005.HK').textContent).toContain('Chart unavailable: No price history');
    expect(rowFor(container, 'AAPL').textContent).toContain('100.00');
    unmount();
  });

  it('does not read the same list again when the portfolio reloads', async () => {
    serve({ AAPL: RISING, '0005.HK': FALLING });
    const { rerender, unmount } = render(<TechnicalScreen rows={ROWS} />);
    await flush();
    rerender(<TechnicalScreen rows={ROWS.map((r) => ({ ...r }))} />);
    await flush();
    expect(get).toHaveBeenCalledTimes(2);
    unmount();
  });

  it('reads nothing in demo mode and says why', async () => {
    const { container, unmount } = render(<TechnicalScreen rows={ROWS} demo />);
    await flush();
    expect(get).not.toHaveBeenCalled();
    expect(container.textContent).toContain('weekly closes only');
    unmount();
  });
});

describe('the conditions', () => {
  it('count the rows that meet each, and mark the figure that does', async () => {
    serve({ AAPL: RISING, '0005.HK': FALLING });
    const { container, unmount } = render(<TechnicalScreen rows={ROWS} />);
    await flush();
    expect(chip(container, 'RSI ≥ 70').textContent).toBe('RSI ≥ 70 1');
    expect(chip(container, 'RSI ≤ 30').textContent).toBe('RSI ≤ 30 1');
    expect(chip(container, 'Within 5%').textContent).toContain('1');
    const marked = [...rowFor(container, 'AAPL').querySelectorAll('.screen-hit')].map((s) => s.textContent);
    expect(marked).toEqual(['-3.2%', '100.00', '3.00×']);
    unmount();
  });

  it('filter the table together, and say how many are left', async () => {
    serve({ AAPL: RISING, '0005.HK': FALLING });
    const { container, unmount } = render(<TechnicalScreen rows={ROWS} />);
    await flush();
    click(chip(container, 'RSI ≥ 70'));
    expect([...container.querySelectorAll('tbody tr')]).toHaveLength(1);
    expect(container.textContent).toContain('1 of 2 meet every condition selected.');

    click(chip(container, 'RSI ≤ 30'));   // both at once: nothing is both
    expect(container.querySelectorAll('tbody tr')).toHaveLength(0);

    click(chip(container, 'RSI ≥ 70'));
    click(chip(container, 'RSI ≤ 30'));
    expect(container.querySelectorAll('tbody tr')).toHaveLength(2);
    unmount();
  });

  it('count a row still being read only on the figure it already has', async () => {
    // The 52-week distance comes with the portfolio row; everything else waits
    // for the chart, and a row cannot meet a condition it has no figure for.
    get.mockImplementation(() => new Promise(() => {}));
    const { container, unmount } = render(<TechnicalScreen rows={ROWS} />);
    await flush();
    expect(chip(container, 'RSI ≥ 70').textContent).toBe('RSI ≥ 70 0');
    click(chip(container, 'Within 5%'));
    const [row] = container.querySelectorAll('tbody tr');
    expect(container.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(row.textContent).toContain('-3.2%');
    expect(row.textContent).toContain('Reading the chart…');
    unmount();
  });
});

it('opens a ticker on its chart', async () => {
  serve({ AAPL: RISING, '0005.HK': FALLING });
  const onChart = vi.fn();
  const { container, unmount } = render(<TechnicalScreen rows={ROWS} onChart={onChart} />);
  await flush();
  click(rowFor(container, '0005.HK').querySelector('td'));
  expect(onChart).toHaveBeenCalledWith('0005.HK');
  unmount();
});
