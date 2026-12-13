import { num } from '../format';
import { rich } from '../i18n';
import { term } from '../names';

/**
 * Says a fair value is likely too high, where the risk-free rate is below the
 * growth the model assumes for ever (2026-12-13). Today that is every company
 * that reports in renminbi; `comps.low_rate_note` has the figures behind it.
 *
 * Shown on both tabs, so the sentence lives here once.
 */
export default function LowRateNote({ method, note }) {
  if (!note || note.fair_value == null || note.fair_value_at_rate == null) return null;
  const growth = (note.terminal_growth * 100).toFixed(2);
  const rate = (note.risk_free_rate * 100).toFixed(2);
  return (
    <div className="notice-banner low-rate-note">
      {rich('<b>The {method} fair value is likely too high.</b> The risk-free rate for {currency} '
        + 'is {rate}%, below the {growth}% the model assumes the company grows for ever, and that '
        + 'raises the result for every company that reports in {currency}. With growth held at '
        + '{rate}%, it would be <b>{held}</b> and not <b>{value}</b>.', {
        method: term(method),
        currency: note.currency,
        rate,
        growth,
        held: num(note.fair_value_at_rate),
        value: num(note.fair_value),
      })}
    </div>
  );
}
