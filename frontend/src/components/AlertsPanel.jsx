import { useState } from 'react';
import { post, del } from '../api';
import { num } from '../format';
import { alertStatus, clock, firedDetail, firedKey, firedTitle } from '../alerts';

/**
 * Price alerts, on the Tracker under the chart (phase 5.1, 2026-12-13).
 *
 * Every alert is listed here, this ticker's first, because the check covers
 * all of them whichever ticker is open. An alert is set by typing a level, or
 * on the chart by selecting a horizontal line and pressing Alert; either way
 * the backend reads the price now, and that decides whether it waits for a
 * rise or a fall.
 */
export default function AlertsPanel({
  ticker, price, alerts, onAlerts, checkedAt, unavailable = [], onTicker, error, onError,
}) {
  const [level, setLevel] = useState('');
  const [busy, setBusy] = useState(false);
  const here = ticker?.toUpperCase();
  const value = Number(level);
  const usable = level.trim() !== '' && Number.isFinite(value) && value > 0;
  const ordered = [
    ...alerts.filter((a) => a.ticker === here),
    ...alerts.filter((a) => a.ticker !== here),
  ];

  function send(request) {
    setBusy(true);
    return request
      .then((r) => { onAlerts(r.alerts ?? []); onError(null); return true; })
      .catch((e) => { onError(e.message); return false; })
      .finally(() => setBusy(false));
  }

  function submit(e) {
    e.preventDefault();
    if (!usable) return;
    send(post('/alerts', { ticker: here, level: value })).then((ok) => { if (ok) setLevel(''); });
  }

  return (
    <div className="panel alerts-panel">
      <div className="panel-title">
        Price alerts
        <NotificationSwitch />
      </div>
      <form className="alert-form" onSubmit={submit}>
        <label htmlFor="alert-level">Alert when {here} reaches</label>
        <input
          id="alert-level"
          type="number"
          inputMode="decimal"
          min="0"
          step="any"
          value={level}
          placeholder={price != null ? num(price) : 'price'}
          onChange={(e) => setLevel(e.target.value)}
        />
        <button type="submit" className="primary" disabled={!usable || busy}>Set alert</button>
        <span className="chart-note">
          or select a horizontal line on the chart and press <b>Alert</b>.
        </span>
      </form>
      {error && <div className="error-banner alert-error">{error}</div>}
      {ordered.length === 0 ? (
        <div className="chart-note">No alerts set.</div>
      ) : (
        <ul className="alert-list">
          {ordered.map((a) => (
            <li key={a.id} className={`alert-row${a.triggered_at ? ' fired' : ''}`}>
              <span className="alert-ticker">
                {a.ticker === here ? (
                  a.ticker
                ) : (
                  <button type="button" className="link-button" onClick={() => onTicker?.(a.ticker)}>
                    {a.ticker}
                  </button>
                )}
              </span>
              <span className="alert-level figure-cell">{num(a.level)}</span>
              <span className="alert-status">
                {alertStatus(a)}
                {a.drawing_id != null && <span className="alert-source"> · your line</span>}
              </span>
              <span className="alert-actions">
                {a.triggered_at && (
                  <button type="button" className="seg" disabled={busy}
                    onClick={() => send(post(`/alerts/${a.id}/rearm`))}>
                    Re-arm
                  </button>
                )}
                <button type="button" className="seg" disabled={busy}
                  onClick={() => send(del(`/alerts/${a.id}`))}>
                  Delete
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="chart-note">
        Checked every 60 seconds while this page is open, against the quote the
        Tracker shows, which Yahoo delays for some exchanges (0700.HK by 15
        minutes). A price that reaches a level and turns back between two checks
        is missed. Nothing is checked while the page is closed; a level the price
        crossed and stayed beyond fires at the first check after it reopens. An
        alert fires once, then waits to be re-armed.
        {checkedAt && ` Last checked ${clock(checkedAt)}.`}
        {unavailable.length > 0 && ` No price could be read for ${unavailable.join(', ')} at that check.`}
      </div>
    </div>
  );
}

/**
 * Desktop notifications are the browser's to grant, and only on a click, so
 * this is a button until the reader has answered. Alerts show at the top of the
 * page whatever the answer.
 */
function NotificationSwitch() {
  const [permission, setPermission] = useState(
    () => (typeof Notification === 'undefined' ? 'unsupported' : Notification.permission));
  if (permission === 'granted') {
    return <span className="chart-note">Desktop notifications on</span>;
  }
  if (permission === 'denied') {
    return (
      <span className="chart-note">
        Desktop notifications are blocked for this site; alerts still show at the top of the page
      </span>
    );
  }
  if (permission === 'unsupported') {
    return (
      <span className="chart-note">
        This browser cannot show desktop notifications; alerts show at the top of the page
      </span>
    );
  }
  return (
    <button
      type="button"
      className="seg"
      onClick={() => Promise.resolve(Notification.requestPermission())
        .then(setPermission).catch(() => {})}
    >
      Turn on desktop notifications
    </button>
  );
}

/** One banner per alert fired since the page opened, on every tab. */
export function FiredAlerts({ fired, onDismiss, onOpen }) {
  return fired.map((a) => (
    <div key={firedKey(a)} className="notice-banner alert-fired" role="status">
      <b>Price alert: {firedTitle(a)}.</b> {firedDetail(a)}.{' '}
      <span className="alert-fired-actions">
        <button type="button" className="seg" onClick={() => onOpen(a.ticker)}>
          Open {a.ticker}
        </button>
        <button type="button" className="seg" onClick={() => onDismiss(firedKey(a))}>
          Dismiss
        </button>
      </span>
    </div>
  ));
}
