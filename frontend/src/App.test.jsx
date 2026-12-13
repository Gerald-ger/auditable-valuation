/** @vitest-environment jsdom */
/**
 * App's demo-mode gating.
 *
 * The failure this guards is the quiet one from the backend side, seen from the
 * front: if `/health` reports demo and the UI does not say so, a visitor reads
 * data captured in August 2026 as today's market. There is no error to notice —
 * the numbers are real, just frozen — so the banner is the only thing standing
 * between "a demo" and "a wrong quote".
 *
 * Both directions are asserted. A banner that appeared in normal mode would be
 * a worse bug than one that never appeared, because it would tell a live user
 * their live numbers are stale.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import App from './App';
import { getLang, setLang } from './i18n';
import { render, click, flush } from './test-utils';

const { api } = vi.hoisted(() => ({
  api: { get: vi.fn(), post: vi.fn(() => Promise.resolve({})), del: vi.fn(), stream: vi.fn() },
}));
vi.mock('./api', () => api);

// The six tabs are stubbed: this file is about which one App decides to show,
// and the real TrackerTab fetches three endpoints on mount (TrackerTab.jsx:36-40)
// which would make the test about TrackerTab instead.
vi.mock('./components/TrackerTab', () => ({ default: () => <div id="t" /> }));
vi.mock('./components/ModelsTab', () => ({ default: () => <div id="m" /> }));
vi.mock('./components/ScorecardTab', () => ({ default: () => <div id="s" /> }));
vi.mock('./components/ScreenerTab', () => ({ default: () => <div id="scr" /> }));
// A button standing in for a technical-screen row, so the jump it asks for
// can be driven from here.
vi.mock('./components/PortfolioTab', () => ({
  default: ({ onChart }) => (
    <div id="p"><button id="chart-msft" onClick={() => onChart?.('MSFT')} /></div>
  ),
}));
vi.mock('./components/SearchBar', () => ({ default: () => <div id="search" /> }));
vi.mock('./components/SettingsTab', () => ({ default: () => <div id="set" /> }));

const HEALTH = { status: 'ok', ai: { online: false }, source_changed_since_start: false };

/**
 * Branch on URL, not one blanket resolve: App calls `/health` on mount and
 * `/portfolio/tickers` on every tab change, and handing the health payload to
 * the second would make `r.tickers` undefined.
 */
function serve({ demo = false, fmp = undefined } = {}) {
  api.get.mockImplementation((url) => {
    if (url.includes('/health')) return Promise.resolve({ ...HEALTH, demo, fmp });
    if (url.includes('/portfolio/tickers')) return Promise.resolve({ tickers: [] });
    return Promise.resolve({});
  });
}

async function mount() {
  const r = render(<App />);
  await flush();
  return r;
}

/** The nav button whose label contains `label`. */
function tabButton(container, label) {
  return [...container.querySelectorAll('nav button')]
    .find((b) => b.textContent.includes(label));
}

beforeEach(() => {
  vi.clearAllMocks();
  document.body.innerHTML = '';
});

describe('normal mode', () => {
  it('shows no demo banner and mounts the Tracker', async () => {
    serve({ demo: false });
    const { container } = await mount();

    expect(container.textContent).not.toContain('Demo mode');
    expect(container.querySelector('#t')).not.toBeNull();
  });

  it('leaves the Screener reachable', async () => {
    serve({ demo: false });
    const { container } = await mount();

    click(tabButton(container, 'Screener'));
    await flush();

    expect(container.querySelector('#scr')).not.toBeNull();
    expect(container.textContent).not.toContain('Not available in demo mode');
  });

  it('opens the chart for a ticker picked on the technical screen', async () => {
    serve({ demo: false });
    const { container } = await mount();
    click(tabButton(container, 'Portfolio'));
    await flush();

    click(container.querySelector('#chart-msft'));
    await flush();
    expect(container.querySelector('#t')).not.toBeNull();
    expect(tabButton(container, 'Tracker').className).toContain('active');
  });

  it('treats a missing `demo` key as normal mode', async () => {
    // An older backend does not send the field at all. `s.demo === true` is what
    // makes that read as live rather than as demo.
    api.get.mockImplementation((url) =>
      Promise.resolve(url.includes('/health') ? HEALTH : { tickers: [] }));
    const { container } = await mount();

    expect(container.textContent).not.toContain('Demo mode');
    expect(container.querySelector('#t')).not.toBeNull();
  });
});

