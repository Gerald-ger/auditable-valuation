/**
 * The interface in English or Traditional Chinese (phase 3.5, 2026-12-13).
 *
 * The English sentence is the key. It stays in the component that shows it, so
 * the code still reads as the page does, and a sentence with no translation yet
 * shows in English rather than as a missing key. That is what lets the tabs be
 * translated one at a time.
 *
 *     t('Max {n} tickers.', { n: 100 })            a string
 *     rich('Press <b>Alert</b>.')                  a React node, for inline markup
 *     msg('Candles')                               marks text held in a constant,
 *                                                  to be passed to t() when shown
 *
 * i18n.test.js reads every one of those calls out of the source and checks it
 * against zh-Hant.js, so the first argument has to be a literal, or a variable
 * whose text was marked with msg(). Write `x ? t('a') : t('b')`, not `t(x ? …)`.
 *
 * No library. Two languages, no date or currency formats beyond what the page
 * already does, and plurals only in English, which the two-literal form covers.
 */
import { createElement, Fragment, useSyncExternalStore } from 'react';
import ZH_HANT from './zh-Hant';

const KEY = 'language';
export const LANGUAGES = ['en', 'zh-Hant'];

/** The reader's own choice if they made one, else Chinese for a Chinese browser. */
function initial() {
  // Not a browser (the node test suites), where `navigator.language` is the
  // operating system's and would change what the tests read.
  if (typeof document === 'undefined') return 'en';
  try {
    const saved = localStorage.getItem(KEY);
    if (LANGUAGES.includes(saved)) return saved;
  } catch { /* private mode: fall through to the browser's own setting */ }
  return /^zh\b/i.test(navigator.language ?? '') ? 'zh-Hant' : 'en';
}

let lang = initial();
const listeners = new Set();

/** On <html>, so fonts, hyphenation and screen readers follow the page. */
function mark() {
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
}
mark();

export const getLang = () => lang;

export function setLang(next) {
  if (!LANGUAGES.includes(next) || next === lang) return;
  lang = next;
  try {
    localStorage.setItem(KEY, next);
  } catch { /* private mode: it holds until the page is closed */ }
  mark();
  listeners.forEach((f) => f());
}

/**
 * Subscribes a component to the language. App does, and nothing below it is
 * memoised, so one subscription redraws the page. A `useMemo` or an effect that
 * builds text needs getLang() among its dependencies.
 */
export function useLang() {
  return useSyncExternalStore(
    (f) => { listeners.add(f); return () => listeners.delete(f); },
    getLang,
  );
}

/**
 * The locale for the chart's own dates, which otherwise follow the browser: an
 * English page in a Chinese browser had its months in Chinese. An English
 * browser keeps its own variety of English.
 */
export function dateLocale() {
  if (lang === 'zh-Hant') return 'zh-Hant-HK';
  return /^en\b/i.test(navigator.language ?? '') ? navigator.language : 'en';
}

/** Marks text for translation where it is written rather than where it is shown. */
export const msg = (text) => text;

const translated = (text) => (lang === 'zh-Hant' ? ZH_HANT[text] ?? text : text);

/** `text` in the current language, with each `{name}` filled from `vars`. */
export function t(text, vars) {
  const out = translated(text);
  return vars ? out.replace(/\{(\w+)\}/g, (hole, k) => (k in vars ? String(vars[k]) : hole)) : out;
}

/** What goes between two sentences: a space in English, nothing in Chinese. */
export const gap = () => (lang === 'zh-Hant' ? '' : ' ');

const TOKEN = /<(\w+)>(.*?)<\/\1>|\{(\w+)\}/gs;
const PLAIN_TAGS = new Set(['b', 'strong', 'code']);

/**
 * `text` as React nodes. `<b>`, `<strong>` and `<code>` are themselves; any
 * other tag names a function in `parts` that wraps its contents, such as a link.
 * Values are placed after the markup is read, so a value is never markup.
 */
export function rich(text, parts = {}) {
  const build = (source) => {
    const out = [];
    let at = 0;
    const add = (node) => out.push(createElement(Fragment, { key: out.length }, node));
    for (const m of source.matchAll(TOKEN)) {
      if (m.index > at) add(source.slice(at, m.index));
      const [whole, tag, inner, hole] = m;
      if (hole) add(hole in parts ? parts[hole] : whole);
      else if (PLAIN_TAGS.has(tag)) add(createElement(tag, null, build(inner)));
      else add(parts[tag] ? parts[tag](build(inner)) : build(inner));
      at = m.index + whole.length;
    }
    if (at < source.length) add(source.slice(at));
    return out;
  };
  return createElement(Fragment, null, build(translated(text)));
}
