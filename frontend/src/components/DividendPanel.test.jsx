/**
 * @vitest-environment jsdom
 *
 * The dividend panel. Payloads are trimmed from `main.dividends_endpoint` run
 * live on 2026-12-12 (KO, 0939.HK) and in demo mode (AAPL), so these test the
 * shapes the backend sends rather than shapes written from this side.
 */
import { act } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import DividendPanel from './DividendPanel';
import { render, flush } from '../test-utils';

const { get } = vi.hoisted(() => ({ get: vi.fn(() => Promise.resolve({})) }));
vi.mock('../api', () => ({ get }));

const OPTIONS = [
  { key: 'none', rate: 0, label: 'No tax withheld', source: 'FSTB' },
  { key: 'h_share', rate: 0.1, label: 'H share, incorporated in mainland China: 10%', source: 'Guo Shui Han [2011] No. 348' },
  { key: 'us_company', rate: 0.3, label: 'US company: 30%', source: 'IRS Publication 515' },
];

const year = (y, total, payments, partial = false) => ({ year: y, total, payments, partial });

const ko = (over = {}) => ({
  ticker: 'KO', currency: 'USD', price: 94.18,
  history: {
    first_ex_date: '1962-03-13', last_ex_date: '2026-12-01', paid_every_year_since: 1962,
    annual: [year(2024, 1.94, 4), year(2025, 2.04, 4), year(2026, 2.12, 4, true)],
    typical_payments: 4,
    years_without_dividend: [],
    trailing: { amount: 2.12, payments: 4, from: '2025-12-13', to: '2026-12-12' },
    trailing_yield: 0.0225,
    growth: { '5y': 0.0476, '10y': 0.0424 },
    vendor_yield: 0.0225, yields_disagree: false,
  },
  history_note: null,
  ex_dividend_date: '2026-12-01', ex_dividend_upcoming: false, payment_date: '2026-12-15',
  cover: [
    { period: '2025-12-31', dividends_paid: 8.8e9, net_income: 13.1e9, payout_ratio: 0.67, fcf: 5.3e9, fcf_cover: 0.6 },
  ],
  cover_notes: [],
  withholding: { options: OPTIONS, default: 'us_company', basis: 'listed in the US, and Yahoo places the company in the United States' },
  data_as_of: null,
  ...over,
});

const ccb = () => ko({
  ticker: '0939.HK', currency: 'HKD',
  history: {
    ...ko().history,
    annual: [year(2024, 0.438, 1), year(2025, 0.64, 3), year(2026, 0.47, 2, true)],
    typical_payments: 1,
    trailing_yield: 0.0478,
  },
  withholding: { options: OPTIONS, default: null, basis: "Yahoo gives the company's address, not where it is incorporated" },
});

async function mount(body) {
  get.mockImplementation(() => (body instanceof Error ? Promise.reject(body) : Promise.resolve(body)));
  const r = render(<DividendPanel ticker="KO" />);
  await flush();
  return r;
}

function choose(select, value) {
  act(() => {
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

// Braces, not an expression body: a function returned from beforeEach is run
// as its teardown, and mockReset returns the mock — so the arrow form called
// `get` once more after every test, and a rejecting one went unhandled.
beforeEach(() => {
  get.mockReset();
});

describe('DividendPanel', () => {
  it('asks for its own endpoint, apart from the score', async () => {
    await mount(ko());
    expect(get).toHaveBeenCalledWith('/stock/KO/dividends');
  });

  it('opens on the proposed rate and shows the yield after it', async () => {
    const { container } = await mount(ko());
    expect(container.querySelector('select').value).toBe('us_company');
    // 2.25% less 30% is 1.575%, which toFixed(2) gives as 1.57 in binary floating point
    expect(container.textContent).toContain('1.57% after tax withheld');
    expect(container.textContent).toContain('Proposed because the company is listed in the US');
    expect(container.textContent).toContain('IRS Publication 515');
  });

  it('opens on before tax when nothing settles the rate, and follows a choice', async () => {
    const { container } = await mount(ccb());
    const select = container.querySelector('select');
    expect(select.value).toBe('before');
    expect(container.textContent).toContain('before tax');
    expect(container.textContent).toContain('Choose the one that applies');
    choose(select, 'h_share');
    // 4.78% less 10%
    expect(container.textContent).toContain('4.30% after tax withheld');
  });

  it('marks a full year with an unusual number of payments, not the year to date', async () => {
    const { container } = await mount(ccb());
    const cells = [...container.querySelectorAll('.dividend-odd')];
    expect(cells).toHaveLength(1);
    expect(cells[0].textContent).toContain('usually 1');
    expect(container.textContent).toContain('2026 to date');
  });

  it('says why the history is missing and still shows the statements', async () => {
    const { container } = await mount(ko({
      history: null,
      history_note: "The demo's captured data has no dividend history; the app installed on your own computer reads it live.",
      withholding: { options: OPTIONS, default: null, basis: 'x' },
      cover: [
        { period: '2025-09-30', net_income: 112e9, payout_ratio: 0.138, fcf: 98.8e9, fcf_cover: 6.4 },
        { period: '2024-09-30', net_income: -1e9, payout_ratio: null, fcf: -2e9, fcf_cover: -0.13 },
      ],
    }));
    expect(container.textContent).toContain("demo's captured data has no dividend history");
    expect(container.querySelector('select')).toBeNull();
    expect(container.textContent).toContain('14%');
    expect(container.textContent).toContain('6.4×');
    expect(container.textContent).toContain('loss year');
    const rows = container.querySelectorAll('.forensic-table tbody tr');
    expect(rows[1].querySelectorAll('td')[2].className).toContain('down');
  });

  it('names a suspension and a yield that disagrees with Yahoo by more than three times', async () => {
    const { container } = await mount(ko({
      history: { ...ko().history, years_without_dividend: [2020], yields_disagree: true, vendor_yield: 0.0029 },
    }));
    expect(container.textContent).toContain('No dividend in 2020');
    expect(container.textContent).toContain('0.29%, more than three times away');
  });

  it('dates the run of paying years from the last gap, not the first record', async () => {
    const steady = await mount(ko());
    expect(steady.container.textContent).toContain('Paid in every calendar year since 1962. Growth');
    expect(steady.container.textContent).not.toContain('first dividend on record');
    steady.unmount();
    // Apple: first dividend 1987, none from 1996 to 2011.
    const apple = await mount(ko({
      history: { ...ko().history, first_ex_date: '1987-05-11', paid_every_year_since: 2012 },
    }));
    expect(apple.container.textContent).toContain(
      'Paid in every calendar year since 2012; first dividend on record 1987.');
    apple.unmount();
  });

  it('survives a failed request without taking anything else down', async () => {
    const { container } = await mount(new Error('Data provider error: timed out'));
    expect(container.textContent).toContain('Dividend data unavailable: Data provider error: timed out');
  });

  it('treats an answer with no cover list as not yet loaded rather than crashing', async () => {
    const { container } = await mount({});
    expect(container.textContent).toContain('Loading dividends');
  });
});
