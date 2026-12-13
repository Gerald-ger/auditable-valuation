import { useState } from 'react';
import { post } from '../api';
import { PILLARS, profileName, scoreColor, TIER_COLORS } from '../format';
import { msg, rich, t } from '../i18n';
import UNIVERSES from '../universes.json';

/**
 * Index presets (phase 4.1, 2026-12-12). Each list is its tickers, the date it
 * was read and its source, because an index changes at its reviews and a list
 * without a date looks current long after it is not. Refreshed by `python -m
 * backend.universes`, never at runtime.
 */
const PRESETS = Object.entries(UNIVERSES).map(([key, u]) => ({ key, ...u }));

// Short heads for the pillar columns, which thirteen columns leave no more room for.
const PILLAR_HEADS = {
  valuation: msg('VAL'), quality: msg('QUA'), health: msg('HEA'), growth: msg('GRO'), momentum: msg('MOM'),
};
// The backend's three words for how much of a card could be computed.
const CONFIDENCE = { HIGH: msg('HIGH'), MEDIUM: msg('MEDIUM'), LOW: msg('LOW') };

/**
 * Rank many companies with the same deterministic engine that scores one.
 *
 * The scoring engine could already produce a 0-100 number per company, but
 * there was no way to point it at a list — so you had to know the answer
 * (which ticker to type) before asking the question.
 *
 * Ranking is grouped by classification and never crosses one. Two composites
 * from different profiles are not the same measurement — different metric sets,
 * different pillar weights, different anchor curves for some shared metrics —
 * so one sorted list asserted a comparison the engine never computed. See the
 * docstring on `score_batch` in main.py for the measurement that settled it.
 */
export default function ScreenerTab({ onPick }) {
  const [input, setInput] = useState('AAPL, MSFT, GOOGL, NVDA, JPM, XOM, 0700.HK');
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  // The preset the box currently holds, unedited. Typing in the box clears it,
  // so the provenance line never describes a list that has since been changed.
  const [loaded, setLoaded] = useState(null);
  const preset = PRESETS.find((p) => p.key === loaded);

  async function run() {
    const tickers = input
      .split(/[\s,]+/)
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
    if (!tickers.length) return;
    setBusy(true);
    setError(null);
    setData(null);
    try {
      setData(await post('/score/batch', { tickers }));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="panel">
        <div className="panel-title">{t('Screener: score and rank a list')}</div>
        {/* Loading a list fills the box and stops there: a 95-name run takes over
            a minute on a cold cache, and it should start when asked, not on a
            click meant only to look at the list. */}
        <div className="screener-presets">
          <span className="chart-note">{t('Load an index:')}</span>
          {PRESETS.map((p) => (
            <button
              key={p.key}
              onClick={() => {
                setInput(p.members.join(', '));
                setLoaded(p.key);
              }}
            >
              {t(p.label)} · {p.members.length}
            </button>
          ))}
        </div>
        {preset && (
          <div className="chart-note screener-provenance">
            {rich('{n} members as of {date}, from <a>{source}</a>. An index changes at its '
              + 'reviews; this list changes only when it is refreshed.', {
              n: preset.members.length,
              date: preset.as_of,
              source: t(preset.source),
              a: (label) => (
                <a href={preset.source_url} target="_blank" rel="noreferrer">{label}</a>
              ),
            })}
          </div>
        )}
        <textarea
          className="screener-input"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setLoaded(null);
          }}
          placeholder={t('Tickers separated by commas or spaces, e.g. AAPL, MSFT, 0700.HK')}
          rows={3}
        />
        <div className="screener-actions">
          <button className="primary" onClick={run} disabled={busy}>
            {busy ? t('Scoring…') : t('Score all')}
          </button>
          <span className="chart-note">
            {t('Max 100 tickers. Each is fetched, scored and stored to history. A first run on a '
              + 'cold cache took 22 seconds for the Dow 30 and 80 for the 95 Hang Seng names.')}
          </span>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {busy && <div className="empty-state loading">{t('Fetching fundamentals and scoring…')}</div>}

      {data && (
        <div className="panel">
          <div className="panel-title">
            {t('Ranking: within company type only')}
            <span className="chart-note">
              {data.groups.length === 1
                ? t('{n} ranked in 1 group', { n: data.ranked })
                : t('{n} ranked in {groups} groups', { n: data.ranked, groups: data.groups.length })}
              {data.excluded_low_coverage > 0 &&
                ` · ${t('{n} below 60% coverage (listed, not ranked)', { n: data.excluded_low_coverage })}`}
              {data.failed.length > 0 && ` · ${t('{n} failed', { n: data.failed.length })}`}
            </span>
          </div>

          <div className="chart-note screener-why">
            {rich('Scores are <strong>not compared across company types</strong>. Each profile '
              + 'scores a different metric set, weights the pillars differently, and uses '
              + "different anchor curves for some shared metrics, so a bank's 70 and a "
              + "pre-profit growth company's 74 are outputs of two different formulas, not two "
              + 'readings on one scale. Compare within a group; across groups, compare pillars.')}
          </div>

          {data.groups.map((g) => (
            <div key={g.classification} className="screener-group">
              <div className="screener-group-head">
                {profileName(g.classification)}
                <span className="chart-note">
                  {g.comparable
                    ? t('{n} comparable', { n: g.ranked })
                    : t('only one company of this type: listed, not ranked')}
                </span>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table className="comps-table screener-table">
                  <thead>
                    <tr>
                      <th>#</th><th>{t('Ticker')}</th><th>{t('Tier')}</th><th>{t('Score')}</th>
                      {PILLARS.map((p) => (
                        <th key={p}>{t(PILLAR_HEADS[p])}</th>
                      ))}
                      <th>{t('Conf')}</th><th>{t('Cov')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {g.results.map((r) => (
                      <tr
                        key={r.ticker}
                        className={r.rankable ? '' : 'row-unrankable'}
                        onClick={() => onPick?.(r.ticker)}
                        title={t('Open in the Scorecard tab')}
                      >
                        <td>{g.comparable && r.rank_in_group ? r.rank_in_group : '—'}</td>
                        <td className="screener-ticker">{r.ticker}</td>
                        <td>
                          <span
                            className="tier-chip"
                            style={{ background: TIER_COLORS[r.tier] ?? 'var(--border)' }}
                          >
                            {r.tier ?? '—'}
                          </span>
                        </td>
                        <td style={{ color: scoreColor(r.composite_score), fontWeight: 700 }}>
                          {r.composite_score ?? '—'}
                        </td>
                        {PILLARS.map((p) => {
                          const pillar = r.pillars[p];
                          return (
                            <td
                              key={p}
                              style={{ color: scoreColor(pillar?.score) }}
                              className={pillar?.insufficient ? 'pillar-excluded-cell' : ''}
                              title={pillar?.insufficient ? t('excluded from the composite') : ''}
                            >
                              {pillar?.score ?? '—'}
                              {pillar?.insufficient && '*'}
                            </td>
                          );
                        })}
                        <td>{CONFIDENCE[r.confidence] ? t(CONFIDENCE[r.confidence]) : r.confidence}</td>
                        <td>{r.coverage_pct}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}

          <div className="chart-note">
            {t('* pillar excluded from its composite (under 40% of metrics available). Rows below '
              + '60% coverage are not ranked: per the scoring design, a thin card must not take a '
              + 'place in a ranking it cannot support. Click a row to open it in the Scorecard tab.')}
          </div>
          {data.failed.length > 0 && (
            <div className="chart-note">
              {t('Failed: {list}', { list: data.failed.map((f) => `${f.ticker} (${f.error})`).join(' · ') })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
