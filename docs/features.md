# Features, tab by tab

What each of the six tabs does and why it does it that way. Split out of the README on
2026-08-28; the architecture diagram it belongs under is still
[there](../README.md#architecture).

[← back to the README](../README.md)

---

- **Header — search**: type a ticker *or* a company name and pick from the list;
  typos resolve (`microsft` → MSFT, `tencnt` → 0700.HK) so a slip cannot produce an
  empty chart. Backed by a local cache of SEC's 10,398 US symbols (fetched once through
  OpenBB, free, no key, 2–3 ms) merged with live Yahoo search, which is what reaches HK
  and other non-US listings. Watchlist, holdings and recently viewed tickers sit below as
  one-click chips.
- **Header — language** (2026-12-13): English or Traditional Chinese, from the button beside the
  tabs. A browser set to Chinese opens in Chinese; the choice is kept in the browser. Everything is
  translated but the Financial Models tab below its reading guide, the sentences the backend
  writes (why a model refuses, what a substitution means, a failed request) and whatever the local
  AI says. On a Chinese page the glossary gives the English term beside each Chinese one;
- **Tab 1 — Tracker**: price chart for US + HK tickers (`AAPL`, `0700.HK`, …) with:
  - bars sized to the period — **1-min** for 1d, **5-min** for 5d, **hourly** for 1mo,
    **4-hour** for 3mo, **daily** for 6mo/1y/2y, **weekly** for 5y and max. Daily rather
    than hourly from 6mo up because the indicators are daily-line conventions and the
    chart counts *bars*: a one-year chart at 1h drew a fourteen-**hour** RSI under the
    label RSI(14), and an MA50 spanning 7.7 sessions instead of fifty days. Three
    measured Yahoo limits bound the rest — sub-hourly data is last-60-days only, hourly
    is last-730-days, and a monthly response is capped at 500 bars, which is why `max`
    is weekly rather than monthly (at monthly it would start XOM in 1985 instead of
    1962, silently);
  - intraday bars are drawn on a **GMT+8 clock**, one timeline for both markets: HK reads
    naturally and a US session reads 21:30–03:58, which is when a Hong Kong reader is
    actually watching it. The cost is inherent — a US trading day straddles midnight and
    so spans two calendar dates on the chart. Daily and weekly bars are dates and pass
    through untouched;
  - **indicator windows count bars**, the convention every mainstream charting platform
    uses, so MA50 is 50 minutes on the 1d chart and 50 days on the 5y one. They were
    briefly scaled to trading days instead, so that MA50 meant 50 days everywhere; that
    read well and made the short periods unusable, because a 50-day average does not
    exist inside a one-day chart at any bar size and MA, RSI and MACD simply vanished
    there. The ambiguity that scaling was avoiding is now paid for in the UI rather than
    the maths: the legend names the unit (`bars @ 1h`) and every window states the time
    it actually covers. An indicator is dropped only when the chart holds fewer bars than
    its window, and the chip says how many it needed;
  - chart types: **Candles / Line / OHLC**;
  - toggleable technical indicators, computed locally — **MA10/20/50** overlays,
    **volume** histogram, **RSI(14)** pane with 30/70 bands, **MACD(12,26,9)** pane. The
    maths lives in [frontend/src/indicators.js](../frontend/src/indicators.js); the window
    set and the volume histogram are assembled in
    [frontend/src/components/PriceChart.jsx](../frontend/src/components/PriceChart.jsx);
  - a **±2 SD** dispersion band (off by default), centred on the MA20 already drawn.
    These are Bollinger Bands and are deliberately not called that: `%B`, the usual
    signal read off them, is an exact affine transform of a z-score — `0.5 + z/2k`,
    which the test suite pins to ten decimal places — so a band tag says nothing beyond
    "price is *z* standard deviations from its own recent mean". The plain name
    describes the lines; the eponymous one would import a trading claim this project is
    not making. It exists because the chart had **no dispersion display at all**: price,
    MAs, RSI, MACD and volume all describe level or momentum, and none of them answers
    "is today's 2% move large for this name lately?". Two measured facts are on the
    tooltip so the band is not read as a signal: **88.5%** of closes sit inside it
    (measured over 12,461 daily bars across ten names, not the 95.4% a normal
    distribution implies, because σ is estimated in-sample from the same window),
    so tags run at roughly **28 a year**. It is not sent to the AI;
  - interaction: scroll to zoom, drag to pan, double-click (or **Reset**) to fit,
    zoom ±, **Lin / Log / %** price-scale modes, and a magnet crosshair that snaps to
    OHLC;
  - **drawing tools**: trendlines and horizontal levels, with select, drag, delete and
    clear-all. A horizontal line is labelled with its price at the chart's right edge. Drawings are stored per ticker in SQLite as true UTC epochs, so they
    survive a reload and stay put when the period changes. They are also read by the AI —
    [backend/drawings.py](../backend/drawings.py) computes where the line sits today, its
    slope per day, how far price is from it and how many bars actually touched it
    (within 0.5%), and hands the model those figures tagged `drawn_by: "user"`. A drawing
    is a reader's assertion, not a measurement, and the context says so explicitly;
  - **price alerts** (2026-12-13), in a panel under the chart: type a level, or select a
    horizontal line and press **Alert**. Whether an alert waits for a rise or a fall comes
    from the price when it is set, and one on a line follows the line when it is dragged
    and goes when it is deleted. The page checks every 60 seconds while it is open, on any
    tab; a fired alert shows as a banner at the top of the page and, once the browser
    allows it, as a desktop notification. It fires once, then waits to be re-armed, so a
    price hovering at a level does not notify on every check. Nothing is checked while the
    page is closed, and the quote is Yahoo's, delayed for some exchanges — see
    [limitations](limitations.md). Withheld in demo mode with the rest of the Tracker;
  - **the next earnings date** (2026-12-13), the quote's, the same one the Portfolio lists:
    a dashed green line on the price pane, labelled with the date and `est.` when Yahoo
    marks it an estimate, and a shaded band when the date is a window. It is usually weeks
    past the last bar, so on a daily chart it is placed by counting weekdays and on a weekly
    one by counting weeks; the view is not widened to reach it. While it is out of view the
    label waits at the pane's edge with an arrow, and the line appears on panning to it.
    Minute and hour charts show the label alone; a date that has passed is not drawn. See
    [limitations](limitations.md) for why holidays put the daily line a slot or two late;
  - event markers: coloured dots mark dates with news **or SEC filings**. Hovering
    previews them, **clicking opens a panel** with links (the preview is deliberately
    click-through so it cannot flicker under the cursor). Filter chips toggle each
    category — Earnings, 8-K event, Company news, Macro news, Insider — with live
    counts; insider filings start off because they dominate the feed. Markers land where
    the event did: a story carrying a publication time sits on the bar it was published
    during, and only events that are date-only, or that fall in a gap — after the close,
    over a weekend, on a holiday — snap forward to the next bar, the first session that
    could react. Nothing is silently dropped, and the popup says which precision it has,
    so a marker on the session open is never mistaken for a timestamp. The feed
    blends **company** news with **macro/policy** headlines (Fed, inflation, elections)
    from the ticker's home-market index (S&P 500 for US, Hang Seng for HK), plus SEC
    filings for US listings; a "News behind the chart" list below shows the headlines;
  - "AI outlook" generates a past/present/future analysis; the chat box talks to your
    local AI, grounded in the financial-models reference document, live data for the
    loaded ticker, and any lines you have drawn. Note the grounding is partial: the
    reference document is truncated to the first 16,000 characters to fit a 7–8B model's
    context ([backend/ai_client.py](../backend/ai_client.py)), so roughly its opening 21.2%
    reaches the model and the later sections never do.
