import { useEffect, useMemo, useState } from 'react';
import { get, post, stream } from '../api';
import { num, big } from '../format';
import PriceChart from './PriceChart';
import { DISPLAY_TZ_LABEL } from '../charttime';
import ChatBox from './ChatBox';
import AiOffline from './AiOffline';
import AlertsPanel from './AlertsPanel';
import { msg, t } from '../i18n';
import { said } from '../sentences';

const PERIODS = ['1d', '5d', '1mo', '3mo', '6mo', '1y', '2y', '5y', 'max'];
const NO_ALERTS = [];

// What each key of `unavailable` costs the chart. `news` and `filings` are the
// backend's; `events` is this component's, for the request failing outright.
const MISSING_MARKERS = {
  news: msg('News could not be loaded, so the chart has no news markers'),
  filings: msg('SEC filings could not be loaded, so the chart has no filing markers'),
  events: msg('News and SEC filings could not be loaded, so the chart has no markers'),
};

export default function TrackerTab({
  ticker, aiOnline, saved = [], onTicker,
  // Price alerts: the list and its last check are App's, because the check
  // runs on every tab. Absent, the panel shows an empty list.
  alerts = NO_ALERTS, onAlerts = () => {}, alertsCheckedAt = null, alertsUnavailable = [],
}) {
  const [quote, setQuote] = useState(null);
  const [bars, setBars] = useState([]);
  // interval is chosen by the backend per period (1m for 1d, 1d for 1y, ...).
  // MA/RSI/MACD windows count bars, so it is what says how long they span.
  const [interval, setInterval_] = useState('1d');
  // How many leading bars are lead-in rather than part of the requested range.
  // The chart is given all of them — indicators need the run-up — and opens on
  // the range that was asked for.
  const [warmupBars, setWarmupBars] = useState(0);
  // every datable item (news + SEC filings) for the chart markers; the list
  // below stays headlines-only, which is what "News behind the chart" means
  const [events, setEvents] = useState([]);
  const [filingsSupported, setFilingsSupported] = useState(true);
  // The sources those markers arrived without, each mapped to why. Empty when
  // nothing is missing, which an empty `events` alone cannot say: "this
  // company has no news" and "the news call failed" are both an empty list.
  const [unavailable, setUnavailable] = useState({});
  const [period, setPeriod] = useState('1y');
  const [barsPeriod, setBarsPeriod] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [outlook, setOutlook] = useState(null);
  const [outlookBusy, setOutlookBusy] = useState(false);
  // Shared by the panel's own buttons and the chart's Alert button, so a
  // refusal from either shows in one place, under the form.
  const [alertError, setAlertError] = useState(null);
  // This chart's lines that carry an alert, and whether it waits or has fired.
  // Memoised so the chart's labels repaint when an alert changes, not on every
  // render of this tab.
  const alertLines = useMemo(() => new Map(alerts
    .filter((a) => a.ticker === (ticker ?? '').toUpperCase() && a.drawing_id != null)
    .map((a) => [a.drawing_id, a.triggered_at ? 'fired' : 'armed'])), [alerts, ticker]);
  // The quote's next earnings date, for the chart to mark. Memoised so the
  // chart's placement is worked out again only when a new quote arrives.
  const earnings = useMemo(() => (quote?.earnings_date ? {
    start: quote.earnings_date,
    end: quote.earnings_date_end,
    estimated: quote.earnings_date_estimated,
  } : null), [quote]);

  useEffect(() => {
    if (!ticker) return;
    setLoading(true);
    setError(null);
    setOutlook(null);
    Promise.all([
      get(`/stock/${ticker}/quote`),
      get(`/stock/${ticker}/history?period=${period}`),
      // Caught on its own. Markers and headlines are enrichment, and the quote
      // and the bars do not depend on them. Until 2026-12-11 a failure here
      // rejected the whole Promise.all, so a news outage replaced the tab —
      // quote, chart and all — with one error line: measured that day, live,
      // on every ticker. `events` is this component's key, not the backend's.
      get(`/stock/${ticker}/events`).catch((err) => ({
        events: [], unavailable: { events: err.message },
      })),
    ])
      .then(([q, h, e]) => {
        setQuote(q);
        // guarded: a backend older than the page returns a bare array here,
        // and an undefined `bars` throws inside the chart's render
        setBars(h.bars ?? []);
        // The period these bars are *of*, which trails `period` by the length
        // of this fetch. `period` above changed the instant the button was
        // pressed; until this line runs the chart is holding the previous
        // window's bars, and anything that reasons about how wide the window is
        // has to read this one or it will be a period ahead of the data.
        setBarsPeriod(period);
        setInterval_(h.interval ?? '1d');
        // absent on a backend older than the page, which is the same guard the
        // line above needs and means the same thing: no lead-in, fit everything
        setWarmupBars(h.warmup_bars ?? 0);
        setEvents(e.events ?? []);
        // both absent from a failed request, and the second from a backend
        // older than the page: say nothing rather than something untrue
        setFilingsSupported(e.filings_supported ?? true);
        setUnavailable(e.unavailable ?? {});
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [ticker, period]);

  /** An alert on a horizontal line the reader selected on the chart. */
  function alertOnLine(drawingId) {
    post('/alerts', { ticker, drawing_id: drawingId })
      .then((r) => { onAlerts(r.alerts ?? []); setAlertError(null); })
      .catch((e) => setAlertError(e.message));
  }

  /** A line moved or deleted moves or deletes its alert, so the list is reread. */
  function refreshAlerts() {
    get('/alerts').then((r) => onAlerts(r.alerts ?? [])).catch(() => {});
  }

  async function generateOutlook() {
    setOutlookBusy(true);
    setOutlook('');
    try {
      await stream(`/ai/predict/${ticker}`, {}, (e) => {
        if (e.error) setOutlook(`⚠ ${said(e.message)}`);
        else setOutlook((prev) => (prev ?? '') + e.delta);
      });
    } catch (e) {
      setOutlook(`⚠ ${said(e.message)}`);
    } finally {
      setOutlookBusy(false);
    }
  }

  if (!ticker) return <div className="empty-state">{t('Enter a ticker above to start tracking.')}</div>;
  if (error) return <div className="error-banner">{said(error)}</div>;

  const change = quote && quote.previous_close ? quote.price - quote.previous_close : null;
  const changePct = change !== null ? (change / quote.previous_close) * 100 : null;
  // filings are chart markers, not headlines — this panel keeps its meaning
  const headlines = events.filter((n) => n.category === 'company' || n.category === 'macro');
  const newsFailed = Boolean(unavailable.news || unavailable.events);

  return (
    <div className="tracker-grid">
      <div className="tracker-main">
        {quote && (
          <div className="quote-strip panel">
            <div className="quote-name">
              <span className="quote-ticker">{quote.ticker}</span>
              <span className="quote-long">{quote.name} · {quote.exchange}</span>
            </div>
            <div className="quote-price">
              {num(quote.price)} <span className="quote-ccy">{quote.currency}</span>
              {change !== null && (
                <span className={`quote-change ${change >= 0 ? 'up' : 'down'}`}>
                  {change >= 0 ? '+' : ''}
                  {num(change)} ({changePct.toFixed(2)}%)
                </span>
              )}
            </div>
            <div className="quote-stats">
              <span>{t('Mkt cap')} {big(quote.market_cap)}</span>
              <span>{t('P/E')} {num(quote.pe_trailing, 1)}</span>
              <span>{t('52w')} {num(quote.fifty_two_week_low)}-{num(quote.fifty_two_week_high)}</span>
            </div>
          </div>
        )}

        <div className="panel">
          <div className="panel-title">
            {t('Price history')}
            <span className="period-picker">
              {PERIODS.map((p) => (
                <button
                  key={p}
                  className={p === period ? 'active' : ''}
                  onClick={() => setPeriod(p)}
                >
                  {p}
                </button>
              ))}
            </span>
          </div>
          {/* Its own slot ahead of the chart's, so appearing or clearing moves the
              chart down or up and never remounts it — see the comment below. */}
          {Object.entries(unavailable).map(([source, why]) => (
            <div key={source} className="notice-banner events-unavailable">
              {MISSING_MARKERS[source]
                ? t(MISSING_MARKERS[source]) : t('{source} could not be loaded', { source })}. {said(why)}
            </div>
          ))}
          {/* Swapped for the placeholder only when there is nothing to show yet.
              A reload with bars already on screen keeps the chart mounted and
              marks it busy instead — the panel is the fullscreen element, so
              unmounting it removes it from the document and the browser leaves
              full screen. Measured 2026-08-20: one click on a period button
              while full screen and `.chart-panel` was gone from the DOM. */}
          {loading && !bars.length ? (
            <div className="empty-state loading">{t('Loading…')}</div>
          ) : (
            <PriceChart
              bars={bars}
              events={events}
              filingsSupported={filingsSupported}
              interval={interval}
              ticker={ticker}
              warmupBars={warmupBars}
              loading={loading}
              periods={PERIODS}
              period={period}
              barsPeriod={barsPeriod}
              onPeriod={setPeriod}
              saved={saved}
              onTicker={onTicker}
              alertLines={alertLines}
              onAlertLine={alertOnLine}
              onDrawingsChanged={refreshAlerts}
              earnings={earnings}
            />
          )}
          <div className="chart-note">
            {t('{n} bars at {interval}', {
              n: (bars.length - warmupBars).toLocaleString(), interval,
            })}
            {warmupBars > 0
              ? ` ${t('(+{n} before it, so MA50 reaches the left edge — pan left to see them)', { n: warmupBars })}`
              : ''} · {t('times in {zone}', { zone: DISPLAY_TZ_LABEL })}
            {interval.endsWith('m') || interval.endsWith('h')
              ? ` ${t('(a US session runs 21:30-04:00 and so spans two dates)')}`
              : ''}{' '}
            {/* Kept in step with the gesture. This said "scroll to zoom" until
                2026-08-20, when the wheel became a pan — a caption describing
                the opposite of what the chart does is worse than none. */}
            {t('· scroll to pan · ctrl+scroll to zoom · drag to pan · double-click to fit '
              + '· hover a dot to preview, click to open its stories')}
          </div>
        </div>

        <AlertsPanel
          ticker={ticker}
          price={quote?.price}
          alerts={alerts}
          onAlerts={onAlerts}
          checkedAt={alertsCheckedAt}
          unavailable={alertsUnavailable}
          onTicker={onTicker}
          error={alertError}
          onError={setAlertError}
        />

        <div className="panel">
          <div className="panel-title">{t('News behind the chart')}</div>
          {newsFailed ? (
            <div className="chart-note">{t('News could not be loaded.')}</div>
          ) : headlines.length === 0 ? (
            <div className="chart-note">{t('No news available for this ticker.')}</div>
          ) : (
            <div className="news-list">
              {headlines.map((n, i) => (
                <a key={i} href={n.url} target="_blank" rel="noreferrer" className="news-row">
                  <span className="news-row-date">{n.date}</span>
                  <span className={`news-tag ${n.category}`}>
                    {n.category === 'macro' ? t('MACRO') : t('COMPANY')}
                  </span>
                  <span className="news-row-title">{said(n.title)}</span>
                  <span className="news-row-pub">{n.publisher}</span>
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-title">
            {t('AI outlook (past · present · future)')}
            <button className="primary" onClick={generateOutlook} disabled={outlookBusy || !aiOnline}>
              {outlookBusy ? t('Analyzing…') : t('Generate')}
            </button>
          </div>
          {!aiOnline && (
            <AiOffline />
          )}
          {outlook !== null && (
            <div className="outlook-text">
              {outlook || (outlookBusy && t('Analyzing…'))}
              {outlookBusy && outlook && <span className="debate-cursor" />}
            </div>
          )}
        </div>
      </div>

      <ChatBox ticker={ticker} aiOnline={aiOnline} />
    </div>
  );
}
