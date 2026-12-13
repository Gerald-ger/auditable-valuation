/**
 * @vitest-environment jsdom
 *
 * "How to read this page" and the glossary (phase 3.3, 2026-12-12).
 *
 * What is pinned: both start closed, so a reader who never opens them pays one
 * line; the glossary stays sorted and free of duplicates as terms are added; and
 * the Scorecard guide does not quote the tier bands, which live in
 * `scoring.TIERS` and would go stale here the day they change.
 */
import { afterEach, describe, it, expect } from 'vitest';
import { ReadingGuide, Glossary } from './Guide';
import { GLOSSARY, MODELS_GUIDE, SCORECARD_GUIDE } from '../guide';
import { setLang } from '../i18n';
import { render } from '../test-utils';

describe('the reading guide', () => {
  it('starts closed and lists every point when opened', () => {
    const { container, unmount } = render(<ReadingGuide items={SCORECARD_GUIDE} />);
    const details = container.querySelector('details.guide');
    expect(details.open).toBe(false);
    expect(details.querySelector('summary').textContent).toBe('How to read this page');
    expect(details.querySelectorAll('li').length).toBe(SCORECARD_GUIDE.length);
    unmount();
  });

  it('does not restate the tier bands', () => {
    // "S 80", "A 65" and the like belong to scoring.TIERS. The guide says the
    // letter is a fixed band and leaves the numbers where they are kept.
    const tierBand = /\b[SABCD]\b[^.]*\b(80|65|50|35)\b/;
    for (const text of [...SCORECARD_GUIDE, ...MODELS_GUIDE]) {
      expect(text).not.toMatch(tierBand);
    }
  });
});

describe('the glossary', () => {
  it('starts closed and holds every term once, in alphabetical order', () => {
    const { container, unmount } = render(<Glossary />);
    const details = container.querySelector('details.guide');
    expect(details.open).toBe(false);
    expect(details.querySelector('summary').textContent).toBe('Glossary');

    const terms = [...container.querySelectorAll('dt')].map((dt) => dt.textContent);
    expect(terms.length).toBe(GLOSSARY.length);
    expect(new Set(terms).size).toBe(terms.length);
    const sorted = [...terms].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
    expect(terms).toEqual(sorted);
    unmount();
  });

  it('gives every term a definition that ends as a sentence', () => {
    for (const [term, text] of GLOSSARY) {
      expect(text.length, term).toBeGreaterThan(20);
      expect(text.endsWith('.'), term).toBe(true);
    }
  });
});

describe('in Chinese', () => {
  afterEach(() => setLang('en'));

  it('keeps the English term beside each Chinese one, and once', () => {
    setLang('zh-Hant');
    const { container, unmount } = render(<Glossary />);
    const terms = [...container.querySelectorAll('dt')].map((dt) => dt.textContent);
    GLOSSARY.forEach(([english], i) => {
      expect(terms[i].split(english).length - 1, terms[i]).toBe(1);
      expect(terms[i]).toMatch(/[\u4e00-\u9fff]/);
    });
    unmount();
  });
});