- **How to read this page, and a glossary** (Scorecard and Financial Models): each tab opens
  with a closed "How to read this page" of six points and ends with a closed glossary of 24
  terms, each defined as this app computes it. Both are `<details>` elements, so a reader who
  never opens them pays one line; the text lives in `frontend/src/guide.js`.
- **Tab 2 — Financial Models**: pulls the company's financial reports automatically and runs
  a two-stage FCFF DCF — **1 explicit year at the forecast rate, then a 9-year fade** to
  terminal growth, the explicit stage matching the one-year horizon of the consensus that
  feeds it — with editable growth / terminal growth / WACC and a sensitivity grid, anchored
  to analyst consensus growth when available; plus ratio analysis, DuPont ROE
  decomposition, valuation multiples, and revenue trend. Each model **leads with a fair-value
  range** and gives its central estimate second: the range is the one the Scorecard's
  football field draws for the same model, from the sensitivity grid, so the two tabs cannot
  disagree about it. Every DCF shows an **audit row**
  (the beta actually used and where it came from, credit spread and interest coverage, tax
  rate, the exact FCF statement period, forecast shape), the **derivation of the terminal
  rate** against both ceilings it is held under, and **trust checks**: what share of
  enterprise value is terminal value (>75% is flagged), what exit EV/EBITDA multiple the
  terminal value implies against today's multiple, and the same check run backwards — what
  perpetual growth *today's own traded multiple* already assumes, read against long-run
  nominal GDP. A **base-year panel** shows the company's own margin history, decomposes the
  newest year exactly into an operating and a capital leg, and gives the fair value on a
  normalised base beside the reported-year central estimate without choosing between them. An
  **equity-bridge panel** prints the path from enterprise value to a share price term by
  term — net debt, minority interest, preferred, and investment securities the cash-flow
  forecast never counted — with associates shown at their carrying cost and deliberately
  left out of the fair value. On 0700.HK those terms are 28% of enterprise value.
  Every ratio carries a **0–100 quality bar** — the same score the Scorecard computes from
  its calibrated ranges for that company type, so "is 1.0 a good current ratio?" is
  answered in place rather than left to the reader. Metrics the sector profile drops show
  a dashed "not scored for this type" bar. The revenue panel plots the **level as a line**
  (near-range baseline, so its shape is visible) above **year-on-year change as
  zero-centred bars**, because bars scaled from zero made a mature company's four years
  look identical.
  **The DCF is not the only model here.** A bank has no `CFO - CapEx` and a REIT's capital
  expenditure is acquisition rather than maintenance, so those types get the model that fits,
  chosen from the same classification the scorecard uses: **excess return** for banks and
  insurers (book equity plus the present value of the return-on-equity spread over the cost of
  equity, with the spread and the payout ratio the terminal phase implies both printed as the
  assumption they are), and a **two-stage dividend discount computed per share** for REITs -
  per share because REITs issue equity to buy property, so on `O` the aggregate dividend
  compounds at 17.22% against 4.43% per share. Both carry editable assumptions through
  `POST /api/stock/{ticker}/intrinsic`, and both may **refuse**: `O`'s cost of equity regresses
  to 6.20% against a 7.30% pre-tax cost of debt, and a model that discounts a shareholder's
  cash flow at less than the lender ahead of them reports nothing rather than a number. The
  inputs are rendered above that refusal, not below it, so the refusal is arguable.
