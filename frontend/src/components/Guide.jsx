import { GLOSSARY } from '../guide';
import { t } from '../i18n';

/**
 * "How to read this page", closed until asked for (phase 3.3, 2026-12-12).
 *
 * `<details>` rather than a toggle in state: it opens with a click, a tap or the
 * keyboard, needs no JavaScript, and a reader who never opens it pays one line.
 */
export function ReadingGuide({ items }) {
  return (
    <details className="panel guide">
      <summary>{t('How to read this page')}</summary>
      <ul>
        {items.map((text) => (
          <li key={text}>{t(text)}</li>
        ))}
      </ul>
    </details>
  );
}

/**
 * The terms used on the Scorecard and Financial Models tabs, closed until asked for.
 *
 * In Chinese each term is followed by the English one, which is what a reader
 * will meet in the documents and on other sites, and which the order of the list
 * follows. Not repeated where the Chinese already contains it ("Altman Z 分數").
 */
export function Glossary() {
  return (
    <details className="panel guide">
      <summary>{t('Glossary')}</summary>
      <dl className="glossary">
        {GLOSSARY.map(([term, text]) => (
          <div key={term}>
            <dt>
              {t(term)}
              {!t(term).includes(term) && <span className="glossary-en"> {term}</span>}
            </dt>
            <dd>{t(text)}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