describe('demo mode', () => {
  it('states that the data is real, frozen, and dated', async () => {
    serve({ demo: true });
    const { container } = await mount();

    const text = container.textContent;
    expect(text).toContain('Demo mode');
    // The three things a visitor would otherwise get wrong.
    expect(text).toContain('2026-08-10');
    expect(text).toMatch(/nothing is live/i);
    expect(text).toMatch(/Tracker/);
    // Portfolio stays enabled in demo mode, so the banner has to say where its
    // writes go. Before the store was isolated they went into the real database.
    expect(text).toMatch(/separate demo database/i);
    // And the way on to the full app, for a visitor who wants another ticker.
    // Absolute, because on the hosted demo a relative link resolves to the demo.
    const guide = container.querySelector('a[href$="auditable-valuation#install"]');
    expect(guide?.getAttribute('href')).toMatch(/^https:\/\/github\.com\//);
  });

  it('lands on the Scorecard rather than the tab it cannot answer', async () => {
    serve({ demo: true });
    const { container } = await mount();

    expect(container.querySelector('#s')).not.toBeNull();
    expect(container.querySelector('#t')).toBeNull();
  });

  it('withholds Tracker and Screener behind a notice, and mounts neither', async () => {
    serve({ demo: true });
    const { container } = await mount();

    for (const [label, id] of [['Tracker', '#t'], ['Screener', '#scr']]) {
      click(tabButton(container, label));
      await flush();
      expect(container.textContent).toContain('Not available in demo mode');
      // Not merely hidden: the component must not mount, or its effect fires.
      expect(container.querySelector(id)).toBeNull();
    }
  });

  it('keeps Financial Models and Portfolio working', async () => {
    serve({ demo: true });
    const { container } = await mount();

    for (const [label, id] of [['Financial Models', '#m'], ['Portfolio', '#p']]) {
      click(tabButton(container, label));
      await flush();
      expect(container.querySelector(id)).not.toBeNull();
      expect(container.textContent).not.toContain('Not available in demo mode');
    }
  });

  it('does not bounce a visitor who deliberately opens the Tracker', async () => {
    // The landing redirect runs once, via a ref. On the 30 s `/health` poll it
    // must not fire again, or a demo visitor reading the notice would be thrown
    // back to the Scorecard mid-sentence.
    vi.useFakeTimers();
    try {
      serve({ demo: true });
      const { container } = await mount();

      click(tabButton(container, 'Tracker'));
      await flush();
      expect(container.textContent).toContain('Not available in demo mode');

      await vi.advanceTimersByTimeAsync(31000);
      await flush();

      expect(container.textContent).toContain('Not available in demo mode');
      expect(container.querySelector('#s')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});

/**
 * The FMP key banner. It fires on a *pair* of conditions, and the reason the
 * pair matters is that either half alone is a normal, working state: no key
 * configured is the documented default, and a configured key that has not been
 * used yet has nothing to report. Only "present and failing" is news.
 */
describe('FMP key status', () => {
  const banner = (c) =>
    [...c.querySelectorAll('.ai-offline-note')]
      .find((d) => d.textContent.includes('FMP key'));

  it('warns when a configured key is failing', async () => {
    serve({ fmp: { configured: true, last_call: 'failed' } });
    const { container } = await mount();
    expect(banner(container)).toBeDefined();
    // Says what still works, so the reader knows the scope of the damage.
    expect(banner(container).textContent).toContain('keyless tier');
  });

  it('stays quiet when no key is configured, even though the call did fail', async () => {
    // Not a contrived pair — it is what every install without a key produces.
    // OpenBB raises for a missing credential, so `_fmp_peers` records "failed",
    // and dropping the `configured` half of the condition would tell everyone
    // who never set a key that the key they never set has stopped working.
    serve({ fmp: { configured: false, last_call: 'failed' } });
    expect(banner((await mount()).container)).toBeUndefined();
  });

  it('stays quiet before the key has been used', async () => {
    serve({ fmp: { configured: true, last_call: null } });
    expect(banner((await mount()).container)).toBeUndefined();
  });

  it('stays quiet while the key is working', async () => {
    serve({ fmp: { configured: true, last_call: 'ok' } });
    expect(banner((await mount()).container)).toBeUndefined();
  });

  it('survives a backend too old to send the field at all', async () => {
    // Not hypothetical here: a backend running older code than the folder is
    // this project's most repeated self-inflicted wound, and it is exactly the
    // condition under which a new response field is simply absent.
    serve({ fmp: undefined });
    const { container } = await mount();
    expect(banner(container)).toBeUndefined();
    expect(container.querySelector('nav')).not.toBeNull();
  });
});

describe('the API key tab', () => {
  it('is reachable next to Portfolio and mounts the form', async () => {
    serve({ demo: false });
    const { container } = await mount();

    const labels = [...container.querySelectorAll('nav button')].map((b) => b.textContent);
    expect(labels.at(-1)).toContain('API Key');
    expect(labels.at(-2)).toContain('Portfolio');

    click(tabButton(container, 'API Key'));
    await flush();
    expect(container.querySelector('#set')).not.toBeNull();
  });

  it('withholds it in demo mode, and does not mount the form', async () => {
    // Not because the tab would break, but because the machine storing the key
    // would not be the visitor's. The endpoint refuses independently -- hiding a
    // tab is not a control -- and that is asserted in test_fmp_status.py.
    serve({ demo: true });
    const { container } = await mount();

    click(tabButton(container, 'API Key'));
    await flush();

    expect(container.textContent).toMatch(/Not available in demo mode/);
    expect(container.querySelector('#set')).toBeNull();
  });
});

describe('the language switch', () => {
  /** 2026-12-13. One subscription, in App, has to be enough to redraw the page. */
  const navText = (container) => [...container.querySelectorAll('nav button')].map((b) => b.textContent);
  // A stand-in: newer Node versions shadow jsdom's with one that is not there.
  beforeEach(() => {
    const kept = new Map();
    vi.stubGlobal('localStorage', {
      getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, String(v)),
    });
  });
  afterEach(() => { setLang('en'); vi.unstubAllGlobals(); });

  it('turns the whole page to Chinese and back, and keeps the choice', async () => {
    serve({ demo: true });
    const { container, unmount } = await mount();
    expect(navText(container)).toContain('Scorecard');

    click(container.querySelector('.lang-switch'));
    expect(navText(container)).toEqual(['走勢圖', '估值模型', '評分卡', '選股', '持倉', 'API 金鑰']);
    expect(container.querySelector('.notice-banner').textContent).toMatch(/^示範模式：真實數據/);
    expect(document.documentElement.lang).toBe('zh-Hant');
    expect(localStorage.getItem('language')).toBe('zh-Hant');

    click(container.querySelector('.lang-switch'));
    expect(navText(container)).toContain('Scorecard');
    expect(document.documentElement.lang).toBe('en');
    unmount();
  });

  it('names the other language in that language, so it can be found from either', async () => {
    serve();
    const { container, unmount } = await mount();
    const button = () => container.querySelector('.lang-switch');
    expect([button().textContent, button().lang]).toEqual(['繁體中文', 'zh-Hant']);
    click(button());
    expect([button().textContent, button().lang]).toEqual(['English', 'en']);
    unmount();
  });

  it('sits in one block with the tabs, so neither wraps without the other', async () => {
    // Beside the tabs but not with them, it went alone to a second row in
    // English at every width above 1280. What wraps is CSS, which jsdom does not
    // lay out; that they are one block is what the CSS needs.
    serve();
    const { container, unmount } = await mount();
    expect([...container.querySelector('.header-end').children].map((e) => e.className || e.tagName))
      .toEqual(['NAV', 'lang-switch']);
    unmount();
  });

  it('leaves the open tab and its state alone', async () => {
    serve();
    const { container, unmount } = await mount();
    const tracker = container.querySelector('#t');
    click(container.querySelector('.lang-switch'));
    expect(container.querySelector('#t')).toBe(tracker); // the same node, not a new one
    unmount();
  });

  it('opens in the reader’s choice, else in the browser’s language', async () => {
    // A loop and not `it.each`: the documented test count reads `it(` calls.
    const browser = vi.spyOn(navigator, 'language', 'get');
    for (const [speaks, saved, expected] of [
      ['zh-HK', null, 'zh-Hant'], ['zh-TW', null, 'zh-Hant'], ['en-US', null, 'en'],
      ['zh-HK', 'en', 'en'], ['en-US', 'zh-Hant', 'zh-Hant'], ['en-US', 'nonsense', 'en'],
    ]) {
      browser.mockReturnValue(speaks);
      localStorage.setItem('language', saved ?? '');
      vi.resetModules();
      const fresh = await import('./i18n');
      expect([speaks, saved, fresh.getLang()]).toEqual([speaks, saved, expected]);
    }
    browser.mockRestore();
    expect(getLang()).toBe('en'); // this file's own copy is untouched
  });
});