- **Tab 3 — Scorecard**: deterministic 0–100 score and S/A/B/C/D tier per company, built
  from five pillars (Valuation, Quality, Health, Growth, Momentum) weighted by a sector
  library ([backend/sector_weights.py](../backend/sector_weights.py) — banks, REITs,
  pre-profit companies get substituted metrics). The tier carries a **"Not yet tested against
  returns"** tag: its bands are fixed, and whether higher tiers went on to return more has
  not been checked. Opens with a **computed verdict line**
  naming the strongest and weakest pillar (composed from the scores, not written by the
  AI, so it works offline and never invents a figure). Includes a valuation-range
  "football field" — one price rule across all methods, a labelled axis, and a
  `price above` / `price below` / `in range` read per method. The chart **refuses to draw
  a method that does not apply** (a bank or REIT gets a struck-out DCF row with the
  reason, not a confident wrong number) while drawing the model that *does* apply beside
  it - an excess-return or dividend-discount bar quartiled from its own sensitivity grid,
  so "the DCF does not fit here" and "there is no valuation here" stay different
  sentences, suppresses an EV/Revenue multiple whose peer
  margins are not comparable, treats analyst targets as context rather than a vote, and
  leads with a **bridge** decomposing the distance from the model's value to the price
  into named steps ending in an explicitly unexplained residual. Below it sit an editable
  peer-comparison table and an optional AI-written explanation of the score. A **dividend
  panel**, shown beside the score and not in it, carries ten calendar years of dividends per
  share by ex-date (a year with an unusual number of payments is marked), the trailing
  12-month dividend and yield, 5- and 10-year growth measured between trailing years so a
  shifted payment date does not read as a raise, payout and free-cash-flow cover from the
  annual statements (no FCF cover for banks and insurers, whose profiles drop FCF too), and
  the yield after tax withheld for a Hong Kong resident: 30% for a US company, 10% for an H
  share, 0% for a Hong Kong company, proposed only where the listing and Yahoo's address for
  the company settle it. It has its own request, so a dividend feed that fails empties the
  panel and nothing else; in demo mode only the statement rows appear. The tab also
  shows **score history** —
  every scoring writes a dated row, charted against the price recorded at the time — and
  a **bull vs bear debate** run as three separate AI passes (bull → bear → verdict), so
  disagreement stays visible instead of being averaged into one hedged paragraph.
  Design rationale: [docs/scoring-system-design.md](scoring-system-design.md).
