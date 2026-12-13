/**
 * Recognising a sentence the backend sent. Whether the list is complete, and
 * still what the Python says, is checked in backend/tests/test_sentences.py.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { setLang, t } from './i18n';
import { said, SENTENCES } from './sentences';

afterEach(() => setLang('en'));

/** A template with its holes filled by things the backend could put there. */
const filled = (template) => template.replace(/\{(\w+)\}/g, (_, name) => ({
  direction: 'above', label: 'cost of equity', leg: 'Cash', type: 'financials bank',
  terminal: 'no reachable terminal growth', near: '4.30% near-term growth against a 9.4% consensus',
  claims: 'The returns this model expects below the cost of equity use up the whole of the book value',
  inputs: 'ebit_assets, sales_assets', currency: 'USD',
}[name] ?? '2.50%'));

describe('said', () => {
  it('leaves the English exactly as it was sent', () => {
    for (const s of SENTENCES) expect(said(filled(s))).toBe(filled(s));
    expect(said(undefined)).toBeUndefined();
    expect(said(null)).toBeNull();
  });

  it('recognises every sentence in the list, with nothing of the English left', () => {
    setLang('zh-Hant');
    const english = /[a-z]{3,} [a-z]{3,}/;
    expect(SENTENCES.map(filled).filter((s) => english.test(said(s)))).toEqual([]);
  });

  it('carries the values across, and translates the ones that are words', () => {
    setLang('zh-Hant');
    expect(said('The cost of equity (3.49%) is only 0.99 percentage points above the 2.50% growth '
      + 'this model assumes for ever.'))
      .toBe('股本成本（3.49%）只比模型假設的永續增長率 2.50% 高 0.99 個百分點。');
    expect(said('Missing inputs: ebit_assets, sales_assets.')).toBe('缺少數據：EBIT/總資產、銷售額/總資產。');
    expect(said('A discounted-cash-flow valuation does not apply to a financials bank.'))
      .toBe(`現金流折現（DCF）不適用於${t('financials bank')}類公司。`);
  });

  it('takes apart sentences that arrive as one', () => {
    setLang('zh-Hant');
    const two = said('A discounted-cash-flow valuation does not apply to a financials bank. '
      + 'The excess return bar values it instead.');
    expect(two).toBe('現金流折現（DCF）不適用於銀行類公司。改由「超額回報」一項估值。');
    // One sentence held inside another, and one that ends in a value.
    expect(said('This model puts the whole business at 34.3bn USD, less than the 82.6bn of net debt '
      + 'and other claims that come before shareholders, so nothing is left for a share. A share '
      + 'cannot be worth less than zero: this says the model does not fit the company at these '
      + 'rates, and no fair value is given.')).toMatch(/^模型估計整間公司值 34\.3B USD，少於 82\.6B 的.*，所以沒有價值留給股東。/);
    expect(said("Data provider error: 'TSLA is not one of the demo tickers'"))
      .toBe('數據來源出錯：TSLA 不在示範股票之列');
  });

  it('shows a sentence it does not know as it was sent, whole', () => {
    setLang('zh-Hant');
    expect(said('A sentence nobody listed.')).toBe('A sentence nobody listed.');
    // Half a translation would be worse than none.
    const half = 'No total assets reported. And one nobody listed.';
    expect(said(half)).toBe(half);
    expect(said('Dividend history unavailable: HTTP Error 404')).toBe('未能取得股息紀錄：HTTP Error 404');
  });
});
