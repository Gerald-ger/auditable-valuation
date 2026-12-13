/**
 * Price alerts on the page side (phase 5.1, 2026-12-13): the check every 60
 * seconds, the desktop notification, and the words for each alert.
 *
 * The backend decides when an alert fires (backend/alerts.py); the page only
 * asks. Asking is all that makes alerts work, so they work only while a page
 * is open — the panel says so, with what it costs.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { post } from './api';
import { num } from './format';
import { DISPLAY_TZ_OFFSET_S, DISPLAY_TZ_LABEL } from './charttime';
import { t } from './i18n';

// The backend reads prices through a 60-second cache, so checking more often
// would read the same price again. Chrome also holds a page that has been in
// the background for five minutes to timers of about once a minute, so this is
// the one rate that holds whether the tab is in front or not.
export const CHECK_EVERY_MS = 60_000;

/** "2026-12-13 14:03 GMT+8": the zone the chart shows, for epoch seconds or an ISO time. */
export function clock(at) {
  if (at == null) return null;
  const seconds = typeof at === 'number' ? at : Date.parse(at) / 1000;
  if (!Number.isFinite(seconds)) return null;
  const shifted = new Date((seconds + DISPLAY_TZ_OFFSET_S) * 1000).toISOString();
  return `${shifted.slice(0, 10)} ${shifted.slice(11, 16)} ${DISPLAY_TZ_LABEL}`;
}

/** "AAPL rose to 210.00", for a fired alert. */
export function firedTitle(a) {
  const parts = { ticker: a.ticker, level: num(a.level) };
  return a.triggered_price >= a.level
    ? t('{ticker} rose to {level}', parts) : t('{ticker} fell to {level}', parts);
}

/** The price that fired it, and the vendor's own time on that price when it gave one. */
export function firedDetail(a) {
  const parts = { price: num(a.triggered_price), time: clock(a.triggered_quote_time) };
  return parts.time ? t('Last price {price}, quoted {time}', parts) : t('Last price {price}', parts);
}

/** What an alert in the list is doing now. */
export function alertStatus(a) {
  if (a.triggered_at) {
    return t('Fired {time} at {price}', { time: clock(a.triggered_at), price: num(a.triggered_price) });
  }
  const last = { price: num(a.last_price) };
  if (a.waits_for === 'rise') return t('Waiting for a rise to it · last {price}', last);
  if (a.waits_for === 'fall') return t('Waiting for a fall to it · last {price}', last);
  return t('At the level at the last check · last {price}', last);
}

/**
 * A desktop notification per fired alert, when the reader has allowed them.
 * Wrapped because Chrome on Android refuses `new Notification` outright and
 * shows one only through a service worker, which this app does not have; the
 * banner at the top of the page still shows the alert.
 */
export function notify(fired) {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  for (const a of fired) {
    try {
      new Notification(t('Price alert: {what}', { what: firedTitle(a) }), {
        body: firedDetail(a), tag: `price-alert-${a.id}`,
      });
    } catch {
      // the banner carries it
    }
  }
}

/**
 * The alert list, kept current by a check every CHECK_EVERY_MS while `enabled`.
 *
 * The first check runs at once rather than a minute in, so a level the price
 * crossed while the page was closed fires as soon as it is opened. After that
 * a check runs only while some alert is armed: with none, there is nothing for
 * it to do.
 */
export function useAlerts(enabled) {
  const [alerts, setAlerts] = useState([]);
  // Fired since the page opened, newest first: the banners at the top.
  const [fired, setFired] = useState([]);
  const [checkedAt, setCheckedAt] = useState(null);
  const [unavailable, setUnavailable] = useState([]);
  const armed = useRef(0);
  armed.current = alerts.filter((a) => !a.triggered_at).length;

  const check = useCallback(() => post('/alerts/check')
    .then((r) => {
      setAlerts(r.alerts ?? []);
      setCheckedAt(r.checked_at ?? null);
      setUnavailable(r.unavailable ?? []);
      if (r.fired?.length) {
        setFired((cur) => [...r.fired, ...cur]);
        notify(r.fired);
      }
    })
    // A failed check changes nothing and the next one tries again. The time of
    // the last good one stays on the panel, which is what shows it has stopped.
    .catch(() => {}), []);

  useEffect(() => {
    if (!enabled) return undefined;
    check();
    const id = setInterval(() => { if (armed.current > 0) check(); }, CHECK_EVERY_MS);
    return () => clearInterval(id);
  }, [enabled, check]);

  const dismiss = useCallback((key) => {
    setFired((cur) => cur.filter((a) => firedKey(a) !== key));
  }, []);

  return { alerts, setAlerts, fired, dismiss, checkedAt, unavailable };
}

/** One banner per firing: the same alert re-armed and fired again is a second one. */
export const firedKey = (a) => `${a.id}@${a.triggered_at}`;
