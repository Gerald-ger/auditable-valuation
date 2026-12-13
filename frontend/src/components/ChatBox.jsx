import { useState, useRef, useEffect } from 'react';
import { stream } from '../api';
import AiOffline from './AiOffline';
import { t } from '../i18n';
import { said } from '../sentences';

export default function ChatBox({ ticker, aiOnline }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    const next = [...messages, { role: 'user', content: text }];
    setMessages(next);
    setInput('');
    setBusy(true);
    // Append an empty assistant turn and grow it as deltas arrive, so a 60-180s
    // CPU reply reads as typing instead of a frozen window.
    setMessages([...next, { role: 'assistant', content: '' }]);
    const replace = (content) => setMessages([...next, { role: 'assistant', content }]);
    try {
      let acc = '';
      await stream('/ai/chat', { messages: next, ticker: ticker || null }, (e) => {
        if (e.error) replace(`⚠ ${said(e.message)}`);
        else {
          acc += e.delta;
          replace(acc);
        }
      });
    } catch (e) {
      replace(`⚠ ${said(e.message)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="panel chat-panel">
      <div className="panel-title">
        {t('Financial Expert Chat')}
        <span className={`ai-dot ${aiOnline ? 'on' : 'off'}`} title={aiOnline ? t('Local AI online') : t('Local AI offline')} />
      </div>
      {!aiOnline && (
        <AiOffline>{t('The chat will activate automatically.')}</AiOffline>
      )}
      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="chat-hint">
            {t('Ask about {name}, e.g. “Is the current P/E justified?” or '
              + '“Which valuation model fits this company?”', { name: ticker || t('a stock') })}
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`chat-msg ${m.role}`}>
            {m.content || (busy && i === messages.length - 1 ? t('Thinking…') : '')}
            {busy && i === messages.length - 1 && m.content && <span className="debate-cursor" />}
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <div className="chat-input-row">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder={t('Ask your financial expert…')}
          disabled={busy}
        />
        <button onClick={send} disabled={busy || !input.trim()}>
          {t('Send')}
        </button>
      </div>
    </div>
  );
}
