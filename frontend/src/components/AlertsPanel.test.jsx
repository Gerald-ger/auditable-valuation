/**
 * @vitest-environment jsdom
 *
 * The price alerts panel and the banner a fired alert raises (phase 5.1,
 * 2026-12-13).
 *
 * Pinned: this ticker's alerts are listed first and another ticker's opens it;
 * a typed level is sent with the ticker and the list that comes back replaces
 * the one shown; a refusal is reported rather than swallowed; Re-arm is offered
 * only on an alert that has fired; and desktop notifications are asked for
 * only by a click, since a browser grants them on no other terms.
 */
import { act } from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import AlertsPanel, { FiredAlerts } from './AlertsPanel';
import { render, click, flush } from '../test-utils';

const { post, del } = vi.hoisted(() => ({ post: vi.fn(), del: vi.fn() }));
vi.mock('../api', () => ({ post, del }));

const AAPL = { id: 1, ticker: 'AAPL', level: 210, last_price: 200, waits_for: 'rise',
  triggered_at: null, drawing_id: 7 };
const MSFT = { id: 2, ticker: 'MSFT', level: 380, last_price: 400, waits_for: 'fall',
  triggered_at: null, drawing_id: null };
const FIRED = { id: 5, ticker: 'AAPL', level: 190, last_price: 189, waits_for: null,
  triggered_at: '2026-12-13T06:03:00+00:00', triggered_price: 189, triggered_quote_time: null,
  drawing_id: null };

function mount(props = {}) {
  const onAlerts = vi.fn();
  const onError = vi.fn();
  const onTicker = vi.fn();
  const view = render(
    <AlertsPanel ticker="aapl" price={200} alerts={[MSFT, AAPL, FIRED]}
      onAlerts={onAlerts} onError={onError} onTicker={onTicker} error={null} {...props} />);
  return { ...view, onAlerts, onError, onTicker };
}

const buttonIn = (node, text) =>
  [...node.querySelectorAll('button')].find((b) => b.textContent.trim() === text);

