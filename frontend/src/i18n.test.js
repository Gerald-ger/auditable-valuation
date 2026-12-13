/**
 * Every sentence the page passes to t(), rich() or msg(), read out of the source
 * and checked against the Traditional Chinese file.
 *
 * Without this a translation goes missing silently: t() shows the English, which
 * is the right thing for a reader to see and gives nobody a reason to look. It
 * goes wrong in the other direction too, when an English sentence is reworded
 * and its translation is left behind under a key nothing asks for.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, it, expect, afterEach } from 'vitest';
import ZH_HANT from './zh-Hant';
import UNIVERSES from './universes.json';
import { getLang, rich, setLang, t } from './i18n';

const SRC = resolve(import.meta.dirname);
const files = readdirSync(SRC, { recursive: true })
  .filter((f) => /\.jsx?$/.test(f) && !/\.test\.|test-utils|i18n\.js$|zh-Hant\.js$/.test(f));

// A call, then its first argument: string literals joined by `+`, or whatever
// else is there, so that something this cannot read is reported and not skipped.
const LITERAL = String.raw`(?:'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*")`;
const CALL = new RegExp(String.raw`(?<![\w.$])(t|rich|msg)\(\s*(${LITERAL}(?:\s*\+\s*${LITERAL})*)?`, 'g');
// Text marked with msg() where it is written, or checked below, arrives in one of these.
const VARIABLE = /^(label|title|text|error|term|word|p\.label|preset\.source|form\.template|(PROFILES|PILLAR_HEADS|MULTIPLE_LABELS|MISSING_MARKERS|EVENT_LABEL|DRIVER_NOTES)\[)/;

const used = new Map(); // sentence -> the file it is in
const unreadable = [];
for (const file of files) {
  const source = readFileSync(join(SRC, file), 'utf8').replace(/\r\n/g, '\n')
    .replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  for (const m of source.matchAll(CALL)) {
    if (m[2]) {
      const text = [...m[2].matchAll(new RegExp(LITERAL, 'g'))]
        .map(([s]) => s.slice(1, -1).replace(/\\(.)/g, '$1')).join('');
      used.set(text, file);
    } else {
      const rest = source.slice(m.index + m[0].length, m.index + m[0].length + 40);
      if (!VARIABLE.test(rest)) unreadable.push(`${file}: ${m[0]}${rest.split('\n')[0]}`);
    }
  }
}
for (const u of Object.values(UNIVERSES)) {
  used.set(u.label, 'universes.json');
  used.set(u.source, 'universes.json');
}

const holes = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const tags = (s) => [...s.matchAll(/<\/?(\w+)>/g)].map((m) => m[0]).sort();

describe('the Traditional Chinese file', () => {
  it('can be checked at all: every call passes a literal or marked text', () => {
    expect(unreadable).toEqual([]);
    expect(used.size).toBeGreaterThan(200);
  });

  it('has a translation for every sentence the page uses', () => {
    expect([...used].filter(([s]) => !ZH_HANT[s]).map(([s, f]) => `${f}: ${s}`)).toEqual([]);
  });

  it('has none left over for a sentence that was reworded or removed', () => {
    expect(Object.keys(ZH_HANT).filter((s) => !used.has(s))).toEqual([]);
  });

  it('keeps every value and every piece of markup of the English', () => {
    const wrong = Object.entries(ZH_HANT).filter(([en, zh]) => (
      String([...new Set(holes(en))]) !== String([...new Set(holes(zh))])
      || String(tags(en)) !== String(tags(zh))));
    expect(wrong.map(([en]) => en)).toEqual([]);
  });

  it('keeps every figure of the English', () => {
    // A threshold or a date mistyped in one language is two pages disagreeing.
    const figures = (s) => [...s.replace(/\{\w+\}|<code>.*?<\/code>/g, '').matchAll(/\d+(?:[.:-]\d+)*/g)]
      .map((m) => m[0]).sort();
    const wrong = Object.entries(ZH_HANT).filter(([en, zh]) => String(figures(en)) !== String(figures(zh)));
    expect(wrong.map(([en, zh]) => `${en} -> ${zh}`)).toEqual([]);
  });

  it('uses full-width punctuation after Chinese characters, and no simplified ones', () => {
    const half = /[\u4e00-\u9fff](?:[,;:?!]|\.(?:\s|$))/;
    // Forms that exist only in simplified Chinese, from the words this page uses most.
    const simplified = /[价损资产债现费业务报评级数图线时间显设览请选项输载场权质续关闭开启为与从应该经过还这们说]/;
    expect(Object.values(ZH_HANT).filter((s) => half.test(s) || simplified.test(s))).toEqual([]);
  });
});

describe('switching language', () => {
  afterEach(() => setLang('en'));

  it('starts in English outside a browser, whatever the operating system speaks', () => {
    expect(getLang()).toBe('en');
    expect(t('Set alert')).toBe('Set alert');
  });

  it('translates from the next call on, and back', () => {
    setLang('zh-Hant');
    expect(t('Set alert')).toBe(ZH_HANT['Set alert']);
    setLang('en');
    expect(t('Set alert')).toBe('Set alert');
  });

  it('shows the English for a sentence with no translation yet', () => {
    setLang('zh-Hant');
    expect(t('A tab nobody has translated')).toBe('A tab nobody has translated');
  });

  it('refuses a language it does not have', () => {
    setLang('fr');
    expect(getLang()).toBe('en');
  });

  it('fills values in, and leaves a hole nobody filled visible', () => {
    expect(t('{a} and {b}', { a: 0 })).toBe('0 and {b}');
    expect(t('{a}', { a: '{b}', b: 1 })).toBe('{b}'); // a value is not a template
  });

  it('never reads markup out of a value', () => {
    const texts = [];
    const walk = (n) => {
      if (n == null) return;
      if (Array.isArray(n)) n.forEach(walk);
      else if (typeof n === 'object') walk(n.props.children);
      else texts.push(String(n));
    };
    walk(rich('<b>{name}</b> rose', { name: '<b>x</b>' }));
    expect(texts).toEqual(['<b>x</b>', ' rose']);
  });
});
