import { GLOSSARY } from '../guide';

/**
 * "How to read this page", closed until asked for (phase 3.3, 2026-12-12).
 *
 * `<details>` rather than a toggle in state: it opens with a click, a tap or the
 * keyboard, needs no JavaScript, and a reader who never opens it pays one line.
 */
export function ReadingGuide({ items }) {
  return (
    <details className="panel guide">
      <summary>How to read this page</summary>
      <ul>
        {items.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ul>
    </details>
  );
}

/** The terms used on the Scorecard and Financial Models tabs, closed until asked for. */
export function Glossary() {
  return (
    <details className="panel guide">
      <summary>Glossary</summary>
      <dl className="glossary">
        {GLOSSARY.map(([term, text]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