function type(input, value) {
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  act(() => {
    set.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

beforeEach(() => {
  post.mockReset();
  del.mockReset();
  delete globalThis.Notification;
});

afterEach(() => {
  delete globalThis.Notification;
});

describe('the list', () => {
  it('puts this ticker first and opens another from its name', () => {
    const { container, onTicker, unmount } = mount();
    const rows = [...container.querySelectorAll('.alert-row')];
    expect(rows.map((r) => r.querySelector('.alert-ticker').textContent))
      .toEqual(['AAPL', 'AAPL', 'MSFT']);
    click(rows[2].querySelector('.alert-ticker button'));
    expect(onTicker).toHaveBeenCalledWith('MSFT');
    unmount();
  });

  it('says what each one waits for, and which came from a line', () => {
    const { container, unmount } = mount();
    const [line] = container.querySelectorAll('.alert-row');
    expect(line.textContent).toContain('Waiting for a rise to it · last 200');
    expect(line.textContent).toContain('your line');
    unmount();
  });

  it('offers Re-arm only on an alert that has fired', async () => {
    post.mockResolvedValue({ alerts: [] });
    const { container, onAlerts, unmount } = mount();
    const rows = [...container.querySelectorAll('.alert-row')];
    expect(rows.filter((r) => buttonIn(r, 'Re-arm'))).toHaveLength(1);
    expect(rows[1].classList.contains('fired')).toBe(true);

    click(buttonIn(rows[1], 'Re-arm'));
    await flush();
    expect(post).toHaveBeenCalledWith('/alerts/5/rearm');
    expect(onAlerts).toHaveBeenCalledWith([]);
    unmount();
  });

  it('deletes through the API and shows the list that comes back', async () => {
    del.mockResolvedValue({ alerts: [AAPL] });
    const { container, onAlerts, unmount } = mount();
    click(buttonIn(container.querySelectorAll('.alert-row')[2], 'Delete'));
    await flush();
    expect(del).toHaveBeenCalledWith('/alerts/2');
    expect(onAlerts).toHaveBeenCalledWith([AAPL]);
    unmount();
  });

  it('says so when there are none', () => {
    const { container, unmount } = mount({ alerts: [] });
    expect(container.textContent).toContain('No alerts set.');
    unmount();
  });
});

describe('setting one', () => {
  it('sends the typed level with this ticker, then clears the box', async () => {
    post.mockResolvedValue({ alerts: [AAPL] });
    const { container, onAlerts, onError, unmount } = mount();
    const input = container.querySelector('#alert-level');
    expect(input.placeholder).toBe('200');
    expect(buttonIn(container, 'Set alert').disabled).toBe(true);

    type(input, '215.5');
    click(buttonIn(container, 'Set alert'));
    await flush();
    expect(post).toHaveBeenCalledWith('/alerts', { ticker: 'AAPL', level: 215.5 });
    expect(onAlerts).toHaveBeenCalledWith([AAPL]);
    expect(onError).toHaveBeenCalledWith(null);
    expect(input.value).toBe('');
    unmount();
  });

  it('will not send a level that is not a positive price', () => {
    const { container, unmount } = mount();
    type(container.querySelector('#alert-level'), '0');
    expect(buttonIn(container, 'Set alert').disabled).toBe(true);
    unmount();
  });

  it('reports a refusal and keeps what was typed', async () => {
    post.mockRejectedValue(new Error('AAPL is at 200 now, so an alert there has nothing to wait for.'));
    const { container, onError, onAlerts, unmount } = mount();
    const input = container.querySelector('#alert-level');
    type(input, '200');
    click(buttonIn(container, 'Set alert'));
    await flush();
    expect(onError).toHaveBeenCalledWith(expect.stringContaining('nothing to wait for'));
    expect(onAlerts).not.toHaveBeenCalled();
    expect(input.value).toBe('200');
    unmount();
  });

  it('shows the error it is given', () => {
    const { container, unmount } = mount({ error: 'That line already has an alert.' });
    expect(container.querySelector('.alert-error').textContent).toBe('That line already has an alert.');
    unmount();
  });

  it('says when it last checked and which prices it could not read', () => {
    const { container, unmount } = mount({
      checkedAt: '2026-12-13T06:03:00+00:00', unavailable: ['MSFT'],
    });
    expect(container.textContent).toContain('Last checked 2026-12-13 14:03 GMT+8.');
    expect(container.textContent).toContain('No price could be read for MSFT');
    unmount();
  });
});

describe('desktop notifications', () => {
  it('are asked for by a click, and then say they are on', async () => {
    globalThis.Notification = { permission: 'default',
      requestPermission: vi.fn(() => Promise.resolve('granted')) };
    const { container, unmount } = mount();
    click(buttonIn(container, 'Turn on desktop notifications'));
    await flush();
    expect(globalThis.Notification.requestPermission).toHaveBeenCalledTimes(1);
    expect(container.textContent).toContain('Desktop notifications on');
    unmount();
  });

  it('say where alerts go when the browser has none, or they are blocked', () => {
    let view = mount();
    expect(view.container.textContent).toContain('cannot show desktop notifications');
    view.unmount();

    globalThis.Notification = { permission: 'denied' };
    view = mount();
    expect(view.container.textContent).toContain('blocked for this site');
    view.unmount();
  });
});

describe('the banner', () => {
  it('names the alert and the price, and opens or dismisses it', () => {
    const onOpen = vi.fn();
    const onDismiss = vi.fn();
    const { container, unmount } = render(
      <FiredAlerts fired={[FIRED]} onOpen={onOpen} onDismiss={onDismiss} />);
    const banner = container.querySelector('.alert-fired');
    expect(banner.textContent).toContain('Price alert: AAPL fell to 190.');
    expect(banner.textContent).toContain('Last price 189');

    click(buttonIn(banner, 'Open AAPL'));
    expect(onOpen).toHaveBeenCalledWith('AAPL');
    click(buttonIn(banner, 'Dismiss'));
    expect(onDismiss).toHaveBeenCalledWith('5@2026-12-13T06:03:00+00:00');
    unmount();
  });
});