- **Tab 4 — Screener**: paste a list of tickers, score and rank them with the same
  deterministic engine. **Ranking is grouped by company type and never crosses one** —
  two composites from different sector profiles are outputs of different formulas
  (different metric sets, pillar weights and anchor curves), so sorting them into one
  list asserted a comparison the engine never computed. A group with one member is
  listed, not ranked. Cards below 60% coverage are listed but not ranked either — a thin
  card must not take a place in a ranking it cannot support. Click a row to open its
  scorecard. Two buttons load an index into the box, the Hang Seng Index (95 members) and
  the Dow 30, and stop there: the run starts only when asked. A loaded list shows the date
  it was read and its source until the box is edited. The lists are tickers only, shipped in
  `frontend/src/universes.json` and refreshed by `python -m backend.universes`, never at
  runtime. A run takes up to 100 tickers, so the Hang Seng Index fits in one and ranks as one;
  measured 2026-12-12, a first run on a cold cache took 22 seconds for the Dow 30 and 80 for
  the Hang Seng's 95.
- **Tab 5 — Portfolio**: watchlist and holdings. A row with 0 shares is watch-only; add
  shares and a cost basis and it becomes a position with live P&L, weight, top-1/top-3
  concentration and a Herfindahl index. The latest stored score is joined onto each row,
  with the latest ex-dividend date (marked when it has passed) and the next earnings date
  (marked when Yahoo calls it an estimate), both read from the quote the row already fetches.
  Each holding also shows its dividends over the last 12 months at the shares held now,
  converted with its value, and that per share on its cost basis. This is a record of what was paid,
  before withholding tax, not a forecast. The total is withheld while any holding's dividend
  history cannot be read, and its yield on cost needs a cost basis for every holding.
  So does the total P&L: while any holding has no cost basis it is withheld, and the holdings
  without one are named.
  Below the table, a **technical screen** (2026-12-13) reads every watchlist and held ticker
  for RSI(14), where MA20 stands against MA50 and when they last crossed, the distance from
  the 52-week high, and the latest session's volume against the 20 before it. Five chips
  filter the table, together: RSI ≤ 30, RSI ≥ 70, a cross in the last 5 sessions, within 5%
  of the 52-week high, and volume at 2× its average. RSI and the averages are computed from
  the same daily bars, with the same functions, as the Tracker's 1y chart, so each matches the
  right-hand end of that chart, and a click on a ticker opens it there. The 52-week high is
  the quote's traded figure rather than the chart's dividend-adjusted bars. The thresholds are
  conventions and none is tested; withheld in demo mode, whose capture has weekly closes only.
- **Tab 6 — API Key**: the one credential this platform reads. Saving makes one real call to
  FMP **first**, and writes `~/.openbb_platform/user_settings.json` only if the key comes back
  working — so trying a key out cannot cost you the one you already have. Read-modify-write:
  anything else in that file, including other providers' credentials, survives untouched, and
  the previous version is kept as `user_settings.json.bak`. Withheld in demo mode — a key
  would change nothing there, and the machine storing it may not be yours.

All AI features degrade gracefully: until Ollama is installed the site shows an
"AI offline" notice and everything else keeps working.
