import { useState } from 'react';
import { stream } from '../api';
import { msg, t } from '../i18n';
import { said } from '../sentences';
import AiOffline from './AiOffline';

/**
 * Bull → bear → verdict, streamed as three separate passes.
 *
 * One model asked for "bull/base/bear" at once averages the views into mush.
 * Running the sides separately, each seeing the previous argument, keeps the
 * disagreement visible — which is the part that carries information.
 */
const STAGES = [
  { key: 'bull', label: msg('Bull case'), cls: 'up' },
  { key: 'bear', label: msg('Bear case'), cls: 'down' },
  { key: 'verdict', label: msg('Verdict, and what would change it'), cls: 'gold' },
];

export default function Debate({ ticker, aiOnline }) {
  const [text, setText] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [active, setActive] = useState(null);

  async function run() {
    setBusy(true);
    setError(null);
    setText({});
    setActive('bull');
    try {
      await stream(`/ai/debate/${ticker}`, {}, (e) => {
        if (e.error) {
          setError(e.message);
          return;
        }
        setActive(e.stage);
        setText((prev) => ({ ...prev, [e.stage]: (prev[e.stage] ?? '') + e.delta }));
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
      setActive(null);
    }
  }

  return (
    <div className="panel">
      <div className="panel-title">
        {t('Bull vs bear debate')}
        <button className="primary" onClick={run} disabled={busy || !aiOnline}>
          {busy ? t('Debating…') : aiOnline ? t('Run debate') : t('AI offline')}
        </button>
      </div>

      {!aiOnline && (
        <AiOffline>
          {t('Three passes on a CPU-only 7B model takes several minutes; the text streams in as it is written.')}
        </AiOffline>
      )}
      {error && <div className="error-banner">{said(error)}</div>}

      {STAGES.map(({ key, label, cls }) =>
        text[key] !== undefined ? (
          <div key={key} className="debate-stage">
            <div className={`debate-label ${cls}`}>
              {t(label)}
              {active === key && <span className="debate-cursor" />}
            </div>
            <div className="outlook-text">{text[key]}</div>
          </div>
        ) : null,
      )}

      {busy && !text.bull && <div className="chart-note">{t('Building the bull case…')}</div>}
    </div>
  );
}
