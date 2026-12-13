/**
 * The backend's short words against the backend (phase 3.5, part 2).
 *
 * i18n.test.js checks that each word in names.js has a translation. It cannot
 * see a word the backend starts sending tomorrow, or one it rewords: both show
 * in English on a Chinese page and fail nothing. So the words are read out of
 * the Python here, in both directions.
 */
import { readFileSync } from 'node:fs';
import { describe, it, expect, afterEach } from 'vitest';
import { setLang } from './i18n';
import { methodName, metricName, OTHERS, SOURCES, sourceName, term, WORDS } from './names';
import ZH_HANT from './zh-Hant';

const read = (file) => readFileSync(new URL(`../../backend/${file}`, import.meta.url), 'utf8')
  .replace(/\r\n/g, '\n');
const scoring = read('scoring.py');
const forensics = read('forensics.py');
const comps = read('comps.py');
// Python joins two literals that stand side by side; a sentence wrapped over
// several lines is one string again after this.
const backend = [scoring, forensics, comps, read('statements.py'), read('dividends.py'), read('store.py')]
  .join('\n').replace(/"\s*\n\s*f?"/g, '');

const all = (source, pattern) => [...new Set([...source.matchAll(pattern)].map((m) => m[1]))];
const untranslated = (words) => words.filter((w) => !ZH_HANT[w]);

afterEach(() => setLang('en'));

describe('words the backend sends', () => {
  it('are still in the backend, letter for letter', () => {
    const { metrics, bases, ...rest } = WORDS;
    // "base year" and the growth suffixes are written there as " + base year".
    const literal = (w) => backend.includes(`"${w}"`) || backend.includes(` + ${w}"`);
    expect(metrics.filter((m) => !backend.includes(`"${m.replaceAll(' ', '_')}"`))).toEqual([]);
    expect(bases.filter((b) => !literal(b) && !backend.includes(`(${b})"`))).toEqual([]);
    expect(Object.values(rest).flat().filter((w) => (
      !literal(w) && !backend.includes(`"${w} (`)))).toEqual([]);
  });

  it('have a translation for every metric, tier, flag and band there is', () => {
    const anchors = /METRIC_ANCHORS = \{([\s\S]*?)\n\}/.exec(scoring)[1];
    const metrics = all(anchors, /^ {4}"(\w+)":/gm);
    expect(metrics.length).toBeGreaterThan(25);
    expect(untranslated(metrics.map((m) => m.replaceAll('_', ' ')))).toEqual([]);

    const tiers = all(/TIERS = \[([\s\S]*?)\]/.exec(scoring)[1], /"([A-Z][a-z]+)"/g);
    expect(tiers.length).toBe(5);
    expect(untranslated(tiers)).toEqual([]);

    const flags = all(scoring, /flags\.append\("(\w+)"\)/g);
    expect(flags.length).toBeGreaterThan(8);
    expect(untranslated(flags)).toEqual([]);

    const bands = all(forensics, /"band": (.*),$/gm).flatMap((line) => all(line, /"(\w+)"/g));
    expect(bands.length).toBeGreaterThan(8);
    expect(untranslated(bands)).toEqual([]);

    const spreads = all(/"dispersion_band": ([\s\S]*?)\}\)/.exec(comps)[1], /"(\w+)"/g);
    expect(spreads.length).toBe(3);
    expect(untranslated(spreads)).toEqual([]);
  });

  it('name every source an input can have, and no other', () => {
    const provider = read('data_provider.py');
    const models = read('financial_models.py');
    // The second value of each `return rate, "source"` in the functions that choose.
    const body = (source, name) => new RegExp(`def ${name}\\([\\s\\S]*?\\n\\n\\n`).exec(source)[0];
    const sent = [
      ...all(body(provider, 'risk_free_rate'), /"(\w+)"/g).filter((s) => /10y|proxy|default/.test(s)),
      ...all(body(models, 'resolve_beta'), /, "(\w+)"\n/g),
      ...all(body(models, 'equity_risk_premium_for'), /, "(\w+)", None/g),
      ...all(models, /terminal_growth_source = "(\w+)"/g),
    ];
    expect(new Set(sent).size).toBeGreaterThan(10);
    expect([...new Set(sent)].sort()).toEqual(Object.keys(SOURCES).sort());
    const countries = all(read('market_risk_premiums.json'), /"country": "([^"]+)"/g);
    expect(countries.filter((c) => !OTHERS.includes(c))).toEqual([]);
  });

  it('show as they were sent when no list has them', () => {
    setLang('zh-Hant');
    expect(term('a new band')).toBe('a new band');
    expect(metricName('a_new_metric')).toBe('a new metric');
    expect(sourceName('a_new_source')).toBe('a new source');
    expect(methodName('A new method (on a new basis)')).toBe('A new method（on a new basis）');
  });
});

describe('methodName', () => {
  it('leaves the English exactly as the backend wrote it', () => {
    for (const m of ['DCF', 'DCF (sensitivity 25th–75th + growth (downside only) + base year)',
      'Excess return (ROE x cost of equity, 25th-75th)', 'Peer multiples (implied)', 'Analyst targets']) {
      expect(methodName(m)).toBe(m);
    }
    expect(methodName(undefined)).toBeUndefined();
  });

  it('translates the name and each thing that set the range', () => {
    setLang('zh-Hant');
    expect(methodName('DCF (sensitivity 25th–75th + growth (downside only) + base year)'))
      .toBe('DCF（敏感度表第 25–75 百分位 + 增長（只影響下限） + 基準年）');
    expect(methodName('Analyst targets')).toBe('分析師目標價');
  });
});
