/**
 * @vitest-environment jsdom
 *
 * Price alerts on the page side (phase 5.1, 2026-12-13).
 *
 * Pinned: the check runs at once on opening, so a level crossed while the page
 * was closed is reported then, not a minute later; after that it runs only
 * while some alert is armed; a fired alert reaches both the banner list and a
 * desktop notification; and a browser that refuses `new Notification` costs the
 * notification, never the check.
 */
import { act } from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  CHECK_EVERY_MS, alertStatus, clock, firedDetail, firedKey, firedTitle, notify, useAlerts,
} from './alerts';
import { render, flush } from './test-utils';

const { post } = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock('./api', () => ({ post }));

const ARMED = { id: 1, ticker: 'AAPL', level: 210, last_price: 200, waits_for: 'rise',
  triggered_at: null, drawing_id: null };
const FIRED = { ...ARMED, waits_for: null, triggered_at: '2026-12-13T06:03:00+00:00',
  triggered_price: 211.5, triggered_quote_time: Date.UTC(2026, 11, 13, 6, 3) / 1000 };

/** A Notification constructor that records what it was asked to show. */
function fakeNotification(permission = 'granted') {
  const shown = [];
  function Fake(title, options) { shown.push({ title, ...options }); }
  Fake.permission = permission;
  Fake.requestPermission = vi.fn(() => Promise.resolve('granted'));
  globalThis.Notification = Fake;
  return shown;
}

beforeEach(() => {
  post.mockReset();
  delete globalThis.Notification;
});

afterEach(() => {
  vi.useRealTimers();
  delete globalThis.Notification;
});

describe('the words', () => {
  it('gives times in the zone the chart uses', () => {
    expect(clock('2026-12-13T06:03:00+00:00')).toBe('2026-12-13 14:03 GMT+8');
    expect(clock(0)).toBe('1970-01-01 08:00 GMT+8');
    expect(clock(null)).toBeNull();
    expect(clock('not a time')).toBeNull();
  });

  it('says which way a fired alert went, and at what price', () => {
    expect(firedTitle(FIRED)).toBe('AAPL rose to 210');
    expect(firedTitle({ ...FIRED, level: 190, triggered_price: 189 })).toBe('AAPL fell to 190');
    expect(firedDetail(FIRED)).toBe('Last price 211.5, quoted 2026-12-13 14:03 GMT+8');
    expect(firedDetail({ ...FIRED, triggered_quote_time: null })).toBe('Last price 211.5');
  });

  it('says what an armed alert waits for', () => {
    expect(alertStatus(ARMED)).toBe('Waiting for a rise to it · last 200');
    expect(alertStatus({ ...ARMED, waits_for: 'fall' })).toBe('Waiting for a fall to it · last 200');
    expect(alertStatus({ ...ARMED, waits_for: null })).toMatch(/^At the level/);
    expect(alertStatus(FIRED)).toBe('Fired 2026-12-13 14:03 GMT+8 at 211.5');
  });

  it('keys a firing by alert and time, so a re-armed alert that fires again is a new banner', () => {
    expect(firedKey(FIRED)).not.toBe(firedKey({ ...FIRED, triggered_at: '2026-12-14T01:00:00+00:00' }));
  });
});

describe('the desktop notification', () => {
  it('is shown only once the reader has allowed it', () => {
    const shown = fakeNotification('default');
    notify([FIRED]);
    expect(shown).toEqual([]);

    globalThis.Notification.permission = 'granted';
    notify([FIRED]);
    expect(shown).toEqual([expect.objectContaining({
      title: 'Price alert: AAPL rose to 210', tag: 'price-alert-1',
    })]);
  });

  it('costs nothing where the browser refuses to construct one', () => {
    // Chrome on Android throws here and wants a service worker instead.
    function Refusing() { throw new TypeError('Illegal constructor'); }
    Refusing.permission = 'granted';
    globalThis.Notification = Refusing;
    expect(() => notify([FIRED])).not.toThrow();
  });
});

describe('the check', () => {
  function mountHook(enabled = true) {
    const state = { current: null };
    function Harness() {
      state.current = useAlerts(enabled);
      return null;
    }
    const view = render(<Harness />);
    return { state, ...view };
  }
  const minute = () => act(() => { vi.advanceTimersByTime(CHECK_EVERY_MS); });

  it('runs at once, then every minute while an alert is armed', async () => {
    vi.useFakeTimers();
    post.mockResolvedValue({ alerts: [ARMED], fired: [], unavailable: [], checked_at: 'x' });
    const { state, unmount } = mountHook();
    await flush();
    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith('/alerts/check');
    expect(state.current.alerts).toEqual([ARMED]);

    minute();
    await flush();
    expect(post).toHaveBeenCalledTimes(2);
    unmount();
  });

  it('does not ask again while nothing is armed', async () => {
    vi.useFakeTimers();
    post.mockResolvedValue({ alerts: [FIRED], fired: [], unavailable: [] });
    const { unmount } = mountHook();
    await flush();
    minute();
    minute();
    await flush();
    expect(post).toHaveBeenCalledTimes(1);
    unmount();
  });

  it('does not run at all when turned off', async () => {
    vi.useFakeTimers();
    post.mockResolvedValue({ alerts: [ARMED] });
    const { unmount } = mountHook(false);
    await flush();
    minute();
    await flush();
    expect(post).not.toHaveBeenCalled();
    unmount();
  });

  it('keeps a fired alert for the banner, notifies it, and lets it be dismissed', async () => {
    const shown = fakeNotification('granted');
    post.mockResolvedValue({ alerts: [FIRED], fired: [FIRED], unavailable: [] });
    const { state, unmount } = mountHook();
    await flush();
    expect(state.current.fired).toEqual([FIRED]);
    expect(shown).toHaveLength(1);

    act(() => state.current.dismiss(firedKey(FIRED)));
    expect(state.current.fired).toEqual([]);
    unmount();
  });

  it('leaves the list as it was when a check fails', async () => {
    post.mockRejectedValueOnce(new Error('backend down'));
    const { state, unmount } = mountHook();
    await flush();
    expect(state.current.alerts).toEqual([]);
    expect(state.current.checkedAt).toBeNull();
    unmount();
  });
});
