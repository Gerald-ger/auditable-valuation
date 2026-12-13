# Changelog

Notable changes to Auditable Valuation. Newest first.
*(Named the Stock Analysis Platform, then the Finance Analysis Platform, until 2026-08-28.)*

> ### ⛔ Do not edit past entries. Append.
>
> Every entry below states what was true on **its own date**, and a number of them are
> deliberately wrong about today. "Seven fixtures" inside an entry dated 2026-08-14 is
> correct; changing it to eight falsifies the record instead of updating it. The measured
> before/after figures are the same: they are readings, not current values.
>
> **An entry that has gone out of date is this file working, not failing.** Add a new dated
> entry at the top. Correct an old one only where it was wrong *when it was written*, and
> say so in place rather than silently.
>
> This binds people and AI assistants equally. An assistant told to "update the docs" or
> "fix the stale numbers" should skip this file and say that it did.

## 2026-12-14 (c) - Version 0.2.1

`pyproject.toml` and the text of the release page, `docs/releases/v0.2.1.md`. It carries everything
since v0.2.0: the fair values corrected in (k) to (n) of 2026-12-13 and in the first entry of this
date, the interface in Traditional Chinese, and Docker. No code changed here.

## 2026-12-14 (b) - The interface in Chinese, third of three parts

The Financial Models tab, and the sentences the backend writes: why a model refuses, what separates
the DCF from the price, the forensic notes, the score's caveat, failed requests, the titles of SEC
filings. With (g) and (j) of 2026-12-13 that is all six tabs.

**The API did not change.** It answers in English to everyone. `frontend/src/sentences.js` holds each
of the backend's 88 sentences as a template, and `said()` recognises one by its fixed words, lifts
the figures out and fills the Chinese. Several sentences sent as one are taken apart; one it does not
know shows as it was sent, whole.

**What keeps it complete:** `backend/tests/test_sentences.py` reads the Python with `ast` and the
list, in both directions. A sentence reworded or added in the backend fails it until the page has it
too. `names.test.js` does the same for where an input came from, and the Financial Models tab is
rendered in Chinese with every branch on and may show no two English words in a row.

**Still English:** the names Yahoo gives to companies, sectors and industries, news headlines, and
what the local AI writes.

**The English page** was read before and after on 14 companies, about 9,270 pieces of text, and
differs in two places, both meant:

- Under the growth sweep it said the growth input "is clamped" to 0-25%. That clamp was removed on
  2026-08-13. It says what the sweep does now.
- A company whose cash flow comes from Yahoo's summary (O) ended its price line with "as of )".

Hong Kong's ten-year has a label in the same form as China's, where it had read
"hkgb 10y less spread".

**313 sentences added, 935 in all.** The wording has had no second reader.

**Tests:** 3 backend, 8 frontend. Seventeen ways of breaking it each failed a test; two of them did
not at first, because the Scorecard's test had a placeholder where the backend's sentences go.

**Suites:** backend **972** (3 new), frontend **427** (8 new).

## 2026-12-14 - A merger's shares, and a value below zero

The two faults (m) found and left. The first turned out to be wider than the growth rate.

**No fair value where the share count has outrun the statements.** KMB read 988.14 against 104.65.
Its forecast revenue growth of 70.1% is a merger's, but so is its share count: 613.7m trading,
331.9m on the balance sheet the model starts from. Taking out the growth alone would have left one
company's cash flow divided by two companies' shares, which is what every other recent share-paid
merger was getting, in the opposite direction. The DCF and the excess return model now refuse where
the listed count is 1.2 times the last full-year balance sheet's, or more. That is the size of issue
NYSE and Nasdaq put to a vote. The dividend model reads the filed count on both sides and is not
affected.

| live, 2026-12-13 | shares now / filed | fair value before | price | score |
|---|---|---|---|---|
| KMB | 1.85 | 988.14 | 104.65 | 66 -> 67 |
| SM | 2.05 | 13.92 | 27.08 | 64 -> 73 |
| PNFP | 1.95 | 40.20 | 84.65 | 66 -> 73 |
| FITB | 1.37 | 34.52 | 46.32 | 66 -> 71 |
| HBAN | 1.29 | 13.33 | 12.64 | 68 -> 71 |
| DVN | 1.83 | none | 40.91 | 62 -> 70 |

- **The scores rise because the free-cash-flow yield goes too,** for the same reason, as it already
  did where no exchange rate could be had. The Scorecard carries a flag.
- **What is not a share issue** was the larger part of the work. On 118 companies ordinary change
  reached 1.16. Left alone: partnership units a company had all along (CVNA, CHTR), receipts worth a
  part of a share (SNY, NGLOY), Berkshire's two classes, and a split Yahoo has not yet carried back
  into the older statements (SNDK, 8 for 1 on 2026-11-20).

**No negative fair value.** DUK read -61.94, -148.8%. The page says the model puts the business below
its debt. The score does not move: the metric takes the lowest mark, as it did. A cell of a
sensitivity table at or under zero reads "≤ 0", and no bar on the chart starts below zero.

**Changed for callers:** `withheld` has two new values, `shares_issued` and `below_zero`, and `info` a
54th key, `lastSplitDate`, `null` in the fixtures.

**Not caught,** and in `docs/limitations.md`: mergers paid in cash, and those under the line.

**Tests:** 13 backend, 2 frontend. Thirteen ways of undoing the change each failed a test.

**Suites:** backend **969** (13 new), frontend **419** (2 new).

## 2026-12-13 (n) - What closes the gap was solved on another beta

Found while checking (m), and older than it.

**Fixed:** the Scorecard names the growth rate at which the DCF would equal the price, and the one at
which it would meet the peer multiples. Both were solved without the price history the DCF itself
uses, so the solver fell back to Yahoo's beta and started from a different fair value than the one on
the page. `reconcile_to_price` and `reconciling_growth` take the same history now. It matters more
since (m): on the other beta a company could be refused a fair value while the page shows one.

**Measured** live, 2026-12-13, growth in year one that would close the gap to the price:

| | fair value shown | the solver started from | before | after |
|---|---|---|---|---|
| 0700.HK | 755.61 | 1,777.69 | -27.0% | -11.1% |
| 9999.HK | 550.54 | 881.77 | -34.2% | -26.2% |
| 0003.HK | 8.68 | 6.63 | 2.6% | -1.5% |
| KO | 18.62 | 15.94 | 32.9% | 29.6% |
| AAPL | 154.73 | 155.18 | 28.4% | 28.5% |

No score, fair value or verdict moved on the ten companies read.

**Tests:** 1 backend, through the endpoint: each rate it names is put back into the DCF and has to
give the price. Leaving the history out in any of the five places fails it.

**Suites:** backend **956** (1 new), frontend **417** (unchanged).

## 2026-12-13 (m) - No fair value where a small error decides it, and London in one unit

The two faults (k) left open, and the numbers behind the first.

**No fair value within 1.5 points of terminal growth.** The three models divide by the discount
rate less terminal growth. At the platform's own rates that gap has to be more than 1.5 points now,
or the page says why there is no figure. 1.5 is where the models' own sensitivity table runs out of
answers: a rate one point lower with growth half a point higher. A rate the reader types is run as
typed, and the refusal says so. This replaces the decision of 2026-08-26 to publish the gap without
a line, which was made because no line had evidence behind it.

Measured live on 97 companies with a fair value, London aside:

| | valued | withheld now | of those, over 7 times the price |
|---|---|---|---|
| report in renminbi | 26 | 10 | 9 |
| report in Hong Kong dollars | 10 | 3 | 0 |
| report in US dollars or others | 61 | 0 | 0 |

- 0939.HK had read 153.32 against 9.82, 1398.HK 118.86 against 7.52, 0857.HK 130.19 against 9.16.
- **The cost:** 0006.HK and 1038.HK lose a figure at 0.73 and 0.79 of their price, which was
  plausible. 0002.HK loses one at 2.19 and `JD` one at 0.36.
- **Scores:** 0857.HK 77 -> 76, 1088.HK 69 -> 66, 0386.HK 66 -> 65, 0002.HK 68 -> 66, 0006.HK
  65 -> 67, 1038.HK 60 -> 61, `JD` 57 -> 62. The other six did not move and no tier changed.
- **On the fixtures** only 0002_HK moves, 68 -> 67, so the demo shows no DCF for it.

**A note on the rest of the companies that report in renminbi.** Where the risk-free rate is below
terminal growth, both tabs say the fair value is likely too high and give the figure with growth
held at that rate. It had been one line in the DCF's audit row and nowhere for a bank, an insurer
or the Scorecard. No rate tried makes these companies come out near their price, so the headline is
left as it is; the figures are in `docs/limitations.md`.

**London, Johannesburg and Tel Aviv prices are restated on the way in.** Yahoo quotes the price,
the analysts' targets, the averages, the 52-week range and the dividends paid in pence, cents and
agorot, and market cap, EPS and book value in pounds, rand and shekels. Checked on 26 listings.
Every comparison across the two was out by 100: fair value, the earnings yield, the peers' implied
price, the dividend yield, and a London holding in the Portfolio's total, where 100 BP.L came to
HK$547,579 and is HK$5,476. The Tracker, the chart, alerts and a holding's cost stay in pence.

| | score before | after | fair value vs price, before | after |
|---|---|---|---|---|
| BP.L | 63 | 75 | -98.7% | +26.7% |
| HSBA.L | 50 | 63 | -98.6% | +39.8% |
| SHEL.L | 69 | 83 | -98.5% | +54.7% |
| VOD.L | 47 | 58 | -96.4% | +255.2% |
| AZN.L | 70 | 76 | -98.8% | +21.7% |
| ULVR.L | 54 | 62 | -97.9% | +110.2% |

**Scores already saved** for these listings keep their value and a price in pence, so their history
shows a step.

**Changed for callers:** `info` has a 53rd key, `quoteCurrency`, `null` in the fixtures. A refusal
of this kind carries `withheld` beside `error`.

**Found, not fixed,** both in `TODOLIST.md`: KMB's forecast growth is a merger's, read as its own;
and DUK is shown a fair value below zero.

**Tests:** 12 backend, 8 frontend, 3 `network`-marked. Fourteen ways of undoing the change each
failed a test. Looked at in a browser, in both languages, at 1280 and 390 px.

**Suites:** backend **955** (12 new), frontend **417** (8 new).

## 2026-12-13 (l) - Peer multiples fell each time a page was opened

Found while measuring (k): 0700.HK's share count had not changed and its peer-implied price had.

**Fixed:** a peer that reports in one currency and trades in another has its two EV multiples
restated onto one, and the result was written into the provider's cached snapshot, the object
every later request is handed. Each opening of a Scorecard within the 15 minutes of the cache
divided by the rate again. `comps_analysis` works on a copy now. It had been so since 2026-08-17,
in v0.1.0 and v0.2.0, and only for peers with two currencies, which is most mainland companies
listed in Hong Kong.

**Measured** live, 2026-12-13, 0700.HK's comparison asked for five times in a row:

| | 1st | 2nd | 3rd | 4th | 5th |
|---|---|---|---|---|---|
| peer EV/EBITDA median, before | 7.21 | 6.16 | 5.26 | 4.49 | 3.84 |
| price implied, before | 269.23 | 228.62 | 193.82 | 164.04 | 138.90 |
| price implied, after | 269.23 | 269.23 | 269.23 | 269.23 | 269.23 |

No score moved: the composite does not read the peer multiples. The valuation chart and what the
Scorecard says about how far the methods agree do.

**Tests:** 1 backend, which fails without the copy. No other place writes into provider output;
every module was searched for it.

**Suites:** backend **943** (1 new), frontend **409** (unchanged).

## 2026-12-13 (k) - Fair value per share counted one class of share

Found while checking (j), and older than it: the platform's first DCF did this.

**Fixed:** the DCF, the excess return model and the peer EV multiples divided the whole company's
equity by Yahoo's `sharesOutstanding`, which counts the listed class alone. A company with A and H
shares, or with two lines like GOOGL and GOOG, was shown a fair value too high by the ratio
between the two. They divide by `impliedSharesOutstanding` now, every class in units of the listed
line, through one function, `financial_models.share_count`. Where Yahoo sends none, the old field
is used. The dividend model already read the filed count and did not change.

**Why not `marketCap / price`,** which gives the same count: the price is refreshed every minute
and the market cap deliberately is not, so fair value would have moved with every quote. London
also quotes in pence against a market cap in pounds, which puts it out by 100.

**Measured** live, 2026-12-13, each company fetched once and valued both ways:

| | price | fair value before | after | score |
|---|---|---|---|---|
| GOOGL | 268.85 | 330.54 (+22.9%) | 158.31 (-41.1%) | 61 -> 56 |
| GOOG | 264.80 | 352.69 (+33.2%) | 160.05 (-39.6%) | 62 -> 57 |
| BRK-B | 560.72 | 588.63 | 388.95 | 70 |
| META | 687.34 | 315.71 | 273.50 | 76 |
| V | 429.40 | 307.47 | 284.16 | 74 -> 73 |
| 1288.HK | 6.43 | 1,207.68 | 106.07 | 67 |
| 1398.HK | 7.52 | 488.06 | 118.86 | 71 |
| 0857.HK | 9.16 | 1,129.31 | 130.19 | 77 |

- 27 companies in all. 18 changed, 6 did not (AAPL, KO, JPM, 0700.HK, 0005.HK and SPG), and 3 have
  no fair value. Only the three scores above moved: for the rest the upside was past the end of
  its scale before and after.
- The count itself against the filed one, on 70 companies: right for nearly all. The two
  exceptions, FOXA and REITs with an operating partnership, are in `docs/limitations.md`.
- No fixture moved. The new field is `null` in all eight, as fields added after a capture are.

**Tests:** 5 backend, and one `network`-marked that checks GOOGL and 1398.HK against their
statements. The three models are compared whole, every grid and diagnostic, because each figure
divides for itself. Six ways of putting the fault back each failed a test.

**Still too high:** the mainland companies, after this, by a separate cause. Their risk-free rate
is 0.92% (China's ten-year at 1.52%, less its sovereign spread) and the last stage of each model
grows at 2.5% for ever, so 0939.HK reads 153.32 against 9.82. Nothing here touches it.

**Found, not fixed:** a London listing is quoted in pence and its fair value comes out in pounds,
so the two are 100 apart. BP.L reads 6.86 against 541.30.

**Scores already saved** keep the value they were recorded with, so the history of a company with
two classes of share can show a step on the day this arrives.

**Suites:** backend **942** (5 new), frontend **409** (unchanged).

## 2026-12-13 (j) - The Scorecard in Chinese, second of three parts

The Scorecard tab, "How to read this page" on both tabs that have one, and the glossary. With (g)
that is five tabs of six. The Financial Models tab and the sentences the backend writes are the
third part. Nothing in the scoring changed, and the English page is word for word what it was.

**Added:**
- **315 sentences** in `zh-Hant.js`, 619 in all. The wording follows `README.zh-Hant.md`, which had
  named the parts of the Scorecard in Chinese first.
- **The glossary gives the English term beside each Chinese one**, because that is the word a
  reader will meet in a filing or on another site.
- **`frontend/src/names.js`**, the short words the backend sends inside its answers: pillars,
  metrics, tiers, flags, the bands of the forensic checks, the valuation methods and what set each
  range, the withholding options. No component writes them, so the check that reads the source
  could not see them.

**Tests:** 8 frontend, none backend.
- `names.test.js` reads the Python in both directions: a word in the list that the backend no
  longer sends fails, and so does a metric, tier, flag or band that has no Chinese name.
- The whole Scorecard is mounted in Chinese with every branch that writes text switched on, and
  must hold no English phrase but those the backend wrote.
- Each was made to fail on purpose, six ways, before it was trusted.

**Measured** in headless Chrome, 2026-12-13:
- **English unchanged:** the headings, cells, notes and tooltips of the Scorecard and Financial
  Models, before and after, for the eight companies in demo mode (3,877 pieces), and the Scorecard
  for KO, 0939.HK and AAPL with live data (1,089). No difference.
- **Layout in Chinese** on AAPL, 0939.HK, O and 0700.HK at six widths from 360 to 1440px. Two
  faults, both at 360px and both fixed: the cover table passed its panel by 3px, and on a bank the
  forensic checks by 19px, because (g) stopped Chinese tables breaking inside a word and those
  cells hold sentences.
- **Suites:** backend **937** (unchanged); frontend **409** (8 new). oxlint: only the existing
  exhaustive-deps warning. Build: 599.4 kB JS, up 36 kB.

**Found, not fixed here:** a fair value per share divides by Yahoo's `sharesOutstanding`, which for
a company with more than one class of share counts one class. The equity it divides is the whole
company's. Yahoo's own market cap over price gives 349.98bn shares for 1288.HK where
`sharesOutstanding` gives 30.74bn, and 12.29bn for GOOGL against 5.89bn, so GOOGL's DCF reads 23%
above the price where the full count puts it 41% below. The upside is a scored metric. No fixture
shows it: on all eight the two counts agree to within 0.3%.

**Not verified:** the wording by a second reader, as in (g).

## 2026-12-13 (i) - Typing T and pressing Enter opened Toyota

Found while checking (h): a check meant for Realty Income, symbol O, had opened Oracle.

**Fixed:** the search scores every match, then keeps the first 32 and sorts. It cut the list
before sorting it, in the order of the index, and a short symbol is inside thousands of company
names, so the exact match could be gone before the sort. Its own docstring says an exact symbol
must never sit below a name that contains it. The list is now sorted first.

**Measured** on the SEC index of 2026-12-11: the exact symbol was dropped for 18 of the 21
one-letter symbols (T, F, C and O among them), 55 of 247 with two letters and 49 of 2,002 with
three. Yahoo's own results put some of them back, below other companies. Now every one- and
two-letter symbol comes first when typed. "tencent" and "apple" still lead to 0700.HK and AAPL.

**Tests:** 1 backend, which fails on the old code. Backend **937**, frontend **401**.

## 2026-12-13 (h) - The language switch went to a row of its own in English

Reported by the reader. (g) measured the Chinese page at 1440 and 390px and the English one at
390px only, and the English tab names are the longer ones: beside the search box they left the
switch 18px short, so on the Tracker, Financial Models and Scorecard it sat alone on a second
row at every width from 1280 up. In Chinese the same happened at 768px.

**Fixed, the report:** the tabs and the switch are one block and wrap together. The search box
gives way first, from 340 down to 260px, and the tabs lose 2px a side, so at 1280 and above
everything is on one row in both languages. Under 760px the switch is beside the name.

**Fixed, found by looking for more of the same** in both languages on all six tabs:
- **Financial Models:** each table's title sat against the table above it and read as that one's
  caption. "1 explicit years" is singular. A space stood before the comma in "perpetual growth ,
  which is above".
- **Portfolio:** the score and the company type touched ("64Financials Bank"), and "0 = watch
  only" was cut short in its box.
- **Phones:** news headlines ran to seven lines in a column of about 110px, and now have their own
  line; dates in the base-year table were broken in two; the grade sat above its score rather than
  beside it; the quote's three figures broke inside themselves in Chinese; the tabs take two rows
  at 360px in English rather than three.
- **Narrow windows:** the chat panel kept 640px of empty space under the Tracker. It grows with
  the conversation there.
- A letter in a tier chip is centred.

**Checked** in headless Chrome with a script that loads each tab once and resizes it, looking for
a page wider than the screen, anything outside its panel, text cut off or overlapping, short
labels on two lines, and the switch alone on a row. Before: the switch alone in 12 of 96 views.
After, none of those faults but one in 72 views of AAPL (six tabs, two languages, six widths),
in 18 of JPM and in 24 of O. The one is "Terminal growth" on two lines beside two lines of prose,
in a column kept narrow on purpose. Multi-word table heads still wrap. Two faults that the fixes
themselves brought in on phones were found this way and by eye before this was committed.

**Tests:** 2 frontend: the tabs and the switch being one block, and the two sentences. jsdom lays
nothing out, so the widths are guarded by nothing that runs in CI.

## 2026-12-13 (g) - The interface in Traditional Chinese, first of three parts

For Hong Kong readers, who had a guide in Chinese to an app in English. This part is the
switch, everything around the tabs, and four tabs: Tracker, Screener, Portfolio and API Key. The
Scorecard follows, then Financial Models with the sentences the backend writes. Until then those
stay in English. Nothing in the scoring changed, and the English page reads as it did, but for
one tooltip ("Close" on the chart's news list is now "Close this list").

**Added:**
- **A button beside the tabs** that names the other language in that language. A browser set to
  Chinese opens in Chinese, and the reader's own choice is kept in the browser.
- **`frontend/src/i18n.js`**, about a hundred lines and no new dependency. The English sentence is
  the key, so a sentence with no translation yet shows in English rather than as a blank, which
  is what allows one tab at a time.
- **`frontend/src/zh-Hant.js`**, 303 sentences. Terms a Hong Kong investor reads in Chinese are in
  Chinese, with the English abbreviation kept where it is what they meet elsewhere.

**Decided with the reader:** follow the browser rather than start every visitor in one language;
Chinese terms with English abbreviations; and three parts, each merged when it is ready.

**Tests:** 19 frontend, none backend.
- `i18n.test.js` reads every translated sentence out of the source. It fails on one with no
  Chinese, on a translation nothing uses, and on one whose values, markup or figures differ from
  the English. It caught a figure in the first draft.
- The switch redraws the page without remounting the open tab, so a half-typed form survives.
- The chart's canvas labels change with it, which React alone would not do.
- Every company type in `sector_weights.py` has a Chinese name.

**Measured** in headless Chrome on an isolated copy with live data, 2026-12-13:
- **No English sentence is left on the four tabs in Chinese.** What remains in Latin letters is
  tickers, abbreviations, news headlines and publishers' names.
- **Phones:** at 390px no tab is wider than the screen in either language. The switch first took a
  row of its own under the tabs; it now sits beside the name, and the header on the Tracker is
  230px in Chinese and 226px in English.
- A two-character column head was set one character above the other at 390px, because Chinese may
  break anywhere. Tables no longer break inside a word in Chinese.
- The chart's dates followed the browser, so an English page in a Chinese browser had Chinese
  months. They follow the page now.
- **Suites:** backend **936** (unchanged); frontend **399** (19 new). oxlint: only the existing
  exhaustive-deps warning. Build: 563.3 kB JS, up 34.8 kB, 16.3 kB of it after compression.

**Not verified:** the wording by a second reader. It was written by the assistant that wrote the
code, and the tests check that a translation is complete, not that it reads well.

## 2026-12-13 (f) - The full app in Docker, on your own computer

For people who have Docker and would rather install nothing else. The image has existed since
2026-08-27 and the docs described it only as a demo to host.

**Added:**
- **Two commands in `docs/development.md`**, in the Traditional Chinese guide too: build the
  image from the repository's address, and run it with `DEMO_MODE=0`. They bind to `127.0.0.1`,
  because the app has no login and Docker's plain `-p 8000:7860` listens on every network the
  computer is on. They keep `app.db` in a named volume.
- **`.github/workflows/container.yml`** builds the image the way the docs say to, asks the demo
  for a score, then saves a position in live mode, removes the container, starts another on the
  same volume and looks for the position. A manual run also asks Yahoo for a quote.

**Fixed:**
- **The image had no `backend/data`.** Docker creates a missing mount point owned by root and the
  server runs as uid 1000, so with the volume it could not have written its database. The
  Dockerfile now makes the folder, and a new volume takes its owner from it. Found by reading the
  Dockerfile against the command, not by a failure: the demo mounts nothing.

**Changed:** the Dockerfile and `docs/development.md` no longer say the image has never been
built. Render has served the public demo from it.

**Not verified:** there is no Docker on the machine this was written on, so both commands are
first tried by `container.yml`. Docker Desktop on Windows and macOS is not tried by anything.
Ollama is out of the container's reach, which the docs say.

## 2026-12-13 (e) - A release that installs with Python alone

For people installing the app rather than working on it. Node builds the page and is not used
to run it, yet everyone had to install it first. The only release, `v0.1.0`, had no file attached
and was 75 commits behind. It had also stopped working: it pins yfinance 1.5.2, which can no
longer read Yahoo's news, and its Tracker loses the quote and the chart when the news call fails
(2026-12-11 (b) and (c)). Nothing in the scoring changed.

**Added:**
- **`deploy/package_release.py`** builds `auditable-valuation-<version>-app.zip`: the committed
  source through `git archive`, plus a built `frontend/dist`. Untracked files have no way in,
  so `backend/data/` cannot leak. The whole source is included because the licence is AGPL-3.0
  and demo mode reads the fixtures under `backend/tests/`. The zip is 2.1 MB.
- **`install.bat` and `install.sh` skip their two Node steps** when `frontend/dist/PREBUILT`
  exists. The marker and not the folder: a checkout built once has the folder too, and skipping
  there would leave somebody who had just pulled on the old page. `npm run build` empties
  `dist/`, so the marker goes with the build it describes.
- **`.github/workflows/release.yml`** installs the zip on Windows, macOS and Linux with a failing
  `node` and `npm` first on the path, starts it in demo mode and asks it for a score. A version
  tag then gets a **draft** release; publishing is done by hand. It refuses a tag that differs
  from `pyproject.toml`, and a version without `docs/releases/v<version>.md`.
- **The licences of the bundled packages**, in `dist/third-party-licenses.md`. Minification had
  stripped every notice, and React (MIT) and lightweight-charts (Apache-2.0) ask that theirs go
  with copies. The demo site serves it too. fancy-canvas is listed as MIT without a text,
  because its npm package ships none.

**Changed:**
- `start-demo.bat` and `.sh` go through `run` in the zip, where there is no Vite to start.
- `start.bat`, `start.ps1` and `start.sh` stop with a line pointing to `run` when
  `frontend/node_modules` is absent. "Start" is the name a reader tries first, and it used to
  open a window that failed on a missing `vite`.
- The version is 0.2.0. The README and the Traditional Chinese guide lead with the zip.

**Tests:** 10 backend: what the zip holds, what it must never hold, executable bits and line
endings, the refusals, and the marker being the same in all four scripts. Backend **936**;
frontend **380**, unchanged. The bundle is byte-for-byte the one in (d), by its hash.

**Measured** on Windows, 2026-12-13, from a zip of these changes:
- With `node` and `npm` replaced by scripts that fail and leave a trace, `install.bat` finished
  in 84 s with pip's cache warm, and neither was called. The app served its page, its licences
  and a live AAPL score.
- With the marker taken away, the same folder asked for Node, as before.
- A database written by `v0.1.0`'s own code opened in this version with its position and its
  score intact, which is what the release notes tell readers to do.
- The longest path in the installed environment is 134 characters, so the folder can use 124
  before Windows' 260 limit. A default "Extract all" into Downloads uses about 85.

**Not verified here:** the install on macOS and Linux, which `release.yml` runs; a Windows
account with long paths switched off; and the warning Windows may show for unsigned scripts.

## 2026-12-13 (d) - The next earnings date on the price chart

For readers holding through a release, who could see the date in the Portfolio's Earnings
column but not where it falls against the chart they trade from. Nothing in the scoring changed.

**Added:**
- **A dashed green line on the Tracker's price pane at the next earnings date**, labelled
  `Next earnings 2027-01-28 est.`. The date is the quote's, the same one the Portfolio lists,
  so the two cannot disagree. A date given as a window is a shaded band with a line at each
  end, labelled `start to end`.
- **Placed past the last bar by counting** (`frontend/src/earningsMarker.js`). The chart has no
  dates there, but lightweight-charts 5.2.0 places any slot past the last bar: its
  `logicalToCoordinate` is arithmetic on bar spacing, read in the library's source. A daily
  chart counts weekdays to the date; a weekly chart counts weeks. Holidays are not taken out,
  so on a daily chart the line can sit a slot or two late; the note under the Markers chips
  says so on daily charts, and the label carries the exact date.
- **The view is not widened to reach it.** While the line is out of view, its label sits at the
  pane's right edge with an arrow, `Next earnings 2027-01-28 est. →`, and the line appears on
  panning right. Panned past it, the label moves to the left edge, `← Next earnings …`.
- **Minute and hour charts (1d to 3mo) show the label alone**, with no arrow. A slot there is a
  bar of the session, and a date weeks out is too many of them to count reliably.
- **A date that has passed is not drawn**, even when Yahoo has not yet replaced it. "Passed" is
  measured against the reader's own date, as the Portfolio does, so the two agree;
  `todayIso` moved from the Portfolio into `format.js` so both use one function.
- The line is a pane primitive on the price pane, not a second series primitive, so the
  drawing tools and their tests are unchanged. The Earnings marker chips and the line share
  one colour constant.

**Decided with the reader:** a line placed by counting, with a label at the edge, rather than a
label alone or a time axis extended with blank future dates (that would have put empty slots
under the crosshair, the drawing tools and the double-click fit); and the period buttons keep
their width rather than stretching to the date.

**Why not widen the view:** on 2026-12-13 the twelve names read (AAPL, MSFT, KO, TSLA, XOM, JPM,
O, 0700.HK, 0005.HK, 0939.HK, 0002.HK, 9988.HK) had dates 24 to 76 weekdays past the last bar,
2026-12-11. All twelve were single days, ten of them estimates. Reaching 0939.HK's 2027-03-29
on its 6-month chart would add 76 slots to 125 bars, 61% of the chart's width in blank space.

**Tests:** 26 frontend, none backend.
- The weekday and week counts, worked from a calendar. JPM's 2027-01-14 is 24 weekdays and
  22 NYSE sessions after 2026-12-11, because Christmas and New Year's Day are both Fridays.
- Placement:
  - a single date and a window;
  - a passed date, and a window still open today;
  - today's bar, and a weekly chart;
  - an hour chart;
  - missing or malformed dates.
- What is painted, through a canvas stand-in:
  - the label after the line, or before it near the right edge;
  - the band;
  - the edge labels and their arrows.
- The chart reading the date from its prop, repainting for a new one without a rebuild, and
  showing the weekday note only when it applies.
- The Tracker handing the quote's date to the chart.
- `todayIso` reading the local date, not UTC.

**Measured** on an isolated copy with live Yahoo data, 2026-12-13, in headless Chrome:
- AAPL, 1y: the label waited at the right edge; one wheel notch right showed the line about four
  slots inside the edge, with its label moved to the line's left to stay in the pane.
- AAPL, 5y (weekly): the label at the edge, then the line seven weeks past the last bar. There
  was no weekday note, which is right for a weekly chart.
- AAPL, 1d (minute bars): the label alone, without an arrow and without the note.
- 0939.HK, 6mo, four notches right: the line at 2027-03-29, and the weekday note beside the one
  saying SEC filings are US-only.
- **Phones:** at 390px the edge label fits inside the pane, and the page is no wider than the
  screen.
- **Suites:** backend **926** passed (unchanged); frontend **380** (26 new). oxlint: only the
  existing exhaustive-deps warning, now at `PriceChart.jsx:665`. Build: 528.5 kB JS, up 3.1 kB.

**Not verified:**
- A date given as a window, live. None of the twelve names had one on 2026-12-13, so the band
  is tested only through the canvas stand-in.
- How often Yahoo's estimate moves before the company confirms the date.

## 2026-12-13 (c) - A technical screen for the watchlist

For readers trading over days or weeks, who had to open each chart in turn to see which names
were stretched, crossing or trading heavily. Nothing in the scoring changed.

**Added:**
- **A Technical screen panel on the Portfolio tab**, under the positions table, covering every
  watchlist and held ticker. Each row shows:
  - the distance from the 52-week high;
  - the last close and its date;
  - RSI(14);
  - where MA20 stands against MA50, and when they last crossed;
  - the latest session's volume over the average of the 20 before it.
- **Five chips filter the table, together**, each counting the names that meet it:
  RSI ≤ 30, RSI ≥ 70, an MA20/50 cross in the last 5 sessions, within 5% of the 52-week high,
  and volume at 2× its 20-day average. A figure that meets its condition is marked with a
  surface step and weight, not a colour: green and red already mean up and down, and an RSI
  of 75 is no more good news than one of 25.
- **The figures are the chart's own.** Each ticker is read through the request the Tracker's
  1y chart makes and computed with its functions (`frontend/src/technicals.js`), so each is
  the one at the right-hand end of that chart. RSI is shown to two decimals, as the chart
  prints it. A click on a ticker opens its chart.
- **The 52-week high is the quote's** (`main.from_high_pct`), sent with each portfolio row in
  the trading currency. The chart's bars are adjusted for dividends and the high everyone
  quotes is the traded one. Measured 2026-12-13 on six names: Yahoo's figure equalled the
  highest unadjusted daily high on all six. On 0939.HK the price was 8.48% below the quote's
  high and 6.67% below the adjusted bars' high; on AAPL both were 6.15%.
- **Read on opening the tab**, four charts at a time, through the backend's 15-minute cache.
  The same list reloaded after editing a position is not read again. The 52-week column comes
  first because it arrives with the row, so it shows while the chart columns are still loading.
- **Withheld in demo mode**, whose capture has weekly closes only.

**Decided with the reader:** MA20/50 rather than 50/200, because both are drawn on the chart
and 200 is not; reading on open rather than on a button; and fixed conventional thresholds
rather than adjustable ones.

**Tests:**
- 7 backend: the distance from the high, signed and absent without both figures, and the row
  carrying it unconverted.
- 23 frontend:
  - the cross worked by hand on 2- and 3-bar averages;
  - the volume ratio leaving the latest bar out of its own average;
  - each threshold including its boundary;
  - the panel reading four at a time, filtering, counting, not re-reading, and the demo notice;
  - the jump to the chart.

**Measured** on an isolated copy with live Yahoo data, 2026-12-13, six names (0005.HK,
0700.HK, 0939.HK, AAPL, KO, TSLA):
- **An independent check.** RSI, the cross and the volume ratio were recomputed in Python from
  the same `/history` bars, with a separate Wilder implementation and pandas rolling means.
  All six agreed with the panel on every figure, RSI to two decimals.
- AAPL's RSI read 40.65 on the panel and on the Tracker's RSI label.
- The volume ratios matched a direct yfinance reading taken before the panel existed.
- **Phones:** at 390 and 360px no tab is wider than the screen. Letting the cross column wrap
  had made each row nine lines tall at 390px, so the table's cells no longer wrap and it
  scrolls in its own box; the panel went from 1243 to 654px.
- **Suites:** backend **926** passed (7 new); frontend **354** (23 new). oxlint: only the
  existing `PriceChart.jsx:643` warning. Build: 525.4 kB JS, up 5.9 kB.

**Not verified:**
- The screen during a trading session. These readings were taken on a weekend, so no bar was
  in progress and the volume ratios were of complete sessions.
- Whether any of these conditions says anything about what follows. None is tested.

## 2026-12-13 (b) - Price alerts on the Tracker

For readers trading a level, who had to keep the chart in front of them and watch it. An
alert now watches it while the app is open.

**Added:**
- **A Price alerts panel under the Tracker's chart.**
  - Type a level and press Set alert, or select a horizontal line on the chart and press the
    new **Alert** button in the drawing toolbar.
  - Every alert is listed, this ticker's first; another ticker's name opens it. Each row says
    what it waits for and the last price read, or when it fired and at what price.
  - A fired alert stays listed until it is re-armed or deleted. Firing once is deliberate: a
    price hovering at a level would otherwise notify on every check.
- **The direction comes from the price, not from a setting.** Setting or re-arming an alert
  reads the price now, and it fires when a later reading lands on the other side of the level,
  or on it (`backend/alerts.py`). So a line dragged from above the price to below it turns a
  wait for a rise into a wait for a fall, with nothing recomputed.
- **An alert on a line follows the line.** Dragging the line moves the level; deleting it, or
  clearing the chart, deletes the alert.
- **A check every 60 seconds while the app is open, on any tab.**
  - `POST /api/alerts/check` reads each armed ticker's price once, four at a time, through the
    same 60-second cache as the rest of the app.
  - A fired alert shows as a banner at the top of every tab, and as a desktop notification
    once the browser allows it; a button in the panel asks.
  - The first check runs when the page opens, so a level crossed while it was closed, and
    still crossed, is reported then.
  - Two open tabs cannot both fire one alert: marking it fired succeeds only on an alert that
    is still armed.
- **Refusals that say why:** a trendline (its level changes with every bar), a second alert on
  one line, a ticker whose price cannot be read, and a level the price sits on exactly.
- **The first schema migration.** `store._MIGRATIONS` had been empty by design, so that the
  machinery was proven before anything depended on it. The alerts table is its first entry.
  - A test runs it on a database built as it stood before, rows and all, and another on one
    left half-upgraded.
  - The three existing migration tests now add their probe after the real list rather than
    replacing it.
- **Demo mode refuses alerts** (403): its prices are frozen, so one could never fire. The
  Tracker, where alerts are set, was already withheld there.
- Endpoints: `GET` and `POST /api/alerts`, `POST /api/alerts/check`,
  `POST /api/alerts/{id}/rearm`, `DELETE /api/alerts/{id}`.

**Fixed:**
- **Horizontal lines show their price.** Each line's label was drawn six pixels past its
  end, and a horizontal line ends at the chart's right edge, so the label was clipped and no
  line ever showed the price it carries. It is now drawn inside the end, right-aligned. A
  line with an alert reads, for example, "320.00 · alert", or "· alert fired" once it has
  fired. Trendline labels still follow their end point.

**Tests:**
- 31 backend:
  - when a pair of readings counts as reaching the level (eight cases);
  - the migration;
  - the endpoints, with the price stubbed.
- 37 frontend: the check's schedule, the notification, the panel, the banner, the chart's
  Alert button and line labels, where a label is drawn, and the Tracker's wiring.

**Measured** on an isolated copy with its own database, 2026-12-13, with live Yahoo prices on
a weekend, so none moved:
- **The migration**, on the copy's database from before this change: version 0 to 1, with its
  6 positions and 125 score rows intact.
- **The refusals** answered 409, 400, 502 and 400, as listed above.
- **A line with an alert**, dragged from 350 to 320 with the price at 338.65: the level
  followed, and the alert turned to wait for a fall.
- **A crossing**, simulated by setting one alert's last reading to the far side of its level:
  - the next check fired it, with the price and Yahoo's own quote time;
  - the check after did not fire it again;
  - re-arming made it wait for a rise from 338.65.
  - In the browser, an alert set up the same way fired at the page's first check and showed
    its banner.
- **Check time:** 2 tickers uncached 1.24 s, 8 tickers with 6 uncached 1.37 s; a cached
  check 0.01 to 0.06 s.
- At 390 and 360px no tab is wider than the screen (Chrome). At 1440px a line with an alert
  and one without both show their labels inside the chart.
- **Suites:** backend **919** passed (31 new); frontend **331** (37 new). oxlint: only the
  existing `PriceChart.jsx` warning, now at line 643. Build: 519.5 kB JS, up 7.0 kB.

**Not verified:**
- A crossing in live trading. No price moved during the measurements, so every firing above
  was simulated by editing the last reading in the copy's database.
- A desktop notification appearing. Headless Chrome shows none; the permission button and
  the call are tested with a stand-in.
- How a check behaves in a tab left in the background for hours, beyond Chrome's documented
  limit of about one timer a minute.

## 2026-12-13 - The Screener can load the Hang Seng Index and the Dow 30

For readers who wanted to screen an index and had to type its members one by one. Nothing in
the engine changed.

**Added:**
- **Two buttons above the Screener's box**, "Hang Seng Index · 95" and "Dow Jones 30 · 30".
  - A click fills the box and stops there. A 95-name run takes over a minute on a cold
    cache, so it starts only when asked.
  - A loaded list shows its size, the date it was read and a link to its source. Editing the
    box removes that line, so it never describes a list that has since changed.
- **The lists are tickers only**, in `frontend/src/universes.json`, each with its date and source.
  - Hang Seng Index: 95 members as of 2026-12-11, from the Hang Seng Indexes Company's
    constituent feed. The count matches the provider's own, and its November 2026 review,
    which left the index unchanged.
  - Dow 30: as of 2026-12-10, from the daily holdings of SPDR's DIA. GOOGL is in and VZ is out,
    matching S&P's June 2026 announcement.
  - **No company names.** Which companies make up an index is what the provider announces in
    its own press releases. The names in the two feeds are the providers' own text, and
    HKEX's guidance points redistribution of Hang Seng index data to HSIL's licence
    agreements. HSIL's own terms were not retrieved.
- **`python -m backend.universes` refreshes both lists.** It reads the two sources, prints
  which tickers joined (with their names) and which left, then rewrites the file. Standard
  library only, never called at runtime. When to run it is in TODOLIST.

**Changed:**
- **A Screener run takes up to 100 tickers, up from 50**, so the Hang Seng Index fits in one
  run and ranks as one; two runs would give two rankings that cannot be read as one. The fetch
  is still four at a time.

**Tests:**
- 13 backend.
  - The parsers are tested on small inputs built in the test, so no third-party file is
    committed.
  - The committed lists are tested as data: dated, sourced, unique, sorted, within the limit,
    spelled as yfinance spells tickers, and holding no names.
- 4 frontend: a preset fills the box without running, shows its provenance, drops it on edit,
  and sends the whole list in one run.

**Measured** (an isolated copy with its own database, 2026-12-12):
- Dow 30, first run on a cold cache: 22.2 s, 30 scored, 0 failed.
- Hang Seng 95, first run: 79.8 s, 95 scored, 0 failed, in 14 classification groups. Run
  again: 0.26 s, from the cache.
- At 390px the Screener does not overflow (Chrome).
- Suites: backend **888** passed (13 new); frontend **294** (4 new). oxlint: only the existing
  `PriceChart.jsx:622` warning. Build: 512.4 kB JS, up 2.0 kB.

**Not verified:**
- How long the Hang Seng address keeps working. It is the site's own data request, not a
  documented API.
- 10 of the 95 Hang Seng names were classified as real estate / REIT. Whether the property
  developers among them belong in that profile was not investigated here.

## 2026-12-12 (i) - How to read the Scorecard and Financial Models, and a glossary

For readers new to valuation, who met DCF, WACC, Altman Z and twenty other terms with no
explanation anywhere on the page. Nothing in the engine changed.

**Added:**
- **"How to read this page"** at the top of the Scorecard and Financial Models tabs.
  - Six points each, in the order the tab draws things.
  - The Scorecard's covers:
    - what the score is;
    - that the letter is untested;
    - why profiles cannot be compared;
    - what confidence measures;
    - how to read the football field;
    - what a dashed line means.
  - The Models tab's covers:
    - the range and the central estimate;
    - which model a company gets;
    - the audit rows;
    - the risk in editing assumptions until the answer suits;
    - the base-year panel and the bridge;
    - the ratio bars.
- **A glossary of 24 terms** at the bottom of both tabs, in alphabetical order, each defined
  as this app computes it rather than as a textbook would. For example, beta is against the
  home index from five years of weekly returns, and the fair-value range is the middle half
  of the sensitivity table.
- **Both are closed `<details>` elements.** A reader who never opens them pays one line each,
  and they open by click, tap or keyboard with no script.
- **The text lives in `frontend/src/guide.js`.** Every statement restates something the code
  or docs already say, and a comment beside each names where. The tier bands are deliberately
  not quoted, and a test fails if they are, because `scoring.TIERS` would leave a copy here
  stale. Further tests keep the glossary sorted, without duplicates, and every definition a
  full sentence. The sort test caught one misplaced pair before this was committed.

**Measured:**
- Opened, at 1440px the Scorecard's guide is 231px tall and the glossary 874px, in two columns.
  At 390px the glossary is one column, and neither tab overflows (Chrome).
- Suites: backend **875** passed; frontend **290** (6 new). oxlint: only the existing
  `PriceChart.jsx:622` warning. Build: 510.4 kB JS, up 6.1 kB, nearly all of it the text.

**Not verified:**
- Whether a new reader understands the definitions. They were checked against the code, not
  against readers.

## 2026-12-12 (h) - The fair value leads with its range, the tier says it is untested, and no tab is wider than a phone

Two changes for readers who would otherwise take a figure as more certain than it is, and one
for readers on a phone. No score changes.

**Added:**
- **"Not yet tested against returns" beside the tier** on the Scorecard. A letter grade reads
  as a rating, and this one has never been checked against what followed. Until now that was
  stated in the README's limitations and nowhere near the grade. Hovering explains that the bands are
  fixed and that checking them needs about two quarters of score history. The bands themselves
  are not repeated in the text, so they cannot drift from `scoring.TIERS`. It is not the
  dashed "not included in the score" tag: on this tab that tag means a figure outside the
  score, and the tier is the score.
- **Financial Models leads with a fair-value range** on the DCF, excess return and dividend
  discount panels, and gives the central estimate beneath it. One figure to two decimals read
  as more precise than the model is: on XOM the beta interval alone moves it from 123 to 228
  (`docs/limitations.md`).
  - **The range is the Scorecard's bar for the same model.** `main.with_band` attaches it
    with the football field's own functions (`comps._dcf_band` and the other two), on
    `/analysis`, `/dcf` and `/intrinsic`, so the two tabs cannot disagree. A test checks
    each model against the football field row computed from the same result.
  - **"Upside" is now "Upside to central estimate"**, and four sentences further down the DCF
    panel that called the point "the headline" now call it the central estimate, or the
    fair value where they also cover the range.
  - **A refused model is unchanged**, and a model with no usable grid cell shows the single
    figure under its old label.
  - On the fixtures:

    | Ticker | Model | Range | Central estimate |
    |---|---|---|---|
    | AAPL | DCF | 95.84–130.41 | 111.88 |
    | XOM | DCF | 106.10–182.58 | 129.42 |
    | 0700.HK | DCF | 624.62–844.47 | 726.27 |
    | JPM | Excess return | 254.58–342.18 | 294.70 |

    Live, AAPL read 131.93–181.14 around 154.73, the same as its Scorecard bar.

**Fixed:**
- **No tab is wider than a phone.** Measured with Chrome at 390px before the fix, every tab
  was 563px, because the six-tab row did not wrap. Under that, more elements passed the edge
  on their own:
  - the Tracker grid, 459px;
  - the Scorecard's banner buttons and peer field;
  - the period buttons;
  - the three tables in Financial Models.

  The football field had a worse problem. Its fixed label and range columns left a few pixels
  for the bars, which collapsed to a line under overprinted axis labels. What changed:
  - The tab row and the period buttons wrap.
  - The two grids use `minmax(0, 1fr)`.
  - Under 640px:
    - the tables scroll inside their own box;
    - the football field gives each method three lines: name, a full-width bar, range.

  After the fix, every tab is exactly the screen width:
  - at 390px on AAPL, JPM and 0700.HK;
  - at 360px on AAPL and JPM.

  768px and 1440px were measured too and do not overflow. The TODOLIST entry from 2026-08-26
  moves to Done.

**Measured:**
- Suites: backend **875** passed (6 new, 30 deselected); frontend **284** (5 new). oxlint:
  only the existing `PriceChart.jsx:622` warning. Build: 504.3 kB JS, 29.1 kB CSS.

**Not verified:**
- On a real phone. The widths above are Chrome's device emulation; Safari on iOS was not
  tested.

## 2026-12-12 (g) - The portfolio's total P&L no longer counts an uncosted holding as gain

Found while checking entry (f) on live data. It had been wrong since the total P&L existed.

**Fixed:**
- **A holding entered without a cost basis added its whole market value to the total P&L.**
  The total cost summed only the holdings that had a cost, while the total value summed all of
  them, and the P&L was the difference. Measured on six live rows, one of them 0939.HK with no
  cost: the total read +80,332.95, while the rows add to +70,512.95. The gap, 9,820, is 0939.HK's
  market value. The percentage beside it was inflated the same way.
- **Now the total P&L, its percentage and the total cost are withheld while any holding has no
  cost basis**, and the box names those holdings ("needs a cost for 0939.HK"). This is the rule
  entry (f) set for the total's yield on cost, which now rests on the same total cost. Rows,
  value, weights and dividends do not depend on the cost and are unchanged. A watchlist row
  has no shares and no value, so a missing cost there withholds nothing.

**Measured:**
- Of the three new backend tests, the one that reproduces the bug fails on the previous code:
  total P&L 35,180 where the costed holding gained 25,360. The other two fail there only because
  the field naming the holdings did not exist.
- Suites: backend **869** passed (3 new, 30 deselected); frontend **279** (1 new).

## 2026-12-12 (f) - Dividend income and yield on cost in the portfolio

For income investors, the Portfolio now shows what the holdings paid. It finishes the dividend
work of entry (e), which added the history this reads. No score changes.

**Added:**
- **A "Dividends 12m" column and a "Dividends, last 12 months" total.** Each holding shows its
  dividends per share over the last 12 months times the shares held now. In brackets is that
  per-share figure on its cost basis ("on cost"). The total shows its yield on market value and,
  when every holding has a cost basis, on cost. The window is the dividend panel's own
  (`dividends.trailing`), so the two tabs cannot disagree about what a year paid.
  - **A record, not a forecast, and before withholding tax.** The tab says both. A special
    dividend inside the window or a cut since it shows on the Scorecard's panel and is not
    guessed at here.
  - **Converted with the value; the ratios are not.** The income is in the trading currency
    and is converted to HKD with the market value, cost and P&L. Yield on cost compares two
    figures in one currency, so the rate cancels. The per-share figure stays in the trading
    currency beside the price and cost.
  - **"None" and "—" are different answers.** A company that paid nothing reads "none" and
    adds zero. A history that could not be read is a dash with the reason on hover, and the
    total is withheld while any holding's is missing. The tab names those holdings, as it
    already names a currency it could not convert.
  - **Yield on cost needs every holding's cost.** Over only the holdings that have one, the
    income would include holdings whose cost the denominator leaves out. The total's yield on
    market value still shows; hovering it says why "on cost" is missing.
- **`main.income_values`**, a pure function beside `position_values`, so the row contract is
  pinned by tests rather than reachable only through the endpoint.
- The P&L and dividend cells no longer wrap. The table already scrolls sideways on a phone;
  wrapping only made the rows with a percentage taller than the rest.

**Measured:**
- Live, in an isolated copy with its own database, six rows:
  - KO: 2.12 US dollars a share from 4 payments, 100 shares, 1,659.96 HKD, 4.2% on a cost of 50.
  - 0005.HK: 5.87 HKD from 4 payments, 9.8% on a cost of 60.
  - 0700.HK: 5.30 HKD from 1 payment.
  - TSLA: "none".
  - An AAPL watchlist row is not asked for a history.
  - Total: 5,007.05 HKD, a 2.76% yield. No yield on cost, because 0939.HK was entered without
    a cost.
- **Each holding costs one more request on a cold load.** With six rows, the cold load went
  from 2.4 s to 4.1 s, measured twice each way against `main`. A warm load, with the histories
  in the provider's TTL cache, took 1.1 s. A Scorecard opened on a holding afterwards reads the
  same cached history.
- Suites: backend **866** passed (8 new, 30 deselected); frontend **278** (4 new). oxlint:
  only the existing `PriceChart.jsx:622` warning. Build: 503.4 kB JS.

**Not verified:**
- The cost basis is assumed to be in the trading currency, which is what the form already
  implies ("Price and cost per share stay in each holding's own currency"). A cost entered in
  another currency would give a wrong yield on cost, as it already gives a wrong P&L.
- The README's Portfolio screenshot predates both new columns and was not retaken.

## 2026-12-12 (e) - Dividends on the scorecard, and dividend and earnings dates in the portfolio

For investors who buy for income, and for anyone who wants to know what is due before it
arrives. The score does not change: the new panel sits below it with the same "not included
in the score" tag as the forensic checks, and no golden score moves.

**Added:**
- **A dividend panel on the Scorecard** (`frontend/src/components/DividendPanel.jsx`, data from
  the new `backend/dividends.py` through `GET /api/stock/{ticker}/dividends`). It shows:
  - the last 12 months' dividends per share and the trailing yield;
  - 5- and 10-year growth;
  - the latest ex-dividend date and, for US listings, the payment date;
  - ten calendar years of dividends with the payment count. A year whose count differs from
    the usual one is marked;
  - payout ratio and free-cash-flow cover for the last four fiscal years, from the statements.

  Four choices in it, each measured on live data on this date:
  - **The 12-month window is strict.** KO's ex-dates fell on 1 December in both years, and an
    inclusive window summed five quarterly payments, 2.63 and a 2.8% yield, against 2.12 and 2.25%.
  - **Growth compares trailing years, not calendar years.** CCB and ICBC went from one payment
    a year to two in 2025. CCB's calendar totals give 12.8% a year from 2020 to 2025; the
    trailing years give 3.7%. A suspension year is named in the panel, because HSBC's
    five-year rate, 28.0% a year, is measured from the 2021 restart.
  - **"Paid in every calendar year since"** counts back from the last gap rather than quoting
    the first record. Apple's first dividend is 1987, and it paid nothing from 1996 to 2011.
  - **No free-cash-flow cover for banks and insurers.** Their profiles already drop every FCF
    metric. CCB's operating cash flow came to 14.9 times its 2025 dividend, a number about
    deposits rather than the dividend. REITs get a note saying a payout above 100% of net
    income is normal for them (Realty Income: 276% in 2025).
- **After-tax yield for a Hong Kong resident**, with a "Before tax" choice:
  - **30% for a US company:** IRS Publication 515; the IRS list of income tax treaties has no
    Hong Kong.
  - **10% for an H share:** Guo Shui Han [2011] No. 348, with the Mainland–Hong Kong
    arrangement capping dividends at 10%.
  - **0% otherwise:** Hong Kong levies no withholding tax on dividends (FSTB).

  A rate is proposed only for a US listing of a company Yahoo places in the United States, or a
  Hong Kong listing of one it places in Hong Kong. Yahoo gives an address, not a place of
  incorporation, and reads "China" for both CCB (an H share, 10%) and Tencent (Cayman, 0%), so
  everything else opens on "Before tax" and says why.
- **Ex-dividend and Earnings columns in the Portfolio.** Both are read from the quote each row
  already fetches, so they cost no request. A passed ex-dividend date is greyed and says so,
  because Yahoo keeps the last one until the next is announced. An earnings date says when it
  is Yahoo's estimate. Ex-dividend dates are read in UTC: Yahoo stores them at midnight UTC, so
  in New York KO's date would be the evening before. Earnings dates are read in the exchange's
  zone, since a Hong Kong release before the open is the previous day in UTC.
- **`get_dividends` on both providers.** In demo mode it raises, because the capture has no
  dividend history. The panel then shows its statement rows and says why the rest is missing,
  rather than drawing a company that never paid.

**Measured:**
- **The per-share series is in the trading currency** for HSBC (declared in US dollars:
  0.778 HKD is US$0.10) and CCB (declared in renminbi, converted). Yahoo's own trailing
  fields mix the two: `trailingAnnualDividendRate` gave HSBC 0.75 against a price of 123.4. The
  panel reads only the payments. A new `network` test pins the conversion on both, and the panel
  flags a trailing yield more than three times off Yahoo's indicated yield. A currency mix-up
  between US and Hong Kong dollars is 7.8x and trips that flag; renminbi read as Hong Kong
  dollars is about 1.1x and does not.
- Live through the endpoint:
  - KO: 2.25% trailing, 1.57% after 30%, growth 4.8% (5 years) and 4.2% (10 years).
  - CCB: 4.78%, opens on "Before tax".
  - Realty Income: monthly, next ex-date 2026-12-31 shown as upcoming.
- Suites: backend **858** passed (37 new, 30 deselected); frontend **274** (13 new). oxlint:
  only the existing `PriceChart.jsx:622` warning.
- **Build: 501.9 kB JS, up from 493.8 kB, which now trips Vite's 500 kB advisory.** It is a
  warning, not a failure. Left as it is rather than raising the limit or splitting the bundle
  to get under it.

**Not verified:**
- Withholding for HK-listed companies incorporated outside Hong Kong and mainland China (for
  example Luxembourg or Italy). These are left to the reader rather than given a rate.
- Earnings dates for HK names are mostly Yahoo's estimates. They are labelled as estimates
  and were not checked against company announcements.

## 2026-12-12 (d) - Install and run in two steps, and a guide in Traditional Chinese

The project is shared as an app people install for themselves, with the hosted demo as its front
door. That follows from the licence position in `docs/data-sources-review.md` §3: live data comes
from yfinance, which is personal-use-only. Until now, installing meant five commands across two
toolchains, and running it meant two processes, a dev server and port 5173. Neither suits an
investor who wants the app rather than the source code. Nothing in the engine changed.

**Added:**
- **`install.bat` / `install.sh`.** They find Python 3.12–3.14, create `backend/.venv`, and run
  the README's install commands in the same order. Then they run `npm ci` and build the frontend.
  Each stops at the first step that fails, with a line naming that step. Running one again reuses
  the virtualenv, which also makes it the way to update. On Windows the `py` launcher is tried
  before `python`, because `python` on a fresh Windows can be the Microsoft Store stub.
- **`run.bat` / `run.sh`.** They start one server that serves the built frontend itself, through
  the mount `backend/main.py` already had. So Node is needed to build the app but not to run it.
  The browser opens once the page actually answers, not after a fixed sleep. A port that is
  already taken is refused up front: otherwise the readiness check would succeed against the other
  program, and the browser would open on it while this server failed to bind. `PORT` overrides
  the default 8000. `start.bat` and `start.sh` are unchanged and remain the development launchers.
- **`README.zh-Hant.md`.** Install, start and update instructions in Traditional Chinese, plus a
  tour of the six tabs and how to read the scorecard. It also has a section on why the score is
  not a rating: it was never validated against forward returns, scores are not comparable across
  company types, and fair value is an estimate. The English README links to it from the top.
- **The demo banner links on to the full app.** It now says the full app, with live data for any
  ticker, runs on your own computer, and links to the install guide in English and Chinese. The
  links are absolute, because on the hosted demo a relative link resolves against the demo. A
  `.notice-banner a` rule gives them the accent colour, because nothing in the app styled a plain
  link and the browser default was unreadable on the dark background.

**Changed:** README *Install* and *Run it* now open with the two scripts; the manual steps and
the dev launchers follow, unchanged. The demo call-out says how to look up any other ticker,
and *Project structure* lists the new files.

**Measured:**
- `install.bat` on a fresh clone in an empty directory, with `NoDefaultCurrentDirectoryInExePath=1`
  set: exit 0 in **93 s** with a warm pip cache (Python 3.14.10 via `py -3.14`, Node 26).
- `run.bat` with port 8000 taken: refused with the message and exit 1. On port 8124: server ready
  and browser opened in **14 s**. `/api/health` reported `demo: false`, and `/api/score/0700.HK`
  scored live (72, A).
- `install.sh` and `run.sh` under Git Bash, with a stand-in for the `bin/python` path: install
  exit 0. The run script refused the taken port, then answered on 8125 after about 5 s.
- Suites: **821** backend and **261** frontend, all passing. oxlint shows only the existing
  `PriceChart.jsx:622` warning. The build is 493.79 kB JS and 27.13 kB CSS.

**Not verified:** `install.sh` and `run.sh` on real macOS or Linux. CI does not run either script,
so the Git Bash run above is the only evidence.

## 2026-12-12 (c) - Scorecard polish: quieter chrome, one meaning per colour

The Scorecard was audited against the `unslop` design checklist (heydamir/unslop, CC BY 4.0,
commit `896748a`), and the audit came back as light: no gradients, glows or hype copy. What it
found was uppercase tracked titles, heavy weights, emoji tab icons and one colour doing several
jobs. This entry fixes those in styles only. No wording, figure or explanation changed.

**Changed, app-wide (shared styles):**
- **Tab labels lost their emoji.** The labels already said what the emoji did. Without them the
  header fits on one row at 1440px, where the nav used to wrap to a second.
- **The active tab** is a raised surface with a 2px accent edge instead of a solid blue fill.
  Solid blue now means only the primary action. This adds the `--raised` token.
- **Panel titles** are sentence case at 14px in the primary text colour, instead of 11.5px
  uppercase muted text with 0.8px tracking.
- **Spacing** is on a 4px grid: panel padding and gaps go 14 to 16px, buttons 7/14 to 8/12px.

**Changed, Scorecard:**
- **The tier badge** is tinted from its tier colour instead of filled with it. On an A it had been
  a 64px square of the accent blue.
- **Gold means caution.** It stays on a 50-64 score, a B, medium conviction, a divergence and a
  bar held open. The peer-median row moved to secondary text and the bar midpoint tick to the text
  colour.
- **Small tags** (`shared input`, `price above`, `medium conviction`) are 11px lowercase at
  regular weight instead of 9.5-10.5px bold uppercase.
- **Weights are capped at 600.** That includes the badge, which was 800.
- **No italics** on the bridge's adjustment row or on the excluded-pillar note.
- **The two columns no longer stretch.** The pillar panel had about 400px of empty panel under
  the analyst target.
- **The price-gap bridge is ruled like a ledger.** One rule above the subtotal; one rule above and
  a double rule below the unexplained gap.
- **A dashed hairline now means "shown but not scored".** `.analyst-context` already drew one.
  The football field's `context` tag and the forensic panel's "not included in the score" now use
  the same `.not-scored` style. The metric-detail rows, which are scored, went from dashed to
  solid.
- **The narrative error prefix** reads `Error:` instead of `⚠`.

**Not changed:**
- **Radii.** The audit flagged three, but each has a comment explaining why it is what it is: the
  tier badge's 14px squircle, and the concentric 5px/4px of `.ff-track` and `.ff-bar`. They stay.
- **Number formats.** `num()` still prints `181.4` beside `132.12` and `4` beside `1.51`.
  Unifying it touches every tab and was left as a separate decision.
- **The raw `flags:` identifiers** in the score banner. Translating them needs a label map, which
  is new content rather than styling.
- **Other tabs' own emoji and uppercase labels.** That covers the `⚠` prefixes in the Tracker
  and Chat, the quote-error marker in Portfolio, and their own section labels. This pass covered
  the Scorecard and the styles every tab shares.

**Measured:**
- Frontend: 261 tests pass. Lint shows only the pre-existing `PriceChart.jsx:622` warning.
- Bundle: 493.37 kB JS and 27.10 kB CSS.
- Rendered in demo mode at 1440px, before and after. One regression was caught that way and fixed:
  at 13px the bridge's adjustment label wrapped, so the bridge table is 12px.

## 2026-12-12 (b) - macOS legs on main only: a branch's CI answer had started taking six minutes

**What changed.** In `ci.yml`, both jobs now build their OS list from the event:
- A branch push or a pull request runs on ubuntu and Windows: four backend legs and two
  frontend.
- A push to `main`, or a manual run (`workflow_dispatch`, new), runs on all three: five and
  three, as before.

**Why.** The macOS legs stopped being picked up promptly. Measured from the jobs API on the
runs of 2026-12-11/12 (UTC 2026-12-11):
- **Queue time.** The macOS legs had waited 2-6 s for a hosted runner on every run since
  August. On the last three runs they waited about 300 s each (302-304 s).
- **Run time.** Once started, the macOS legs ran in 20-70 s, and every other leg finished
  inside 70 s. A branch's answer therefore took about six minutes instead of about one and a
  half.
- **Paid twice.** The fast-forward to `main` re-ran the same commit, so it waited again.
- **One leg lost outright.** On `main` at `1c47b19` the macOS backend leg was never picked
  up. It was cancelled after 15 minutes with "The job was not acquired by Runner of type
  hosted even after multiple attempts". The run was marked failed with the other seven legs
  green. GitHub's annotation on it: "Due to capacity constraints, jobs targeting macOS arm64
  runners may experience longer queue times." The same commit had passed all eight legs on its
  branch half an hour earlier.
- **Nothing else was queued.** No other repository on the account had a run queued or in
  progress, so this was not the account's concurrency limit. githubstatus.com showed no open
  incident.

**What this gives up.** A macOS-only break is now found just after a merge rather than just
before it. Before the cancelled run, the record was 95 CI runs, 7 of them failed, and none
failed on macOS alone. The one failure that touched macOS (2026-08-28) failed on all three
OSes. A branch that changes something platform-shaped can still get macOS before merging:
`gh workflow run CI --ref <branch>`.

**Not changed.**
- **The macOS leg on `main` stays required.** While the capacity shortage lasts, `main` can
  still go red on a leg that never started. `continue-on-error` was not added: whether it
  covers a job cancelled before any runner took it was not verified, and a setting that only
  might work would hide the question rather than answer it.
- **`runtime-install.yml`** is ubuntu-only and was not touched.

Docs: README and `docs/testing.md` describe the split, with the leg counts per event.

## 2026-12-12 - Revenue and share counts, read from the rows Yahoo still serves

2026-12-11 (b) recorded that Yahoo no longer serves `Total Revenue`, `Diluted Average Shares`
or `Basic Average Shares`, and left choosing substitutes as a decision. The decision was to use
both substitutes, and to label each one wherever a figure built on it is shown.

**The rule, in `statements.py`.** A substitute is read only when the statement reports the
original row in no period, and then it is read for every period. This has two consequences:
- Wherever the original row exists, nothing changes. Every fixture still carries all three
  rows, so `golden_scores.json` and the demo are untouched by construction.
- A growth rate or a year-on-year pair never mixes two rows. A year-by-year fallback would
  let a CAGR run from one year's Total Revenue to another year's Operating Revenue.

**What each substitute means.**
- **Revenue** is read from `Operating Revenue`. That row equals Total Revenue in every period
  on seven of the eight fixtures. On O it is lower by 1.3% to 5.4%, so O's three-year CAGR
  reads 18.1% instead of 19.8%.
- **Share count** is read from the balance sheet's `Ordinary Shares Number`. That count is
  taken at period end rather than averaged over the year, and it leaves out the options a
  diluted average includes.
  - The year-on-year band agrees on seven of the eight fixtures.
  - XOM is the exception: +0.16% (flat) on the average count against -4.0% (buyback) at period
    end. The shares issued for Pioneer in May 2024 are in only part of FY2024's average but in
    all of FY2025's.

**Where each substitute is read, and how it is labelled.**
- **The scorecard's `revenue_cagr_3y`** gets the flag `revenue_cagr_from_operating_revenue`, but
  only on profiles that score that metric.
- **Altman Z, Piotroski F and net share issuance** each return a `substitutes` list. Each entry
  is shown as its own line under the check's hint.
- **The DuPont card and the revenue chart** share `ratios.revenue_substitute`, with a note under
  each.

**Measured live on ten tickers.** The effect of the substitutes was first computed on
2026-12-11, with every other input held fixed. The running app then reproduced it †.
- **Composite scores:**
  - AAPL 70 -> 69;
  - 0700.HK 71 -> 72;
  - XOM 75 -> 72;
  - 9988.HK 59 -> 58;
  - the other six unchanged.
- **XOM's growth pillar goes from 94 to 73.** Its revenue CAGR is -6.7%, and while that metric
  was missing, the pillar averaged only the growth metrics that were left.
- **Piotroski scores nine tests again:**
  - AAPL 6/6 -> 9/9;
  - MSFT 5/6 -> 6/9;
  - 0700.HK 5/6 -> 7/9;
  - XOM 4/6 -> 5/9;
  - NVDA 3/6 -> 4/9;
  - 9988.HK 2/6 -> 3/9;
  - O 4/6 -> 6/9.
- **Altman Z, net share issuance, the DuPont card and the revenue chart** have inputs again on
  every ticker where they apply.
- **In a browser,** AAPL's Scorecard and Financial Models tabs were checked at 1440px. The
  revenue chart had said "No revenue history available."

**Found during the live check.** The first draft raised the flag inside `extract_metrics`, so
JPM, 0005.HK and AIG carried it, although none of their profiles scores the metric. It moved
to `score_company`, under the same rule `dividend_yield_assumed_zero` follows, and a test
pins it.

**A network test now watches these rows.**
`test_revenue_and_share_count_still_resolve_from_the_live_statements` reads whichever row the
models now choose. It fails only when neither the original nor the substitute is served.
`pytest -m network` passes 28 of 28 †.

**Tests.** Nine offline backend tests and four frontend tests.
- **Backend:** six of the nine fail against the old code. The other three are guards:
  - a year-by-year revenue fallback fails one of them;
  - a year-by-year share fallback fails another;
  - the first draft's unconditional flag fails the third.
- **Frontend:** two of the four fail against the old components. The other two check that
  nothing is shown when nothing was substituted.

The offline count goes from 1069 to 1082 (backend 812 -> 821, frontend 257 -> 261), and the
`network` count from 27 to 28. The bundle goes from 492.95 to 493.39 kB.

**Not changed:**
- **`base_fcf_quality` and `_base_year_fcf`** keep the year-by-year revenue fallback they
  have had since 2026-08-13. Everything they take from revenue is a margin within one period,
  never a change across two.
- **`EBITDA` and the two EPS rows** are still missing, and nothing here reads them.
- **The average-shares pair can still mix rows.** It can be diluted in one year and basic in
  the other, because `forensics._pair` takes the first row present in each period. This
  predates this change, and no fixture shows it, since all eight carry both rows in every
  period.

## 2026-12-11 (c) - One failed news call took the quote and the chart down with it

`/api/stock/{ticker}/events` sent both of its sources through `_guard`, so a news failure became
a 502 for the whole call, and the SEC filings, which had loaded, were discarded with it.
`TrackerTab` awaited that call in a single `Promise.all` alongside the quote and the bars, so the
502 rejected all three. The result was that the default tab showed one error line and nothing
else, on every ticker. This was measured live on 2026-12-11 under yfinance 1.5.2 †. (b) removed
the cause. This entry removes the coupling, so the next feed change costs the markers it should
cost and nothing more.

- **Backend.** Each source is tried separately. The payload gains `unavailable`, which maps
  each failed source to its reason. When nothing failed it is `{}`, empty rather than absent,
  so the page never has to tell the two cases apart. `/news` keeps `_guard`: it has one
  source, and a 502 is the right answer there.
- **Frontend.** The events request is caught separately. If it fails, the tab loses only the
  markers and headlines, and a notice above the chart says which are missing and why.
- **The news panel no longer misreports a failure.** It used to say "No news available for this
  ticker." even when the call had failed. That is a claim about the company, so on a failure it
  now says "News could not be loaded." instead.
- **A failed quote or failed bars still takes over the whole tab,** as before.

**Checked in a browser against a real failure, not only a mocked one.** The new code was run on
the old 1.5.2 environment, where news still fails, and opened on AAPL †:
- the quote and the chart are drawn;
- the 15 filing markers are drawn;
- the notice carries Yahoo's message;
- the news panel says it could not load.

Three backend tests and five frontend tests. The six that cover the new behaviour fail against
the old code. The other two pin behaviour that was kept: the case where nothing is missing, and
the quote failure. The offline count goes from 1061 to 1069 (backend 809 -> 812, frontend
252 -> 257). The bundle goes from 492.36 to 492.95 kB.

**Not changed:** `/api/ai/predict` still fetches news through `_aguard`, so a news outage
also fails the AI outlook. It is the same coupling, but the outlook could not be run here
(there is no Ollama on this machine), and it is left as it is rather than changed untested.

## 2026-12-11 (b) - yfinance 1.5.2 -> 1.8.0: the news feed had stopped answering

Found by running the app live, not by a test going red. Under the pinned yfinance 1.5.2,
`Ticker.news` raised `YFDataException: *** YAHOO! FINANCE IS CURRENTLY DOWN! ***` on every
ticker tried, while the same library returned quotes, bars and statements normally in the same
minute †. Yahoo was not down; 1.8.0 reads the feed. The demo was unaffected, because
`FixtureProvider` serves no news, and the offline suite cannot reach Yahoo. The one test that
can, `test_news_parses_into_the_expected_shape`, sits in the `network` suite, and no workflow
runs that suite.

Three pins move. yfinance 1.5.2 -> 1.8.0. curl_cffi 0.15.0 -> 0.17.1, because 1.8.0 requires
`curl_cffi>=0.17`. cffi 2.1.0 -> 2.1.1, because curl_cffi 0.17.1 requires `cffi>=2.1.1`. 1.8.0
also requires lxml, which is already pinned for openbb-sec. openbb-yfinance 1.6.3 accepts
`yfinance>=1.4.0,<2.0.0`, so OpenBB has no objection.

**Measured, not assumed, that no valuation moves.** `get_fundamentals` was dumped for ten
tickers under both versions at the same moment: AAPL, MSFT, 0700.HK, JPM, O, XOM, 0005.HK, AIG,
NVDA and 9988.HK †.
- Every statement row both versions return is identical.
- 1.8.0 adds rows that nothing here reads: `Net Loan` on JPM, 0005.HK and AIG, plus `Equity
  Investments` and `Fixed Maturity Investments` on AIG.
- The `info` differences are price fields, which were moving during the US session.
- The HK analyst targets also differ, because Yahoo re-converts them on every call. Two calls
  under the same version differ by as much as the two versions do †.

`golden_scores.json` is untouched.

The install was checked the way `runtime-install.yml` does it, fresh, on 3.12 and on 3.14:
- `pip check` is clean.
- `import backend.main` and `from openbb import obb` both succeed.
- The offline suite passes.
- `pip-audit` finds no known vulnerabilities.
- `pytest -m network` passes 27 of 27, up from 26 of 27 on 1.5.2 †.

Still 107 pins.

### Found and not changed

- **Five pins that nothing now requires.** `multitasking` was required by yfinance 1.5.2 and
  is not by 1.8.0. `rich` was required by curl_cffi 0.15 and is not by 0.17. `markdown-it-py`,
  `mdurl` and `Pygments` were there only for `rich`. `pip check` cannot detect an orphan, so
  this comes from reading each installed package's metadata †. They stay pinned: removing them
  is harmless to the install but changes the 107 that the README and `runtime-install.yml`
  quote, and that belongs in its own commit.
- **The upgrade does not restore six income-statement rows.** Yahoo's income statement no
  longer carries `Total Revenue`, `EBITDA`, `Basic EPS`, `Diluted EPS`, `Basic Average Shares`
  or `Diluted Average Shares` †. The rows are missing under 1.5.2 and under 1.8.0, so the
  change is Yahoo's, not the library's. On all ten tickers it leaves these without inputs:
  - the DuPont decomposition;
  - the revenue trend;
  - Altman Z;
  - three of Piotroski's nine tests;
  - the net-share-issuance check;
  - the scorecard's `revenue_cagr_3y`.

  The fixtures were captured before the change, so neither the offline suite nor the demo
  shows it. The substitutes on offer (`Operating Revenue`, and period-end `Ordinary Shares
  Number`) each change what a figure means, so choosing one is a decision rather than upkeep.

## 2026-12-11 - Three idle months: two schedules switched off, and advisories nobody was told about

The first change since 2026-08-31, and none of it touches a valuation: `golden_scores.json`
and every test are unchanged. It is the upkeep the gap accumulated, and all of it was found by
measuring rather than by anything raising an alarm — Dependabot alerts are off on this
repository, and the two jobs that would have noticed something were not running.

### The two scheduled workflows had been switched off by GitHub

`keep-alive` and `Runtime install` were both `disabled_inactivity`: the 60-day rule both files
warn about, reached two months after the last push. Their last scheduled runs were 2026-10-31
and 2026-11-02 †. Re-enabled with `gh workflow enable` — a repository setting rather than a
file, so it is recorded here and appears nowhere in the diff.

### GitHub Actions v4/v5 to v7

The last CI run carried a Node.js 20 deprecation warning on every leg: `checkout@v4`,
`setup-python@v5`, `setup-node@v4` and `upload-artifact@v4` target Node 20 and were being
forced onto Node 24. All four move to `@v7`, read against each release note from v5 to v7
rather than bumped blind. The breaking changes are a Node 24 runtime, credentials persisted to
a separate file, the `pip-install` input removed and automatic caching limited to npm, and
none of them is something these workflows use. Every input they do pass — `python-version`,
`cache`, `cache-dependency-path`, `node-version`, `name`, `path` — is still declared in each
v7 `action.yml`. This half cannot be measured locally; the first push is its test.

### Frontend: `npm audit` 6 -> 0

3 high and 3 moderate, all build- and test-time: vite 8.2.0 (launch-editor, and dev-server
file exposure), undici under jsdom, source-map-js under postcss, and vitest / `@vitest/mocker`
4.1.11. `npm audit fix` cleared the first three inside the existing ranges, lockfile only. The
vitest pair would not move that way: `@vitest/coverage-v8` peers on its exact vitest version,
so neither `audit fix` nor `npm update` would lift one without the other. `npm install -D
vitest@4.1.12 @vitest/coverage-v8@4.1.12` did, and `package.json`'s two lower bounds rise to
`^4.1.12` as a consequence.

**The three packages that ship are untouched** — react, react-dom and lightweight-charts are
not among the 46 lockfile entries that changed. The bundle is not byte-identical anyway, and
the cause is the bundler rather than the app: rolldown 1.2.1 -> 1.4.0, under vite 8.4.2, takes
the JS from 493.09 to 492.36 kB (gzip 153.37 -> 153.16). The CSS keeps its content hash. 252
tests pass, the build is green, and lint is unchanged at the one warning listed below.

### Backend: seven runtime pins, six for advisories and one because of them

`pip-audit` over the 107-pin set reported advisories against aiohttp 3.14.3, certifi
2026.7.22, multidict 6.7.1, PyJWT 2.13.0, soupsieve 2.9.1 and urllib3 2.7.0 †. This codebase
imports none of them; all six arrive under openbb, yfinance or fastapi. They move to aiohttp
3.14.5, certifi 2026.11.20, multidict 6.9.1, PyJWT 2.15.1, soupsieve 4.1.4 and urllib3 2.8.0.

**The seventh was found by the install, not by the audit.** Every aiohttp release carrying the
fixes requires `yarl>=1.25.1`, and the set pinned 1.24.5, so the first attempt stopped at
`ResolutionImpossible` before installing anything. yarl 1.24.5 -> 1.25.1.

soupsieve is a major-version move, 2 -> 4, taken because three of its four advisories have no
fix on 2.x. It is less of a leap than it looks: the CI test set is unpinned and already
resolves 4.1.4 under beautifulsoup4 4.15.0, so the suite had been running against it.

Measured the way `runtime-install.yml` measures it, on 3.12 (the floor) and on 3.14, in fresh
environments: the README's install order, `pip check` clean, `import backend.main` and `from
openbb import obb` both succeed, 809 passed and 27 deselected. `pip-audit` afterwards: no known
vulnerabilities. Still 107 pins.

### Found and not changed

- **`keep-alive` has never once held the window it exists for.** `*/5` asks for 288 runs a
  day. Over its first 61.0 days it got 377 scheduled runs †: a median gap of 3.89 hours, a
  shortest gap of 89.7 minutes, and not one gap under the fifteen minutes Render allows before
  spinning down. The demo's `/api/health` took 29 s to answer on 2026-12-11 † — a cold start.
  The file's comment expects lateness of "several minutes, occasionally by more than fifteen";
  the measurement contradicts that. What to do instead is a decision, not upkeep.
- **One lint warning, from 2026-08-31's period-button fix.** `PriceChart.jsx:622` reads
  `barsPeriod` inside an effect whose dependency list omits it. Adding it is probably
  behaviour-neutral — `TrackerTab` sets `bars` and `barsPeriod` in the same callback, so they
  change in one render — but it is a design call and is left for one. Relatedly,
  `PriceChart.test.jsx:19` says "the project's linter does not run `exhaustive-deps`", and
  oxlint now does.
- **Python 3.15** (3.15.3 current †) is still blocked by the pins rather than by this code:
  cachebox, httptools, lxml, numpy, pandas, pydantic_core and PyYAML have no cp315 wheel at the
  versions pinned †. The README's conclusion holds; its "3.15.0b4" is dated.
- **Damodaran's country table** still reads "Last updated: January 5, 2026" †, the `as_of`
  already vendored, so `market_risk_premiums.json` is current. The next update is expected in
  January 2027.

## 2026-08-31 (m) - The same absent field is read twice; the warning named one of them

`(info.get("totalDebt") or 0)` appears in `_wacc` as the debt weight of the capital structure
as well as in `dcf_valuation`'s equity bridge. The chip a reader sees said the field was
"assumed zero in the equity bridge" and stopped there.

**Measured by holding the bridge complete and overriding only the rate** — the WACC `_wacc`
returns with `totalDebt` removed, passed as `wacc_override` to `dcf_valuation` on the complete
fixture. The discount-rate leg *alone* moves fair value **-12.3%** (0002.HK) to **+22.8%** (O).
Two things that measurement settles. **The sign is not fixed**: dropping the debt weight lifts
WACC wherever after-tax cost of debt sits below cost of equity, and lowers it on O, whose 7.30%
pre-tax debt exceeds its 6.20% equity. And **the two legs cancel for five of six fixtures by
accident** — 0002.HK is -12.3% on the rate alone and -0.9% once the bridge moves with it —
while on O they compound to +142.9%.

The chip now names the discount rate, **and only when the missing leg is `total_debt`**:
`_wacc` never reads `totalCash`, measured at exactly 0.00pp across all eight fixtures, so a
cash-only absence belongs to the bridge alone. The clause names the field rather than saying
"and in the WACC weights", because with both legs missing the shorter wording reads as though
cash were in the weights too.

**Reporting only — no arithmetic changed.** The diff to `financial_models.py` is comments;
`golden_scores.json` is untouched. Refusing the whole DCF the way a missing market cap does was
rejected on that refusal's own precedent: it was justified by a measured +362% to +942%
collapse, an order of magnitude above what is here, so the same remedy would turn a readable
bias into no answer. Substituting a peer capital structure was rejected as an assumption with
no measurement behind it.

Two tests, two mutations. An independent reproduction of the table needed a `market_bars`
argument the entry had not written down; that omission is now in the entry, since a figure a
checkout cannot reproduce is the same defect this commit is about. 242 -> 244 frontend,
1050 -> 1052 offline. Bundle 491.60 -> 491.72 kB.

## 2026-08-31 (l) - The error boundary did not cover the way out

`ErrorBoundary` wrapped only the tab body, so the title, the search box and the tab nav
rendered unprotected. A render throw in React unmounts the entire tree — the exact failure
that boundary exists to stop, in the part of the page it did not cover. The nav is what made
it expensive: lose the header and the reader cannot even switch to a tab that still works.

**Scoped to the search box rather than the header, and a mutation proves the scoping and not
merely the code.** `<h1>` is a string literal and `<nav>` maps a module constant, so neither
can throw on data; `SearchBar` is the only part of the header that renders a fetched payload
and touches `localStorage`. Wrapping the whole header would be worse — a search failure would
take the nav with it, which is the outcome being prevented — so the third mutation does
exactly that, and the test goes red.

`ErrorBoundary` gained an optional `fallback`: its default is a panel with a heading, a
paragraph, a stack disclosure and a Try-again button, which is right for a tab body and wrong
wedged between the title and the nav. `resetKey={tab}` gives the search box another attempt on
the next tab change, since the compact fallback carries no button.

Two tests, three mutations each landing on exactly the intended test. **180 bytes**: bundle
491.42 -> 491.60 kB. 240 -> 242 frontend, 1048 -> 1050 offline.

## 2026-08-31 (k) - Four documented claims a reader would be misled by

Corrected in place where the file describes the app, recorded as `As implemented` notes where
the file is a specification. `docs/financial-models-reference.md` and
`docs/scoring-system-design.md` are specs; editing a spec to match code is what the former's
own header forbids, and the note is the sanctioned alternative.

**`docs/features.md`'s chart interval table had six of nine rows wrong**, and it is the one a
reader catches without opening any source: the chart legend prints `bars @ 4h` while the doc
said 3mo was hourly. The stated reason was wrong in a more interesting way — the Yahoo limits
it cited are real and measured, but they bound `3mo at 30m` and `5y at 1h`, not "5y and max",
which are weekly because the indicators are daily-line conventions and because Yahoo caps a
monthly response at 500 bars. Rewritten from `main.py:329-363`'s own comments.

**The `As implemented` note for `resolve_beta` said the opposite of the code**: "Peer betas
are *not* unlevered and re-levered", against a `peer_median_relevered` tier that does exactly
that, and with no mention of the OLS tier that now outranks the vendor figure. A spec body
going stale is allowed here; an `As implemented` note going stale is the mechanism failing.

**README and `data_provider.py` contradicted `PROVENANCE.md`** — "eight fixtures are eight
sectors" against "Seven branches, not eight: MSFT doubles up deliberately". AAPL and MSFT are
both `Technology`. Eight fixtures, seven sectors, and the wrong sentence had been copied into
the code as well.

**`scoring-system-design.md` documented `tier` as an integer** (`"tier": 2`) where the engine
returns the letter `S/A/B/C/D`; `test_plausibility.py` already built a letter-to-number map to
bridge that, so the repo was working around its own doc. Its anchor tables are printed
descending while the engine stores them ascending, which its own `piecewise_score` pseudocode
assumes — both recorded rather than rewritten.

**Three errors of mine were caught in review, and two are the same class as the defect.** The
`resolve_beta` note first dated the re-levering to 2026-08-18, which is when TODOLIST closed an
*audit* of it — the code landed 2026-08-07 in `7cdb32a`. Reading an audit date as an
implementation date is precisely the drift this commit is about. The same note omitted the
`BETA_MAX` cap and the 0.0 floor that applies when the regression's confidence interval falls
short of `BETA_MIN` — a policy this session had changed hours earlier.

No code behaviour changes; one code comment does. 808 backend / 240 frontend unchanged.

## 2026-08-31 (j) - A company that did not report its debt scored as one that has none

`scoring.py` computed net debt as `(total_debt or 0) - (total_cash or 0)`, and ROIC's invested
capital from the same subtraction. `or 0` reads an unreported balance as a zero balance, and
for net debt that collapses the result to `-cash`, which `max(net_debt, 0)` clamps to 0.0 —
the top anchor on a curve where lower is better.

**The error scales with the thing being measured, which is the worst property it could have.**
With `totalDebt` unreported the leverage metric scored **100 on all six** fixtures that carry
it: AAPL +1.3 points over its true 98.7, MSFT +2.7, XOM +4.7, 0002.HK +30.1, and **O +94.3 —
5.7 to 100**, the most levered fixture in the set reading as the least. ROIC is wrong for the same
reason but **not in the same direction**, and an independent review caught the first draft of
this entry claiming otherwise. Against a true 0.2699 on MSFT: a missing `totalDebt` shrinks
invested capital to `equity - cash` and reads 0.3650; a missing `totalCash` grows it to
`equity + debt` and reads 0.2337. One overstates the company, one understates it, neither is
the company — refusing is the only answer true in both directions.

Both legs are guarded, not the one that flatters: an absent *cash* balance overstates net debt
instead, which is quieter but no more true. This is the guard `comps.py:635-637` has carried
since 2026-08-30 for the EV bridge, arriving in the scoring engine. The 2026-08-27 `or 0`
audit that fixed `comps.py` and `financial_models.py` never had `scoring.py` in scope.

**Verification changed the design twice, which is the reason to record it.** The first draft
appended a flag; the nearest precedent — `cash_runway_q`, guarded on these same two fields —
introduces zero flags, because an absent input is reported through `missing_metrics` and the
coverage/confidence machinery, while flags mark something that *happened*. Measured, not
argued. Then a mutation exposed a placebo: swapping the guard for a truthiness test left all
807 tests green, since `if net_debt` and `if net_debt is not None` diverge only at exactly
zero and no fixture has debt matched to the dollar by cash. That input is now constructed and
pinned, and fails under exactly that mutation.

Five tests. Four mutations, each landing on exactly the intended tests; the consumer-side
`None` check additionally takes an existing test with it, so a half-fix cannot ship.
**`golden_scores.json` is byte-unchanged** — for a company that reports both legs, nothing
about this moved.

**803 -> 808 backend, 1043 -> 1048 offline.** Frontend unchanged at 240.

## 2026-08-31 (i) - Three findings whose triggers the deployment discharged

Hosting the demo yesterday did not just close its own item. It silently satisfied triggers that
had been sitting under three other findings, none of which mentions hosting in its title — which
is the case a trigger-per-entry list exists to catch, and the reason this sweep was a re-read of
TODOLIST rather than a look at the code.

**A stranger can no longer leave a row nobody can delete.** `POST /api/portfolio/position` took
any string. In demo mode `TSLA` became a permanent row whose quote read `"TSLA is not one of the
demo tickers"` - accurate, which is why it was left open on 2026-08-27: the message explains
itself and the row is the visitor's own to clear. Hosting removed the second half of that
sentence and left the first intact. Demo mode now calls `provider.get_quote` before the write and
refuses with a 400 carrying the same message.

`get_quote` rather than a list of the eight, because it is the call the portfolio already makes
to draw the row: what is accepted is exactly what can be priced. **Live mode is deliberately not
checked, and a test pins that instead of a comment.** A provider call on the write path is a
network round trip standing between you and your own record of what you hold, so a Yahoo outage
would refuse a position that exists - a worse failure than the row this prevents. Three
mutations, each landing on exactly one test and nothing else: deleting the guard, running it in
live mode too, and moving the status code.

**The FX derivation had no route into it from the front page.**
`docs/currency-consistent-discounting.md` and `docs/valuation-triangulation-review.md` were
mentioned **zero** times in the README - not linked, not named. The first is the working behind
the whole currency-consistent discount, the argument this repository leans on hardest after the
DCF itself. Both are now on the *"Deeper than this file goes"* line. Separately the
project-structure tree enumerated **ten of twelve** `docs/*.md`, omitting the same two, so the
file listing did not assert they existed either; both added there too. The tree is a fenced code
block and cannot carry links, which is why that is two fixes rather than one. 92 relative links
across the README and all twelve docs re-checked, 0 broken.

**The GitHub About description was wrong for the fifth time, and this run proved why it will be
a sixth.** It read **1016 offline tests** against a suite of 1040. The three tests added above
then moved the suite to **1043** - so the commit that closed one finding invalidated the number
another finding is about, inside the same working tree, with nothing to warn about it.
`test_documented_counts.py` caught the in-repo half of that in the same pytest run and named all
eight stale lines across three files: README badge, contents table, two `pytest` command
comments, the offline-count sentence, the fixtures paragraph, `docs/testing.md` and
`PROVENANCE.md`. It cannot reach the About, which lives outside git and is edited in a web form.
That asymmetry is the whole finding, and it is now demonstrated rather than predicted.

**800 -> 803 backend, 1040 -> 1043 offline.** Frontend unchanged at 240.

## 2026-08-31 (h) - The line the chart could not be configured to draw

Earlier today the crosshair's price line was hidden while the magnet was on, because it stuck to
whichever series was nearest the pointer — with three moving averages and a dispersion band drawn,
usually one of those rather than the bar, while the readout beside it reported the bar. Hiding it
removed a line that lied and left nothing in its place. The reader missed it, which is precisely
what the argument for hiding it said it could not settle from a desk. So the option that entry
costed and declined got built.

**One snapping rule instead of two that agreed by accident.** `DrawingsPrimitive` gained a fourth
callback and `crosshairShape()`, and `PriceChart` snaps the pointer's price with `snapToBar` — the
same function the drawing tools have always used. The crosshair and a line drawn by hand now land
on the same price because they share one rule. `CrosshairAxisView` puts the price back on the axis.

**Three library contracts were traced through the shipped bundle rather than assumed, and one
changed the design.** `CrosshairMode` decides only the *price* snap and never the *time* snap — the
library rounds the pointer to a bar index unconditionally, in every mode — so the vertical line
lands on the bar whatever the mode says. The mode is therefore `Normal` in both states now, where a
first pass had kept `MagnetOHLC` governing a line nobody could see. `requestUpdate` schedules
through `requestAnimationFrame` and collapses repeated calls within a frame, so driving it from a
pointer-move handler is safe. And `fixedCoordinate` is deliberately **not** implemented: a view
that pins its coordinate is excluded from the pass that pushes overlapping axis labels apart, which
is what keeps this label off the series' own last-value label. A test asserts its absence, because
nothing about a missing optional method looks deliberate.

**The estimate was wrong in a useful direction.** The entry that costed this work said jsdom could
not verify it, because the chart is mocked wholesale. Half true: nothing can assert what the canvas
paints, but `drawingPrimitive.test.js` builds a primitive whose pixel space is the identity, so the
*geometry* is asserted exactly — `{x1: 0, y1: 137, x2: 640, y2: 137}` for a price of 137. Thirteen
tests across the two files, and the four `PriceChart` ones drive the real crosshair handler through
the mocked chart and read the primitive back out of `attachPrimitive`.

**Four mutations landed and one placebo was caught before it shipped.** Removing `snapToBar`,
failing to clear on pointer-leave, never showing the axis label, and pinning the label's
coordinate all turn the intended tests red. The placebo is the one worth recording: the first draft
stubbed the pointer's price at 100 while `bars[0]` opens at exactly 100, so snapping was a fixed
point and deleting `snapToBar` left the test green. It now stubs 104 against a high of 105, where
the snap has a visible effect and one right answer.

Also fixed here, in the commit after the one that caused it: the toolbar tooltip still said "the
price line is hidden", written when it was and false from the moment the line came back. It now
says the price line and any line you draw snap to a bar's open, high, low or close, never to a
moving average — which is, finally, what the button does.

**An independent review then found three defects in the two commits above, and all three were
real.** They are recorded here rather than folded away, because two of them were invisible from
the diff and the third was invisible from the tests.

- **A repaint escalated from Cursor to Full, on every pointer move.** `primitive.update()` was
  called from the crosshair handler on the reasonable-sounding theory that a changed line needs a
  repaint. It does not: `setAndSaveCurrentPosition` calls its own `cursorUpdate()` **before** it
  fires the event that handler is subscribed to, and a Cursor-level paint redraws the top canvas —
  the layer this primitive registers on — unconditionally, outside the `type !== Cursor` guard.
  So the repaint was already scheduled. What the extra call did was raise it to Full, because
  `requestUpdate` is wired to `fullUpdate`: every pane's background and grid, every series, and a
  price-scale recalculation, on every mousemove, for a layer that was going to be redrawn anyway.
  Verified in the installed bundle at four points before removing it. **The fix deletes two lines.**
- **The snapped price outlived its ticker.** `crosshairRef` was not cleared on a ticker change,
  while the effect immediately around it clears the drawings, the selection and the half-placed
  preview — with a comment explaining that the primitive reads them unconditionally, so a
  half-drawn line would outlive the stock it was drawn on. The crosshair has exactly that property
  and was missed.
- **A line chart plots the close and nothing else**, and the crosshair was snapping to
  open/high/low as well — putting the price line at a level nowhere on screen, and disagreeing
  with the readout, which shows the plotted value. The snap now runs against the prices the drawn
  series actually has, built once per chart construction rather than per pointer move.

Three more tests, three more mutations, each landing on its own. The performance one is worth the
line it costs: nothing in a diff, a screenshot or a test suite shows a repaint that was already
going to happen being made four times more expensive.

224 -> **240 frontend**, 800 backend, 1,040 offline.

## 2026-08-31 (g) - A line that pointed at one price under a number saying another

Reported from a browser: with moving averages drawn, the crosshair's price line sticks to whichever
series is nearest the pointer, so it settles on an MA rather than on the bar.

There is no option for it. lightweight-charts 5.2.0 exposes no per-series magnet exclusion — its
only related setting picks a *price scale*, not a series — and **both** magnet modes are documented
as snapping to "the price value of a single-value series", which is exactly what an MA overlay is.
So the choice was not between two configurations. It was between removing the line and owning it.

**Removing it, for now.** With the magnet on, `crosshair.horzLine.visible` and `labelVisible` are
both false. `labelVisible` is half the fix rather than a detail: the price-axis label is drawn at
the same snapped price, so hiding only the line would have moved the defect from the pane onto the
axis. The hover readout is unaffected and always was — it reads `param.seriesData.get(series)` off
the candlestick series, so the figures were never wrong. What was wrong was a line pointing at one
price underneath a number saying another, and that is gone.

The mode stays `MagnetOHLC` for a line nobody can currently see. Deliberately: it keeps the option
right for the day the line returns, so restoring it is one boolean rather than a re-derivation.

**The alternative was measured before it was declined.** Drawing the correct line means
`mode: Normal`, hiding the native line, and rendering a snapped one through `DrawingsPrimitive` —
which already exists, already draws on the pane at top z-order, and already has `snapToBar()`, the
function that finds the nearest bar and snaps to its open/high/low/close. The library even supports
`priceAxisViews()` for putting the label back. Roughly 150 to 250 lines across three files at this
project's comment density, and jsdom cannot verify the result: the chart is mocked wholesale, so
tests could assert the plumbing and never the picture. Recorded in TODOLIST with that costing.

Also in this change, the toolbar's tooltip. It said the crosshair "sticks to open/high/low/close",
which stopped being true the moment the line was hidden — and had already been half untrue before
that, since the mode in force snapped to the close alone. It now says what happens and why: drawn
lines land on a bar's OHLC, the price line is hidden because it would stick to a moving average,
and the readout carries the figures.

No test count change: an existing assertion was extended rather than a new one added.

## 2026-08-31 (f) - A whole tab replaced by an error box, and the cause was in the browser

Reported from a running browser: switching tabs with Google Translate on threw

    NotFoundError: Failed to execute 'insertBefore' on 'Node': The node before
    which the new node is to be inserted is not a child of this node.

and the ErrorBoundary replaced the Tracker with "This panel failed to render",
whose suggested cause — a stale backend — is the wrong one for this crash.

Translate replaces every text node with a `<font>` element. React goes on holding
the text node it created, and the next time it *places* a sibling it calls
`insertBefore` against a node that has left the document.

**The useful part of this entry is the two wrong answers it went through.** The
hover readout was the obvious suspect — bare text, a fragment swap, four divs
deep in exactly the way the component stack ends. A test said it did not crash,
so the search moved to the chart caption, which did. Both readings were wrong,
and for the same reason: React 19's `act` sometimes reports a failed commit as an
`AggregateError` carrying the real DOMException in `.errors`, so
`e.name === 'NotFoundError'` was false for a crash that had happened. Unwrapping
it showed **every shape tested crashes** — the tab switcher, the readout and the
caption alike. The common factor is not a component. It is a run of bare text
sharing a parent with anything React later places, which is ordinary JSX and is
everywhere in this app.

That is what decided the fix. `src/google-translate.test.jsx` reproduces the
crash on three shapes taken from this codebase and measures both candidates:
a `translate="no"` subtree survives, and so does one where every bare text run
owns an element. The second keeps translation working and was rejected on cost —
dozens of sites, silently reintroduced by the next bare text run written, and
invisible to CI.

So `<html translate="no">`, one attribute, guarded by a test that reads
`index.html` because no component test renders it. Mutation-checked: removing the
attribute turns that test red. The built `dist/index.html` was checked too, since
a bundler stripping it would have been a silent regression.

**What it costs, stated rather than buried:** the browser's translation no longer
works on the interface. Measured before choosing — 2,245 to 4,254 words across
~300 strings and 109 test assertions coupled to English text — proper i18n is the
real answer to that, and it is a project rather than a bug fix. It is not blocked
by this attribute; it is made safe by it.

Also, in the same file and found on the way: the crosshair was built with
`CrosshairMode.Magnet` while the toolbar button beside it has always claimed the
crosshair "sticks to open/high/low/close". `Magnet` sticks to the **close**
alone; `MagnetOHLC` is the one the tooltip describes. Both call sites now pass
the named enum rather than a bare `1`, which is how the two drifted apart without
either looking wrong.

**Still open, and not fixed by that change:** with an MA drawn, the crosshair
snaps to whichever series is nearer, so it can sit on the moving average rather
than the bar. lightweight-charts 5.2.0 has no per-series magnet exclusion and
documents both magnet modes as snapping to single-value series, so there is no
option that fixes it. The readout is unaffected — it reads the candle series
directly and always has — so this is a line in the wrong place, not a wrong
number. Recorded in TODOLIST.

1,023 -> **1,024 offline** (800 backend, 224 frontend).

## 2026-08-31 (e) - A container that would have booted cleanly and never gone live

The hosted demo's host is decided — Render free tier, kept awake by a GitHub Actions ping — and
everything that can be prepared without a Docker daemon or a Render account is in the repository.
`render.yaml` and `.github/workflows/keep-alive.yml`, both with their own reasoning in their own
comments, including how unreliably a `*/5` cron can actually defend a 15-minute spin-down.

**The blocker was in the line the Dockerfile's own comment had already predicted and not fixed.**
`CMD` was exec form with a literal `--port 7860`; exec form is JSON and expands nothing, so the
container would have bound 7860 while Render routed to its injected `$PORT` — booting cleanly,
reporting healthy from the inside, and never going live. The comment beside it said "other hosts
generally inject `$PORT` instead, in which case override this command rather than editing it."
Nothing overrode it, and a default that only works on one host is not a default.

It is now `["sh", "-c", "exec python -m uvicorn ... --port ${PORT:-7860}"]`, and the `exec` is
the half that is easy to leave out: without it `sh` remains PID 1 and does not forward SIGTERM,
so each of the several daily free-tier spin-downs would cut in-flight requests rather than close
them. Verified without Docker, both directions — `PORT=8797` binds 8797 and answers 200 on
`/api/health`; unset binds 7860, so Hugging Face Spaces keeps working unchanged.

**The rest was measured by running the thing rather than reading it.** `DEMO_MODE=1`, one
process, one origin: `/` serves the built UI, `/api/health` returns 200 with `demo: true`,
`0700.HK` values off the committed fixtures and carries the new `terminal_growth_alternative`
field end to end, and search degrades to `{"results": []}` at 200 for a company the demo does not
have. Resident memory after three heavy endpoints: **131.6 MB** against the free tier's 512 MB,
with `openbb` absent from `sys.modules` — the deferred-import discipline holds in the running
process, not just in the grep.

**Two findings from an independent audit were refuted, and the refutations are the useful part.**
It reported the 107-pin runtime install as untested by CI — true of `ci.yml`, which installs the
six-entry test set, and false of `runtime-install.yml`, which has installed the full set on 3.12,
3.13 and 3.14 since `f6af67b` on 2026-08-28 and passes. And it reported `backend/tests/` as
unnecessary weight in the image: `DEMO_DIR` **is** `backend/tests/fixtures`, so excluding it
would break demo mode entirely. An audit of a file nobody has ever built is worth having; so is
checking it.

**One finding stands and is worth knowing before the link is shared.** `ai_client.py` posts to
`http://localhost:11434`, and Render's free tier is a single container with no sidecar — so
chat, predict, debate and the scorecard narrative will answer 503 for every visitor,
permanently. It degrades rather than crashes, and it is unrelated to `DEMO_MODE`. Recorded in
`render.yaml` next to the configuration it constrains.

**Also, a rename that finished everywhere except where people look.** The project became
*Auditable Valuation* on 2026-08-28, and five places still said otherwise — including
`frontend/index.html`'s `<title>`, the `<h1>` in `App.jsx`, and the FastAPI title behind
`/docs`. A hosted demo would have opened a browser tab reading "Stock Analysis Platform", a name
this project has been two renames away from. And GitHub's *About* description, which lives
outside git and which nothing in CI can reach, said **1008** offline tests against a real 1016 —
the fourth recurrence of that specific staleness, corrected via `gh` and read back to confirm.

No test count changed: nothing in this entry touches the suite.

## 2026-08-31 (d) - A sovereign yield was deciding a company's perpetual growth, silently

All three models defaulted terminal growth to `min(TERMINAL_GROWTH, risk_free_rate)`. For a USD
or HKD reporter the 2.5% anchor binds and nothing happens. For a **CNY** reporter the rate binds:
0700.HK was granted **1.10% perpetual growth** — ChinaBond's 1.70% less the vendored sovereign
spread — against its own year-one consensus of **9.39%**. Worth **539.04 against 652.41** on fair
value, +12.0% against +35.5% on the verdict, and 67 → 72 on the valuation pillar. Of the eight
fixtures it bound on exactly one; `financial_models.py` had said "See TODOLIST" about it since
2026-08-19 and no entry was ever written until 2026-08-30.

Reference doc §1.1.3 asks only `g_terminal <= long-run nominal GDP growth`. It does not mention
the risk-free rate. **That half was this platform's own addition**, and its stated purpose — a
market read of long-run nominal growth — is precisely what a policy-set curve under capital
controls does not supply.

**The addition was not worthless, and that is why this is not a deletion.** Measured 2026-08-31,
at a 2020-style 0.60% ten-year the old ceiling held AAPL at **177.17** where the anchor gives
**266.87**, and JPM at **606.95** against **909.11** — about +50% on both. Removing it silently
would have traded one unflagged error for another, in a regime that has occurred once already and
which the platform reads live.

So the ceiling is **printed rather than applied**. `assumptions.terminal_growth_alternative`
carries the rate, the fair value that ceiling would have produced, and its refusal if the
re-valuation refuses; `ModelsTab` shows it beside the answer. It is the trade this engine already
makes for a weak regression, where it publishes R² instead of applying a "fit too weak" cut — and
the reference doc's own words for it are quoted in the helper: *a reader can disagree with a
number on the screen; they cannot disagree with an omega buried in arithmetic.*

**What moved, and only what moved.** The golden diff is three lines: `0700_HK` composite 73 → 74,
valuation pillar 67 → 72, `dcf_upside_pct` 66 → 86. The other seven fixtures are byte-identical —
predicted before the edit by two independent measurements, and confirmed by the diff afterwards.
Five pre-existing assertions that pinned the cap *binding* were rewritten to pin it being
*disclosed*, in the same three scenarios rather than new ones.

**One reading that would have killed this change, checked rather than assumed.** The spec's
"As implemented" note warns that an uncapped Gordon terminal value for a bank is *negative*,
because `ROE x (1 - payout)` = 11.09% exceeds JPM's 8.66% cost of equity. Read carelessly that
forbids touching the cap. What prevents the negative is the **2.5% anchor**, not the risk-free
half: measured at a 0.60% ten-year, JPM's `Re` is still 5.07% and its terminal value is 909.11.
The note has been amended to say which half was load-bearing.

**A field this change shipped with, and then did not.** The first draft published a `refused`
key beside the alternative, for a ceiling low enough to drive WACC under itself. An independent
review proved it unreachable, and the proof is short: `wacc` does not depend on
`terminal_growth`, so the inner call refuses only when `wacc <= rf_cap`; reaching that code
requires `rf_cap < anchor`; therefore `wacc < anchor`, and the *outer* call's own guard has
already returned an error before any alternative is assembled. Swept across all three models at
every rate from 0.01% to 2.49% — **498 alternatives published, none refusing, 249 outer refusals
that discarded the alternative entirely.** The key is gone, its frontend branch with it, and the
reasoning is in the helper so the next draft does not re-add it.

Also corrected: the tracker said these assertions span "four test files". There are three.

796 -> **800 backend**, 215 -> **216 frontend**, 1,016 offline.

## 2026-08-31 (c) - The offline suite was not offline, in seventeen places rather than two

A `TODOLIST` entry from 2026-08-19 recorded that two tests in the "offline" suite reached live
yfinance, and closed with a note that the probe which found them was "twenty lines" and not
worth committing, because rebuilding it would be cheaper than maintaining it.

Rebuilding it cost about twenty lines, exactly as predicted. What that missed is that nobody
rebuilt it for twelve days, and the count in the meantime was not two:

| file | leaking | how |
|---|---|---|
| `test_comps.py` | 2 | `live_price`, and behind it `get_history` |
| `test_intrinsic_endpoint.py` | **14** | its fixture stubbed the provider and the bars, but not the price refresh |
| `test_search_and_history.py` | **1** | `yf.Search`, an entry point the original probe never patched |

None of them failed, ever, which is the whole mechanism. Every site in the application that
reaches the vendor swallows ordinary exceptions and degrades to `None` — `data_provider.py:786`,
`main.py:133` — so from inside a test an outage and a success are indistinguishable. A probe
raising a plain `Exception` sees nothing; only a `BaseException` subclass makes the calls
visible. The claim could not be checked by running the suite, only by hand-building a tool and
remembering to use it.

**So the 2026-08-19 decision is reversed on its own evidence.** `conftest.no_live_yfinance` is
autouse and turns `yf.Ticker`, `yf.Search`, `yf.download` and `yf.screen` into a hard error for
every test without the `network` marker. `EquityQuery` is deliberately not guarded — it builds a
query locally and only `screen` sends it. The guard earned itself immediately: it found the
seventeenth leak, in `test_search_and_history.py`, which the hand-built probe had missed because
that probe patched three entry points and not `Search`.

That one was worse than wasted latency. `test_unrelated_text_matches_nothing` asserts that
`search_tickers("zzzzqqqq")` returns `[]`, and it had been passing because a live vendor happened
to return nothing for that string — or because the call failed and `_yahoo_matches` swallowed it.
Local fuzzy matching declining to invent a result, the thing under test, was never what made it
green.

**Measured.** Suite time fell from a median **16.75s** (n=7) to **11.73s** (n=5), and the
variance that remains is no longer a vendor's. The two `test_comps.py` tests were the #1 and #6
slowest in the run and are now outside the top six entirely. Test count is unchanged at 796 —
nothing was added, seventeen things stopped going out.

Two smaller corrections came out of the same work. `conftest.market_bars_or_none` replaces two
copies of a bars stub that could not return `None`, which is the one thing the function it
doubles for does on failure — a double that cannot fail the way its original fails converts a
future fallback path into a collection error. And the count guard gained a third exclusion, for
the year of an ISO date: writing "recorded on 2026-08-19 as two tests" into `docs/testing.md`
failed the completeness scan, because `2026` is four digits on a line containing "tests". That is
the scan working. Measured before committing: the exclusion removes precisely those two years and
nothing else, and a bogus count on the same line as a date is still caught.

**And the review found the same defect one tier above the one just fixed, unfixed.**
`suggest_peers` falls through `PEER_SUGGESTIONS -> _fmp_peers -> _screener_peers`. The *lower*
tier is force-stubbed by an autouse fixture whose docstring explains that nothing must be able to
start reaching it by accident; `_fmp_peers`, which calls a real vendor through OpenBB and
swallows its failures identically, has no such fixture — and that same docstring names "an
`_fmp_peers` stub returning `[]`" as a precondition it assumes rather than provides. Nothing
reaches it in the default suite today, across about fifteen tests, by convention rather than by
construction.

It is recorded in TODOLIST rather than fixed here, and the reason is worth stating: the one-line
fix breaks `test_fmp_status.py`, which calls `_fmp_peers` directly at five sites with a faked
`openbb` and needs the real function. Doing it properly means changing an unrelated test file on
a path that is not currently leaking, which is a different commit from this one. What the guard
does *not* cover is now written into its own docstring — that, and the fact that it patches this
interpreter only, so it does nothing inside the three child processes `test_demo_mode.py` spawns
(those are safe by `DEMO_MODE=1`, a different net).

## 2026-08-31 (b) - A refusal sitting one hundredth of a beta below the worst number it admits

Making `BETA_MIN` interval-aware on 2026-08-20 was right — 0002.HK's interval is [0.0747,
0.2289] and clamping it to 0.30 overruled a good regression rather than guarding against a bad
one. It also removed the only thing bounding that branch from below, which ends at
`min(floored, BETA_MAX)`: a ceiling and nothing else.

The comment above it said no lower bound was needed, because `dcf_valuation` refuses a WACC at
or below terminal growth. **That refusal is real and it is not a bound.** Measured on AAPL by
substituting the beta directly, and reproduced independently:

| beta | WACC | fair value | vs a price near 311 |
|---|---|---|---|
| 0.30 — the floor | 5.61% | 271.20 | −12.8% |
| 0.20 | 5.17% | 316.25 | **+1.7% — the verdict flips to cheap** |
| 0.05 | 4.51% | 420.87 | +35.3% |
| 0.00 | 4.29% | 472.91 | +52.1% |
| −0.40 | 2.54% | **21,288.07** | **+6,745%** |
| −0.41 | 2.50% | refused | — |

The refusal fires one hundredth of a beta below the worst figure it lets through. A guard that
only catches the case after the 68x one is not guarding that branch.

**The fix is one `max()`**, and the argument for where it goes is the whole point.
`cost_of_equity = rf + beta * ERP`, so below zero the model prices a company's equity beneath
its own government's paper — **which CAPM permits**, for an asset that genuinely hedges the
market. An independent review caught the first draft of this change calling that a mathematical
necessity, and it is not one. **It is a policy about what to publish**: a 261-week OLS slope is
not trusted far enough to print a discount rate under the sovereign when one step above the
refusal it yields 68× the price. The cost is named rather than hidden — a real negative-beta
name, a gold miner or a tail hedge, is now discounted conservatively at `rf`. It remains a
different line from `BETA_MIN`, which is a vendor heuristic with no theory under it and is
therefore overruled by a good regression: zero is where the output stops being defensible, not
where the arithmetic stops working. The effective band in the skipping branch becomes
`[0.0, 2.5]`.

**It moves nothing.** `golden_scores.json` is byte-identical, and the reason is measured rather
than hoped: none of the eight fixtures regresses negative, and 0002_HK is the only one that
reaches this branch at all, at +0.1518. Reverting the `max()` turns exactly the two new tests
red and leaves the other 794 green.

**What is deliberately still open is the interesting half.** `[0.00, 0.30)` is untouched: at a
beta of 0.05 AAPL is worth 420.87, a +35% call produced by a number that looks unremarkable on
screen. Closing that needs a precision threshold, the fixtures say only where real data sits
(R² 0.028 to 0.691) and nothing about where a cutoff belongs, and one is still not being
invented. The second new test pins the bound at 472.91 precisely so the record says this is a
bound and not a cure.

**And a fourth instance of the blind spot from 2026-08-30 (i), in a shape neither half of the
guard could see.** `README.md:316` read "**987 of those run offline**" — wrong before this
change by 22 and after it by 24. `CLAIMS` had no pattern for that phrasing, and the completeness
scan skipped the line because it only reads lines containing "test", and this line does not: the
word sits on the line *below* the number. The three earlier misses were all hyphenation; this
one is not hyphenated at all.

Both halves were extended, and the widening was measured before it was made: adding "offline" to
the scan's trigger surfaces exactly that one number across the guarded files and no false
positive. Breaking the figure now fails both checks, where a moment ago it failed neither.

794 -> **796 backend**, 215 frontend, 1,011 offline.

## 2026-08-31 - Two questions wearing one answer, and one of them was already answered

`TODOLIST`'s yfinance entry said that sharing, hosting or publishing the platform is a blocker
on data licensing. That is right about **live mode** and it was being applied to demo mode,
which is a different program: `provider = FixtureProvider() if DEMO_MODE else YFinanceProvider()`.
An independent trace of every subsystem under `DEMO_MODE=1` found no path from any HTTP endpoint
to any external provider, by three separate mechanisms — names rebound at module init for the
rates, `fx_rate` and `live_price`; runtime checks for search and peer discovery; a 403 for the
key probe. The single outbound call demo mode does not suppress is `/api/ai/*` to
`http://localhost:11434`, the visitor's own Ollama, which carries nothing outward.

So a hosted demo scrapes Yahoo for nobody. It serves 18 committed fixture files, 421 KiB, every
one tracked in git since 2026-08-06 in a public repository, and `PROVENANCE.md` has said since
2026-08-14 that they are third-party data outside the AGPL grant.

**Which makes the question one that was already answered rather than one still open: hosting
demo mode distributes nothing that is not already distributed.** Anyone can clone the repository
today and get the same 421 KiB. Hosting changes the interface to that data — an API and a UI
instead of a JSON file — not its availability.

No code changed. What changed is that the entry now says which half of it is still a blocker,
and names the two self-consistent positions available: accept the repository as it stands, in
which case hosting adds no exposure; or do not, in which case the thing to change is the
fixtures' presence in a public repo rather than the hosting decision. Declining to host while
continuing to publish them is the one combination that pays the cost and collects nothing.

**Four claims in the first draft of that entry were wrong, and an independent fact-check caught
them before the commit.** It asserted the repository "went public 2026-08-14 with the fixtures
in it" two sentences after asserting it had been public since 2026-07-31 — the two cannot both
be true, and neither is what happened: the fixtures landed 2026-08-06 (`6fff7ca`) and what
2026-08-14 actually produced was the *decision to keep them*, in as many words in
`docs/data-sources-review.md` §3. It also described import-time rebinding and a runtime
conditional in a different file as one mechanism, and cited a "second paragraph" that is the
third once the opening blockquote's own paragraphs are counted. The publication date was dropped
rather than corrected: GitHub's events API no longer reaches back far enough to establish it,
and the argument never needed it.

Recorded because the entry is about the cost of an unexamined claim, and it shipped its first
draft carrying four.

## 2026-08-30 (i) - A net, after three widenings each cut to fit the last miss

An independent re-verification of the five preceding commits found every fix reproducing
against the running code rather than against its own tests — the formatters, the football-field
axis, the peer net-debt suppression, the portfolio conversion and its refusal path, all
measured a second time and all matching. It also found an eleventh test-count claim, in
`backend/tests/fixtures/PROVENANCE.md`, still saying 780.

That is the third instance of one shape in a day, and the sequence is the point:

- `780 tests` — found by the first sweep.
- `780-test suite` — missed, because the sweep looked for "N tests". Found by a reviewer.
- `780-test backend suite` — missed by the widened sweep too, because that one looked for
  "N-test suite" and this has a word in between. Found by the next reviewer.

Each widening was cut to fit the previous miss, and the next instance sat just outside it. Two
of the three were found by someone else.

So the fix is not a twelfth pattern. `test_no_test_count_in_those_files_is_unaccounted_for`
scans the guarded files for any three- or four-digit number on a line that mentions tests and
fails on anything matching none of the three real counts. It is the completeness half: the
`CLAIMS` list says the numbers we know about are right, this says there are no numbers we do
not know about. Proved on a phrasing `CLAIMS` has no pattern for — "All 555 of the backend
tests" — which it names by file and line.

Two exclusions, both measured rather than imagined, after probing the guarded files for false
positives. A unit after the number makes it a size: `docs/testing.md` carries "297 KB" on a
line whose path contains `tests/`. A dot after it makes it a Hong Kong ticker: `0002.HK` reads
as the number 2 and this repository is full of them. Percent-encoding is deliberately not
excluded, so the badge URL's `tests-1008%20offline` is still seen. With both in place the scan
reports zero unaccounted numbers, so it starts from a clean baseline rather than a suppressed
one.

The two checks are complementary rather than redundant, which was also measured: the broad scan
finds `PROVENANCE.md`, which no pattern covered, and misses README's "793 backend, 215
frontend", whose line never says "test". Neither alone is enough.

Also closed a present-tense claim in TODOLIST that had outlived its own subject — "three
numbers for one fact are in circulation right now" — which was true when written and false four
hours later. Struck rather than rewritten. It was found by a sweep looking for exactly that
kind of sentence, which is the only reason it is not still there.

The count moved again by adding the test that counts it: 793 -> **794 backend**, 215 frontend,
1,009 offline.

## 2026-08-30 (h) - The guard shipped with the blind spot it was built to remove

`README.md:448` says "the 780-test suite runs entirely offline against them", in the licensing
section, and the guard added an hour earlier walked straight past it. Every sweep that found
the other nine claims searched for some form of "N tests"; this one is hyphenated — `780-test`
— so none of them saw it, mine included.

That is the entry's own thesis arriving by demonstration rather than argument: a number is not
protected by having been looked for once, and the sweep that establishes the claim list is
exactly as fallible as the docs it is auditing. Found by an independent review of the commit
that added the guard.

Tenth claim added and mutation-proved: reverting that line to 780 fails the guard naming
`README.md:448`. Also squared up the closed FX entry in TODOLIST, whose header was struck
through while the paragraph under it still asserted, unstruck, that portfolio totals sum at
face value — the other two closed entries in that file wrap the whole original claim.

No count changed: 793 backend, 215 frontend, 1,008 offline.

## 2026-08-30 (g) - The number on the most-read line, and the mechanism that was never built

The test count has been written down in ten places and gone stale in all of them, four times
over: 409, then 793, then 856, then 987, each correct on the day it was typed. It sits on the
README badge, which is also what a search result and a link preview show, and nothing in the
toolchain ever forced a second look at it, because adding a test does not touch the file that
counts them.

A test, not a CI step. `backend/tests/test_documented_counts.py` reads every claim out of
README and `docs/testing.md`, counts the backend suite from `request.session.items` and the
frontend suite by reading the `it(` and `test(` calls out of `frontend/src/**/*.test.*`, and
fails naming the file and line of anything that disagrees. That runs on whatever machine ran
the suite and on all three operating systems in the matrix, rather than after a push, and it
adds no top-level directory to a root whose clutter is already a recorded finding. The static
frontend count is 215 against vitest's own 215; if the two ever diverge the static reading is
the wrong one, and the fix is to stop counting that way rather than to adjust the number.

Two numbers were deleted instead of guarded. `docs/testing.md` stated the collected total and
the figure CI reports after one conditional skip, both derived from the backend count by
addition — a number that is a sum of two others is best not restated at all. What the guard
cannot see is the count of `network`-marked tests, which carry a module-level `pytestmark`:
a static reading finds zero and `session.items` excludes them, so neither half of the method
reaches them.

The count is self-referential now, which is the correct answer rather than a curiosity: adding
this test moved the suite from 792 to 793, and 1,007 offline to 1,008.

The GitHub *About* description said 856, and still would: it lives outside git, is edited in a
web form, and no test can reach it. Corrected by hand to 1,008. It is also still describing a
DCF-and-comps platform two model families after that stopped being true, which is left alone
here — that is positioning copy, not a count.

**And a documented mechanism that was never built.** `scoring-system-design.md` §4.1 gives the
pillar score as `Σ (metric_weight_i × metric_score_i) / Σ metric_weight_i`. There is no
`metric_weight_i`: `scoring.py:432` is `round(sum(scores) / len(scores))`, an unweighted mean,
and `SECTOR_PROFILES` carries only per-pillar weights, a metrics membership list and anchor
overrides — no structure that could make one metric outrank another inside a pillar. The
second line of the same formula, the composite's weighting *between* pillars, is fully
implemented, which is why this reads as a working system on a first pass. Four of §3's
"weighted up" notes inherit the gap: `energy`'s FCF yield, `industrials`' interest coverage,
`logistics`' asset turnover and FCF conversion, and `utilities`' dividend yield.

TODOLIST had this as one bullet inside a larger entry and called it "the second of those";
it is four, and the reason is one absent mechanism rather than four omissions.

The first version of that list named the REIT row as the fourth and was wrong in three files
at once — `real_estate_reit` drops metrics and names which ones make up V, which is membership
rather than weighting, and membership is implemented. The fourth is `logistics`, weighted up in
Q rather than V. It was invented rather than misread: no source said REIT. Caught by review, in
a change whose entire subject is numbers that drift because nothing checks them.

The first attempt at this repair edited the document to match the code — which is exactly what
its own banner forbids, in the same words `financial-models-reference.md` uses: it is a
specification, and restating the engine's arithmetic as the design erases the gap instead of
naming it. An `As implemented` note was added beside §4.1 instead, following the convention
already in use.

792 -> **793 backend**, 215 frontend, 1,008 offline.

## 2026-08-30 (f) - A total is a sum, and a sum needs one unit

`/api/portfolio` added US dollars to Hong Kong dollars at face value and reported the result as
a number. Value, cost and P&L are now converted to **HKD** before anything is summed. Per-share
price and cost stay in the holding's own market currency, and the columns say which is which.

The rate source needed no work at all. `data_provider.fx_rate` has been live, daily-cached and
used inside `financial_models` for months; TODOLIST had this entry costed as blocked on a data
source since it was written, and it was blocked on nobody wiring up a function that already
existed.

**The size of the error depends on the base currency, which is why the figure this was ranked
on was the wrong one.** TODOLIST measured a mixed portfolio against a USD base and got "7.5x too
high". Against the HKD base actually chosen, that same portfolio is 484,510 shown against
505,658 true — understated by 4.2%, because 99% of its value was already HKD. An all-USD
portfolio under an HKD base is understated by the whole peg, **7.80x**, and that is the case a
Hong Kong holder of US stocks actually has.

**The figure that does not depend on the base is the one nobody had written down: the weights.**
AAPL's true share of that portfolio is 4.80% and it read **0.64%** — understated by 7.47x, the
exchange rate itself, because a ratio of two figures in different units is not a weight.
`top_weight_pct`, `top3_weight_pct` and `hhi` all inherited it. The entry said the total was
wrong; four more fields were.

Two things the fix had to get right that were not obvious going in. The totals'
`unrealized_pnl_pct` is not saved by being a ratio — the per-row one is, since its numerator and
denominator share a currency, but the totals' divides one cross-currency sum by another;
measured on a two-currency portfolio it is 21.67%, against 37.93% for a naive average of the row
percentages. And the conversion is all-or-nothing: converting the rows that have a rate and
leaving the rest native would put two units in one column, which is the defect rather than a
partial fix, so a missing rate withholds the totals and names the currency it could not price.
Falling back to the face-value sum would be the old wrong number with a caveat beside it.

The caveat that was there has been replaced rather than kept. "Totals add face values without FX
conversion, so the aggregate is indicative only" was accurate on 2026-08-14 and is false now,
and a warning that outlives the defect it describes teaches a reader to ignore the next one.

`portfolio()` had never been tested. Everything in `test_portfolio.py` covers `position_values`,
a pure function over one row, and stops there — which is how the endpoint summed two currencies
for as long as it has existed. Seven tests now reach the aggregation, all mutation-proved:
skipping the conversion fails five, falling back to the face-value sum fails one, claiming a
currency without converting fails one, dropping the column label fails one, and dropping the
refusal note fails one.

Measured in review: 20 positions across 3 currencies cost exactly 3 `fx_rate` calls, one per
distinct currency. Convert-then-sum against sum-then-convert differ by at most 1.9e-6 over
200,000 randomised trials, invisible under the `round(_, 2)` that was already there.

785 -> **792 backend**, 213 -> **215 frontend**, 1,007 offline. Bundle 489.56 -> 489.92 kB.

## 2026-08-30 (e) - A missing leg of a subtraction is not a zero

`comps.py` built net debt as `(totalDebt or 0) - (totalCash or 0)`. An unreported cash
balance therefore read as a company holding none, which overstates net debt and understates
every EV-implied value by the entire cash figure. Both legs are guarded now, not the one that
was noticed first: the mirror case understates net debt and overstates the value, and treating
two identically-shaped absences differently inside one expression cannot be defended.

TODOLIST measured this on AAPL, got 1.37% of market cap, and ranked it below three defects
fixed the same day. Measured across all eight fixtures it runs from 0.68% on O to 190% on JPM,
and AAPL is the seventh of eight. The two largest are inert and are written into the test so
they are not re-measured as findings: JPM reports no EBITDA, so `ev_implied`'s guard rejects it
whatever net debt says, and RIVN's multiples are all removed by the positive-only filter. The
largest figure that actually reaches the chart is **0700.HK at 10.61%** — 56.18 per share
against an implied low of 382.12 — because it is the one fixture in a net *cash* position and
therefore the most sensitive to the cash term going missing.

No committed fixture omits either leg, so no number on screen changes today. What changes is
what happens the first time one does.

Suppression rather than silence, which turned out to need two halves. The reasons were already
recorded in `suppressed_multiples` — the comment beside that dict says suppression is "recorded
rather than silent" — and **nothing had ever rendered them**. The operating-margin rule has
been writing reasons there since 2026-08-12 and a reader saw only a bar narrower than the peer
count implied, with no way to learn which multiple was missing or on what grounds. They now
appear under the chart, reusing the `.ff-skipped` treatment the not-applicable rows already
have. And `football_field` gated the whole peer row on `implied_values` being non-empty, so a
row with everything suppressed vanished outright — it now says it was refused, which is what
the DCF's own `not_applicable` row exists to do.

Two things came out of the independent review of the change. Where EV/Revenue is refused on
margins *and* on an unknown net debt, the first draft let the margin reason overwrite the other;
it names the weaker of two true reasons, since that multiple could not have been computed on
any margins at all. Both are recorded now. The second was declined and is worth stating: a peer
median that rounds to `0.00` disappears with no value and no reason — but measured both ways it
does that whether net debt is known or not, because `ev_implied` tests `mult` for truthiness
too. Recording "refused because net debt is unknown" there would attach a false reason to a
multiple that was never going to compute. Consistent with the neighbouring guard, and recorded
in TODOLIST rather than papered over.

Six new tests, all mutation-proved: reverting the guard fails three, reverting `ev_implied`'s
arm fails three, reverting the football-field branch fails one, reverting the frontend block
fails one, and reverting the combined reason fails one.

780 -> **785 backend**, 212 -> **213 frontend**, 998 offline. Bundle 489.21 -> 489.56 kB.

## 2026-08-30 (d) - The axis of an empty chart was printing ∞, 非數值 and -∞

`num`, `big`, `pct` and `scoreColor` each guarded `null` and `undefined` and stopped there.
`NaN` is neither, so it passed all four and came out the other side as whatever
`toLocaleString` makes of it — on this zh-HK machine the literal string `非數值`, on a US
runner `NaN`. `big(Infinity)` took the trillion branch and produced `InfinityT`.

TODOLIST called this latent on the grounds that broken text is visibly broken. Both halves of
that were wrong.

It is not latent. `FootballField`'s axis row is a sibling of its `.map`, gated only by
`ranges` being non-empty, and its three ticks read `min` and `max` directly instead of going
through `x()`. When every row is `not_applicable` and there is no price, `lows` is empty,
`Math.min(...[])` is Infinity and `Math.max(...[])` is -Infinity — so the axis rendered `∞`,
`非數值` and `-∞` as its labels. The fixture that produces exactly this has been sitting in
`ScorecardTab.test.jsx` since it was written: that test's comment enumerates the three guards
protecting `x()` and does not notice the axis is a fourth consumer reading around it. It was
right about the cause and wrong about the reach. This was confirmed by writing the assertion
first and reading the DOM out of the failure, rather than by argument.

And the broken text was not the worst of it. `NaN >= 65` and `NaN >= 50` are both false, so
`scoreColor(NaN)` fell through to `var(--down)`: a score that could not be computed rendered
identically to one that scored terribly, across seven call sites, against the contract
`format.test.js` states in its own opening paragraph.

One `missing()` predicate now serves all four, because four guards that were meant to agree
and did not is the shape of the original defect. It keeps the explicit null/undefined arm
rather than relying on `Number.isFinite` alone — `Number(null)` is `0`, and the short version
would have rendered a missing value as a real zero. `num("")` still returns `"0"` for the same
reason and is left alone: it is a plausible wrong number, but no call site was found that can
produce it, and changing behaviour for an input never observed is guesswork. Recorded in
TODOLIST instead.

The axis is now behind `Number.isFinite(min) && Number.isFinite(max)` — the element is dropped
rather than drawn with em dashes, since an axis with no domain is not a scale.

Both fixes mutation-proved: removing the non-finite arm fails exactly the four formatter tests
and no others, removing the axis guard fails exactly the one axis test. The five new
assertions are all locale-independent — the axis test asserts on the element rather than on
its text for exactly that reason, since the suite runs on three operating systems.

207 -> **212 frontend**, 992 offline. Bundle 489.00 -> 489.21 kB.

## 2026-08-30 (c) - The documentation still described a DCF-only platform

An audit of all seventeen markdown files against the code — three independent agents on
disjoint scopes plus my own pass. P1-P5 shipped five commits of new valuation machinery and
the prose almost entirely missed it.

**The front door was the worst of it.** README.md described the platform as "a two-stage FCFF
DCF, trading comps and a deterministic 0-100 scorecard" and the Financial Models tab as "a
two-stage FCFF DCF you can audit rather than trust" — two commits after a bank or REIT started
getting a different model on that same tab. Grepping the file for "REIT", "excess return",
"dividend discount" or "intrinsic" returned one incidental hit inside a scoring sentence. For a
repository whose stated audience includes people deciding whether to spend time on it, the page
they land on described the previous version.

**Three documents carried claims the work had falsified.** `valuation-triangulation-review.md`
said in its protocol that banks, insurers and REITs "get no DCF; there is no substitute model
in this project". `limitations.md` left a reader believing those types get no valuation at all.
`quant-review-2026-08-06.md` still listed "Excess Returns model" and "AFFO two-stage model" as
competitive gaps against Simply Wall St, with this project scored "DCF not applicable" — the
exact two things P1 and P3 built. Each corrected in that document's own convention: a dated
strikethrough with the original left visible.

**`scoring-system-design.md` was in breach of its own rule.** Its header makes a disagreement
with `sector_weights.py` a *finding*, requiring the table updated and a dated note saying what
changed. The `valuation_upside_pct` metric had been in the bank and insurer V pillars since
2026-08-29, carrying a seventy-line justification in the source, and the document did not
mention it existed.

**`financial-models-reference.md` is a specification, not a description**, and its header
forbids editing it to match the engine. So the engine's divergences are recorded beside the
rules instead, in the `> **As implemented**` form the document already uses: the dividend model
discounts declared dividends per share rather than the AFFO variant the spec names, grows them
at their own compound rate rather than by the retention identity, and refuses below the pre-tax
cost of debt; the excess return model holds ROE flat where the spec fades it to zero, and has
no persistence factor at all. Two live models had never been reconciled against the reference
the local AI reads as its knowledge base. All three notes sit past character 16,000, so the AI
prompt budget is untouched — measured, not assumed.

**Four line anchors in `currency-consistent-discounting.md` pointed at unrelated code.**
`financial_models.py` grew by roughly 500 lines and every link drifted while the prose around
them stayed correct. They now name the function as well as the range, so the next drift is
survivable by a reader before anyone fixes the number.

**Two stale test counts, each contradicted elsewhere in its own file set.** PROVENANCE.md said
667, off by 113. `docs/testing.md` said 803 collected and "775 and a skip" five lines below its
own correct figure.

779 -> **780 backend**, 987 offline: the entry above asserts 69.65 and 63.26 for the reachable
grid case, and this repository pins the measurements it writes down.

## 2026-08-30 (b) - The bar I said moved is a bar O never draws

Correcting yesterday's entry rather than editing it, which is what the rule at the top of
this file is for.

That entry says the football field bar on O moves 61.08-79.89 to 58.80-78.97 when the band
stops counting the grid rows below the pre-tax cost of debt. Both numbers are real and the
gating is right, but they come from a call that withholds `market_bars`, and production
never makes that call: `main.py:693` passes them, and with them O's beta regresses to
0.4263 (R-squared 0.148), the cost of equity lands at 6.20% against a 7.30% pre-tax cost of
debt, and **the model refuses**. No grid, no band, nothing to gate. Presenting it as a
published bar that moved was wrong about the one REIT fixture in the set.

What is actually reachable is narrower and more interesting: the path P5b built for exactly
this company. A reader who thinks 0.4263 is an artefact of a weak fit supplies a cost of
equity, the model values, and its grid still sweeps +/-1pp around *their* rate — so it can
still cross the floor underneath them. Measured on O through the production path with
`market_bars` supplied: at a typed 7.5% the model returns 69.65 with **two of five** rows
below the cost of debt, at 8.0% it returns 63.26 with **one of five**. That is where the
contradiction was live, and it is the screen the refusal banner sends a REIT reader to.

So the honest summary of that change is the same one the FX boundary fix carries: a real
defect, no movement on any committed fixture's default output, and reachable only down the
path a user takes deliberately. The panel's own note claimed the Scorecard's bar was drawn
from the rows on screen; it is not — the Scorecard runs the model on its own measured
inputs — and that sentence is corrected here too.

Found while auditing the documentation against the code, one day after shipping it.

## 2026-08-30 - The one border on the scorecard that meant nothing

A design hook flagged 's left edge as a decorative side-tab. The framing
was weak — this stylesheet is hand-written and the rule dates to 2026-08-06 — but
it pointed at something real underneath. The scorecard uses the left edge of a
block to *say* things: gold where the valuation methods diverge, red and green
for the reconciliation verdict, all at 2px.  was 3px of fixed accent
blue, the thickest left border in the file and the only one carrying no
information. Decoration sitting among signals.

It now takes its colour from , the map the tier badge eight pixels
above is already filled with. A is , which is , so the change
is pixel-identical on an A and only diverges on S, B, C and D; a card with no
tier falls back to the neutral border rather than asserting a grade it does not
have.

The first draft of the test passed  where the route helper reads
, so all three tiers silently fell back to the default card's A and
two colours that had to differ were the same one. It failed rather than matched,
which is the only reason it was not a sixth placebo. Kept on the record in the
test docstring. Both mutations — a fixed accent again, and a missing tier
defaulting to a grade — are caught.

206 -> **207 frontend**, 986 offline. Bundle 488.95 -> 489.00 kB.

## 2026-08-29 (f) - One screen was making two opposite claims about one number

The overall verification of P1-P5. Full suite twice, both lints, the build, a 23-mutation
battery across all five phases, and three independent agents on disjoint scopes. It found
one shipped contradiction and two coverage gaps, and the contradiction is the interesting
one because nothing about it was a wrong number.

**The dividend model refuses a cost of equity below the company's own pre-tax cost of debt
— and its sensitivity grid was pricing two rows underneath it.** O's cost of equity clears
that floor by 21bp, so a +/-1pp sweep crosses it. A reader who typed 6.51% into the panel
was refused, with a sentence about lenders ranking ahead of shareholders. The grid three
inches above printed 78.63 to 97.76 at the same 6.51%, in the same green the model uses
for upside, and `comps._dividend_discount_band` unioned those cells into the bar published
on the Scorecard.

Marked rather than deleted. A sensitivity grid exists to say which way the answer moves,
and blanking the rows would answer "what if the rate were lower" with silence instead of
with the model's actual objection. So the rows still compute, `below_cost_of_debt` says
which they are, the tab strikes them through and stops colouring them, and the band skips
them.

The bar on O moves **61.08-79.89 to 58.80-78.97** - a 1.2% ceiling and a 3.7% floor. Small,
and that is the point: this survived seven commits of adversarial review because nobody was
looking for a number that was *wrong*. What actually changed is which side the growth sweep
does any work on at all: the union used to pull the floor down and now pushes the ceiling
up, so the published basis flips from "(downside only)" to "(upside only)".

An independent agent found this and quantified the ceiling at 68.35, a 17% move. That was
wrong - it quartiled the gated grid without the growth-sweep union that actually binds the
bar. Re-measured to 78.97. The contradiction was real and the magnitude was not.

**Two mutations survived the battery, and both were real gaps.**

`price_to_book` is the one figure in the excess return model that converts its *denominator*
rather than itself - price is traded, book is reported, so the unit-free answer needs
exactly one `conv` and it belongs on the book. Converting the numerator as well cancels the
rate and hands back a HKD price over a CNY book: 2.535 becomes 2.789, off by exactly 1/1.10,
the same defect P5a fixed everywhere else in the same function. All 776 tests stayed green.
The sibling test pinned the ratio when the rate is *unavailable*; nothing pinned it when the
rate is there.

`dividend_per_share_history` drops a period whose dividend is not a cash outflow, and the
comment above the `dps <= 0` guard argues that guard is dead *from* this filter. Deleting
`shares <= 0 or dividends >= 0` left all 776 green - no committed fixture trips either half,
so the argument had nothing under it. A positive figure on the dividend row is a dividend
*received*, and `abs()` two lines down would have recorded it as one paid.

The first draft of the `price_to_book` test asserted the wrong invariant - that relabelling
a fixture's reporting currency leaves a unit-free ratio unmoved - and failed against correct
code. Relabelling is not unit-neutral: one CNY of book is 1.10 HKD of book, so the company
genuinely is cheaper against a book measured in the currency it trades in. Kept in the
docstring, because the mutant is precisely the version that makes the ratio hold still.

Three independent Sonnet 5 agents on disjoint scopes: the models and comps, the scoring and
endpoint integration, and a placebo sweep across all 29 test files. The sweep found **no
sixth placebo**. The integration agent could not bypass the endpoint's 400 guards with seven
adversarial bodies, and re-derived `tax_rate`'s peer-beta reachability with different numbers
than the committed test - beta -3.5 and two peers, 144.46 against 172.42.

Suite integrity checked by exit code rather than by printed summary, the trap this repo has
been bitten by: pytest 0 twice, vitest 0, ruff 0, oxlint 0, build 0. The 27 network tests are
excluded by an explicit `-m "not network"` marker - reversing it collects exactly 27 - rather
than passing silently. Coverage on the files these phases touched: scoring 99%, financial
models 97%, sector weights 94%, comps 92%.

776 -> **779 backend** and 205 -> **206 frontend**, 985 offline. Mutation score 24/26 before,
**8/8 after** on the repaired code, both former survivors included. Bundle 488.44 -> 488.95 kB.

Two findings left open by decision, recorded rather than fixed: the intrinsic panel's
placeholders keep echoing the last override instead of returning to the measured figure once
a field is blanked (the value sent and the answer shown are both correct), and the excess
return docstring says JPM's current payout is 29.9% where it measures 30.5%.

## 2026-08-29 (e) - A valuation you can read, and now one you can argue with

The DCF has had a what-if endpoint since long before the excess return and dividend discount
models existed. They had none, so the Financial Models tab could show a bank its valuation
and not let anyone ask what it would be at a different return on equity — which is most of
what a valuation is for.

`POST /api/stock/{ticker}/intrinsic` mirrors `custom_dcf`, and the panel gains three inputs
and a Recalculate button. Blank means measured, so a blank form recalculates to exactly the
figures already on screen.

**For a REIT this is the only route to a valuation at all.** O's dividend model declines on
the production path — a beta regression of 0.4263 puts its cost of equity at 6.20% against a
7.30% pre-tax cost of debt — so the controls are rendered *above* the refusal branch rather
than after it. A reader who thinks 0.4263 is an artefact of a low-R² fit rather than a risk
measure can say so, in a number, and watch what the model does with it. Had the inputs sat
below that branch, the one company type that most needs them would have been the only one
never shown them.

### What an override may and may not do

| | holds against a user? |
|---|---|
| `Ke ≤ terminal growth` | **yes** — a Gordon terminal has no meaning divided by zero |
| REIT `Ke < pre-tax cost of debt` | **yes** — 7.29% refuses, 7.31% does not |
| `GROWTH_VALIDITY_RANGE` on the dividend series | **no**, by design |

The third is the interesting one. That band rejects a *measured* series compounding at an
impossible rate — a judgement about vendor data — and it is skipped entirely when the caller
supplies the rate, because a figure someone typed is not a measurement. The first draft of
this endpoint's docstring claimed overrides bypass nothing, which was overstated against the
repository's own P3 test comment saying exactly the opposite.

### No bounds on the numbers, and the reason is measured

A cost of equity of 2.51% — one basis point above the refusal — values JPM at **256,233.12**
a share against a price of 359.24. That is not a typo-proof input, and it was tempting to
bound it. What stopped it was measuring what the model already says:

| cost of equity | fair value | terminal share | flagged |
|---|---|---|---|
| 2.51% | 256,233.12 | **99.87%** | yes |
| 4.00% | 1,617.30 | 81.07% | yes |
| 5.00% | 936.83 | 69.85% | no |
| 8.77% (measured) | 330.52 | 36.12% | no |

The platform's conventional 75% terminal-share line fires on exactly the region that blows
up. A ceiling would have had to invent a constant to do worse, and `custom_dcf` has none
either — `wacc_override` has the identical `1/(w − g)` shape.

### Three things the review caught

- **A field left out on a false premise.** `tax_rate` was omitted with the stated reason that
  neither model reads it — measured at 21% against 45%, not one output moves. That
  measurement was taken **without peers**. `resolve_beta` unlevers a peer beta as
  `Bu = Bl / (1 + (1 − Tc) × D/E)`, so the tax rate sets the beta whenever the peer ladder is
  reached, which this endpoint reaches for any issuer whose reported beta is outside the
  credibility band. Measured with three peers and an incredible beta: at 21% the beta
  relevers to 1.7855 and the fair value is 192.13; at 45%, 1.5937 and 215.41. **Twenty-three
  points a share** from the field that "could not move the answer." It is now in the model.
- **Copy that named a company it was not looking at.** The panel's note illustrated the
  unbounded inputs with JPM's figures and the words "this bank" — rendered unconditionally,
  so every REIT was told, in the platform's own voice, a fact about a different company. It
  now points at the terminal share on screen and names no one.
- **A fifth placebo.** The test for "the growth band does not bind a supplied rate" used
  30%, which sits *inside* the −50%..200% band, so it would have passed whether the skip
  existed or not. A test of an escape has to stand outside what it claims to escape; it uses
  250% now, and asserts the band still binds a corrupt measured series.

Also pinned: the endpoint classifies off the statement-verified free cash flow rather than
`info["freeCashflow"]`. Swapping them left all 774 tests green — no committed fixture flips
— but RIVN with a positive vendor figure does, from `pre_profit_growth` to `consumer`, whose
DCF applies and whose refusal would have sent the caller somewhere else entirely.

762 -> **776 backend** and 200 -> **205 frontend**, 981 offline. Bundle 486.90 -> 488.44 kB.
Sixteen mutations, sixteen caught.

## 2026-08-29 (d) - The Financial Models tab had a panel for the model that does not apply

Since this morning a bank has had an excess return valuation and a REIT a dividend discount
one. The Financial Models tab showed neither. It showed a DCF panel, and inside it a banner
explaining that a DCF does not apply to this company — the model with no answer, and nothing
from the one with an answer.

A read-only `IntrinsicPanel` now sits **above** the DCF panel, rendering whichever of the two
applies. Above rather than below because the DCF panel's own banner is a disclaimer, and
meeting a disclaimer before the answer is the wrong order.

It has three states, all of them real on the committed fixtures:

| | what the panel shows |
|---|---|
| JPM | a valuation: **330.52** against a price of 359.24, the bridge from book equity, and a cost-of-equity × ROE grid |
| O | **the refusal itself** — the dividend model declines once real market bars are supplied, and the sentence saying why is the most useful thing on the panel |
| AAPL | nothing at all; the DCF applies, so this panel does not render |

No backend plumbing was needed — `full_analysis` has carried both keys since this morning
and `ModelsTab` already stored the whole payload.

### What it exposed in the backend

`dcf_valuation` documents the rule: `conv` is applied **at the output boundary**, to every
currency-denominated output and to none of the unit-free ratios. The dividend model follows
it. The excess return model did not — it converted `fair_value_per_share` and left
`book_value_of_equity`, `excess_return_pv`, `terminal_value_pv`, `equity_value` and
`tangible_book_value` in reporting currency.

That was inconsistent across the three models and inconsistent **inside** the one. Measured
on a JPM fixture relabelled CNY-reporting against an HKD listing: `book_value_per_share`
(converted) times the share count gave **376.64bn** against a `book_value_of_equity` of
**342.39bn** — a ratio of exactly 1.1000, the FX rate. Both figures were on the same payload
and they could not both be right.

Fixed at the boundary, which is numerically a no-op on every committed fixture — all but the
Hong Kong pair report and trade in one currency — and is exactly why nothing caught it until
a panel tried to print the bridge.

### Four things the mutation battery found that a green suite did not

Two were redundant code of mine, and deleting them is the fix:

- `bank ? big : (x) => num(x, 2)` — `big` falls through to `num` below a million and every
  per-share figure the dividend model produces is far beneath it. The two formatters were
  **provably identical**.
- `{!bank && v.growth_sensitivity && ...}` — `growth_sensitivity` is a key only the dividend
  model returns, so `!bank` could never change the outcome.

Two were untested behaviour:

- The upside colour's null guard. `null >= 0` is true in JS, so a withheld comparison paints
  green. The DCF panel carries this guard **and a test for it**; the new panel copied the
  guard and not the test.
- The grid's cell colouring against price. Painting every cell one colour left 196 tests green.

### And a placebo introduced while fixing a review comment

The review noted the upside-colour test used a position-based selector where its DCF sibling
uses a content-based one. Hardening it wrote the regex as a **literal backspace character**
rather than ``:

```
    expect(upside.className).not.toMatch(/^H(up|down)^H/);   <- 0x08, not 
    expect(upside.className).not.toMatch(/(up|down)/);   <- the sibling, correct
```

The assertion could no longer fail. It is the fourth unfalsifiable test found in this work
and the first one created rather than inherited — caught because the mutation that had been
failing a moment earlier started passing.

Test fixtures also gained `reporting_currency`, which the backend always sends and the mocks
omitted; without it, a mutation firing the conversion footnote on every company was invisible.

761 -> **762 backend** and 190 -> **200 frontend tests**, 962 offline. Bundle 478.65 kB ->
486.90 kB. Ten mutations against the panel, ten caught.

## 2026-08-29 (c) - A bank's scorecard could not see its own valuation

The excess return model shipped this morning drew a bar on the football field and the
valuation pillar could not read it. So JPM, trading **8% above its own fair value**, was
graded by three metrics none of which could express that — earnings yield, price-to-book
and dividend yield — while one tab across, its own chart said it was expensive.

`valuation_upside_pct` now joins the V pillar for `financials_bank` and
`financials_insurance`, on the same anchor curve `dcf_upside_pct` already uses, shared by
reference so a recalibration cannot reach one and miss the other.

**The whole golden diff is four lines, all JPM:**

| | before | after |
|---|---|---|
| valuation pillar | 60 | **55** |
| composite | 72 | **70** |
| tier | A | A — the floor is 65, so 70.3 is not close |
| coverage / confidence | 100 / HIGH | unchanged |

No other fixture moved, because no other fixture is a bank or an insurer.

### What had to be argued before it could be added

`sector_weights.py` carries a long note explaining why `analyst_upside` was **removed** from
every pillar, and it sets three tests for any upside metric that wants back in. Two are
cleared:

- **Double counting** passes on that note's own criterion, which is about the numerator:
  every other V metric divides a reported figure *or this platform's own model* by price,
  while an analyst target divides someone's forecast of price by price. This one is the
  model.
- **The chart answering differently** passes, and inverts the analyst case: `triangulate`
  *excludes* analyst targets from voting, which is what made scoring them a contradiction,
  and it *includes* the excess return bar.

The third is **not cleared and is not claimed to be.** That note measured seven fixtures
and still called the size of the bias unsettled; this metric has one bank, no insurer, and
the one REIT refuses. It ships on an argument, not a measurement, and the profile comment
says so in those words.

### REITs were left out on purpose

`real_estate_reit` routes to the dividend discount model and still gets no scored metric.
On O — the only REIT fixture — that model refuses once real market bars are supplied,
because a beta regression of 0.4263 (R² 0.148) puts its cost of equity at 6.20% against a
7.30% pre-tax cost of debt. Scoring a metric this repository has never once observed
produce a value would be adding an unmeasurable input. The bar still gets drawn: the chart
and the scorecard answer separate questions.

### Two things the review caught that a green suite did not

- **The one quantitative claim defending the design was wrong.** The profile comment said
  replacing `p_b` with this metric gives JPM "the identical V of 55 and composite of 70".
  It gives **56 and 71** — the earlier figure was computed off the *rounded* metric scores
  when the pillar mean uses the unrounded ones. So keeping both metrics does cost a point
  of each, and the comment now states that cost and what it buys: a valuation pillar that
  still has a metric when the model refuses.
- **A third placebo test.** `test_the_helper_routes_each_company_to_its_own_model` read its
  expected value out of `INTRINSIC_MODELS`, the same table the dispatcher reads. Swapping
  the two entries moves both sides together, so JPM could be valued by the REIT model with
  the test still green — demonstrated, then fixed by naming the function instead.

Also corrected: a comment claiming the peer set was what kept the scorecard and the chart
on one beta. Measured, the peers are a **no-op for JPM** — `resolve_beta` prefers a
regression when bars exist and a credible reported beta when they do not, so peers bind
only for an issuer with neither. The injection still matters, for the narrower reason that
one resolution cannot disagree with itself.

742 -> **761 backend tests**, 951 offline. Twelve mutations, twelve caught.

## 2026-08-29 (b) - Seventeen mutations all caught was not evidence of coverage

The two models shipped earlier today were mutation-tested: seventeen deliberate breakages
applied to the finished code, seventeen caught by the suite. That reads like a coverage
result and it is not one. **Every one of those seventeen was aimed at code written minutes
earlier, so they landed where the tests were.**

Aimed somewhere else — a branch no fixture reaches, the width of a sweep, a multiplier that
happens to equal 1.0 on the only fixture that exercises it — seventeen more mutations found
**six that survived a green suite**:

| | what could be broken with nothing turning red | exposure |
|---|---|---|
| excess return | the terminal growth cap deleted outright | every fixture's risk-free rate is above the 2.5% anchor, so `min` never picks the other argument |
| excess return | its "capped at the risk-free rate" label hardcoded to the other value | same branch, never executed |
| excess return | the ROE sweep narrowed to a quarter of its width | JPM's bar silently shrinks from 290.66-392.48 to a quarter of that; only its midpoint was pinned |
| dividend discount | **the FX conversion removed from the fair value** | O reports and trades in USD, so the multiplier is 1.0 there. On a CNY reporter it is worth 1.10x, and the DCF pins this in eight places to this model's zero |
| dividend discount | the trailing yield swapped to next year's dividend | 4.99% becomes 5.21%, pinned by nothing |
| dividend discount | `terminal_value_high`'s 0.75 threshold moved to 0.95 | O sits at 62.7%, so the flag is False either way and had never fired |

### What closed them

Five tests and one rename, no change to any valuation. The cap now has a witness that does
not need monkeypatching: a CNY reporter discounts at ChinaBond's rate, which `conftest`
already pins below the anchor, so the capped branch runs through the same currency-consistent
path the DCF takes for 0700.HK. The FX multiplier is checked against the 1.10 CNY/HKD rate
the fixtures pin, with the cost of equity and terminal growth both overridden so the currency
change moves exactly one thing.

`dividend_yield_on_price` is now **`trailing_dividend_yield`**. Three numbers on O have a
claim to the name "dividend yield" — trailing 4.99%, forward 5.21%, and yfinance's own 5.17%
— and a field named for none of them was all three at once. Nothing consumed it yet, which
is the only reason renaming was free.

737 -> **742 backend tests**, 932 offline. The eighteen mutations that now exist are all
caught. That is still not a coverage result, and the honest version of the claim is narrower
than it looks: it says those eighteen places are pinned.

## 2026-08-29 - Three company types the DCF was never going to value, and the two models that do

A discounted cash flow needs free cash flow to discount. For a bank there is none to speak
of — deposits are raw material, not capital awaiting reinvestment, and JPM's gross property
and equipment is 36.2bn against 4,424.9bn of assets, 0.8%. For a REIT there is cash flow but
the earnings it is struck against are fiction: buildings are depreciated as though they wear
out, so dividends run **261.2% of net income** on the O fixture and every payout-based
formula reads as a company distributing nearly three times what it earns.

Until today the platform said so and stopped there. `dcf_applicable` was false, the football
field drew a struck-out row, and the reader got the true sentence "a DCF does not apply here"
in place of the one they came for. **Three of the eight fixtures had no intrinsic valuation
at all.** Two of them do now.

### What replaced it

**Banks and insurers get an excess return model.** `Value = book equity + PV((ROE − Ke) ×
book equity)` — the residual-income form, which is what Damodaran recommends for financial
institutions and which works precisely because book equity *is* regulatory capital for a
bank rather than an accounting artefact. Return on equity is normalised across the reported
periods rather than taken from the newest, because provisioning is procyclical: JPM's four
years run 13.55 / 15.89 / 17.51 / 16.26%, a 3.96-point spread, and feeding the newest of
those into a perpetuity compounds a 4-point error forever.

**REITs get a dividend discount model**, per share and never in aggregate. That distinction
is the whole model: O's share count ran 660.3m → 934.0m across four years, so the aggregate
dividend compounds at **17.22%** while the dividend *per share* compounds at **4.43%**. The
12.79-point gap is not growth, it is the new shareholders who brought the capital — and at
17.22% against a 7.51% cost of equity the Gordon terminal value is not merely too large, it
is negative.

**A third thing changed to make room for both:** `dcf_applies` used to be derived from the
scoring metric list, which quietly tied "is there a valuation here" to "is it a DCF". Those
are separate questions now. `VALUATION_MODELS` states which model values which type, and a
bank answers `False` to `dcf_applies` while carrying a full intrinsic valuation.

### What each one says, measured on the fixtures

| | before | after |
|---|---|---|
| JPM | struck-out row, no bar | **290.66 – 392.48**, mid 337.55 |
| O | struck-out row, no bar | **61.08 – 79.89**, mid 69.51 against a price of 62.70 |
| O, analyst target range | 61.50 – 72.00 | unchanged — and the new bar lands on top of it |
| RIVN | struck-out row | unchanged, permanently: no cash flow, no ROE worth compounding, no dividend |

O's bar and the analyst range agreeing to within a cent at the floor is the only
out-of-sample corroboration this fixture set can offer, and it is worth exactly as much as
one company.

### The refusal that matters more than the valuation

The dividend discount model **declines to price O at all on the path production takes.**
With market bars supplied, O's beta is regressed to 0.4263 against an R² of 0.148, which
puts its cost of equity at **6.20% — below its own 7.30% pre-tax cost of debt.** A lender
ranks ahead of a shareholder, so that is not a rate this company could raise equity at.

`dcf_valuation` has reported the same inequality as `cost_of_equity_below_debt` since
2026-08-26 and deliberately never corrects it, because a WACC blends the inverted cost of
equity with the debt cost that overtook it and damps the error. A dividend discount model
discounts every cash flow at the cost of equity alone and then divides by `Ke − g`. The same
110-basis-point input error is worth **94.35 against a price of 62.70, +50.5%**, with 70.7%
of it in the terminal. Refusing was chosen over correcting: flooring the cost of equity
belongs to both models or to neither, and doing it here alone would leave one company
discounted two ways by one platform. The open CAPM question stays in TODOLIST where the
DCF's comment left it.

### Both models refuse off their own type, and that had to be built before anything read them

Run on the wrong company the answers are not imprecise, they are meaningless in opposite
directions. Buybacks leave AAPL with 73.7bn of book equity, so the excess return model reads
a 167% ROE and values it at **10,249.75** against a price of 311; the dividend discount
model reads Apple's dividend as though it were a statutory distribution and values the same
company at **17.07**. Nothing renders either key today, which is the argument for gating
them now rather than after a panel starts reading one.

### What the tests found that the tests did not catch

667 → **737 backend tests**, 927 offline in total. Seventeen deliberate mutations were
applied to the finished code and all seventeen failed the suite — but three defects reached
that stage by surviving it first, and each was found by something other than a green run:

- **A test that read its expected value out of the constant it was testing.** Reversing
  `COMMON_DIVIDEND_ROWS` changed the model and the expectation together, so the suite stayed
  green with the wrong row order live. Found only because the mutation runner asserts its
  target actually matched — the mutation reported "not applied", which is how the reversal
  was noticed at all.
- **A bisection bracketed at one end.** Where the price sits below what any discount rate can
  reach, the search returned its own upper bound, 1.0, as the implied cost of equity. A
  number at the edge of a search band is the search failing, not answering.
- **A guard that could not fire.** `dps <= 0` was unreachable because the history filter
  already admits only strictly positive dividends.

Four "measured" figures written into comments were also wrong, three of them computed before
the dividend row order was corrected — including one that propped up a false argument, that a
±2pp growth sweep was "already wider than the company's recent history" when O's own
year-on-year moves deviate by up to 3.13 points. The sweep is ±3pp now, and the claim is
true. A codebase that asks to be trusted because it measured things has to be right about the
measurements.

## 2026-08-28 (c) - The floor was two minor versions higher than anything required

`requires-python = ">=3.14"` had a stated reason and it was an honest one: the floor matched
the only configuration this project had ever run on. The README said so, and added that
`pandas==3.0.5` ships wheels back to cp311 and `numpy==2.5.1` back to cp312, so 3.12 or 3.13
"may well work — nobody has tried".

Somebody has now tried. **The analysis was exactly right and the conclusion was two versions
too cautious.** The floor is `>=3.12`, which is where numpy puts it.

### What was measured, before anything was edited

| | 3.11.3 | 3.12.13 | 3.13.14 | 3.14.6 | 3.15.0b4 |
|---|---|---|---|---|---|
| 33 backend sources compile | ✅ | ✅ | ✅ | ✅ | — |
| 107 runtime pins install | ❌ | ✅ 25 s | ✅ 9 s | ✅ | ❌ |
| `import backend.main` | — | ✅ 3.29 s | ✅ 2.69 s | ✅ | — |
| `from openbb import obb` | — | ✅ 13.06 s | ✅ 10.47 s | ✅ | — |
| offline suite | — | **667 passed** 16.9 s | **667 passed** 15.3 s | **667 passed** 21.3 s | — |

Both ends fail for reasons outside this repository. **3.11** stops at
`numpy==2.5.1 depends on Python>=3.12` — not on anything this project wrote. **3.15.0b4** stops
because eight pins have no cp315 wheel yet (`pydantic-core`, `aiohttp`, `pyyaml`, `pandas`,
`cachebox`, `httptools`, `watchfiles`, `lxml`) and pip halts on the first that needs MSVC. That
is the ecosystem catching up and it stops being true on its own, so **no upper bound is
declared**: an artificial `<3.15` would become false the day wheels land and would need a
release to undo.

### The numbers are the same, and that was checked rather than assumed

A suite passing proves the assertions hold. It does not prove two interpreters agree on a
figure nothing asserts. So three demo-mode servers were run at once — 3.12 on 8312, 3.13 on
8313, 3.14 on 8314 — and five endpoints were driven across all eight fixtures and compared
field by field:

| endpoint | fields compared | differing |
|---|---|---|
| `/api/score/{t}` × 8 | 792 | **0** |
| `/api/stock/{t}/dcf` × 8 | 956 | **0** |
| `/api/stock/{t}/analysis` × 2 | 404 | **0** |
| `/api/stock/{t}/comps` × 2 | 136 | **0** |
| **total** | **2,288** | **0** |

`0002.HK` did read as different on the first pass. Of its 104 fields the one that differed was
`as_of`, by one second: the measurement had crossed a second boundary, not the engine. Worth
recording because a one-field difference in a cross-currency fixture is exactly the shape of a
real finding, and treating it as one for a minute was the right response.

Even the refusals match: `JPM` and `RIVN` return the same single-sentence
`No positive free cash flow available` on all three, so the paths that decline to compute
agree as well as the paths that compute.

### Changed

| | before | after |
|---|---|---|
| `requires-python` | `>=3.14` | **`>=3.12`** |
| CI legs | 6 (3 OS × 2 jobs) | **8** — backend gains 3.12 and 3.13 on ubuntu |
| `runtime-install.yml` legs | 1 | **3** — the 107-pin set resolved on each |
| README badge | `python 3.14` | `python 3.12 \| 3.13 \| 3.14` |

The interpreters are added on ubuntu only. What differs between them is the language, not the
platform, so nine backend legs would buy the same answer three times. `runtime-install.yml`
gets all three because it is the only job that installs `requirements.txt` — without it the
lowered floor would be backed by the six-entry test set and one local measurement, which is
the exact shape of claim that file was created to stop making.

Both once-only steps needed a second condition: `matrix.os == 'ubuntu-latest'` alone now
matches three legs, and for the coverage upload that is not a duplicate but an error — three
legs racing for one artifact name.

### Eleven other places said 3.14, and all of them were present tense

The floor was stated in the badge, the Prerequisites table, two Dockerfiles' comments, a
comment in `data_provider.py`, two rows of `docs/release-readiness.md`, two entries in
`TODOLIST.md`, and the CI descriptions in both `README.md` and `docs/testing.md`. Every one
was a claim about today, so every one was updated.

Two of them were *deferred items whose trigger had fired*.
`docs/release-readiness.md`'s "Relaxing Python below 3.14" said: *reopen when someone is
actually blocked — then test on 3.12 and 3.13 and lower the floor to what passes.* That is
what was done, in that order. Its neighbour, "CI OS / version matrix", had been stale since
the morning's OS matrix landed and is now closed too.

### One measurement had to be retaken

The README quoted a rejection message and a timing: *8.8 s to
`ERROR: ... 3.11.3 not in '>=3.14'`*. Lowering the floor changes that string. Editing the
quote to say `'>=3.12'` would have turned a measurement into a guess, so it was re-run: three
times on 3.11.3, identical message every time, **5.7 s median (5.2–6.0)**.

### And the README's own path was walked, not just the tests

A clean 3.12.13 venv, following the Install section literally: `pip install -e .`, then
`pip install -r backend/requirements.txt` (**2 min 48 s** under real pip, against 25 s under
uv), then the test set, then `pytest` — **667 passed**.

### Why it is worth doing at all

Python 3.14 was released in October 2025. **Ubuntu 24.04 LTS ships 3.12 as its `python3`.**
The old floor asked the most common Linux base to install a second interpreter before seeing
anything, on the strength of a README claim — and the measurements say it never needed to.

No runtime behaviour changed: 667 backend and 189 frontend still pass, ruff and oxlint clean,
bundle unchanged at 478.64 kB.

## 2026-08-28 (b) - A README nobody would read to the end of, and a name nobody would remember

Two problems with the same cause: everything true about this project was written down, and all
of it was written down in one file. The README had reached **997 lines / 9,947 words** — around
forty minutes of reading, in front of a repository whose visitors decide in fifteen seconds.

The specific failure was ordering. A visitor's first screen held a title, four badges, two
paragraphs and then a thirteen-line legal disclaimer; the first screenshot was at **line 42**,
two screens down. And the last 219 lines — 22% of the file, its single largest section — were
the limitations, so a reader who did reach the end finished on a list of what the tool does not
know. That list is the most honest thing here and it should exist. It should not be the last
impression.

### Moved, not shortened

Nothing was rewritten for brevity. Sections were lifted out by line range and the split is
verifiable as such: of the original's **856 non-blank lines, 828 survive verbatim**, and after
normalising the `../` link rewrites and one heading-level promotion, exactly **three** lines
differ on purpose — the H1, the CI badge URL, and one link that had become self-referential.

| | before | after |
|---|---|---|
| README lines | 997 | **473** (−53%) |
| README words | 9,947 | **3,699** (−63%) |
| lines to the first screenshot | 42 | **12** |
| largest section | Notes & limitations, 219 lines | Install, 55 lines |
| sections over 100 lines | 3 | **0** |
| internal navigation | none | a Contents table |

| new file | lines | was |
|---|---|---|
| [docs/limitations.md](docs/limitations.md) | 232 | `## Notes & limitations` |
| [docs/features.md](docs/features.md) | 147 | the Tab 1-6 detail under `## Architecture` |
| [docs/credentials.md](docs/credentials.md) | 132 | `### Credentials` |
| [docs/testing.md](docs/testing.md) | 114 | the `## Tests` detail, plus demo-mode fidelity |
| [docs/development.md](docs/development.md) | 63 | `### Hosting it` + `### Development server` |

The disclaimer stays, in both places it belongs: one line at the top where a visitor cannot
miss it, and the full verbatim block at the bottom beside the limitations pointer. It used to
appear twice by accident; now it appears twice on purpose, and differently.

The three "why" notes in Install fold into a `<details>` rather than moving. They answer real
questions *during* an install and belong nowhere else — they were simply seventeen lines of
rationale standing between the commands and the next heading.

### Renamed: `finance-analysis-platform` → `auditable-valuation`

Three generic nouns, carrying neither of the two words this project is actually about. The
repository name is what appears on a CV, in a URL and in a search result; `valuation` is the
word a reader in finance recognises and `auditable` is the claim that separates this from the
category. It is also the load-bearing word in the README's own opening sentence, which had
been saying so since the beginning.

**The Python distribution was deliberately not renamed.** It is still
`finance-analysis-platform` in `pyproject.toml`, because that string appears inside a *measured*
error message quoted in two places (`ERROR: Package 'finance-analysis-platform' requires a
different Python: 3.11.3 not in '>=3.14'`, 8.8 s, recorded 2026-08-17). Renaming the package to
tidy up the mismatch would have made both records false. The README now says why the two names
differ rather than hiding it.

Six lines changed across three files. The badge URL points at the new name and is broken until
the rename happens on GitHub; GitHub redirects the old URL afterwards, so clones written before
today keep working.

### Four things the move itself broke, found and fixed

A restructure that relocates 606 lines breaks pointers into them, and this repository has
enough cross-references for that to matter. Every one was found by checking rather than by
reading:

- **`frontend/src/App.jsx`** told a user with a failing FMP key to see *"Credentials in the
  README"*. It now names the **🔑 API Key** tab instead — in the app the reader is already
  looking at, and immune to any future reorganisation of the docs.
- **`backend/main.py:927`** pointed a code comment at "README limitations".
- **`docs/release-readiness.md`** described five screenshots living "under *What it looks
  like*, directly beneath the disclaimer". After the move the Scorecard one is the hero and
  sits *above* the disclaimer, so the sentence was wrong twice over.
- **`TODOLIST.md`** recorded that the `--reload` rejection "is recorded in the README". Only
  the pointer moved; the account of what happened is untouched.

All 23 relative links in the new README and all 23 inside the five new files were checked to
resolve, along with every one of the 12 heading anchors.

### And one number I got wrong in the writing

The new README summarised the limitations as "thirty of them". Counting them gives **29**. It
was wrong for the length of one verification step, which is the point of having one — but it is
worth recording that the very first draft of a file about not asserting unmeasured numbers
asserted an unmeasured number. The count now appears once, next to the list it counts, instead
of in the four places the draft had put it.

Suite unchanged and green throughout: **667 backend, 189 frontend**, ruff and oxlint clean,
build 478.64 kB (+0.08 kB, the longer banner string in `App.jsx`).

## 2026-08-28 - The key tab wrote before it checked, and that cost a real key

Shipped hours earlier the same day, and wrong in its order of operations. `save_fmp_key`
wrote the settings file and *then* made its verification call. A placeholder typed to see what
the new tab did replaced a working key; the probe correctly answered "failed"; the key was
already gone. Reporting a failure accurately is worth nothing if the report arrives after the
damage.

Nothing recovered it. There was no `.bak`, the atomic write had consumed its own temporary
file, and — by design — no endpoint here will hand a stored credential back, so the running
process could not be asked either. The security property and the recovery path were the same
property, pointing opposite ways.

### The order, reversed

| | before | after |
|---|---|---|
| a key that works | written, then confirmed | **confirmed, then written** |
| a key that is rejected | **written, then reported failed** | never reaches the file |
| the in-memory credential after a rejection | left as the rejected key | restored |
| `last_call` after a rejection | the candidate's verdict, on the stored key | restored |
| the previous file | gone | kept as `user_settings.json.bak` |

The candidate now goes no further than OpenBB's in-memory credential until a real call comes
back. On a rejection nothing on disk moves, the previous in-memory value is put back, and the
verdict is put back too — it belonged to the candidate, and a key that was never adopted should
not leave its verdict on the one still stored.

Verified live, against the real file on the development machine: posting a deliberately bad key
returned `{"configured": true, "last_call": null, "saved": false}` and left it at 187 bytes with
an identical mtime and an identical sha256, with no `.bak` written because nothing changed.

### The response grew a field, because two sentences were one

`saved` distinguishes "the key you have is failing" from "what you just typed was rejected and
nothing changed". The first version could only say the former, which is exactly the sentence
that made the loss look like a diagnosis.

A rejected key now stays in the box rather than being cleared — a rejected key is usually a
rejected *paste* — and the notice says outright that a good key is refused here too when FMP is
down or the daily quota is spent, so "rejected" is not read as "wrong".

Backend 665 → 667, frontend 188 → 189, 853 → 856 offline. Bundle 477.65 → 478.56 kB js; CSS
unchanged. Mutation-proved both ways: writing regardless of the verdict fails the two rejection
tests and nothing else; dropping the in-memory restore fails exactly one.

## 2026-08-28 - A sixth tab that takes the one credential this app reads

The earlier entry today made the FMP key's state visible. This one makes it settable: a
**🔑 API Key** tab beside Portfolio, which writes `~/.openbb_platform/user_settings.json` on
the user's own machine and then makes **one real call** so the screen answers *working* or
*rejected* rather than *saved*.

That verification is the feature. A form that only said "saved" would have left the original
complaint exactly where it was — hand-editing the file told you nothing either.

### Three things it had to get right

**Read-modify-write, never overwrite.** Measured before a line was written: that file also
holds a `tiingo_token`, plus `preferences` and `defaults`. Only `credentials.fmp_api_key` is
touched, and a file that cannot be parsed is refused with a 409 rather than replaced —
starting fresh there could destroy the only copy of another provider's credential.

| | before | after |
|---|---|---|
| `credentials.tiingo_token` | — | untouched |
| `credentials.fmp_api_key` | — | replaced |
| `preferences`, `defaults` | — | untouched |
| unparseable file | — | **409, and the file is not written** |

Mutation-proved: making `_load_settings` return `{}` fails exactly the three tests that check
the rest of the file survives, and no others.

**No endpoint returns the key.** `/api/health` reports whether one is set, never what it is.
Nothing here is authenticated, and a GET that hands back a stored credential is how a
convenience becomes a disclosure. The input is `type="password"`, cleared on save, and a test
asserts the typed value does not remain anywhere in the DOM.

**Demo mode refuses the write at the endpoint, not in the UI.** Hiding a tab is not a control:
the route is reachable regardless, and on a hosted demo the filesystem being written would be
the operator's, so a visitor would either overwrite the operator's key or leave their own on a
stranger's machine. `test_demo_mode_refuses_to_write_a_key_at_all` covers both routes.

### Elsewhere

- An already-imported OpenBB does not re-read the file, so the running process is updated too —
  but only when `openbb` is already in `sys.modules`, since importing it to set a credential
  would cost 5 s on a request whose other work is a file write.
- The probe removes its own peer-cache entry afterwards. A health check is not a lookup anybody
  asked for.
- This makes a known open issue worse and says so: the tab `<nav>` measured 469px against a
  390px viewport with five buttons, and now has six. No browser was available to re-measure, so
  TODOLIST records the direction without an invented number.

18 tests — 8 backend, 10 frontend, one new suite. Backend 657 → 665, frontend 178 → 188,
835 → 853 offline. Bundle 474.12 → 477.65 kB js and 26.57 → 26.77 kB css; the CSS is two rules,
because the tab reuses `.panel`, `.position-form`, `.notice-banner` and `.error-banner` as they
are rather than inventing a second visual language for one text box.

## 2026-08-28 - Six ways to get the FMP key wrong, all of which looked identical

Setting the key means hand-editing a JSON file at a path most people have never opened, and
there was no way to find out whether it had worked. `comps._fmp_peers` catches every exception
and returns `[]`, so these six produced the same silence and the same quiet fall-through to the
keyless peer tier:

| | before | after |
|---|---|---|
| no settings file | silence | `configured: false` |
| file at the wrong path | silence | `configured: false` |
| malformed JSON | silence | `configured: false` |
| `fmp_apikey` instead of `fmp_api_key` | silence | `configured: false` |
| the key is rejected | silence | `configured: true`, `last_call: "failed"` + a banner |
| the free quota is spent | silence | `configured: true`, `last_call: "failed"` + a banner |
| **a ticker that has no peers** | silence | `last_call: "ok"` — the key worked |

That last row is the one worth getting right. FMP answers "no peers for this symbol" with
`EmptyDataError`, and recording it as a failure would tell someone with a working key that
their key is broken — a false alarm is worse than the silence it replaced, because it sends
them to redo a setup that was already correct.

### What it costs

Nothing measurable. `configured` reads the environment and the settings file directly rather
than asking OpenBB, because `/health` is polled every 30 s by every open tab and importing
`openbb_core.app.model.credentials` costs **3.37 s** (`openbb` itself, 5.20 s). Measured at
**0.133 ms** per call. `USER_SETTINGS_PATH` comes from `openbb_core.app.constants`, measured at
**0.00 s**, which is why that one import is at module scope.

`last_call` adds no network at all: it records the outcome of calls the app was already making.

### The banner fires on a pair, and the pair is the point

Only `configured && last_call === "failed"` raises it. Either half alone is a normal, working
state — no key is the documented default and the keyless tier covers it; a configured key that
has not been used yet has nothing to report.

The pair is not pedantry. An install with no key produces `configured: false, last_call:
"failed"` on its first peer lookup, because OpenBB raises for a missing credential — so
dropping the `configured` half would tell everyone who never set a key that the key they never
set has stopped working. App.test.jsx's "stays quiet when no key is configured, even though the
call did fail" is pinned against exactly that, and mutation-proved: removing the check fails
that test and no other.

### Elsewhere

- The env variable is `FMP_API_KEY`, not `OPENBB_FMP_API_KEY`, and it wins over the file.
  OpenBB lower-cases the name and matches it against its credential fields, so the prefixed
  spelling lands under `openbb_fmp_api_key` and is never read as the FMP key. Documented, since
  it is not guessable.
- The status never carries the key, any part of it, or any exception message. FMP takes the key
  as an `?apikey=` query parameter, so a raised URL can carry one, and `/api/health` has no
  authentication. Two tests assert the payload does not contain a planted secret.
- Demo mode needs no special case: `suggest_peers` returns before the FMP tier under
  `DEMO_MODE`, so `last_call` stays `null` and the banner cannot fire.

19 tests — 14 backend, 5 frontend. Backend 643 → 657, frontend 173 → 178, 816 → 835 offline.
(Written at 656/834 and corrected the same day: CI rejected a module-scope `openbb_core`
import that took five test modules out of collection, and the fix — computing the settings
path instead — needed a drift test to pin it against OpenBB’s own constant.)
Bundle 473.59 → 474.12 kB (+0.53 kB, the banner and one piece of state); CSS unchanged.

## 2026-08-28 - A status code those endpoints could never send, and the first coverage number

Three of the eight standing software findings. Only the first changes behaviour, and no
computed number moved: `/api/score/AAPL` is composite 65, tier A, unchanged.

### Streaming failures can now be a status, where a status is still possible

`_ndjson` turned every failure into an in-body event under **HTTP 200** — including one that
happened before a single byte existed. A second consumer doing the ordinary thing could not
see those four endpoints fail at all:

```python
r = requests.post(".../api/ai/debate/AAPL", stream=True)
r.raise_for_status()          # never raised, whatever went wrong
```

The two halves are not the same, and the old code treated them as if they were. `ai_client`
raises `AIUnavailable` from a mid-stream error chunk — 200 is on the wire, nothing but an
in-body event is possible — and from the `except` around `session.post`, which is a connection
failure *before anything is yielded*. The second is the path every request takes while Ollama
is not running, which today is every request on every machine.

So `_ndjson` pulls one event before deciding. Failure before it is a real 503 (or 500);
failure after it is unchanged. The peeked event is replayed rather than re-requested, and the
status is raised as an `HTTPException` so the body carries `detail` — the key
`frontend/src/api.js` already reads. It checked `res.ok` all along, so nothing in the UI
changed.

| | before | after |
|---|---|---|
| Ollama absent, `POST /api/ai/debate/{t}` | 200 + in-body event | **503** + `{"detail": ...}` |
| failure after the first token | 200 + in-body event | 200 + in-body event (unchanged) |
| stream that yields nothing | empty 200 | empty 200 (unchanged) |
| tests on these four endpoints | **0** | 5 |

Mutation-proved both ways: dropping the replay of the peeked event fails exactly the two
tests about losing the first token; dropping the 503 clause fails exactly the one about an
unreachable model, and the other four keep passing.

### Coverage, measured for the first time

`pytest-cov` and `@vitest/coverage-v8`, run in CI on ubuntu and uploaded as artifacts. No
threshold and no gate, deliberately: a percentage target is met by exactly the kind of
assertion that cannot fail, two of which this repo found by mutation the day before.

**82% backend, 69.8% frontend lines.** The shape is the useful part:

| | |
|---|---|
| `scoring.py` · `market_series.py` · `financial_models.py` | 99% · 100% · 96% |
| `main.py` · `ai_client.py` | 57% · 45% |
| `api.js`, `ScreenerTab.jsx`, `ChatBox.jsx`, `Debate.jsx` | **0%** |

The engine is covered; everything around it is thinner. `api.js` at 0% is the finding worth
keeping — every network call in the app goes through it and every suite mocks it, so no test
has ever executed it. Those four files were a suspicion before this and are a number now.

### CI runs three operating systems

Both jobs, `ubuntu-latest` / `windows-latest` / `macos-latest`, `fail-fast: false` so one leg
failing does not hide the other two. Windows is the platform this is developed on and was the
only one never tested automatically; macOS had never been run at all and was the genuine
unknown. **All six legs passed on the first run.**

Wall clock 37 s → 74 s, not ×3: the legs run in parallel and the slowest sets the time. Lint
and the coverage upload stay on ubuntu alone — three legs would buy the same answer three
times.

## 2026-08-28 - The 107 pins nothing installed, and the port the proxy assumed

Three changes, none touching engine code and none moving a computed number. `/api/score/AAPL`
reads composite 65, tier A before and after — verified through the dev proxy rather than
against the backend directly, because the proxy is what changed.

### CI installs the runtime set

`ci.yml` has only ever installed `backend/requirements-test.txt`, six entries. The 107-pin set
the README hands a stranger had never been installed by anything but the development machine,
so a broken runtime pin passed CI green and the first report of one would have arrived from
somebody who could not install the project. The pins are not independent either:
`fastapi==0.136.3` and `uvicorn==0.40.0` are OpenBB's ceiling rather than a preference, and
nothing exercised that constraint.

[runtime-install.yml](.github/workflows/runtime-install.yml) installs it in the README's own
order, then imports twice. The second import is the point — every `from openbb import obb` in
this codebase is deferred into the function that needs it, to keep a slow import off the
request path, so `import backend.main` never reaches OpenBB and 31 of the 107 pins would have
stayed uncovered by a job that looked thorough.

| | before | after |
|---|---|---|
| CI runs that install `requirements.txt` | 0, ever | on pin-file change + weekly |
| OpenBB pins exercised | 0 of 31 | 31 of 31 |
| Added cost on an ordinary push | — | 0 s — the `paths` filter excludes it |
| First green run on Linux | — | 63 s, all six steps |

The plan recorded in TODOLIST said "installs `requirements.txt` and `-e .` and then runs
nothing — the install *is* the assertion", and gave the per-push download cost as the reason
it had not been done. Both were revised: the cost is avoidable rather than payable, and an
install that resolves is not the same as one the app can import under.

### The dev proxy no longer assumes port 8000

[frontend/vite.config.js](frontend/vite.config.js) hard-coded `http://127.0.0.1:8000` in both
the `server` and `preview` proxies, while the port on the far end is uvicorn's `--port` flag.
Nothing kept the two in step, and 8000 is a common enough default to collide.

Proven before the change, with the backend moved to 8899:

| | result |
|---|---|
| backend direct, `/api/health` | 200 |
| through the proxy, no override | **502** — dev server started cleanly, page rendered, no clue on screen |
| through the proxy, `VITE_API_TARGET` set | 200 |
| default path afterwards, nothing set | 200, and `/api/score/AAPL` still composite 65, tier A |

That 502 is the same silent failure the proxy was introduced to remove — the comment above it
describes fixing it for the *frontend* port drifting — surviving on the other side of the hop.
`VITE_API_TARGET` overrides the target; unset, the literal is unchanged.

### nanoid 3.3.16 to 3.3.18

`npm install` printed `1 high severity vulnerability` to every stranger, unexplained. It was
not the security issue that line implies: nanoid arrives under `vite` → `postcss`, is
build-time only, and GHSA-2v37-7h3g-55p8 needs a size-zero call postcss never makes. `npm
audit fix` changed one package and three lines of `package-lock.json`; `package.json` was not
touched, correctly, since nothing depends on it directly.

The evidence it never reached the browser: the bundle is byte-identical afterwards — same
content hashes, `index-tPo7i16B.js` at 473.59 kB and `index-Bt0vDtI0.css` at 26.57 kB.
`npm audit` now reports 0 vulnerabilities.

## 2026-08-27 - The two tabs a demo visitor sees, and a pair of endpoints that always said yes

Two of the eight standing software findings, chosen because one is the only real
correctness bug among them and the other guards the only two tabs demo mode leaves fully
enabled.

### Drawings PATCH and DELETE honour the ticker, and stop claiming success

Both endpoints take a ticker in their path and neither passed it down, so
`/api/stock/TSLA/drawings/17` could move or delete a line belonging to `AAPL`. Neither store
function looked at `rowcount`, so both returned `{"ok": true}` for an id that does not exist.

`store.update_drawing` and `delete_drawing` now scope on `id AND ticker` and return whether
anything matched; the endpoints raise 404 on a miss. **Safe to change their signatures because
`main.py` was the only caller of either** — and safe to start failing because all three
frontend call sites already discard the result, one of them saying why: *"a failed save must
not break the gesture"*. That is exactly what kept this quiet — the only client is structurally
unable to notice either answer.

**One branch is not obvious.** Every `DrawingPatch` field is optional, so an empty body reaches
the store with nothing mutable and never runs an UPDATE whose rowcount could answer the
question. That path checks the id explicitly instead. Nothing to change is not the same as
nothing to change it *on*.

Six tests where the drawings table had **none**. Mutation-proved: removing the ticker scoping
fails three, removing the rowcount check fails five, and both restored pass nineteen.

### `ModelsTab` and `ScorecardTab` get their first tests

`App.test.jsx` mocks both out, so the two tabs that answer in full in demo mode — half of
everything a visitor sees — were exercised by nothing. Eight tests, pinning the **blast radius
of a missing number** rather than the arithmetic, which the golden suite already owns:

- A DCF the model refused costs its own panel and not the tab. `dcf_valuation` returns
  `{"error": ...}` and nothing else for three real conditions, and `RIVN.json` and `O.json` are
  committed because they hit two of them.
- A null `upside_pct` stays uncoloured. `null >= 0` is true in JS, and the field is genuinely
  null whenever `fx_basis` is `rate_unavailable`.
- A card with every pillar `insufficient` renders instead of throwing past `verdict()`'s
  `if (!scored.length) return null` — a shape `scoring.py` produces deliberately for thin
  coverage.
- A pillar that is scored but excluded reads as excluded rather than drawing a full bar.

**Every mock was read out of the running engine** — `full_analysis`, `_score_and_record`,
`comps_endpoint`, `score_history` in demo mode — rather than written from the component's side.
That mattered three times: the first draft invented `sensitivity: null`, a partial `ratios`
without `dupont`, and a factory whose trailing spread replaced the merged `assumptions`. All
three crashed the render, and **all three were the mock being wrong rather than the component**.
A test built from the consumer's imagination tests a payload the backend cannot send.

**Two assertions were dropped for being unfalsifiable, which is the part worth recording.** A
NaN check on the football field passed even with the scale forced to return `NaN` outright:
when nothing is drawable every consumer of that scale is separately guarded, so the case the
analysis predicted cannot be reached. And both "a failed enhancement fetch does not blank the
tab" tests turn out to be caught by the **run's exit code, not by their assertions** —
measured, deleting either `.catch` leaves the summary reading "passed" while vitest exits 1
with "caught 1 unhandled error". Both comments now say so.

Backend 632 -> 638 (665 collected, 27 network-deselected); frontend 165 -> 173 across 12 files.
Bundle **unchanged** at 473.59 kB / 26.57 kB — no frontend source was touched. No engine code
changed and no computed number moved.

## 2026-08-27 - One process, one port, one origin

Demo mode built the data path a hosted demo would need and stopped there, deliberately. This
is the rest of the mechanism: `backend/main.py` now mounts `frontend/dist` when that directory
exists, after every route, so a single process serves the API and the UI together.

**Nothing else was needed, and that is the interesting part.**
[frontend/src/api.js](frontend/src/api.js) already requests a relative `/api` — a decision
taken months earlier after an absolute host made a shifted dev-server port fail silently — so
a single-origin deployment has no second origin and no CORS handshake at all. Both
`NEXT-STEPS.md` and the review that asked for this said the work included "env-var config for
API base + CORS". Both were wrong: the API base is already relative, and `allow_origins` is
untouched because in that shape nothing matches it. The old decision paid for this one.

**Why a `/` mount is safe here**, since it is a prefix match against everything: it is
registered last, and all 27 routes this app defines are under `/api/` — FastAPI's own `/docs`,
`/redoc` and `/openapi.json` are registered before any of them. Neither invariant is expressed
in code that would fail if it stopped holding: a route added below the mount would simply
return the SPA's HTML with a 200. `backend/tests/test_serving.py` asserts both, and is
mutation-proved — adding `@app.get("/healthz")` after the mount fails exactly two of its four
tests, and the other two correctly keep passing. The mount is conditional on the directory
existing, so a dev checkout and the CI runner, neither of which builds the frontend, boot with
no mount at all.

**Driven, not just started.** Built the frontend, ran uvicorn alone with `DEMO_MODE=1` and no
Vite, and drove it in a browser at 1440x900: `/` serves the SPA (200, `text/html`), the bundle
(200, 473,582 bytes), `/docs` is not shadowed, `/api/score/AAPL` returns composite 65
unchanged, and twelve API calls resolve in 2-17 ms. Zero console errors, and
`performance.getEntriesByType('resource')` reports **exactly one origin**.

**Two defects the screenshot found in the demo banner**, both mine, both from the demo-mode
commit earlier the same day:

- **"Financial Models" ran into "answer"** with no space. JSX strips whitespace containing a
  newline at an element-to-text boundary, and this was the one place in that banner that did
  not use `{' '}` where the other three did.
- **It promised "filings".** `FixtureProvider.get_filings` returns `[]`, and the banner's own
  next sentence gives the missing filings as a reason the Tracker is withheld — it
  contradicted itself two clauses later. The fixtures are financial statements and prices, per
  `PROVENANCE.md`, and it now says so.

A `Dockerfile` and `.dockerignore` at the root, and `deploy/huggingface/` with the two files a
Space needs — a Docker Space is configured by YAML front matter in its own `README.md`, and
GitHub renders front matter as a table above everything else, so the Space clones this repo
rather than being a push of it. **The container is written, not verified:** this machine has
no Docker, so the first build is the first test. Every step in it either produces its artifact
or fails at build time.

**A caveat that only appears once it is hosted.** The app is local-first and has no session,
so every visitor to one instance shares one `demo.db` — a Portfolio row added by one is
visible to all until the container restarts. Recorded in the README, in
`docs/release-readiness.md`, and on the Space's own page.

Suite 628 -> 632 (659 collected, 27 network-deselected); frontend 165 unchanged. Bundle
473.58 -> 473.59 kB, gzip 148.05 -> 148.06 — the banner's corrected wording. No engine code
changed and no computed number moved.

## 2026-08-27 - Demo mode: the committed fixtures served as a data vendor

A four-agent review asked whether this repo is worth starring and using. Its sharpest
finding was about order, not quality: **a stranger has to pay the whole install cost before
learning whether the work is any good** — Python 3.14, 107 pinned packages, a Node
toolchain, all spent on the strength of this README's own claim that the engine is worth
reading.

`DEMO_MODE=1` inverts that. `FixtureProvider` serves the eight committed fixtures instead of
yfinance: no API key, no network, no Ollama, nothing to configure. Scorecard and Financial
Models answer in full; Tracker and Screener are **withheld** rather than drawn with holes in
them, because the capture carries weekly closes with no OHLCV, no news, no filings, and
eight *sectors* rather than a peer group — and a stripped chart reads as a broken chart.

**It is not a product in itself.** It still sits behind the same install, so on its own it
serves people who have already cleared the largest barrier. Its purpose is to be the data
path a hosted demo would need: no credentials, no vendor rate limits, deterministic across
visitors and across days.

**The seam is one rebinding block**, at the bottom of `data_provider.py`, replacing
`provider`, `_us_treasury_10y`, `_cgb_10y`, `_hkgb_10y`, `live_price` and `fx_rate`. Nothing
inside any existing function changed, so normal mode has no demo conditional on any hot
path — it is unchanged *structurally*, not merely empirically. Two `info`→dict mappings were
lifted to module level (`quote_fields`, `peer_snapshot_fields`) so both providers share one
copy; verified as pure motion, 15/15 and 51/51 lines identical.

**Measured.** Given the same rate readings, demo and live produce **identical numbers on all
eight fixtures** — every fair value, all 25 sensitivity cells, every diagnostic, the equity
bridge, every pillar and composite. The only field that moves is `risk_free_source`, and it
moves toward honesty: `platform_default` and `*_stored_less_spread` rather than a claim of a
fetch that never happened. Requests answer in ~120 ms against the 15+ s a network-less run
would otherwise pay in `CGB_TIMEOUT_S` + `HKGB_TIMEOUT_S` + OpenBB's first import.

**A prediction in the plan turned out wrong, and is recorded as wrong.** It expected `XOM` to
diverge: its reported beta is 0.173, below `BETA_MIN`, so live mode fetches peer snapshots
and demo mode can resolve none. It makes no difference — `resolve_beta` puts the regression
at the top of its ladder, and peers are consulted only when there is no series to regress.
All eight fixtures carry their bars, all eight resolve `beta_source: "computed"`. The plan
reasoned from a call site being reached without checking whether its result was used.

### Reviewed again, and six defects found in the feature itself

The same four agents were re-run against the finished work. They found **zero** of the
repo's standing findings fixed by demo mode — correct and expected, since the diff never
touches the README's first 129 lines, the badge area, `.github/`, or the Python floor. What
they found instead:

**Demo mode was writing to the live database.** `/api/score/{ticker}` records every score,
keyed on today's date, so each demo scorecard view wrote a row into `backend/data/app.db`
carrying a frozen August price — a fabricated observation inside the calibration set, which
`record_score`'s own docstring says must not happen, and `ON CONFLICT ... DO UPDATE` meant a
genuine row for the same ticker and day was overwritten. Six such rows existed, written by
this change's own verification runs, and were removed. `store.DB_PATH` now points at
`demo.db` under the flag: one line, and every write in that module goes through it, so
positions and drawings are isolated too.

**`as_of` stamped today on frozen data.** It is the time the score was *computed*, which is
true in both modes and therefore says nothing about the data. Cards now carry `data_as_of`
alongside it — `null` when live, the oldest capture in that ticker's payload in demo. The
banner covers the UI path; this covers the JSON one.

**`capture_fixtures.py` would have rewritten the golden fixtures from themselves.** Under
the flag its `provider` is `FixtureProvider` and its output directory is `DEMO_DIR`, so it
read all eight and wrote them back byte-identical: no exception, nothing in `failed`,
exit 0. Now refused. Reachable because `start-demo.bat` had no `setlocal` and batch `set`
persists in the invoking shell — measured, including that `setlocal` placed *after* the
`set` still leaks.

**`get_history` ignored `period` and `interval`.** It served the 5y/1wk series for every
request, and the endpoint echoes the interval it was asked for — so daily bars came back
labelled `"1d"` over weekly data, and `ai_predict` sliced `bars[-30:]` meaning thirty trading
days and received thirty **weeks**. Now refused rather than resampled, with the ticker
resolved first so an unknown one still reports itself.

**Two false claims in this README's own demo section**, written before the measurement that
disproved them and corrected here rather than annotated: it had said six of eight fair
values matched with the Hong Kong names moving −0.11%/+1.00% (those figures compared demo
against `conftest`'s round test constants, not against live), and that XOM was the only
divergence.

**A search row labelled `"source": "sec"`** — a provenance claim, and false in demo mode.
Nothing renders it today, which is why it was worth fixing.

Suite 566 → 628; frontend 157 → 165, including a new `App.test.jsx` for the banner and tab
gating. Normal mode is byte-identical to the previous commit across all eight fixtures.
Bundle 472.01 → 473.58 kB, gzip 147.49 → 148.05; CSS unchanged, the banner reusing
`.notice-banner`. `backend/data/` was already gitignored, so `demo.db` needs no new rule.

## 2026-08-27 - Three values that were legitimately zero, read as missing

A correctness audit of the whole engine — four independent re-derivations from the raw
fixture JSON rather than a reading of the code against its own comments. **No arithmetic
error was found anywhere.** The DCF's growth fade, discounting, terminal value, four-term
equity bridge, currency boundary, sensitivity grid and all three reverse checks reproduced
by hand to the dollar; beta agreed across `cov/var`, `polyfit` and a normal-equation OLS to
1e-10; every peer multiple, median and conviction boundary matched; all nine Piotroski
tests matched on all eight fixtures, 72 of 72; every balance sheet balances exactly.

What it did find was three inputs read through a truthiness test that cannot tell a
reported zero from an absent row. All three predate every change in this session; the
first dates to `c9ada97 initial website setup`.

**A missing market capitalisation discounted at the cost of debt.** `_wacc` read
`info.get("marketCap") or 0`, which makes the equity weight zero and returns the after-tax
cost of debt as the WACC. Measured:

| | fair value | | WACC | composite |
|---|---|---|---|---|
| AAPL | 127.91 → **618.69** | +384% | 9.05% → 3.87% | 65 → **70** |
| MSFT | 225.96 → 1167.21 | +417% | 9.02% → 3.87% | 71 → 74 |
| XOM | 76.69 → 356.00 | +364% | 8.45% → 3.87% | 74 → 79 |
| 0002.HK | 84.66 → 391.31 | +362% | 5.14% → 3.20% | 68 → 70 |
| 0700.HK | 912.47 → **9507.31** | **+942%** | 4.60% → 1.42% | 73 → 75 |

No exception, no flag, and the one field that would have shown it — `weight_equity`, at
0.0 — is computed, returned, and rendered nowhere. The composite moved the *wrong way*: a
missing input pushed `dcf_upside_pct` off its floor and raised the score. Reachable from
ordinary vendor behaviour in two ways: an omitted key, and a `NaN` that
`data_provider._clean` converts to `None` on the way in — a function whose whole purpose is
to keep the JSON serialisable.

Now refused, on the same ground a missing FX rate withholds the upside rather than
computing one across two currencies. A rate that omits the equity side is not a
conservative discount rate; it is the wrong one. **Gated on the dependency, not the
field**: a caller supplying `wacc_override` is not refused, because the sensitivity grid
and `solve_for_fair_value` name their own rate and never consult the collapsed one.

**A burning company holding nothing scored better than one holding a dollar.**
`cash_runway_q` was guarded by `and total_cash`. Measured on RIVN: **one dollar of cash
scored the Health pillar 32, and zero dollars scored it 63** — the metric that exists to
catch exactly this company was dropped from coverage instead of scored at the bottom of its
own curve. `total_cash` comes from `info.get()`, so `None` and `0` were always
distinguishable; the guard simply did not distinguish them.

**A debt-free issuer lost its strongest health signal.** `interest_coverage` returned
`None` for a reported zero, so AAPL with its interest expense zeroed fell from Health 78 to
71 and composite 65 to 64 — while an issuer paying a single dollar scored 100. The
discriminator already existed and was being thrown away: `statements.interest_coverage`
returns `(None, period)` for a reported zero and `(None, None)` when no period reports both
legs, and the call site read `coverage, _ =`. A reported zero now takes the top of its own
curve — read from the anchors rather than written as 100, so a recalibration cannot leave
it behind — and carries `raw: null` with a note. **Not the top anchor as a raw value**:
printing `15.0×` would put a coverage multiple on screen that no statement supports.

Measured across 18 cases: **all eight fixtures as filed are unchanged**, as is the
`wacc_override` path and the one-dollar-of-cash case. The eight that moved are exactly the
eight the fix targets.

Seven tests added. Three of them fail against the pre-fix source and pass after — verified
by reverting the two modules and re-running. The other four guard the opposite direction:
that an *unreported* cash balance and an *unreported* interest row are still excluded, that
a caller naming its own WACC is still served, and that no fixture as filed is refused. All
three defects had survived a 559-test suite because no fixture carries a missing market
cap, a zero cash balance or a zero interest expense — nothing had ever observed them.

Suite 559 → 566. Docs: an `As implemented` note on the WACC formula in the reference doc,
and the reported-zero rule recorded beside the anchor table it governs. No golden moved.
ruff, oxlint, vitest and vite build clean.

**Found and deliberately left open**, recorded in TODOLIST: `comps`' `totalCash or 0`
(overstates net debt by 1.37% of market cap on AAPL, peer-implied bar only) and
`format.js`'s missing `NaN` guard (`big(Infinity)` renders `InfinityT`). Both are visible
rather than plausible, which is why they rank below the three fixed here.

## 2026-08-26 - Stock compensation was added back against a share count that never moves

An audit of all eleven markdown files against the code they describe: data collection,
financial calculation, software structure. The headline is that **the code had not drifted
from the specification — the specification had drifted from the code**, in eleven places.
One exception, and it was worth 12-19% of fair value.

**The one real defect.** `docs/financial-models-reference.md` states the rule as an
absolute: *"Never add back with static share count — that double-counts value."* The
engine did exactly that, and had since its first DCF. `statement_fcf` is `CFO - CapEx`,
and under both GAAP and IFRS operating cash flow carries stock compensation back as a
non-cash charge; the denominator is `sharesOutstanding`, which does not move. So the same
equity was valued twice — once as cash the company did not spend, once as shares it did
issue. Route (a) of the two the doc permits: the charge is now read off the statement for
the base period and subtracted from the figure that gets discounted.

Measured on the committed fixtures, risk-free rate pinned:

| | fair value | | normalised base | | SBC |
|---|---|---|---|---|---|
| AAPL | 146.49 → **127.91** | −12.7% | 162.83 → 146.00 | −10.3% | 12.9bn |
| MSFT | 277.80 → **225.96** | −18.7% | 358.03 → 299.43 | −16.4% | 12.4bn |
| 0700.HK | 1043.30 → **912.47** | −12.5% | 991.12 → 852.09 | −14.0% | 25.7bn |
| XOM · 0002.HK · JPM | unchanged | | unchanged | | no row in any period |
| RIVN | unchanged | | unchanged | | reports it; no positive FCF, so no DCF |
| O | unchanged | | unchanged | | reports it; FCF came from `info` |

`O` is the one issuer that reports the charge and does not get it netted: its cash-flow
statement carries no `Capital Expenditure` row, so free cash flow falls back to
`info["freeCashflow"]`, whose period the vendor does not state. Subtracting a named
period's charge from an unnamed period's cash flow is the period-mixing `statement_fcf`
refuses to do elsewhere, so the adjustment is skipped and `sbc_basis` says
`no_statement_fcf` on screen. The reachable error is 1.7% of its base figure, on the one
classification where `dcf_applies` is already `False`. Recorded in TODOLIST rather than
patched around.

**Deliberately not applied in `statements.statement_fcf`**, whose docstring names three of
its four callers as wanting the levered figure. `scoring.fcf_yield` divides by market cap
and `fcf_conversion` by net income, both already after compensation, so netting it there
would double-correct them. Pinned by a test, because that function is the tempting place
to make this change. Measured: `fcf_yield` holds at 68 on 0700.HK across the change.

**What moved on screen is not what moved in the model.** Only one golden score changes —
0700.HK's `dcf_upside_pct` 80 → 66, its valuation pillar 70 → 67 — and its composite and
tier do not move at all. AAPL and MSFT were already **at the floor** of that anchor curve
(score 0, fair value more than 40% below price), so a further 12.7% and 18.7% cannot move
a score that is already clamped. The Models tab moves for three names; the Scorecard moves
for one. Worth stating because a reader who checked only the Scorecard would conclude
nothing had happened.

**Route (b) was declined, and not on grounds of effort.** yfinance's `sharesOutstanding` is
a point-in-time count that reproduces `marketCap / price`, so fair value per share and the
traded price stay on one basis; the statements carry a *period-average* diluted count, and
dividing a point-in-time equity value by it mixes the two. Dilution is also the smaller
effect by an order of magnitude. The cost of that choice is recorded rather than argued
away: fair value per share is still overstated by roughly the dilution rate.

The normalised base year nets the **mean** SBC margin, not the newest. MSFT's runs 4.54% →
3.74% across the captured periods, so netting the latest would normalise one leg and hold
the other at whatever the base year happened to do — the exact inconsistency that panel
exists to expose. `sbc_to_revenue` is carried as its own column rather than folded into
`fcf_margin`, which stays pinned to `CFO/rev − capex/rev` with no residual; a third term
inside that sum would turn the panel's "spending more" attribution back into a guess.

**Ten documentation claims that had gone false.** `financial-models-reference.md` said the
explicit forecast is five years (the engine runs 1 + a 9-year fade), that the terminal-value
warning fires above 80% (75%), and that the denominator is a diluted share count. Each is
now an `As implemented` note beside the rule it qualifies rather than a rewrite of it —
the convention this file already used for beta. All four such notes sit inside the first
16,000 characters, which matters because that prefix is pasted verbatim into the local AI's
system prompt: the model was being taught a methodology the engine does not run.
`README.md` claimed that prefix was 40% of the file; measured, it is **21.4%**.

`data-sources-review.md` was asserting both halves of a contradiction — §1's source table
carried HKGB from the day it landed while §4's gap row still read *"⚠️ HKD still open"* and
all of §7 was titled *"The one thing deliberately left undone"* about work finished on
08-19 and 08-26. Amended, not deleted; the superseded argument is the record of how the
decision was reached. `scoring-system-design.md`'s `pre_profit_growth` weights still read
Q0.15/G0.35 against the code's 0.25/0.25 — a divergence whose own code comment cites §5.2
of that document. Its Pillar M table still listed an analyst signal that is scored in no
pillar. README's test counts were stale in eight places at once, against a `PROVENANCE.md`
that was accurate in every one of its own.

**Twenty stale line references** in TODOLIST and release-readiness, of which five were
known and fifteen were not. `data_provider.py` grew ~500 lines for the CGB and HKGB
sourcing and `PriceChart.jsx` nearly doubled in the tracker rewrite, so entries were
pointing at a median calculation, a background-colour setting and an event-marker colour
array. One reference is left unresolved and marked as needing re-verification rather than
guessed.

**Notice blocks on five files whose value depends on not being edited** — CHANGELOG and
PROVENANCE (a record of what was true on a date, appended to rather than corrected),
`currency-consistent-discounting.md` (a body knowingly preserved wrong under a stack of
dated notes), and the two specification documents (where a disagreement with the code is a
finding, and editing the spec to match the engine erases the only thing that catches the
next one). Three notices rather than one boilerplate, because the reasons differ and an
editor who reads the same paragraph five times stops reading it.

**A pre-commit review caught the half of this that was still hidden.** The base-year
panel's table printed MSFT's four-year average margin as **25.97%**, and directly beneath
it the normalised fair value — which is now driven by that average **net of the mean
stock-compensation charge, 21.74%**. Multiplying the number on screen by revenue no longer
reproduced the number under it, in the one panel whose own note says *"the two legs sum
exactly to the change; nothing is assumed"*. The row label was worse than silent: it read
*"on this company's 4-year average margin"*, naming a margin the row had stopped using.
`sbc_to_revenue` and `mean_sbc_margin` were being computed and never rendered.

Fixed with a `Stock comp / revenue` column, placed **after** `FCF / revenue` so the first
three still read left to right as the identity `CFO/rev − capex/rev` and the charge is
visibly a further deduction rather than a term inside it; plus the corrected label and the
subtraction spelled out. That subtraction prints at **two** decimals where the table uses
one, and the reason is not cosmetic: at one decimal MSFT read `26.0% − 4.2% = 21.7%`,
wrong by inspection, because each term rounds on its own and 0.1pp goes missing. The stored
margins carry four places, so two decimals makes the equation exact rather than merely
closer — and a test now pins the rounding those two decimals rest on.

Suite 553 → 559. The six new tests pin the adjustment, the untouched scoring path, the
mean-not-latest choice, the surviving margin identity, the two issuers that report no row
and are left alone, and that on-screen subtraction. One of them corrects a reconstruction
that had been absorbing a 1.66% residual inside a 2% tolerance since it was written —
adding back net debt where the bridge deducts marked securities too; now 0.04%. Bundle
471.13 → 472.00 kB, gzip 147.23 → 147.49. ruff, oxlint, vitest and vite build all clean.

**Found and deliberately not closed**, recorded in TODOLIST rather than left in a
transcript: no size premium, an auto peer cap of 4 against a documented target of 5-10,
and five sector rules in `scoring-system-design.md` that never reached code.

## 2026-08-26 - The README went stale the same day

A documentation pass over the eleven markdown files, after the three commits above.
Three claims in README.md had become false within hours of being true, and one open
TODOLIST item had been closed without anyone noticing.

**Corrected in README.md.** The risk-free bullet said the rate "is the live US 10Y
treasury yield", that "HK issuers use the same USD rate" because "the HKD peg makes it an
acceptable proxy", and that this was "the one half of the cost-of-capital pair still
unsourced". The first is now true only of a USD reporter, and the other two stopped being
true this morning. Rewritten to say the rate matches the reporting currency, with all
three curves named and the peg argument marked superseded rather than quietly dropped: a
peg fixes an exchange rate, not a term structure, and the two ten-years differ by 120bp.
"One rate does not come through OpenBB" is now two, with hkgb.gov.hk described alongside
ChinaBond and placed after ChinaBond's own fallback and licensing paragraphs rather than
between them.

**Amended docs/currency-consistent-discounting.md** rather than rewriting it, which is
that file's existing convention -- it already carries an "Implemented 2026-08-19" status
and an "Amended 2026-08-20" note above the analysis it preserves as written. The new note
says plainly that every table below showing `usd_proxy` for an HKD issuer, and every
sentence defending the peg, is left as written and is wrong as of this date.

**Closed TODOLIST's "Volume pane shows no intermediate axis ticks".** Filed as cosmetic,
offering "a taller volume pane" as the fix if it ever mattered. The first half was right
and the second was already in the code: the pane asked for 110px and rendered at 27,
because `setHeight` is converted into a stretch factor against the panes existing at that
moment. It was never a short pane by choice. The custom price formatter tried and reverted
under that item was treating a symptom. Worth keeping as a pattern: "the library will not
do this" was really "the call we make is silently ignored", and neither the code nor a
test ever observed the rendered height.

**Recorded two findings that existed only in a transcript**, both measured during the
2026-08-26 typography work and deliberately out of its scope:

  - The chart panel overflows horizontally at 390px -- `scrollWidth` 489 against a 390
    client width. Not the caveat layer: all 22 visible note elements were checked and none
    contributes. It is the tab `<nav>` at 469px and the two `.sens-table` grids at 373 and
    385. The page also runs 2125px wide-screen against 4127px at 390px.
  - "Inputs used" is one 327-character sentence carrying eight middle-dot separators, at
    127 characters per line -- the longest line left in the app, and unreachable by the
    typography pass because the row's content is an inline `<span>`, where `max-width` is
    inert.

Measurements that live only in a conversation are measurements that get taken twice.

## 2026-08-26 - The volume pane asked for 110px and got 27

Raised as a preference ("make the indicator panes taller"). Measured, it was a
bug, and the pane the author had already tried to fix was the one still broken.

**What was wrong.** `chart.panes()[i].setHeight(n)` is converted immediately
into a stretch factor against the panes that exist *at that moment*, so calls
made while panes are still being added are each diluted by every later one.
Measured on the live chart, AAPL 6mo:

| pane | code asked for | rendered |
|---|---|---|
| volume | `setHeight(110)` | **27px** |
| rsi | `setHeight(95)` | 84.5px |
| rsi, once MACD is also on | `setHeight(95)` | **27px** |

The comment above the volume call said 110 was chosen so the axis could fit
intermediate ticks rather than only the last-value badge. It never got them, and
nothing anywhere failed.

**Changed.**
- `setStretchFactor`, applied once after the last pane exists, replaces all
  three `setHeight` calls. Measured: `440/110/120` and `4/1/1.09` render
  byte-identically, so the call is scale-invariant and the pixel figures are a
  valid ratio to pass. The container is their sum plus the axis and the 1px
  separators, which makes one stretch unit one pixel and keeps a single set of
  numbers rather than two lists to hold in step.
- `PANE = { price: 440, volume: 110, rsi: 120, macd: 120 }`. `price` is 440
  because that is what it already measured at: the bug made the price pane
  *larger* than nominal by giving it what it took from volume, and returning it
  to the old nominal 370 would have been a regression nobody asked for. `rsi`
  and `macd` are 120 on one ground: RSI is a fixed 0-100 oscillator, so below
  100px a one-point move is under a pixel and cannot be drawn.
- `layoutRef` carries pane proportions, `barSpacing` and `rightOffset` across
  the rebuilds a ticker, period or indicator change forces. Scroll position is
  deliberately not carried: bar spacing and right offset mean the same thing on
  any dataset, while "bars 120 to 180" points at different dates once the data
  changes.

**A wrong version shipped into the working tree first and was reverted.** It
captured `getHeight()` and fed that back in as a stretch factor. Pixels in,
ratio out: the price pane grew every rebuild (1130, 1360, 1710, 1940, 2290px)
while the other three collapsed to zero. Two things caused it, both now written
into the code as comments: `getHeight()` returns `[556, 0, 0]` on this build
while the panes visibly render 442.5/27/84.5, and the container height was
derived from captured values, which closed a feedback loop. The container is now
a pure function of `PANE` and which indicators are on, so nothing measured can
feed the next build.

**Measured after**, DOM row heights, AAPL, 1440x900:

| state | price / volume / rsi / macd | container |
|---|---|---|
| default | **440 / 110 / 120** | 700 |
| +MACD | 439.5 / 110 / 120 / 119.5 | 820 |
| RSI off | 440 / 110 / 120 | 700 |
| back to default | 440 / 110 / 120 | 700 (no drift) |

Volume 27 -> 110px, **+307%**, and the axis now draws 150M/200M/250M/300M
instead of a lone badge. Persistence: a separator dragged to 350/200/120 came
back identically after a period change, a ticker change, and an indicator
toggle; `barSpacing` 14 and `rightOffset` 19 survived a ticker change. The
fullscreen guard was exercised rather than reasoned about: panes grew to
446.5/111.5/122 fullscreen, a rebuild was forced while fullscreen, and the
windowed layout came back at exactly 440/110/120.

Rebuild cost unchanged (~1.3-1.6s a ticker change, ~24-300ms a toggle; both are
dominated by the `/history` fetch and the recompute, neither of which moved).
Bundle +0.72 kB raw, +0.30 kB gzip. Console clean across every state. Gate: ruff
0, pytest 553 passed, oxlint 0 (and zero new warnings on this file), vitest 157
passed, build 0.

**Cost, stated plainly.** All three indicators on is now 820px rather than 684.
On a 900px viewport that is most of the screen. That is the direct price of
indicator panes that can be read, and it is one constant if it proves too much.

## 2026-08-26 — 180 characters per line

The same day's second finding, from the user looking at a screenshot and saying
there were too many words. Measured, the words were not the problem.

**What was measured.** AAPL at 1440x900, 40 prose elements across the Models and
Scorecard tabs. `.chart-note` — the class carrying 38 sites — set `font-size`,
`color` and `margin-top`, and nothing else. No `max-width`, no `line-height`. So
every paragraph ran the full 1206px panel:

| | before |
|---|---|
| "We do not choose between these…" | **180 characters per line** |
| "Enterprise value belongs to everyone…" | 173.7 |
| "Computed from the same statements…" | 165.6 |
| median across 40 elements | 76.5 |
| over 75 cpl | 21 of 40 |
| over 100 cpl | 10 of 40 |
| `line-height: normal`, resolving to 1.2 | 27 of 40 |

Against a 45-75 optimum. Every multi-line `.chart-note` and `.ff-divergence` was
simultaneously past 75 characters and under the 1.4 leading floor — the two
conditions multiply, because a long line needs more leading to find the next one,
not less.

**The control was already in the file.** `.verdict` measures 39 characters per
line at 1.6 leading, and nobody finds that block hard to read. `.ratio-legend`
caps at 78ch with 1.5. The author knew the rule; it had never reached the class
doing the heavy lifting.

**Changed — seven declarations, no text touched.**
- `.chart-note`: `line-height: 1.5`, `max-width: 78ch`. `.ff-divergence`,
  `.ff-skipped`, `.screener-why`, `.filter-note` and `.draw-hint` are modifiers
  on it and inherit both, which is why one rule reached all of them.
- `.sens-title`: `1.5` and `100ch` — deliberately wider. These are one-line
  titles measured at 63-81 characters; 78ch would have broken them in two, which
  costs more than the stretch does. Verified still one line, all four.
- `.caveat` and `.analyst-context-note`: `78ch` (both already had the leading).
- `.forensic-hint`: `1.5` (short enough not to need the measure).

**Measured after**, same script, same settle-poll:

| | before | after |
|---|---|---|
| median cpl | 76.5 | **66.3** |
| p90 cpl | 130.3 | **89.4** |
| max cpl | 180.0 | **127.3** |
| over 75 | 21/40 | **15/40** |
| over 100 | 10/40 | **2/40** |
| leading under 1.4 | 27/40 | **3/40** |
| words, Models / Scorecard | 431 / 674 | **431 / 674** |
| characters, Models / Scorecard | 2537 / 3939 | **2537 / 3939** |

Character counts identical element-for-element across all 40: nothing was cut to
get this. The cost is height — Models 2078 -> 2284px, Scorecard 2513 -> 2725px,
about +9%. Caveat ink area fell 7.8% on Models and rose 3.6% on Scorecard, so
this did not reduce how much of the page is caveat; it reduced how hard each line
is to read. Bundle +0.11 kB raw, +0.01 kB gzip. No overflow, no clipping, no
console output.

**What this did NOT fix.** The three `.dcf-audit-row` lines at the top of the DCF
panel — "Inputs used", "Terminal growth", "Trust checks" — are inline `<span>`s,
where `max-width` is inert. "Inputs used" is still one 327-character run-on with
eight middle-dot separators wrapping to two lines, and a `.muted-note` fragment
inside "Terminal growth" is now the worst line in the app at 127 characters.
Fixing those means restructuring that row, not restyling it. Left alone
deliberately.

## 2026-08-26 — The warnings were all the same colour

An audit of every caveat surface in the frontend, then the one change it
justified. Three reviewers: a design read, a mechanical/browser evidence pass,
and a copy-and-necessity pass, the first two isolated from each other.

**What the audit measured.** 82 caveat elements in JSX across 17 classes,
~46 distinct strings. What a reader actually meets, measured live at 1440x900:
25 rendered on 0002.HK's Models tab, **16 of them above the fold**, occupying
14.6% of the content column.

**The finding that mattered.** Density does not track risk. AAPL renders 22
caveat elements against 0002.HK's 25 — a company with a CAPM inversion and a
90%-terminal-value DCF looks 12% noisier than a plain blue chip, and on the
Scorecard tab the two are identical at 19 each. A caveat system that fires at
the same volume regardless of what is wrong has spent its signal before it
reaches the case it exists for.

**The defect, stated narrowly.** `.warn-chip` was carrying two unrelated
claims. "We substituted a figure" — net debt assumed zero, upside withheld,
terminal value past 75% — is a disclosed gap, and gold already means exactly
that elsewhere in the sheet (`.src-tag`). "Cost of equity is under the pre-tax
cost of debt" is not a gap; it is two numbers that cannot both be true of one
company. Both wore the same pill.

**Correction to the audit's own conclusion.** The design read reported that
`--gold` carried five unrelated meanings and should be stripped to one. It
counted call sites without weighing the comments beside them: `.src-tag`'s gold
is documented as "substitutes that mean we could not measure this company", and
`.ff-conviction` / `.ff-tag` are self-consistent three-step scales where gold is
the middle. Ripping gold out of those would have broken working systems. The
conflict was zero, not five, and the planned diff halved.

**Changed**
- `.alert-chip`: red, outlined rather than filled. Two channels, not one, and
  the only way it passes AA — `--down` on `--panel` measures 4.90:1 live, while
  the same red at the 0.14 fill the other chips use lands on 4.25:1 and fails.
  `cost_of_equity_below_debt` is its sole current member; the tier is defined by
  a rule, not by a count.
- `TrustFlagBadge`, beside the headline upside: how many trust checks this
  valuation failed, said where the number is instead of below the sensitivity
  grid. The number keeps its own up/down colour — that colour is the model's
  answer and a count does not overturn it. Clicking scrolls to `#trust-checks`.
  No threshold: one contradiction is worth surfacing alone, and a cutoff would
  mean choosing a number the diagnostics do not supply. Measured 2026-08-26:
  AAPL 1 (gold), 0002.HK 2 (red).
- `.notice-banner`: "a DCF does not apply to a real estate reit" is the model
  declining to answer, and it was rendering in the red outage banner on every
  bank and REIT. `dcf.error` moved the other way, to `.error-banner` — a failed
  override is the user's own input coming back, not an AI outage.
- `AiOffline`: one sentence for one event. Three surfaces reported the local AI
  being down in three different wordings; the clauses that were genuinely
  per-surface are kept as children. Nothing was dropped in the merge.
- Footer: "not **certified** financial advice" conceded that it is financial
  advice and merely uncertified, while `backend/scoring.py`'s caveat denies the
  category outright — two claims, both on screen together on the Scorecard tab.
  The weaker one now matches the stronger.
- `.title-note` 11.5px and `.forensic-hint` 11px, the two prose sizes measured
  under the 12px floor, both to 12px. `.dcf-label` stays 11.5px: uppercase with
  tracking is a label, not a sentence.

**Measured after.** Caveat count went **up** by one on Models (22→23 AAPL,
25→26 0002.HK); ink ratio 14.6%→14.7%; page height +29px. Readability did not
improve by removing anything — nothing was removed. It improved by making two
of the sixteen above-the-fold elements separable from the other fourteen.
Bundle +0.63 kB gzip (+0.41%). Console clean across four states. Full gate:
ruff 0, pytest 553 passed, oxlint 0, vitest 157 passed, build 0.

**Not done, deliberately.** No caveat text deleted or demoted to a tooltip; no
collapse mode; no mobile work. The horizontal overflow measured at 390px comes
from the tab `<nav>` (469px) and the two `.sens-table`s, not from any caveat.


Format note: entries record *what changed and why it mattered*, with the measured
before/after where a change moved numbers the UI displays.

---

## 2026-08-26 — Hong Kong stops borrowing America's risk-free rate

Backend **532 → 553**, frontend unchanged. The last currency leg of the CAPM work, and two
disclosures that exist because of what it exposed.

### The source, and why it is not HKMA

TODOLIST recorded this gap as blocked on *"HKMA has not responded on three attempts across six
days"*. **Both halves of that were wrong**, measured 2026-08-26:

- **HKMA answers.** `daily-figures-interbank-liquidity` returned HTTP 200 in 2.6 s with data dated
  2026-08-25.
- **And it is the wrong source anyway.** Its bond-yield endpoint — reachable once the path is
  corrected to include `monthly-statistical-bulletin` — answers `success: true` with **12 of 13
  fields null at every date sampled**. Alive and empty, so no amount of retrying helps. Its
  Exchange Fund Bills & Notes stop at two years regardless; issuance at three years and above
  ceased in 2015.

The ten-year is published by the HKSAR Government instead, at `hkgb.gov.hk`, as a daily `.xls`
carrying an explicit **10-year benchmark column** (issue `10GB3507001`, maturing 2035-07-24).
**HKD 10Y = 3.495% on 2026-08-25** against the US 4.70% — 120bp of pure currency mismatch, on
exactly the reasoning that made the CNY branch necessary in the first place. A peg fixes an
exchange rate, not a term structure.

Fetched at runtime and never vendored, the same licensing choice made for ChinaBond: the
workbook's own notice asks that the Government be quoted as owner of the pricings and of the IP in
them, so committing it to a public repo is the act that notice addresses and calling the endpoint
is not.

`_hkgb_10y` mirrors the CGB store guard for guard — parsed store date, atomic write, staleness on
the row's **published** date in both paths, sanity band, and **only a live reading cached**. The
store earns its place differently, though: ChinaBond's exists because ChinaBond is unreliable,
this one because the workbook is a **rolling month** — 17 business days when measured — so a
reading not kept is a reading gone.

### What it moved

`0002_HK` is the only fixture reporting HKD, so it is the only one that moves.

| | before | after |
|---|---|---|
| risk-free rate | 4.70% `usd_proxy` | **2.985%** `hkgb_10y_less_spread` |
| WACC | 5.26% | **3.62%** |
| fair value / share (fixture) | 97.27 | **234.83** |
| composite score | 67 | 68 |
| valuation pillar | 71 | 76 |
| `dcf_upside_pct` metric | 78 | **100 — saturated** |

**3 of 260 golden leaf values**, tier unchanged at A. The metric hitting 100 is worth naming: the
anchor now cannot separate +199% from +500%, which is a pre-existing property of the curve rather
than something this change introduced, but this is the first input that reaches it.

Direction-blind, which is what makes it a correction rather than tuning: it moves the model from
**agreeing** with the market price (+1.7%) to disagreeing with it by 199%.

### The two disclosures, and why they were needed

A +199% headline on a regulated utility is not something to ship silently. Both additions are
**publication, not correction** — the same choice made for the beta regression's R² and interval
on 2026-08-17 (e).

- **`terminal_spread`** — `WACC − g`, the terminal value's denominator. The answer scales as its
  reciprocal and its sensitivity as the reciprocal *squared*. On `0002_HK` it is **1.12%**, so the
  terminal value is 89× the final year's cash flow; a 50bp WACC error is worth **55% of the share
  price**, against 21% at the old rate. No threshold: none has evidence behind it.
- **`cost_of_equity_below_debt`** — cost of equity 3.76% against a pre-tax cost of debt of 3.84%.
  A lender ranks ahead of a shareholder, so this cannot be true of one company. It is an
  **inequality between two computed inputs, not a tuned cutoff**, which is why it can be flagged
  without inventing one.

  **Pre-existing, and not caused by the rate**: both legs move with the risk-free rate together,
  so the gap was the same 7bp at 4.70%. It is `beta × ERP` (0.1544 × 5.01% = 77bp) coming in under
  the 85bp credit spread. Cross-sectionally it fires on **two of six** DCF-eligible fixtures —
  `0002_HK` and `O`, a REIT — so it is a low-beta phenomenon rather than a Hong Kong one, and it
  belongs with the open CAPM question in TODOLIST. Reported, never corrected.

### Verified

**12 mutations of the new guards, 11 caught.** The survivor is recorded rather than papered over:
removing the "the cell beside the tenor must say `Yield`" check changes no outcome a caller can
see, because a mis-read returns a *price* and the sanity band rejects it anyway. The docstring
claimed that check made a mis-read "unrepresentable" and has been corrected to say what the
measurement says. Three earlier survivors were **test** weaknesses and were fixed: the fixture
happened to put the ten-year at the same column index a hard-coded parse would use, and its
disclaimer rows carried no numbers, so two anchors and the date filter were untested.

Offline suite stays offline — `conftest` stubs `_hkgb_10y` beside `_cgb_10y` for the third time
against the same hazard, and 553 tests run in ~10 s with no network. Live coverage is two new
`network`-marked tests, which are also the only place the claim "pandas can read *this* workbook"
is made: the offline parse tests stub `read_excel`, because neither `xlrd` nor `openpyxl` is in
`requirements-test.txt`.

---

## 2026-08-20 (e) — the PortfolioTab mock, and a correction to what (d) said about it

Frontend **153 → 157**. Entry (d) flagged `PortfolioTab.test.jsx` as having the same latent gap
"the same way". **That was wrong, and measuring it is what showed so.**

PortfolioTab writes with `await post(...)` and `await del(...)`, never `.then()`/`.catch()`. `await
undefined` resolves perfectly well, so a double returning `undefined` cannot throw here — this
could never have produced the CI failure that (d) is about. Measured rather than argued: the four
write-flow tests added below **pass against bare `vi.fn()` doubles**, with no error.

What was actually wrong was smaller and more boring:

- **`patch` was mocked and is never imported.** The component takes `del, get, post` only. Removed.
- **`save` and `remove` had no test at all**, which is the reason the doubles could drift unnoticed:
  a mock nothing calls cannot be observed to be wrong. Four tests now cover posting a position,
  refusing an empty ticker, deleting a row, and surfacing a rejected write — the first coverage
  those two flows have had. All six mutations of them are caught.
- **The doubles now return promises**, and the justification is measured rather than assumed. Under
  a plausible future rewrite of `save` to `.then()` chaining: faithful doubles → 11 pass, bare
  doubles → 1 fails. The failure would be the *mock's*, not the product's, and the test would be
  reporting on the wrong thing. That is what the floor buys; it buys nothing today.

Verified by exit code this time, not by a summary line: `npm test` ×3, `npm run lint`,
`npm run build`, `ruff check backend/`, `python -m pytest -q` — all **exit 0**. Frontend 157
passed, 0 errors; backend 532.

---

## 2026-08-20 (d) — CI had been red for two commits and the local summary said green

**CI #38 and #39 both failed**, on `5520aac` and on `bab4296`. The backend job passed both times;
the frontend job failed on `npm test`. Nothing was wrong with the product — the failure was in the
test doubles, and in how the two preceding commits were verified.

### Why it went unnoticed for two commits

`vitest run` exits **1** when it catches an unhandled error, even with every test passing. Both
runs printed `137 passed` and exited 1. Locally the same thing happened — and both commits were
signed off on the *summary line* rather than the exit code, because the suite was run through a
`grep` pipeline, which reports the exit status of `grep`. The one number CI actually reads was
never looked at.

The lesson is not "read harder". It is that a verification which does not run the command CI runs,
and check what CI checks, is not verification. `npm test; echo $?` is the whole fix.

### The two gaps, both the same shape: a double that does not match its module

- **`timeScale` had no `width()`.** `DrawingsPrimitive.screenShapes` calls it on every hit test,
  and the cursor feedback added in (b) hit-tests on every `pointermove`. The real `ITimeScaleApi`
  has `width()`; three hand-written copies of the mock did not. Now one `timeScaleApi(extra)`
  helper the two wheel tests spread from, so the next method cannot drift in only two of three
  places.
- **`api.patch` returned `undefined`.** `persistMove` does `patch(...).catch(() => {})`, so
  finishing a drag threw on `undefined.catch`. All four of `get/post/patch/del` return promises in
  `../api`; the double now does too, as a floor that per-test `mockResolvedValue` overrides.

Both threw inside event listeners — `pointermove` and `pointerup` — which is why they were
unhandled rather than failures, and why the tests that triggered them still passed.

### Verified the way it should have been the first time

`npm run lint`, `npm test` ×3, `npm run build`, `ruff check backend/`, `python -m pytest -q` — all
**exit 0**. Frontend 153 passed with **0 errors** (was 153 passed with 5 errors); backend 532.

Not touched: `PortfolioTab.test.jsx` stubs `post`/`del`/`patch` as bare `vi.fn()` the same way. No
test reaches them today, so it is latent rather than broken, and it is left alone deliberately.

> **Correction (2026-08-20 (e)).** "The same way" is wrong. That component `await`s its writes
> rather than chaining, and `await undefined` resolves — so its doubles could not have thrown at
> all, and measuring confirmed it. The real faults there were a `patch` mock for a function the
> component never imports, and two write flows with no test. Both fixed; see the entry above.

---

## 2026-08-20 (c) — the ratio bug was never the height, and full screen can now change chart

Frontend **137 → 153**, backend 532 unchanged. Reported: leaving full screen still wrecked the
layout, and full screen offered no way to choose a different chart.

### The ratio bug — **(b) fixed half of it and said it had fixed all of it**

The entry above claims the fullscreen-exit problem solved. It solved the **height**. The **width**
was still wrong, and the ResizeObserver could never have fixed it, because the fault was not in
the JS at all.

Measured in Chrome, AAPL 1y, three states:

| | `.tracker-main` | `.chart-panel` | chart width | h-scroll |
|---|---|---|---|---|
| windowed | 863 | 829 | 828px | no |
| full screen | 886 | 1440 | 1412px | no |
| **after exit** | **1446** | **1412** | **1412px** | **yes** |

`.tracker-main` is a grid item in `grid-template-columns: 1fr 340px`, and a grid item's automatic
minimum size is its **content's**. So the oversized chart held its own column open: the chart was
1412px, the column stretched to 1412px to contain it, `resize()` measured the column, got 1412
back, and set the chart to 1412. A latch — the only thing keeping it wide was itself. The chat
column was pushed off the page and a horizontal scrollbar appeared, which is the "ratio" that
looked wrong. Clicking MA appeared to fix it because that destroys the chart, and an empty
container measures honestly.

Proved by injecting `min-width: 0` into the live page with no code change: every number snapped
back to the windowed values within 400ms, the ResizeObserver doing exactly what it was written to
do once it was told the truth.

Fixed with **`contain: inline-size` on `.chart-wrap`** — the box's width is then computed as if it
had no contents, so the chart can no longer report its own width upward. On the wrap rather than
`min-width: 0` on the grid item so the guarantee travels with the component that depends on it,
and so a wide table added elsewhere in that column still sizes normally. Both were measured and
both work; this one is local to the thing that was lying.

### Choosing a chart from full screen

The fullscreen element is the chart panel, so nothing outside it renders — which left the ticker
box and the period picker unreachable. Both now appear as a bar at the top of the panel **only
while full screen**, since the page already has them otherwise and two live copies of one picker
is worse than none.

Two things had to stop unmounting the panel first, because the Fullscreen API ends full screen the
moment its element leaves the document — measured both times:

- **TrackerTab swapped the chart for a "Loading…" placeholder on every reload.** One click on a
  period button and `.chart-panel` was gone from the DOM. The placeholder is now used only when
  there is nothing to draw yet; a reload keeps the chart up and marks it busy with a badge.
- **`App` keyed the ErrorBoundary on `` `${tab}:${ticker}` ``,** so changing stock rebuilt the whole
  subtree. That key is now a `resetKey` prop and the boundary clears its own error from
  `getDerivedStateFromProps`, which does the job the key was there for without destroying a
  healthy subtree. Models and Scorecard keep the remount as their own `key`: they hold per-ticker
  working state — DCF overrides, a peer list, a generated narrative — that a prop change does not
  reset. The tracker refetches everything it shows, so it has nothing to clear.

That remount was also clearing the drawing state for free. Without it, the previous name's lines
stayed drawn over the new company's prices until the fetch returned, so the ticker effect now
clears `drawings`, `selectedId`, `pending` and `preview` up front.

### A crash the new tests found

`resize()` dereferenced `containerRef.current` unguarded, and the fullscreen fallback defers it by
a frame — leave full screen and unmount in the same frame and it ran against a null ref. Its test
takes the queued frames and calls them inside an assertion rather than waiting for them: the throw
would otherwise land in a `requestAnimationFrame` callback, which vitest reports as an unhandled
error and **not** as a failure, so a test that waited would have stayed green through the crash.

### Verified

End-to-end in Chrome over CDP, against the running app: full screen 828 → 1412 → **828** with no
horizontal scrollbar; a period change full screen stays full screen, shows the badge and switches
to 5-minute bars; a ticker change full screen stays full screen and moves AAPL → MSFT, its drawing
count going 7 → 0 as the new name's lines replace the old ones. Zero page errors throughout.

**Mutation tested**: nine guards broken one at a time, nine caught. The first attempt at this
scored eight-of-nine and was itself broken — a relative backup path plus a `cd` meant every
restore silently failed and the mutations stacked, so the counts were measured against a tree that
already had three other guards removed. Rerun with absolute paths.

---

## 2026-08-20 (b) — the tracker gets full screen, a cursor, and working lines

Frontend **101 → 137**. Three requested changes, and **four bugs — two of them mine and shipped
the same day, one that had never worked, and one reported from use that is fixed but unproven.**

### Requested

- **Full screen** on the whole panel, toolbars included, via `requestFullscreen`. Esc exits.
- **Cursor**: shape feedback (`crosshair` armed, `grab` over a line, `grabbing` while dragging),
  a **Magnet** toggle, the OHLC readout following the crosshair instead of sitting in a corner,
  and the wheel **panning** with ctrl+wheel to zoom.
- **Drawing**: a live rubber-band preview while placing a trendline, endpoints snapping to real
  open/high/low/close values, a wider stroke with a dark halo for readability over candles, and
  Esc to abandon a half-drawn line.

The wheel change has no library support: lightweight-charts maps a **vertical** wheel to zoom
only (`deltaY` → `zoomTime`, gated on `handleScale.mouseWheel`) and pans on `deltaX` alone. Both
options are off and the gesture is handled directly, `preventDefault` included — the library only
cancels events it handles, so without it the page scrolled under the chart.

### Bug 1 — the drawing tools did nothing at all *(mine, shipped)*

`snapToBar` was used and **never imported**. `onDown` resolves the click to a data point *before*
it branches on the tool, so every `pointerdown` threw `ReferenceError` and died: no line could be
placed and no existing line could be selected. The chart simply looked inert.

Nothing caught it. oxlint does not run `no-undef`, a bundler does not resolve free variables, and
**every test in `PriceChart.test.jsx` drove buttons and the primitive seam — not one performed the
gesture.** Three tests now do, and removing the import fails them.

### Bug 2 — the chart kept its fullscreen proportions on the way out *(mine, shipped)*

The resize ran on `fullscreenchange`, which fires while the browser is still reflowing back to the
page, so `clientWidth` was still the fullscreen width. Clicking MA appeared to fix it because that
recreates the chart. Deferring a frame was the first attempt and is the same guess with a longer
fuse.

A **ResizeObserver on the container's parent** has no timing to get wrong — it reports the box
after layout, whatever caused it. It cannot feed back on itself either: windowed, the height is a
constant, and fullscreen `.chart-wrap` is `flex: 1` and takes its height from the panel. Verified
in Chrome — shrinking the wrap to 600px moved the canvas 786 → 534 and back.

The fullscreen styles moved to the `:fullscreen` pseudo-class for the same reason: a React class
lands a render later than the event that measures it.

> **Correction (2026-08-20 (c)).** This fixed the height and left the width broken, and the
> heading above claims otherwise. The width had a second cause in the CSS — a grid item's
> automatic minimum size, which let the chart hold its own column open — that no amount of JS
> timing could have addressed. See the entry above.

### Bug 3 — trendlines have never been saveable on a daily chart *(pre-existing)*

Found while verifying bug 1, and it predates all of this work. `coordinateToTime` returns a **date
string** on any daily-or-coarser range — `6mo` through `max`, the most-used ones — `fromChartTime`
passes strings through by design, and the API declares `t1`/`t2` as integers. Reproduced against
the running backend:

```
POST {"kind":"trendline","t1":"2025-12-15",...}  ->  422 int_parsing
```

`post(...).catch(() => {})` swallowed it, so the line never appeared and nothing was said.

Drawings state now holds the **stored** form — integer epochs, exactly what the API returns — and
converts to chart space at render through the new `drawingEpoch` / `drawingChartTime`. Converting
at load, as it did, also meant a drawing fetched on the 1-year chart kept daily-shaped times after
a switch to 5-day and was placed nowhere. A trendline whose endpoints will not resolve is now
refused instead of posted, because the API's answer to that is a 422 nobody sees.

### A fourth bug, found from a screenshot — and **not** verified like the others

Reported from real use: dragging a trendline sometimes replaced the panel with
*"This panel failed to render — Cannot read properties of null (reading 'id')"*.

The boundary catches **render** errors, so the throw is in the render phase, and exactly one
`.id` read in the tracker subtree can be null:

```js
setDrawings((cur) => cur.map((d) => {
  if (d.id !== drag.id) return d;      // `drag` read inside the updater
```

`drag` is a mutable closure variable that `onUp` sets to null, and React runs a functional
update during render rather than when it is queued. Release the pointer before the render and
the updater dereferences null — intermittently, which is what the end of a fast drag looks
like. Reading a mutable variable inside an updater is unsound whatever the timing; the value is
captured before the update now. **Pre-existing** — `git show HEAD` has the same shape.

**Stated plainly: this one is not proven.** Four attempts failed to reproduce it — batching move
and release in one `act`, three moves then a release, the *original* code restored, and a
25-move burst in real Chrome. React computes the first update on an empty queue eagerly and
flushes between discrete browser events, which is exactly what hides the race. The message
matches, the unsoundness is real and the fix cannot make anything worse, but it has not been
demonstrated to be the cause of what was seen.

So the next occurrence is made diagnosable instead: `ErrorBoundary` showed the message and
logged the stack only to the console. It now carries the stack on screen behind a *"Where it
threw"* disclosure, because a property name without a line number left this crash with several
candidate call sites and no way to choose between them.

### Also fixed

The **hit area of a trendline ran the full diagonal of the chart.** `distanceToLine` measured to
the segment's *infinite* line, justified by a comment claiming the renderer extends past the
endpoints — it does not, it draws a plain segment. Clicking empty space in line with an old
trendline selected it. The projection is clamped now, and reverting that fails a test.

`TrackerTab`'s caption still read "scroll to zoom" after the wheel became a pan — caught by
looking at a screenshot, which no test would have.

`linePriceAt` is exported and called from nowhere. Flagged, not deleted.

### Verified in a real browser, not only in jsdom

Chrome is already installed, so this needed no driver: the app was driven over the DevTools
Protocol against the real backend. A trendline placed by two synthetic clicks stored
`t1: 1765756800, t2: 1774483200` — the exact dates clicked — and the snapped price `258.309` is
one of the 1,168 real OHLC values in the range, which is what the magnet is for. After a **full
page reload**, clearing the drawings moved the canvas pixel counts by 176 (trendline) and 786
(horizontal line), so both persist *and* render. The database was backed up first and is back to
zero rows.

---

## 2026-08-20 — three guards: the tenor, the outage, and the beta floor

Backend **519 → 532**, live **24 → 25**, frontend 101. Three independent items, ordered by how
much judgement each needed: the first moves no number, the second moves one only during an
outage, and the third moves one deliberately.

### 1. The ten-year is now chosen by its own label, not by a URL parameter

`_cgb_10y` sent `gjqx=10` and read whatever single value came back, which made the tenor a
**URL parameter**: change one character and ChinaBond returns the seven-year, well-formed and
plausible, with nothing able to fail. The offline tests supply their own HTML so the URL was
never under test, and no band can separate the tenors — the whole Chinese curve sat inside
**1.1858 (3M) to 2.1509 (30Y)** on 2026-08-18, and a floor high enough to exclude the 7Y would
sit above the 10Y's own record low of 1.59%.

It now sends `gjqx=0`, which returns every tenor **with a header row naming the columns**, and
picks the column headed `10Y`. The wrong tenor stops being detectable and becomes
unrepresentable.

- **Cost: +1,680 bytes, +8.9%, once per calendar day.** Ten paired requests, 2026-08-20.
- **No latency difference.** An earlier reading suggested `gjqx=0` was slower; ten more samples
  put both at 1.79–2.95 s and that gap was noise.
- **A new failure mode, and it is a trade rather than free:** if the header stops saying `10Y`
  this degrades to `usd_proxy`, where the old code would have gone on serving whatever came
  back. A labelled degrade beats an unlabelled wrong number. Tested.
- **Proven on a real captured payload** rather than a constructed one: the new parse returns
  `0.016831`, the 10Y column, with its neighbours at 1.5215 (7Y) and 2.1355 (30Y).

**Two of the four mutations found faults in the new tests, not the new code.** `_cgb_page`
read `data_provider.CGB_TENOR`, so mutating that constant relabelled the fixture with it and
five assertions went on passing; it now hardcodes `"10Y"`. And removing the `cells[1] ==
"Date"` check left **171 passing** — the check does not bind on today's payload, because the
filter form sits above the table and the real header overwrites it a row later. It is kept,
and the test that makes it bind is now written against the payload it actually protects
against: form-as-cells with the real header gone.

### 2. A CNY rate that survives ChinaBond being down

**Four failure episodes were recorded on 2026-08-19 and at least five more on 2026-08-20**,
with the endpoint answering normally in between — once going from a 3.9 s response to
consecutive 12-second timeouts inside fifteen minutes. During an outage a CNY filer fell to
`usd_proxy` — a **US** rate on CNY cash flows, worth **30% of Tencent's fair value**, with the
assumptions label as the only signal.

The in-process day cache already hides an outage that begins after one success, so what was
missing was the two cases that actually bite: a process that starts while ChinaBond is down,
and the first request of a new calendar day. Both need the reading to outlive the run. It is
kept in `backend/data/cgb_10y.json`, beside `ticker_index.json` and already excluded from the
repository for the same reason.

**The staleness bound is the one that was already there, and it is the same bound in both
paths** — `CGB_MAX_STALE_DAYS` against the row's **published** date rather than against when
it was fetched. "This yield was published within a fortnight" means the same thing whether the
fetch happened this morning or last Tuesday, so the fallback needs **no second constant and no
second judgement**. Storing the fetch date would have let the two ages compound to 24 days
with nobody choosing that.

Measured end to end on `0700_HK`:

| | risk-free | source | fair value |
|---|---|---|---|
| ChinaBond up | 1.09% | `cgb_10y_less_spread` | **612.72** |
| down, reading 0–13 days old | 1.09% | `cgb_10y_stored_less_spread` | **612.72** |
| down, reading 15 days old | 4.30% | `usd_proxy` | 469.48 |
| down, no stored reading | 4.30% | `usd_proxy` | 469.48 |

`cgb_10y_stored_less_spread` is deliberately **not** in the UI's `RF_STAND_INS`: it is still
China's own curve and therefore still the right currency, which is what that set marks the
absence of. What is missing is freshness, so the label says "(last good)" and the styling does
not call it a fallback.

**A fetch that answers with something out of band does not fall back.** An outage says nothing
about the data; a 68.64% print says the units moved, and covering that with an older number
would hide the breakage the sanity band exists to surface.

### 3. The beta floor applies only where the regression cannot reject it

`BETA_MIN = 0.3` was written for a vendor beta that could not be checked. A regression can be,
and it reports how well. Measured across all eight fixtures, **0.30 sits inside exactly one
confidence interval**:

| | measured | 95% interval | R² | 0.30 |
|---|---|---|---|---|
| XOM | 0.2888 | [0.0828, 0.4948] | 0.028 | **inside** — the data cannot separate them |
| **0002_HK** | **0.1518** | **[0.0747, 0.2289]** | 0.055 | **outside** — rejected at 95% |
| the other six | 0.43–1.84 | — | — | outside, and above |

On `0002_HK` the clamp was not guarding against a bad regression, it was **overruling a good
one**: cost of equity 5.06% → 5.80%, fair value **97.27 → 74.05**, and the verdict from +24.5%
to −5.3%. So the interval decides. A thin or halted series still produces a wide interval that
still contains 0.30 and is still clamped — XOM is unchanged.

**Golden: 3 of 260 leaf values, all `0002_HK`** — `composite_score` 65 → 67,
`dcf_upside_pct` 43 → 78, valuation pillar 64 → 71. Every other fixture byte-identical.

Nothing is invented for the other side. With no floor a sufficiently negative beta can drive
WACC under terminal growth, and `dcf_valuation` **already refuses that in as many words**, so
no lower bound had to be chosen. `BETA_MAX` is untouched and a test records why: no fixture
approaches 2.5 (RIVN is highest at 1.8371), so changing it would be a change with no evidence.

**Two things stated against this change, because they are true.**

- **It is one-directional.** Both clamped names move up, so unlike the ERP change this cannot
  claim two-directionality. Its justification is entirely the independent statistical ground —
  0.30 lies outside the measured interval — and never the resulting price.
- **`0002_HK` still discounts at `usd_proxy`.** Its risk-free rate is a US 10-year against a
  Hong Kong premium and a Hang-Seng-measured beta. The new 97.27 is a better number than 74.05
  for a reason that has nothing to do with the currency mismatch still sitting under it, which
  is open and blocked on HKMA.

**Thirteen mutations across the three items, each caught** — and an independent review then ran
twenty-one of its own, of which **six survived**. What follows is what that round found. The beta
rule is pinned from both sides: reverting to "always clamp" fails the `0002_HK` test and the
golden, and dropping the guard entirely fails XOM's.

### What the independent review found

**A blocker, and it was shipped.** `_cgb_10y` now returns `(rate, live)`, and the two live tests
still unpacked it as a float. The cross-check test added in item 1 — the one the tenor argument
rests on — **could never have passed**, and its failure message would have reported the two
routes as disagreeing when they are identical. It was written and committed unrun, because
ChinaBond was unreachable on every attempt that day. A test that has never executed is not
evidence, which this file has said before about somebody else's work.

**A silent contract reversal.** Caching the *stored* reading alongside the live one looked like
symmetry and broke the sentence `CGB_TIMEOUT_S` is justified by — *"a miss costs one request and
the next retries"*. Measured: one transient timeout pinned a reading up to a fortnight old for
the rest of the UTC day, and six requests after recovery still served it with the upstream
contacted **zero** times. Only a live reading is cached now; after the fix the first request
following recovery fetches, and the upstream is contacted once.

The old `test_a_failed_cgb_fetch_is_never_cached` could not see this: the autouse fixture points
the store at an empty `tmp_path`, so it only ever exercised the no-store case while *having* a
store is the production steady state. **A contract that holds in the test conditions and not the
production ones is worse than no contract**, and both docstrings now say which case they cover.

**A fail-open staleness check.** `str(raw["published"])` coerced anything into a string, and the
staleness test is a *lexicographic* comparison — so `null` became `"None"`, `true` became
`"True"`, and a date hand-edited to the integer `20260819` became `"20260819"`, every one of them
sorting above an ISO date and therefore permanently fresh. Now parsed with `strptime`, which also
rejects an upstream switch to `2026/08/20` rather than letting `"/" > "-"` disable the check
outright.

**A test that wrote to `C:\`.** `test_an_unwritable_store_...` pointed at `/nonexistent-root/...`,
which on Windows resolves under the system drive where an ordinary user *can* create directories:
the write succeeded, the assertion passed down the success path, and every full run left a
directory behind. It also meant something different on Linux, where that path needs root. The
failure is injected now.

**Two more, both real:** a deeply nested store file raised `RecursionError` straight into a
valuation, because the `except` clause enumerated types rather than trusting the contract; and
`write_text` truncates before writing, so a concurrent write or a process killed mid-write left
an empty file — costing exactly the fallback this store exists to provide, at exactly the moment
it is needed. Now `strptime` + `except Exception`, and a temp file moved into place with
`os.replace`.

**One finding I could not close, and one I refuted.**

- **Degenerate regressions bypass the beta floor.** A fit with no residual reports a standard
  error of zero, so the interval collapses to a point and *rejects* `BETA_MIN` more confidently
  than any real measurement — a fabricated beta of 0.05 sails past the guard written for exactly
  that. A motionless (halted, forward-filled) series is refused now, and that is the shape which
  occurs in real data. Two synthetic shapes still pass, **measured rather than assumed**: an
  exactly-0.05x construction reports standard error 2.9e-16 and R² exactly 1.0, and a
  constant-return series reports 5.2e-16 and R² −0.0006. Closing those needs a threshold on R² or
  on the standard error, and the eight fixtures — R² 0.028 to 0.691 — say where real data sits
  and nothing about where a cutoff belongs. Recorded in `TODOLIST.md` rather than closed with a
  guessed number.
- **Refuted: that `gjqx=10` plus the same label check would be "equally safe and cheaper".** It
  is not, and the +8.9% is not buying nothing. The real single-tenor page keeps a header listing
  **all eight** tenors while its data rows carry **three** cells, so the header width and the row
  width disagree and the parse correctly refuses it — verified against the recorded payload. The
  review reached the opposite conclusion from stubbed pages whose header matched their data.

**Six of the review's twenty-one mutations survived; all six are now caught** — the staleness
constant (my test derived its inputs from the value it was meant to pin, the same flaw one level
up as the fixture that read `CGB_TENOR`), the sanity band on the stored path, the stored-reading
cache, `BETA_MAX`, and `BETA_MIN`. The last had been caught only by the golden snapshot, and a
golden failure says "something moved", not "the floor moved". The two fair values the whole beta
argument is written around — 74.05 and 97.27 — were asserted nowhere and are pinned now.

---

## 2026-08-19 (e) — the indicators reach the left edge of the chart

Backend **507 → 516**, live tests 18 → 24. Follows directly from (d): daily bars made the
indicators mean days, and cost coverage. This buys the coverage back.

MA50 needs fifty bars and the chart had no history behind its left edge, so on the 6-month chart
the line **only existed for the last 61%** of what you were looking at. `/history` now fetches up
to **50 bars before** the requested window, hands the chart one series, and reports
`warmup_bars` so it opens on the range that was asked for. The lead-in stays scrollable — pan
left and you see the run-up.

**Every indicator now covers 100% of every range that has a lead-in** (AAPL, measured through the
endpoint):

| range | shown | MA50 | SD(20) | RSI(14) | MACD signal |
|---|---|---|---|---|---|
| 1mo | 154 | 68% → **100%** | 88% → 100% | 91% → 100% | 79% → 100% |
| 3mo | 126 | 61% → **100%** | 85% → 100% | 89% → 100% | 74% → 100% |
| 6mo | 125 | 61% → **100%** | 85% → 100% | 89% → 100% | 74% → 100% |
| 1y | 251 | 80% → **100%** | 92% → 100% | 94% → 100% | 87% → 100% |
| 2y | 501 | 90% → **100%** | 96% → 100% | 97% → 100% | 93% → 100% |
| 5y | 262 | 81% → **100%** | 93% → 100% | 95% → 100% | 87% → 100% |

### What it costs

**The wire cost is flat, because the trim happens in the backend.** The source period is 1.5x–9x
larger than the window, but only the last 50 bars of it are sent: **+5.0 to +5.8 KB on every
range**, measured on both markets, and **+0.0 KB** on the three that have no lead-in.

**Cold fetch +0.07 s to +0.45 s** across three runs of both markets, worst case ~+1.2 s on 5y
where the source is `max` at 1wk (2,385 bars fetched to send 50). Repeat views are served by the
15-minute provider cache at **0.1–7 ms**. Run-to-run noise is ±0.3 s — the three lead-in-free
ranges act as the control, and their deltas scatter between −1.34 s and +0.11 s while nothing at
all changed about them.

### Which values move, and which cannot

Measured by reimplementing `indicators.js` exactly and running both series:

- **MA50 and the SD band: byte-identical**, max relative change `8.7e-16` — floating-point noise.
  An SMA is a pure window function, so no previously-drawn point can move.
- **RSI(14) and MACD: they move, and the new values are the correct ones.** Both are recursively
  smoothed, so a longer seed changes them. RSI's difference is **10.0% at the first drawable bar,
  0.53% by bar 50, 0.01% by bar 100** — a half-life of about its own period. The old figure was an
  artefact of where the fetch happened to start; the new one is what any charting package holding
  the same history would draw.
- **Stated because it is readable, not cosmetic:** across twelve ticker/range pairs the change
  flips **0–3 RSI 30/70 side reads and 0–4 MACD histogram bars**, always inside bars 33–78. A
  histogram bar that was red can now be green. It is a correction, not a drift.

### Deliberately not everywhere

`1d`, `5d` and `max` get no lead-in. `max` has no bar before its first. The other two would need a
**4–5x fetch against `1m` and `5m` — the endpoints Yahoo rate-limits hardest** — to buy the last
13% of charts that already carry MA50 across 87% of themselves. Recorded as a parametrized test
so the absence reads as a decision rather than a gap.

### The failure policy, which is why `_lead_in` does not use `_guard`

`_guard` turns any provider exception into a **502**. That is right for bars a chart cannot be
drawn without and wrong for these: a lead-in outage must cost the left edge of an indicator, never
the chart. Same rule as `risk_free_rate`, `fx_rate` and `live_price`. A company listed inside the
window — RIVN's 5y and its max are the same 250 weekly bars — gets a partial lead-in or none, and
the chart behaves exactly as it did before.

### One test failed on its first run, and the code was right

`test_every_lead_in_source_is_a_longer_period_at_the_same_interval` asserted that a source
period's own default interval matched the display one. It does not need to and the code never
claimed it did — `_lead_in` passes the **display** interval explicitly, so `1mo` (served at 1h)
draws its lead-in from `3mo` **at 1h**, not at the 4h that `PERIOD_INTERVALS["3mo"]` names. The
assertion was replaced with the constraint that actually binds: the source period, fetched at the
display interval, must stay inside Yahoo's 60-day and 730-day windows — `2y` at 1h would be legal
to display while its `5y` lead-in returned **zero** bars.

---

## 2026-08-19 (d) — the chart's indicators start meaning what they are named

Backend **503 → 507**, frontend **100 → 101**. No valuation number moves; this is the Tracker
chart only.

`PERIOD_INTERVALS` chose the **finest** interval Yahoo serves for each period, which is how the
one-year chart arrived as **1,740 hourly bars** and the two-year as **3,487**. Finest is the wrong
objective. MA20/MA50, RSI(14) and MACD(12,26,9) are daily-line conventions, and
[indicators.js](frontend/src/indicators.js) counts *bars* — so the 1y chart was drawing a
fourteen-**hour** RSI under the label RSI(14), and an MA50 spanning 7.7 sessions rather than fifty
days.

| period | was | now | bars (AAPL) | MA50 now spans |
|---|---|---|---|---|
| 1d | `1m` | `1m` | 390 | 50 min |
| 5d | `5m` | `5m` | 390 | 4.2 h |
| 1mo | `30m` | **`1h`** | 286 → **154** | 7.7 sessions |
| 3mo | `1h` | **`4h`** | 441 → **126** | **25 sessions** |
| 6mo | `1h` | **`1d`** | 868 → **125** | **50 days** |
| 1y | `1h` | **`1d`** | 1,740 → **251** | **50 days** |
| 2y | `1h` | **`1d`** | 3,487 → **501** | **50 days** |
| 5y | `1d` | **`1wk`** | 1,254 → **262** | 50 weeks |
| max | `1wk` | `1wk` | 2,385 | 50 weeks |

Verified live end to end on AAPL and 0700.HK: every period returns the interval it asks for and
**the daily fallback fires on none of them**.

### Three intervals that were asked for and do not exist

The request was 3h for 3mo, 3d for 2y and 1mo for max. Yahoo's own error names the legal set —
`[1m, 2m, 5m, 15m, 30m, 60m, 90m, 1h, 4h, 1d, 5d, 1wk, 1mo, 3mo]` — and **`3h` and `3d` are not
in it**. `5d` exists but is a *calendar*-day bucket: 2y at `5d` returned 100 bars ending
2026-08-14 against `1wk`'s 105 ending 08-17, so it is a worse weekly bar.

**`max` stays weekly, and this is the finding worth keeping.** Yahoo caps a **monthly** response
at **500 bars**, measured across eight names:

| | max @ `1wk` | max @ `1mo` |
|---|---|---|
| **XOM** | 3,373 bars from **1962-01** | 500 bars from **1985-01** — **23 years dropped** |
| JPM | 2,423 from 1980-03 | 500 from 1985-01 |
| AAPL | 2,385 from 1980-12 | 500 from 1985-01 |
| RIVN | 250 | **58** — MA50 alone consumes fifty of them |

A `max` button that shows less history than the 5y button's interval would contradicts its own
label, and it does so **silently**: 500 bars is a successful response, so the zero-bar fallback in
`history` never fires.

### The cost, stated because it is visible

MA50 needs fifty bars and there is no warm-up history behind the left edge, so coarser bars mean
the line starts later. 6mo goes from **6% to 40%** of the chart without an MA50, and 3mo from 11%
to 40%. That is the correct answer — a 50-day average genuinely does not exist for the first 50
days of a 125-day window — but it is the one part of this that looks worse.

### `4h` needed its own label, because the minutes model would have lied

`windowSpan` converts bars to time through minutes-per-bar and a 6.5 h session. Measured
2026-08-19, Yahoo serves 4h as **exactly two bars a session** — 09:30 and 13:30, 126 bars over 63
trading days, identical on AAPL and 0700.HK. Through the minutes model, MA50 would read
**"30.8 sessions"** against a true **25**: the second bar of a session is nominally four hours and
only ever holds the 2.5 the session has left. The model is ~8% high on `1h` too and is shown
behind a `≈` for exactly that reason — 23% is past what a `≈` can carry, so `4h` counts sessions
directly.

### A false comment, corrected because this change is what made it dangerous

`main._bars_per_day`'s docstring claimed *"the frontend scales indicator windows with this so MA50
keeps meaning 50 days whatever the bar size."* **It does not.** Searching the tree finds
`bars_per_day` in `main.py`, in this file, and in one comment naming the payload shape — **nothing
consumes it**. `PriceChart.jsx` has always said the opposite.

It is corrected rather than deleted because of what it would have cost here: it is precisely the
mitigation someone would assume already exists before changing an interval. It does not, so an
interval change really does change what every indicator measures, and the only defence is the
label. `test_search_and_history.py` repeated the same claim and is corrected too.

### The guard that would have caught `3h` before it was written

An interval Yahoo does not serve is **invisible, not loud**: HTTP 200, zero bars, `history` falls
back to daily, and the chart renders perfectly at a bar size nobody chose.
`test_every_interval_is_one_yahoo_actually_serves` pins the table against Yahoo's published list,
offline, beside the table it guards.

**All four new guards mutation-tested, each caught by exactly one test:** `3mo → 3h`, `2y → 1h`,
`max → 1mo`, and dropping the `4h` session lookup.

---

## 2026-08-19 (c) — Tencent stops being discounted at an American rate

Backend **482 → 503**, live tests 17 → 18. **This one moves a number, deliberately**, and it is
the first change in this sequence that does.

`0700.HK` reports in CNY. CNY is not pegged to anything. Its cash flows were being discounted at
the US 10-year — the defect the previous entry made *visible* as `usd_proxy` without fixing.
`risk_free_rate` now reads China's own curve for CNY, and the pairing is complete: a Chinese
premium against a Chinese rate.

**Measured, and reproducible from a checkout** (`RISK_FREE_RATE` 4.30%, `TEST_CGB_10Y` 1.70%,
CNY default spread 0.60%, CNY/HKD 1.10):

| | risk-free | source | WACC | terminal g | fair value |
|---|---|---|---|---|---|
| before | 4.30% | `usd_proxy` | 10.43% | 2.50% | **469.48** |
| after | 1.10% | `cgb_10y_less_spread` | 7.28% | 1.10% | **611.62** |

**+30.3%**, and the golden moves with it: `0700_HK` `dcf_upside_pct` **47 → 80**, valuation pillar
**62 → 70**, composite **71 → 73**, tier A throughout. **Every other fixture is untouched** —
including `0002_HK`, which reports HKD and still gets the proxy.

Against the 481.40 fixture price the model goes from **−2.5%** — agreeing with the market — to
**+27.1%**. That direction is why this is a correction and not price-tuning: it *breaks* an
existing agreement with the quote rather than manufacturing one.

### Added

- **`_cgb_10y()`** — ChinaBond's official CGB curve, **no API key of any kind**. Same contract as
  `_us_treasury_10y`: one fetch per calendar day, failures never cached.

  **Fetched, never vendored, and that is a licensing decision rather than an engineering one.**
  CCDC asserts *"版权所有 未经允许 请勿转载"* — the restriction is on redistribution, not access,
  so committing their numbers into a public AGPL repo is the act it addresses and calling the
  endpoint is not. This inverts the Damodaran precedent next door, which works precisely because
  Damodaran *publishes* a dated annual snapshot. The CGB curve is published daily.

  The staleness argument agrees independently: a snapshot taken 2023-08-21 would be **85bp wrong
  today**, roughly 12% on a perpetuity terminal value.

- **Two traps the endpoint sets, both handled and both tested.** A range wider than a year
  returns **HTTP 200 with an empty table** rather than an error, and so does a window containing
  no trading days — hence a 20-day window, wide enough to clear a nine-day New Year closure.
  Both parse to `None`, which is why the parse is checked and the status code is not.

- **`sovereign_default_spread`**, and `CNY.default_spread` stops being audit-only. A local
  government yield is not risk-free: China's 10Y contains China's own default risk and the
  country-inclusive ERP contains it again. Subtracted once, **from the yield, never added to the
  premium** — and never from the US 10Y, which is the mature-market base the table is built on.

### Changed

- **`test_a_reconcilable_gap_names_the_assumption_that_closes_it` changed branch, and the change
  is the finding.** On the US proxy the gap shut on the *terminal* rate (−0.78%). Priced off the
  CGB curve no terminal rate inside the model's band reaches it, so `required_terminal_growth` is
  `None` — the documented way of saying exactly that — and the reconciliation falls through to
  the near-term leg at roughly −9.6%. **The verdict is still `reconcilable`**: the platform has
  not started calling the market wrong, it has moved which forecast it disagrees about.

- **Two FX tests now pin terminal growth as well as WACC.** `wacc_override` used to isolate the
  currency comparison because both variants shared one risk-free rate. They no longer do, and the
  rate drives `min(TERMINAL_GROWTH, rf)` — which `wacc_override` does not reach.

- **The offline pin returns a rate, not `None`.** `None` would have been quieter: every currency
  would degrade to the proxy and no golden would move. That is exactly why it is wrong — the
  goldens would pin the ChinaBond-is-down path while production ran the other one.

### Verification

**"13 of 13 mutations caught" was true of my 13 and worthless as a claim.** An independent review
wrote **40** and **20 survived** — the number of mutations you write is a measure of your
imagination, not of your coverage, and mine had run out exactly where the code was least
familiar. Two of the survivors were defects that produce a confidently wrong number:

- **A lowercase `financialCurrency` half-resolved.** `risk_free_rate` case-folded while
  `sovereign_default_spread` and `equity_risk_premium_for` match exactly, so `"cny"` took the CGB
  branch, missed the spread lookup, and fell to the mature-market premium — China's **raw** yield
  against a no-country ERP, still labelled `cgb_10y_less_spread`, and styled as *sourced* by the
  new UI tag. That is precisely the two-countries defect this change exists to remove,
  reintroduced by a convenience, and it was **worse than before**: lowercase used to say
  `usd_proxy`. All three consumers now match exactly.

- **The netted rate could go negative.** `_cgb_10y`'s `0 < rate < 0.25` band guards the
  *published* yield; the spread comes off afterwards, unchecked. A CGB print below 0.60% nets to
  zero or less, and `min(TERMINAL_GROWTH, rf)` then asserts perpetual **shrinkage** for a going
  concern — negative terminal-growth column headers and all, with no error and no flag. It needs
  a 109bp rally from today's 1.6864%, or one Damodaran refresh that raises the spread. The band
  is now re-applied after the subtraction.

Also fixed from that review: a **frozen upstream table** was indistinguishable from a current one
(rows well-formed, yield plausible, years old) — bounded now at `CGB_MAX_STALE_DAYS = 14`; the
`len(cells) == 3` guard, which is the only thing stopping an all-tenor row being read as the
**3-month** yield, was load-bearing and untested; and "a failure is never cached" was asserted in
two docstrings and pinned by nothing. **All ten of the review's material survivors are now caught.**

A hard probe confirms the offline suite **never reaches ChinaBond**: making `urlopen` raise on
entry leaves all 503 tests passing. The probe is on the *socket*, not on `_cgb_10y` — an earlier
version raised inside the function, which stopped meaning anything once six tests began calling
it deliberately with the transport stubbed. Only a real socket call is a leak.

**One transient miss was observed and is worth recording rather than smoothing over.** The live
contract test failed once during a full `-m network` run and passed on retry; 8 rapid uncached
calls immediately after all succeeded in 1.67-3.80 s, so ChinaBond is not throttling and the
cause is unidentified. It matters little because failures are **not cached** — a miss degrades
one request to the USD proxy, the next retries, and the source label says which happened. It
would matter a great deal if failures were sticky, since the two rates are 30% of Tencent's fair
value apart.

Backend **467 → 482**. **No number moved, and this is measured rather than argued** — with its
scope stated, because the first two drafts of this sentence overstated it. Dumping
`dcf_valuation` for the seven pre-existing fixtures at this commit and at its parent
(`0349b1b`), across three rate scenarios — a live 4.30%, a live 5.12%, and an unreachable feed —
**every number, every assumption and every sensitivity cell is unchanged, and the payload gains
exactly one key: `risk_free_source`.**

That is *not* "byte-identical", which is what this entry and the commit message both first
claimed. The dumps differ by precisely that key and match only once it is removed — which the
comparison script did silently, so the overstatement survived its own evidence.

Two further limits. **Five of the seven produce a payload at all**: `JPM` and `RIVN` return a
one-key `error`, having no positive free cash flow, so they are unchanged trivially. And the
unreachable run *coincides numerically* with the 4.30% one, because `RISK_FREE_RATE` — the
fallback — is 0.043; three code paths, two distinct numbers. What keeps the comparison from
being vacuous is the 5.12% run, which moves AAPL **140.00 → 125.01**: the harness can
demonstrably see a difference when there is one.

The defect was an asymmetry nobody had to introduce, because only one half was ever migrated.
`equity_risk_premium_for` has read `financialCurrency` since the Damodaran snapshot landed, so
CLP Holdings was priced off **Hong Kong's 5.01% equity risk premium** — and a **United States**
risk-free rate. That pairing is not a rate in any market. It was invisible because both halves
resolve to plausible-looking numbers.

### Added

- **`0002.HK` (CLP Holdings) as an eighth fixture** — the only one that both reports in HKD and
  is eligible for a DCF, and the only one covering the `utilities` classification.

  **The plan this came from named `0016.HK` or `2388.HK`, and both are unusable.** `classify`
  routes `sector == "real estate"` to `real_estate_reit` and `"bank" in industry` to
  `financials_bank`, and `dcf_applies` is `False` for both — a fixture that cannot run the model
  cannot exercise the rate the model discounts at. `0066.HK` (MTR) fails differently: `railroad`
  matches `LOGISTICS_INDUSTRY_HINTS`, and its free cash flow is **-7.72bn**, so its DCF errors.

  It arrives with more protection than expected. Only **three** goldens police the risk-free
  rate at all — `XOM`, `0700_HK` and now `0002_HK`. `JPM`, `O` and `RIVN` have no
  `dcf_upside_pct`, and **`AAPL` and `MSFT` sit clamped at 0**, so a rise in the rate cannot move
  a score already at the floor. The HKD case would otherwise have been the fixture set's
  thinnest-covered path, not its best.

- **`capture_fixtures.py --only TICKER`.** Adding a fixture had no safe path: both loops walk
  all of `TICKERS`, so capturing an eighth name would have refetched the seven the valuation
  tests are calibrated against and moved every golden with them. All 16 pre-existing files were
  checksummed before and after and are unchanged.

- **`risk_free_source` in `dcf["assumptions"]`** — `us_treasury_10y`, `platform_default`, or
  `usd_proxy`. It sits beside `equity_risk_premium_market`, so a reader can see the two halves
  of CAPM name different countries. **The deliverable is the label, not a number.**

### Changed

- **`risk_free_rate(fallback)` → `risk_free_rate(fallback, currency=None) -> (rate, source)`,**
  keyed on `financialCurrency` for the same reason `equity_risk_premium_for` is: a discount rate
  matches the currency of the cash flows, not of the shares. The fetch moved to
  `_us_treasury_10y()`.

- **The offline pin now patches the fetch, not the function.** `conftest.pinned_risk_free_rate`
  replaces `data_provider._us_treasury_10y`, so the currency branch executes for real in **150 of
  the 482** tests — counted, not estimated, by instrumenting the branch and recording
  `PYTEST_CURRENT_TEST`. Patching `risk_free_rate` itself is exactly the trap
  [currency-consistent-discounting.md](docs/currency-consistent-discounting.md) predicted before
  the branch existed — it would satisfy every caller while guaranteeing no test ever ran the new
  code, and the suite would stay green whether it worked or not. **The comparison is 150 against
  0**, not against 482: the autouse fixture *applies* to every test, but only those reaching
  `_wacc` execute the branch. This entry and the commit message both said "all 482", which was
  the fixture's reach mistaken for the branch's.

- **39 per-test monkeypatches deleted**, all identical and all redundant with that autouse
  fixture. Proven by deletion, then confirmed load-bearing from the other side: mutating the
  autouse pin to `0.1234` fails 10 tests. `test_a_low_rate_regime_pulls_the_terminal_rate_down`
  lost its second patch too — the fixture reads `fm.RISK_FREE_RATE` when called, so moving the
  constant already moves the pinned rate.

### Fixed after an independent review of this change

Ten mutations, ten caught — **on the currency logic this change wrote**, which is the honest
scope of that claim. Three further mutations *inside* `_us_treasury_10y` all survive: removing
the day-cache read, never populating the cache, and dropping the `0 < rate < 0.25` sanity band.
All three survive at the parent commit too, verified by running them there, so this change
inherited the gap rather than opening it — the fetch body has never been exercised offline,
because the pin has always replaced it. Recorded in `TODOLIST.md`.

What the review found was almost entirely in the **prose**, which is where this change was
weakest:

- **`PROVENANCE.md` claimed "484 KB across 18 files".** The real figure is **421 KiB** — 484 was
  `du -sk`, which reports disk blocks, not bytes. The pre-existing "424 KB across 16" was already
  wrong the same way, and the edit propagated it rather than measuring. It also said "477-test
  suite" while README and CHANGELOG said 482, and "no `null` at all" where the truth is no null
  among the 51 `info` keys — the statements carry 202, as every fixture's do.
- **`test_only_the_reit_moved` covered 7 of 8 fixtures while its docstring said "every other
  fixture".** It hand-writes its list where `test_scoring` and `test_fixtures` parametrize over
  `sorted(FIXTURES)` and picked the new name up for free. Now asserts
  `set(expected) == set(FIXTURES)`, so the list cannot fall behind again.
- **`.upper()` on vendor data was a new crash surface.** `risk_free_rate(0.043, 3.14)` raised
  `AttributeError` inside `_wacc`; `equity_risk_premium_for` degrades on the same input. Coerced
  with `str()` so the two halves are equally survivable.
- **A docstring over-claimed.** It said this reads "the same input and for the same reason" as
  `equity_risk_premium_for`. Same *field*, not same normalisation: this case-folds and the
  premium half looks up exactly, so a lowercase `"hkd"` would report `usd_proxy` here and
  `mature_market` there, naming no country. Unreachable — every vendor code is uppercase — and
  documented rather than fixed, since folding both means changing the premium half.
- **`comps.py:145` cited a rule that had moved.** It pointed at `risk_free_rate` for the
  don't-cache-failures rule, which now lives in `_us_treasury_10y`.
- **`README.md` said "nine symbols"** where `bars/` now holds ten.

### Not done, deliberately

- **The cache was not re-keyed to `(currency, date)`,** which the plan specified. Every currency
  resolves to the same US 10-year today, so a currency-keyed cache would hold duplicate entries
  of one value. It becomes right when a second source exists, which is 5c.

- **CNY is still discounted at a US rate.** 5b makes that visible in `assumptions` instead of
  buried in a code comment; it does not fix it. Segment B — **30 of the 48 HK large caps that
  resolved**, including `0700.HK` — needs a China 10-year and remains the largest known
  valuation defect here. *(A draft of this entry wrote "61%", which is the exact framing
  [data-sources-review.md](docs/data-sources-review.md) already records as wrong: 49 were
  queried, 48 resolved, and the percentages sum to 98% leaving the 49th unexplained. Counts,
  not percentages.)*

- **HKMA is still not wired.** 5c stays blocked on reachability: `502` on 2026-08-14, and
  `http_code=000` after 25s on 2026-08-18 while the same host answered `404` in 1.2s.

---

## 2026-08-19 — peer discovery stops needing a credential

Backend **452 → 467**, frontend 100 unchanged. No model output moved, and the argument for that is
**not** the golden-score snapshots: `conftest.no_live_screener` stubs the new tier to `[]` for
every test in the suite, so those snapshots are blind to this change by construction and could
not have failed. The real argument is the fixtures themselves — five of the seven are in the curated map, and the
two that are not (`O`, `RIVN`) both report a beta inside the credibility band, so
`main._peer_beta_inputs` returns `None` and never asks for peers at all.

### Added

- **A third peer tier that needs no API key.** `suggest_peers` becomes
  `curated → FMP → yfinance screener → []`. The gap it closes is larger than "peer quality":
  FMP is the only credential this platform reads, so on any install without one — which is
  every clone of this repo — a ticker outside the 23 curated names got **no peers at all**. Not
  a thinner comps table: no peer medians, no "Peer multiples" bar on the football field, and
  `triangulate` left with one method, at which point it declines to report an overlap or a
  conviction. For a REIT or a bank, whose DCF is refused by design, that was the whole
  valuation.

  Measured on a keyless install through the real pipeline, `O` fixture: `peers_used` **0 → 4**,
  implied values **0 → 5**, and a peer bar at **35.66–91.14** where there had been none.
  Across 18 non-curated names in both regions †, peers for **18 of 18** and a full four for 16;
  the short ones are thin industries, not failures (`0388.HK` returns one HK peer).

  **Ordered below FMP deliberately.** It can only fill a gap that is currently empty, so
  nothing changes for anyone holding a key — which is what made it shippable without first
  re-measuring FMP across a panel.

- **An industry-keyed screen cache.** `_screened_industry` caches on `(region, industry)`, not
  on the ticker, so one screen serves every name in an industry — `score_batch` fans a watchlist
  across a thread pool, and a ticker-keyed cache would have issued fifty concurrent
  unauthenticated screens for fifty REITs. The first revision did exactly that while its
  docstring claimed the opposite.

- **`conftest.no_live_screener`,** an `autouse` fixture stubbing the tier, in the same commit
  that created the hazard. It stubs the whole function rather than `yf.screen`, because the
  target's own snapshot is fetched first and patching only the screen call would still leak.

- **A live contract test** under `-m network`, for the same reason the rest of that file
  exists: the em-dash industry spelling and the OTC venue names are undocumented Yahoo
  taxonomy with no API contract.

### Fixed

- **An OTC filter that caught one of four tiers.** The first implementation filtered
  `exchange == "PNK"` and passed its own tests. Live, it returned `WMMVF` **and** `WMMVY` — one
  company, Walmart de México — as two of Costco's four peers, and `CMPGY`+`CMPGF` as two of
  Starbucks'. Measured 2026-08-19 over 36 screens — 18 industries x 2 regions, 1,162 rows †:
  **PNK 412, OQX 23, OID 9, OQB 3** — 35 leaked rows of 447 OTC rows. All four share the
  `fullExchangeName` prefix `"OTC Markets "` and nothing else, and that field was present on
  every one of the 1,162 rows, so the filter now matches the name rather than the code. After
  the fix Costco screens to WMT, TGT, DG, DLTR and Starbucks to MCD, CMG, YUM, QSR.

  **This is the entry's real content.** The mutation tests passed, the unit tests passed, ruff
  passed, and the defect was visible only by running the thing against the live source and
  reading the names out loud. The `PNK` code came from a measurement of six rows on one
  industry; the correction came from 1,162 rows across thirty-six screens.

  The same lesson landed twice. A first mutation set of eight all passed; three more were then
  added and **all three survived**, the worst being `sortAsc=False` → `True` — "the four largest
  names in the industry" becoming "the four smallest micro-caps", green across all 467 tests,
  because the test fixture captured `yf.screen`'s kwargs and threw them away. Final tally: **13
  mutations, 13 caught.** A mutation set that only mutates what you thought to test measures the
  suite's self-consistency, not its coverage.

- **Two overstatements from 2026-08-18,** both in claims this change made load-bearing.
  `data_provider.get_peer_snapshot`'s comment said matching the industry spellings "needs a
  mapping, not a character replace" — measured now, a plain replace round-trips **all 145**
  industries. The mapping is still the right implementation, for a reason the comment did not
  give: an industry the pinned build does not know misses the lookup and yields no peers, where
  a replace emits a rejected spelling that looks identical to an empty screen. And `SPG-PJ`
  reports `marketCap: None`, not `0` as recorded — a truthiness test covers both, the equality
  test as written would not have.

### Found, not fixed

- **Two tests in the "offline" suite make live network calls,** and have since before this
  change — the same two fail identically at `bc597ff`. Both reach `main.comps_endpoint`, whose
  `_fundamentals` → `with_fresh_price` → `live_price` path calls `yf.Ticker`. `wired_endpoint`
  patches the fundamentals, the peer betas and the snapshots, but not the price refresh.
  Logged in `TODOLIST.md` rather than repaired here, because it is not this change's mess.

  Found with a throwaway pytest plugin replacing `yfinance.screen`/`Ticker`/`download` with
  functions raising a **`BaseException` subclass**. That detail is the finding: with an
  ordinary `Exception` — which is what a real outage looks like — the suite still reports
  **467 passed**, because every one of these call sites swallows `Exception` by design. So it
  is hidden vendor coupling and wasted latency, **not** a red-CI risk, and it is visible only
  to a probe built to escape the swallowing.

### Not done, deliberately

- **Reordering FMP below the screener.** The screener won on every name where the two
  disagreed and a human can judge — `RIVN` (TSLA, TM, GM, RACE against Honda, Magna, **Best
  Buy**, Genuine Parts), `SBUX` (MCD, CMG, YUM, QSR against Airbnb, Marriott, MercadoLibre,
  Royal Caribbean), `ABNB`, `CAT`, `LMT` † — and the two agreed exactly on 1 of 18. Judging
  peer sets by eye is not a measurement, and reversing the order would change the answer for
  key-holders, which ordering it below specifically avoided. It waits on a scored metric.

---

## 2026-08-18 (b) — the corrections needed more correcting than the text did

Backend **450 → 452**, frontend 100 unchanged. No model output moved — the golden-score
snapshots cover every fixture and would have failed.

Two pieces of work: a pass over the data-source record, and one small provider change. The
record pass went through **five review rounds and produced 69 corrections**, and the shape of
that number is the finding. Round 1 found 6, round 2 found 7 more, round 3 found 5, round 4
found 22, round 5 found 29. **Four of round 3's defects were introduced by round 2's fixes**,
and several of round 5's by round 4's. Writing a correction is not safer than writing the
original claim, and this entry exists partly so that is on the record rather than merely
learned.

### Added

- **`sector` and `industry` on `get_peer_snapshot`.** Both ride free on the `info` call the
  method already makes — the same justification already written into that function for
  `currency`, `beta` and `total_debt`. **Nothing reads them yet**: the peer-discovery tier that
  will is not written, and the test says so rather than implying a consumer exists.

  The API payload does grow, because `comps_analysis` appends whole snapshots. Verified
  harmless: the comps table in `ScorecardTab.jsx` has hard-coded columns, and the three
  `Object.entries` call sites in the frontend are on `card.pillars` and `data.metrics`, never
  on a peer row.

- **A snapshot contract test, in the file that exists for this failure mode.**
  `test_fixtures.py`'s own docstring records `regularMarketTime` being added to `info` and
  *"nothing failed… the drift was found by auditing the file, not by running it."* A dropped
  `industry` would degrade a screen to "no peers found" — indistinguishable from a genuinely
  empty screen.

  **A key-set assertion alone is not enough, and this is the interesting part.** Every field is
  `info.get(...)`, so `set(snap) == PEER_SNAPSHOT_KEYS` passes even against `info = {}` — all 17
  keys present, holding `None`. The stub is therefore complete and the test also asserts no
  value came back `None`, which is what actually catches a mistyped Yahoo key.

  Proven by mutation: `trailingPE → trailingPe` inside `get_peer_snapshot` fails it. **The first
  attempt at that mutation passed**, because `pe_trailing` appears in `get_quote` too and the
  replacement hit that copy instead — a mutation nobody checked the landing site of is not
  evidence, only a green run wearing its clothes.

  `name`'s fallback to `shortName` gets its own test: it is the branch the fixtures never
  exercise, so it is the one that can rot unnoticed.

- **A provenance convention — `†` marks a figure that needed a network call or a credential**
  and cannot be reproduced from a checkout. Defined in `TODOLIST.md` and
  `docs/data-sources-review.md`.

  It is a **reproducibility** marker, not a confidence one. A live measurement is often the
  better evidence; what `†` warns is that such a figure goes stale with nothing here failing.
  FMP's UPS peers already did, between 2026-08-14 and 2026-08-18, while the conclusion drawn
  from them held.

### Changed

- **README test counts** 450 → 452 and 466 → 468 collected.

- **`docs/data-sources-review.md` §5 and §7 substantially rewritten**, and a
  `Peer classification is free` subsection added recording that yfinance's screener filters on
  `sector`/`industry` with no key. `docs/financial-models-reference.md:922` had listed that
  endpoint with yfinance in the free-provider column all along — it was never measured and
  never carried into a peer-discovery decision, and `README.md:464` warns that column predates
  the 2026-08-02 measurements.

- **`ARCHITECTURE-REVIEW-VERIFIED.md` retired.** Five items existed nowhere else and were
  migrated into `TODOLIST.md`: CSS Modules, the `useResource` hook, `Protocol`/`TypedDict`,
  parameterising `risk_free_rate`/`fx_rate`, and the leave-alone guidance on the backend DAG and
  comment density. `#7` and `#8` needed no migration — already published here. **Three of its
  figures were wrong when written rather than drifted**, verified by re-running the analysis at
  the commit it was written against.

### Fixed

- **"FMP's free plan is US-only" is false**, and contradicted this repo's own README.
  `equity.compare.peers` is a free-tier endpoint and covers HK. The real reason is stronger —
  FMP free returns `402` on all fundamentals endpoints — and is now stated as the **inference**
  it is, since no FMP fundamentals call against a `.HK` symbol is recorded anywhere here.

- **The HKMA entry named an endpoint that cannot supply a ten-year.** Exchange Fund Bills &
  Notes stops at 2 years; issuance above that ceased in 2015, with longer tenors in the
  Government Bond Programme series. It also paired HKD against a CNY problem, and said "twelve
  days apart" of an interval that is four.

- **`data-sources-review.md` pointed at §6 for the risk-free gating.** §6 is the beta section;
  it has always been §7. And §7 still carried `624.90 → 1,225.93 "roughly doubling"`, the
  spot-versus-forward worry **inverted and discharged on 2026-08-17**, and a gate that the very
  document discharging it had satisfied.

- **`financial_models.py` asserted both retracted claims** inside the comment block `TODOLIST`
  tells refactorers to preserve as the audit trail. The measured rows now appear together,
  because **`+50.5%` is the −260bp row** and pairing it with −320bp — as a first correction did —
  mismatches them. The −320bp row is `1,043.30`, `+53.2%`; the 1.8% between them is what netting
  the CNY default spread is worth.

- **A false positive in the provenance convention, on the day it was added.** The screener's
  em-dash labels were marked as unverifiable-from-here. They are a literal dict in the pinned
  `yfinance/const.py`, and `EquityQuery('eq', ['industry', 'REIT - Retail'])` raises with the
  network unplugged — one of the most reproducible claims in the changeset, asserted as the
  least.

- **`0005.HK` and `0941.HK` are not HKD-reporting** — HSBC reports USD, China Mobile CNY. Both
  were offered as the case HKMA could settle. Checking properly found something larger: **none
  of the six HK names in `PEER_SUGGESTIONS` reports in HKD**, though across 48 resolved HK large
  caps the split is 30 CNY / 14 HKD / 4 USD, so the segment is real and the curated six are
  simply unrepresentative of it.

- **A migrated entry violated the reopening-condition criterion added in the same commit** —
  "the FX pin producing a wrong test" is reconsidering an item on its own merits, which the new
  rule explicitly excludes.

### Not done, deliberately

- **The CNY risk-free rate**, still the largest known valuation defect. Converting CNY cash
  flows to HKD does not help: it needs CNY/HKD **forward rates**, one per projection year, while
  discounting in the cash-flow currency and translating the result at spot is algebraically
  identical and needs no forward curve. It needs a China 10Y, which HKMA does not publish.

- **Wiring HKMA.** Blocked on reachability — `502` on 2026-08-14, `http_code=000` after 25 s on
  2026-08-18 while the host itself answered `404` in 1.2 s. Two observations from one machine,
  neither distinguishing a broken endpoint from a filtered route.

---

## 2026-08-18 — guards where there were none, and four claims that did not survive checking

Backend **423 → 450**, frontend **54 → 100**. No model output moved: the full dump for all
seven fixtures across ten surfaces — DCF, analysis, scorecard, forensics, ratios, price
reconciliation, three bisection solves, football field — is byte-identical to 8c5d467, same
SHA-256. That harness was built for one refactor and then reused for every other.

The theme is unflattering and worth stating plainly: most of the day went on discovering
that things this repo asserted about itself were not true. One of those assertions was
written this morning, by this session.

### Added

- **A conformance test tying the fixtures to the provider contract**
  ([backend/tests/test_fixtures.py](backend/tests/test_fixtures.py)). `get_fundamentals`
  whitelists 51 `info` keys; every committed fixture carried 49. `regularMarketTime` and
  `exchangeDataDelayedBy` were added on 2026-08-14 and the fixtures, captured 2026-08-10,
  were never updated. Nothing failed, because a fixture missing a key and a vendor that did
  not report one are indistinguishable to `info.get`. The whitelist moved to
  `data_provider.INFO_KEYS` so a test can import it; the guard was confirmed to fail on the
  real drift before the fixtures were repaired, and again afterwards against a synthetic
  52nd key. The two keys were added as `null` rather than recaptured — recapturing moves
  every pinned figure and golden score, which is a deliberate operation, not a side effect
  of fixing a key set.

- **A schema migration path in [backend/store.py](backend/store.py)**, added while the list
  is still empty. `_SCHEMA` is built from `CREATE TABLE IF NOT EXISTS`, which does nothing
  to a database that already has the table — verified: running it with an extra column
  leaves the table unchanged and raises nothing. So a column added there reaches a fresh
  clone and silently skips every database in use. `init()` now applies unrun entries gated
  on `user_version`. Exercised against a copy of the working database with the migration
  TODOLIST already has queued: **52 rows → 52 rows, v0 → v2, 17 → 19 columns**, restart
  idempotent. `score_history` cannot be backfilled, so losing it does not cost 52 rows — it
  restarts the two-quarter clock the calibration study is waiting on.

- **Six tests of the projection arithmetic itself.** `project`/`enterprise_value` were
  closures inside `dcf_valuation`; ~70 tests reached that loop and every one did so by
  running a whole valuation over a fixture, which pins the answer for seven companies and
  the arithmetic for none. Now module-level `_project`/`_enterprise_value`, bound with
  `functools.partial`. The tests assert the identities directly: zero growth reduces to the
  closed-form perpetuity, and the base override is **homogeneous of degree one** — the
  property `dcf_valuation` already relies on when pricing the normalised base year, and
  which nothing tested. Breaking the terminal discount exponent shows the difference: the
  old suite reports two golden-score failures and a *currency* test, three symptoms none of
  which is at the bug; the new test reports the identity.

- **Frontend tests, from zero components to three.** Two pure suites first
  (`format.test.js`, `charttime.test.js`, 25 tests, no new dependencies), then jsdom.
  **One devDependency, not three** — React 19 exports `act`, so
  [frontend/src/test-utils.js](frontend/src/test-utils.js) is 30 lines of `createRoot` +
  `act` and `@testing-library/react` was never needed. **No config change either**: the
  default `node` environment stays for the pure suites and component files opt in with a
  `@vitest-environment jsdom` docblock.

  `PortfolioTab` went first despite being the most expensive to mock, because
  `backend/tests/test_portfolio.py` already pins the producer side of a **shipped crash** —
  a zero cost basis yields a real `unrealized_pnl` beside a null `unrealized_pnl_pct`, the
  component read the percentage off the absolute figure's guard, and the `TypeError` landed
  inside render, so the ErrorBoundary took the edit form down with the table. Nothing pinned
  the consumer, which is the half that threw. Restoring the unguarded expression now
  reproduces `TypeError: Cannot read properties of null (reading 'toFixed')` exactly.

- **Eight tests over the chart/drawings boundary**
  ([frontend/src/components/PriceChart.test.jsx](frontend/src/components/PriceChart.test.jsx)),
  written *before* any refactor of it. `lightweight-charts` is mocked wholesale, and that is
  a finding rather than a shortcut: rendering it under jsdom fails with eight errors —
  `ResizeObserver`, a canvas 2D context, a `devicePixelRatio` observable — ending in
  `Error: Value is null` inside `PriceAxisWidget._internal_optimalWidth`. The mock still
  reaches both hard edges: the primitive handoff and the pan/zoom handshake. Dropping the
  `toChartTime` shift fails by exactly 28,800 seconds, the eight hours a stored line would
  walk per round trip.

- **The football field now states the peer bar's equity basis**, where a DCF bar is drawn
  beside it. See *Fixed* below for why that is a disclosure and not a correction.

### Changed

- **[backend/statements.py](backend/statements.py) extracted from `financial_models.py`**,
  1612 → 1390 lines. The new module imports nothing but `__future__`. The reason is
  direction, not size: `scoring.py` reached through the valuation module for eleven private
  names, `main.py` for one, and `sector_weights.py`'s docstring cited a twelfth. A valuation
  module is not where you look for "read net income", and a private name three modules
  depend on is public API in disguise. Measured by AST, those eight functions reference
  nothing outside themselves but their own two constants — nothing else in the file is that
  self-contained. The jurisdiction and cost-of-capital groups deliberately stayed: moving
  them would relocate the module attributes `conftest.py` patches, the offline suite would
  start hitting the live Fed and FX feeds, and every golden would drift with the market.

- **`ForensicPanel` moved to module scope in `ScorecardTab.jsx`** — a pure relocation, 61
  lines out and 61 in. Declared inside its parent's body it was a new function identity on
  every render, so React unmounted and rebuilt the subtree rather than diffing it, on every
  keystroke in the peer box and every streamed narrative token. Nothing user-visible broke
  — no state, no effects, nothing focusable — which is exactly why it survived unnoticed.

### Fixed

Four claims this repository made about itself, none of which held.

- **`comps.ev_implied` was never the defect TODOLIST said it was.** The entry was right that
  the DCF bar and the peer bar convert enterprise value to equity differently, and wrong
  that matching them was the fix. The vendor does not deduct non-operating assets — AAPL
  carries **77.7bn** of them while its reported enterprise value sits **127k** from
  `market cap + debt − cash` — so adding `marked_securities` to the peer bridge
  double-counts: a peer's market cap already prices its own into the median multiple. On
  0700.HK that term alone is **+77.65 per share on a 481 price, 16.1%**, and it would have
  shipped described as a correction.

- **Then the retraction of that fix over-claimed in turn, and it reached users.** The first
  version asserted the vendor's EV is *exactly* `market cap + debt − cash`, proved by
  `(EV − net debt) / shares` reproducing the traded price to the cent on AAPL and MSFT. All
  three parts fail. The identity misses by **4.28% on JPM** and **2.31% on O**. AAPL and
  MSFT are precisely the two fixtures carrying zero minority interest and zero preferred —
  the only two where the competing formulas are the same arithmetic — so the test could not
  discriminate. And `(EV − net debt) / shares` reduces to `market cap / shares`, which *is*
  the price by construction, so the measurement could not have failed. JPM's 21.04bn
  residual sits within 5% of its 20.05bn of preferred, pointing the other way. The decision
  stands on the term that dominates; the claim that every term was proven does not.

- **Two TODOLIST entries would have caused wrong work.** *A cyclical is still valued off one
  year* said the headline swap was "a display change almost entirely" because
  `dcf_upside_pct` clips at −40, moving XOM's metric 0 → 9 and leaving the composite at
  70/A. Measured today the DCF is **157.30 (+3.7%)**, the metric scores **55**, on a
  normalised base **91**, and the composite is **74** — a substantive scoring change, not a
  display one. Its `_clamped_mid` bullet was false too: `comps._dcf_band` *unions* the
  normalised figure into the band. The stale band figures also sat in a source comment,
  refreshed to 157.30 → 221.14, 269.64 → 347.53, 469.48 → 448.17, with every direction
  unchanged. *Beta re-levering has never been audited on a net-cash company* is closed: MSFT
  and AAPL are net **debt** on the fixtures, `_debt_to_equity` returns `max(debt, 0.0)` so it
  cannot see a net position, and every fixture resolves beta as `computed`, so the branch is
  unreachable.

- **Three smaller factual corrections.** `score_history` was said to be "discontinuous at
  2026-08-10" — it holds two `pre_profit_growth` rows, both after that date. The FCFF
  add-back was said to fire on XOM alone — **RIVN fires it too** (175,380,000) *and* earns
  293,000,000 of interest income, so the condition treated as future is already met; what
  keeps it dormant is RIVN's negative FCF, which the entry never mentioned. And the
  historical-news entry ended "decide whether you want that before it gets built" — it was
  built, and needed three new marker categories rather than the one predicted.

- `PROVENANCE.md` claimed a "47-key `info` dict", matching neither the code's 51 nor the
  fixtures' 49.

### Not done, deliberately

- **The `useDrawings` extraction from `PriceChart.jsx`.** Measured rather than assumed: ~152
  lines relocate but ~21–27 must be newly written, so the file set grows **+16 to +30 lines**;
  the interface is **15 identifiers wide** (4 in, 11 out), three of them mutable refs. The
  primitive must be constructed in the chart effect because `attachPrimitive` needs the
  series object, so no option is simultaneously a pure relocation, free of ownerless refs,
  and behaviour-preserving. The boundary tests shipped anyway — they were the point.

- **Splitting the two large tab components into per-tab folders.** It would produce nine
  files, ~1,098 relocated lines, 21 new imports and a net **+19 lines**, and its stated
  justification — enabling isolated unit tests — does not hold: `test-utils.js` imports by
  module specifier and does not care where a component lives. Isolation comes from adding
  `export` to a declaration in place. The one component that *structurally* could not be
  exported was `ForensicPanel`, and lifting it needed no folders.

- **Giving `comps.ev_implied` the DCF's bridge**, for the reason above. The theoretically
  clean alternative — recomputing *peer* enterprise values on the fuller bridge so both
  sides move together — needs peer balance sheets. `get_peer_snapshot` fetches `info` only,
  so that is roughly four times the request weight per peer for a cosmetic gain.

---

## 2026-08-17 (f) — a dispersion band, and two indicators tested rather than argued

A review of which technical indicators are worth adding. Frontend **46 → 54 passing**,
backend 423 unchanged — no backend code was touched. The decisions were made by running
tests on real data rather than by weighing opinions, and two of the three candidates were
rejected by their own measurements.

### Added

- **A ±2 SD dispersion band on the price chart**, off by default, centred on the MA20
  already drawn. It fills the one real gap: price, MAs, RSI, MACD and volume all describe
  level or momentum, and nothing answered "is today's move large for this name lately?".

  **Deliberately not called Bollinger Bands.** `%B`, the signal usually read off them, is
  an exact affine transform of a z-score — `%B = 0.5 + z/2k` — which the suite pins to ten
  decimal places, so a band tag carries nothing beyond "price is *z* standard deviations
  from its own recent mean". The plain name describes the lines; the eponymous one imports
  a trading claim. Nothing here needs validating against forward returns because nothing is
  asserted — the same reasoning that let the beta confidence interval ship.

  Two measured facts sit on the tooltip so it is not read as a signal: **88.5%** of closes
  fall inside (12,461 daily bars, ten names — not the 95.4% a normal distribution implies,
  because σ is estimated in-sample from the very window containing the price), so tags run
  at about **28 a year**.

  Not sent to the AI, and structurally so: the band is computed in the browser and never
  reaches the backend, and the AI context carries only `user_chart_drawings` plus model
  outputs. No indicator of any kind crosses that boundary today.

  Methodology, each decided by measurement rather than preference: period 20 so the centre
  coincides exactly with the MA20 already on the chart; the **population** divisor (÷n) to
  match charting convention, the sample form being 2.60% wider and lifting containment to
  ~90.0%; emission from bar `period-1` so it aligns with `smaSeries` bar-for-bar, which a
  test asserts; and a two-pass variance, taken because it is free rather than because it
  was needed — the one-pass form was measured at a maximum relative error of **1.5e-12**
  even at BRK.A price levels.

### Fixed

- **The README described indicator windows that no longer exist.** It said windows were
  measured in trading days, so MA50 meant 50 days on every period. `09ee627` (2026-08-13)
  changed them to count bars — because a 50-day average does not exist inside a one-day
  chart at any bar size, so MA, RSI and MACD simply vanished on the short periods — and
  the README was never updated. It now describes what ships, including why the trading-day
  scheme was abandoned and how the ambiguity is paid for in the UI instead.

- **A z-score ceiling stated the wrong way round.** For a window of *n* points the maximum
  distance any close can sit from its own mean is `sqrt(n-1)` under the population divisor
  and `(n-1)/sqrt(n)` under the sample one. The first draft had them swapped, quoting 4.25
  where the population form gives **4.3589** at n=20. Caught by the test, not by review,
  and only because that test derives the bound from the most extreme window possible
  instead of asserting a remembered formula — the largest deviation ever observed in the
  measured set was 4.00, which sits below both values and could never have distinguished
  them.

### Not done, deliberately

- **Fibonacci retracement — tested and rejected on this repo's own data.** Ten names, five
  years of daily OHLCV, 12,461 bars. For each ZigZag threshold, a permutation test asked
  whether the Fibonacci level set captures more retracement terminations than a random
  level set of the same size:

  | ZigZag | retracements | Fib captures | random | z | p |
  |---|---|---|---|---|---|
  | 5% | 1,737 | 244 (14.0%) | 229.9 ± 52.9 | +0.27 | 0.415 |
  | 8% | 663 | 100 (15.1%) | 89.4 ± 20.5 | +0.52 | 0.326 |
  | 10% | 364 | 58 (15.9%) | 48.9 ± 11.3 | +0.81 | 0.226 |

  Not significant at any threshold, and the test was **biased in Fibonacci's favour** —
  the random levels were drawn from [0.15, 0.85], which includes a near-empty region the
  Fibonacci ratios avoid. Terminations are near-flat from 0.4 to 1.0. This matches the
  published direct test (Batchelor & Ramyar on the Dow) but no longer rests on it.

  The stronger argument is internal: **the drawn horizontal levels already shipping are the
  honest version of this feature.** They report how many bars actually touched a line, so a
  user who believes in 61.8% can draw it and find out. Auto-drawn Fibonacci would replace a
  measurement with an assumption.

- **Stochastic oscillator — redundant with the RSI already shipping, and noisier.**
  Measured on true intraday high/low across the same ten names: level correlation with
  RSI(14) is **0.845**. More decisive than the correlation is the containment: `%K<20`
  holds **93.9%** of all `RSI<30` events while firing **9.0× as often** (AAPL 236 against
  29; NVDA 198 against 11). It is not a second opinion, it is the same opinion with roughly
  eight extra false alarms each time.

  It also has a defect RSI does not: its denominator is built from the window's min and max,
  the least robust order statistics, so **%K can move when the price has not** — purely
  because the bar that set an extremum rolled out of the lookback.

- **EMA as an overlay — deferred, not rejected.** `emaArray` already exists as MACD's
  helper so the cost is near zero, and it asserts nothing. But EMA(N) and SMA(N) have an
  identical mean lag of (N−1)/2 and identical iid-noise suppression of 1/N — verified
  exactly — differing only in weight shape (3× lag variance, ~1.9× weight on the newest
  bar). Measured level correlation with the SMA20 already drawn is **0.9991**, while
  producing **14% more price crossings** (higher on 9 of 10 names, tied on one). More
  whipsaw for the same information. Left out until there is a reason beyond parity with
  other tools.

- **VWAP, and candlestick pattern detection.** Session VWAP is well-defined on 2 of the 9
  periods this app offers and undefined on 2 more; on the 1h intervals a US session is
  seven bars whose last is only 30 minutes long and carries the closing auction, which
  makes the average systematically close-biased. Anchored VWAP is sold as the average
  holder's cost basis, which fails at real turnover — a six-month anchor accumulates volume
  equal to roughly half of a mega-cap's shares outstanding and several multiples of a
  high-turnover name's. Candlestick patterns are defined by relationships *within* a bar,
  and a bar here is 1m to 1wk depending on a dropdown, so the detected set would change with
  no change in the company.

## 2026-08-17 (e) — three things the model said that the world does not

A review of the valuation engine against reality, run by executing the model over every
committed fixture and reading the output rather than the code. Backend **409 → 423 passing**
(14 new tests), frontend 46. One golden moved, by one metric, as predicted before the change
was made.

### Fixed

- **The vendor's EV multiples divided an HKD enterprise value by CNY financials.** Yahoo
  computes `enterpriseToEbitda` and `enterpriseToRevenue` itself, and its two legs are in
  different currencies for a China-domiciled HK listing: EV comes from `marketCap` (trading)
  and EBITDA/revenue from the statements (reporting). Proved rather than inferred —
  `marketCap / shares` reproduces 0700.HK's HKD quote to the cent, `totalRevenue` matches the
  CNY statement, and `EV / totalRevenue` reproduces the published ratio to four decimals, so
  the currencies of both legs are pinned independently.

  0700.HK's EV/EBITDA read **15.705× against a like-for-like 14.277×**, and EV/Revenue 5.772×
  against 5.247× — overstated by the whole CNY→HKD rate. Downstream: the scored `ev_ebitda`
  metric 43 → 49 and the valuation pillar 60 → 62 (composite held at 71/A, so the score
  absorbed it); the market-implied terminal growth 5.89% → 5.46%; and the Models tab's
  implied multiple compression, which reads a currency-consistent exit multiple against this
  one, −44.6% → −39.1%.

  This also removes a compounding error in `comps.ev_implied`, which multiplies a peer
  multiple by the target's reporting-currency EBITDA and *then* converts: with a mismatched
  vendor multiple it converted the enterprise-value term twice while converting net debt
  once. Target and peers are both restated, per peer, because correcting one side of a comps
  table and not the other is worse than correcting neither — an all-HK peer set carries the
  same mismatch.

  The correction lives in the model layer, not in `data_provider`, deliberately: the test
  fixtures *are* captured `get_fundamentals` output, so a fix at the fetch boundary would
  have been invisible to the offline suite while every test stayed green.

- **A REIT was charged 21% corporation tax.** `tax_rate_for` keyed on listing currency alone.
  Elsewhere the gap between statutory and effective is tax planning, and statutory is the
  right input for a debt shield because it is the marginal rate; a REIT is different in kind,
  deducting what it distributes, so the marginal rate is approximately zero. Realty Income's
  own income statement reports 85.3m of tax on 1,155m pre-tax — **7.4%** — and that residual
  is its taxable subsidiaries rather than the trust.

  WACC 6.05% → **6.58%**, fair value 36.00 → **27.04**. The rule reads through
  `sector_weights.classify`, the same classification `dcf_applies` uses, rather than
  re-testing the industry string in a second place. Verified that only the REIT moved: the
  other six fixtures hold the rate their listing currency implies.

  Its golden did not move, and the reason was checked rather than assumed — the REIT profile
  scores `ffo_yield`, not `dcf_upside_pct` or `roic`, so the rate never reaches its score.

### Added

- **A regressed beta now reports how well it fit.** The credibility band tested whether the
  *value* looked sane and nothing tested whether the regression meant anything. Measured
  across the fixtures, that is the difference between 0700.HK at R² **0.691** and XOM at R²
  **0.028** — an index explaining under 3% of a company's variance — both arriving at the
  audit row as bare four-decimal numbers.

  XOM's 95% interval is **[0.08, 0.49]**, which is wider than the estimate it brackets, and
  inside that interval alone its fair value runs **123 to 228** (−19% to +50% upside) against
  a single published figure of 157.30, "+3.7%, fairly valued". Its window sensitivity says
  the same thing: 0.048 at 2y, 0.040 at 3y, 0.254 at 4y, 0.289 at 5y.

  `market_series.beta_fit` now returns the slope with its standard error, R² and 95%
  interval; `beta` is a thin reading of it so the value and its statistics cannot be computed
  two different ways. The standard error is the textbook OLS slope error and reuses the
  `variance` accumulator already there as its `Sxx`, so it costs one pass and no new
  dependency — cross-checked against numpy's `polyfit(cov=True)` covariance matrix and the
  algebraic form, agreeing to **1e-12** on all seven fixtures, with the identity
  `t² = R²/(1−R²)·(n−2)` holding exactly.

  The audit row also shows the **unclamped** slope, so a credibility band firing on a
  measurement is legible: XOM reads *used 0.30, regressed 0.2888* where it previously printed
  0.30 alone.

  `resolve_beta` keeps its `(beta, source)` signature. It has one caller in the app and about
  twenty in the suite, and widening it to carry reporting-only figures would have churned all
  of them; `_wacc` asks for the fit directly, guarded on the source actually being a
  regression.

### Not done, deliberately

- **No "fit too weak" threshold.** Rejecting a weak regression sends XOM down the ladder to a
  flat **1.0** — its reported 0.173 fails the band and fewer than two peers survive it —
  which is the neutral non-answer the regression was built to escape, and would move its fair
  value to 76.69. Worse, the threshold is uncalibratable here: R² jumps 0.028 → 0.148 with
  nothing between, so anything from 0.05 to 0.14 rejects exactly XOM. That is a constant
  chosen to produce a chosen outcome, which is the objection that removed the old growth
  clamp. The figures are published and the reader decides.

- **`BETA_MIN` still clamps computed betas.** Worth 2.76 per share on XOM and nothing
  elsewhere on the fixtures; now at least visible rather than silent.

- **The uncertainty display is asymmetric.** Beta carries an interval; the growth rate,
  equity risk premium and terminal growth do not, and that does not make them precise. Noted
  in `TODOLIST.md` rather than fixed by adding intervals nobody has derived.

## 2026-08-17 (d) — the README's own instructions, followed literally

An audit of every command the README tells a stranger to run, checked against what the repo
actually ships. **No application code changed** — backend **409 passing** (16 network-deselected),
frontend 46, `ruff` and `oxlint` clean, `vite build` green, all of it unchanged before and after.
One instruction was broken outright; the rest were true statements that stopped being true.

### Fixed

- **`pytest` was not installed by any documented step, and the Tests section told you to run it.**
  Install brings `backend/requirements.txt` (107 packages) and `pip install -e .`; neither carries
  `pytest`. It exists in exactly one place in the repo, `requirements-test.txt` (6 entries), which
  the README described as what *CI* installs — framing it as someone else's file. So the documented
  sequence ended at `No module named pytest`, reproduced in a clean venv rather than assumed.

  §Tests now installs it first. Verified the way it had to be — a **fresh 3.14.6 venv**, given only
  `pip install -e .` and `pip install -r backend/requirements-test.txt`, then `pytest`:
  **409 passed, 16 deselected**. Testing this in the existing venv would have proved nothing, since
  that venv has had `pytest` all along, which is why the gap survived this long.

  Layering the test set over `requirements.txt` is a measured no-op — `pip --dry-run` reports zero
  installs, zero upgrades, zero downgrades, zero conflicts — so it cannot disturb the `fastapi` /
  `uvicorn` ceiling OpenBB pins.

- **The Node floor was wrong in both directions.** README and `engines` both said `>=22`. The
  toolchain says `^20.19.0 || >=22.12.0` — Vite 8.2.0, oxlint 1.76.0 and `@vitejs/plugin-react`
  6.0.5 all declare it. So 22.0–22.11 satisfied the documented requirement while failing the real
  one, and 20.19+ was excluded despite working. Both files now carry the toolchain's own range;
  `package.json` and `package-lock.json` had to move together or `npm ci` refuses to run at all.

  Untested rather than known-broken, and the README now says so: nothing has ever run in the
  22.0–22.11 window. Development is on 24, and CI's `node-version: "22"` resolved to **v22.23.2**
  with no `EBADENGINE` warnings — read out of the run log, not inferred.

- **`.\start.ps1` fails on a stock Windows install**, which the README offered as a peer of
  `start.bat` with no caveat. A default client policy blocks unsigned scripts; this machine only
  runs it because `CurrentUser` is `RemoteSigned`, and that setting does not travel with a clone.
  The README now quotes the actual refusal — `running scripts is disabled on this system` — and
  gives the two ways out. Both the failure and the documented workaround were run to confirm the
  wording is verbatim.

- **`start.bat` and `start.ps1` launched blind; `start.sh` had always checked.** Double-clicking
  before installing opened two windows that each died on a missing interpreter — worst first
  impression on the platform the README leads with. Both now carry the guard `start.sh` already
  had. Exercised in **both** directions with the launch calls stubbed: absent venv → one readable
  line, exit 1, nothing spawned; present venv → falls through to both launches with the paths
  correctly interpolated. `start.ps1` also stops naming the interpreter path twice, so the guard
  and the command it guards can no longer drift apart.

### Changed

- **`pip install -e .` now runs before the dependency install.** `requires-python` is the version
  gate and `-e .` is the only step that reads it, so ordering it last meant paying for 107 packages
  before being told the interpreter was wrong. Measured on Python 3.11: **8.8 s** to
  `ERROR: Package 'finance-analysis-platform' requires a different Python: 3.11.3 not in '>=3.14'`.
  Safe because `-e .` needs nothing from `requirements.txt` — into an empty venv it installs
  exactly one distribution, itself.

- **The `./start.sh` Ctrl-C claim is now hedged like every other uncertain claim here.** It was
  stated as fact; the record says the trap could never be exercised from this machine's Git Bash.
  Every other unverified thing in this README carries a caveat, and this one now does too.

### Not done, deliberately

- **CI still never installs `requirements.txt`.** It installs the 6-entry test set, so the README's
  real install path — 107 pins including OpenBB and its 30 subpackages — remains proven on one
  Windows 3.14.6 machine only. No metadata conflict exists (`openbb`, `openbb-core` and
  `openbb-sec` all declare `>=3.10,<4`; `pandas>=3.11`; `numpy>=3.12`), so this is an untested
  path rather than a suspected one. Closing it means a CI job that installs and does nothing else.

## 2026-08-17 (c) — two warnings that were not telling the truth

Backend **409 passing** (16 network-deselected), frontend 46. `npm run lint` is now clean; it
had emitted one warning on every build.

### Fixed

- **The portfolio's mixed-currency warning fired on portfolios that were not mixed.** It read the
  currency of every row, including watchlist entries, but the sentence it prints is about the
  *totals* — and a watchlist row has no market value, so it is absent from every total. Five USD
  holdings listed beneath one watched HK name produced a red warning about an FX problem that did
  not exist. The published `docs/images/portfolio.png` is a picture of exactly that.

  It now reads the same set the backend uses to build `held` — truthy `market_value` — which also
  excludes a held row whose quote failed, for the same reason: it is not in the totals either.
  Verified in both directions against the running app, because a warning that never appears would
  also have passed a test that only checked it was gone: five USD holdings → hidden; give the HK
  name shares → shown; take them away → hidden.

  The underlying limitation is untouched and still open — totals really do add HKD and USD at
  face value. Only the trigger was wrong.

- **`ScorecardTab` emitted an `exhaustive-deps` warning on every build.** `loadComps` was a plain
  function, rebuilt each render, so listing it in the effect's dependencies would have refetched
  on every render and omitting it was the warning. It is now `useCallback` keyed on `ticker`, the
  only input it reads, so its identity changes exactly when the effect's own dependency does —
  same behaviour, one fewer suppression. This is the pattern `PortfolioTab` already used.

  Deliberately *not* the `eslint-disable-line` used at `PriceChart.jsx:344`: that one marks an
  effect that must not list `pinned` because it sets `pinned` and would loop. Nothing here loops;
  suppressing it would have hidden a fixable problem behind a comment meant for an unfixable one.

### Added

- **`docs/currency-consistent-discounting.md`** — the written analysis TODOLIST set as the trigger
  for the HK risk-free-rate item, with a worked 0700.HK example. No code changed. It resolves the
  spot-versus-forward question (spot is correct; the concern as recorded was inverted, and a
  forward rate on top of a local-currency discount rate would count the interest differential
  twice), and corrects the recorded sizing: measured with every leg moving, the effect is **+50.5%**
  (680.99 → 1,024.98), not the "roughly doubles" previously recorded from moving the WACC alone.

  It also reports why: `terminal_growth = min(TERMINAL_GROWTH, rf)`, so lowering the rate lowers
  the growth cap with it and the terminal spread `WACC − g` is almost invariant once the cap binds
  (5.25% → 3.49% → 3.50% across 4.30% / 1.70% / 1.10%). That makes the contestable half of the
  change — whether to net off the sovereign default spread — worth 1.8%, while the well-supported
  half is worth +50%.

  The item stays open, on a better-posed question: adopting a 1.1–1.7% CNY risk-free rate also
  asserts that Tencent grows at 1.1–1.7% in perpetuity, which the cap imports silently. That is a
  macro forecast arriving through the back door, and it has to be settled before any rate changes.

---

## 2026-08-17 (b) — the README shows the product

### Added

- **Five screenshots, one per tab**, under *What it looks like*, directly beneath the disclaimer
  so a visitor sees the product before the install steps.

  Financial Models and Scorecard are cropped. GitHub renders README images at about 890 px wide,
  so the full 1400 px captures landed at 63% and their body text was unreadable; each is cut to
  the part that carries the argument. Cut lines were chosen by scanning each row for text and
  cutting inside a blank band rather than by eye — `models.png` 1263 → 578 px and 245 → 105 KB,
  `scorecard.png` 1294 → 724 px and 272 → 130 KB.

  The demo portfolio is fabricated and the README says so. Its first version used a cost basis of
  999 for XOM against a price near 160, showing −84% and dragging the total to −35%; on a project
  whose pitch is auditable valuation, a number that could not have happened reads as a defect. At
  175 the position shows −8.5% in red against a +41.6% total in green, exercising both states of
  the P&L styling.

### Not done, deliberately

- **The screenshots were not automated.** The tab and ticker are React state, not URL parameters,
  so a headless browser only ever reaches the Tracker tab on its default ticker. Every shot needs
  a real click.
- **The AI panels show "offline" and were left that way.** Ollama is not installed here, and the
  README's own limitations section says so. A screenshot showing the documented state is more
  honest than one staged around it.

---

## 2026-08-17 (a) — a stranger can clone it and run it

Backend **408 → 409 passing** (16 network-deselected), frontend 46. Scope changed from
*portfolio piece only* (2026-08-14) to **a runnable source project**: Docker and binary releases
remain out.

### Changed

- **`backend/` is a real Python package.** The modules imported each other flat (`import comps`),
  which worked only because uvicorn was launched with `--app-dir backend` and the test conftest
  edited `sys.path`. Nothing outside `backend/` could import the code, and generic names —
  `search.py`, `store.py`, `main.py` — sat directly on `sys.path` beside site-packages.

  Adds `pyproject.toml` and `backend/__init__.py`, rewrites sibling imports to
  `from backend import …`, and drops the `sys.path` insert. Install with `pip install -e .`; the
  launchers now run `backend.main:app` from the repo root with no `--app-dir`.

  The import *form* is preserved deliberately — `from backend.data_provider import fx_rate`, never
  `from backend import data_provider` plus attribute access. Two autouse fixtures monkeypatch
  `financial_models.fx_rate` and `.risk_free_rate` to pin the FX rate and treasury yield, and
  those patches bind because `from X import name` copies the name onto the importing module.
  Attribute access would have made both fixtures inert, the "offline" suite would have started
  hitting the network, and every golden score would drift with the market — silently, with nothing
  turning red. Proved by poisoning `RISK_FREE_RATE` and confirming the golden snapshot fails.

  `backend/__init__.py` is empty and must stay: deleting it keeps all 409 tests green through the
  namespace-package fallback while breaking `pip install -e .`. The suite does not protect it.

- **Three requirements files became one runtime set.** None was named `requirements.txt`, which
  forced a documented workaround in CI, and two of them pinned `fastapi` to different versions.
  `requirements.post-openbb.txt` → `requirements.txt`; the pre-OpenBB rollback snapshot deleted
  (the README recorded that it will not boot the app — it omits `aiohttp`); ruff's pin moved out of
  the workflow into `requirements-test.txt`. CI now also runs `pip install -e .`.

- **The frontend talks to `/api` on its own origin.** Vite proxies it to port 8000, so CORS is not
  involved in development at all. Before this, Vite silently moved to 5174 when 5173 was taken
  while the backend allowed exactly two origins: the page rendered normally, with no data and no
  error anywhere, which is close to undiagnosable for a first-time user. `strictPort` now turns
  that collision into a loud startup failure. Better than adding 5174 to the allow list, which
  only moves the trap one port along.

- **README leads with install.** Prerequisites, Install and Run moved from line ~206 to the top,
  and macOS/Linux gets a full install path rather than a paragraph telling it to substitute the
  interpreter throughout.

### Added

- **`start.sh`** for macOS/Linux. Both existing launchers are Windows-only — `start.ps1` calls
  `powershell`, which does not exist off Windows. Vite runs in the *foreground* so Ctrl-C reaches
  it through the terminal, leaving the trap responsible only for a single childless backend
  process. `.gitattributes` pins its line endings, because CRLF would fail at the shebang with an
  error that names no line ending.
- **`engines: { node: ">=22" }`**, which existed only in prose and CI before.
- **A test guarding the methodology document `ai_client` reads at runtime.**
  `_reference_excerpt` swallows `OSError` and returns `""` — correct at runtime, but it means
  reorganising `docs/` would quietly strip the methodology out of every AI answer with no error
  and no log line.
- **`docs/release-readiness.md`** — what is done, what is deliberately not, and the limitations a
  reader deserves up front, including that CI never installs the runtime requirements set, so a
  broken runtime pin passes green.

### Fixed

- **The staleness banner printed a launch command that no longer works.** The banner shown when
  the backend is running older code told the user to restart with
  `uvicorn main:app --app-dir backend`, which fails under the new packaging. The one piece of UI
  whose entire job is to get the user unstuck was handing them a broken instruction. Nothing
  caught it because it is a string in JSX: the suite verifies that the app runs, not that it tells
  people the truth about how to run it.
- **A false claim about the Python floor.** The README said `pandas==3.0.5` and `numpy==2.5.1`
  "publish no wheels for earlier interpreters", presenting 3.14 as dependency-imposed. Checked
  against PyPI: pandas ships wheels back to cp311 and declares `>=3.11`; numpy back to cp312 and
  `>=3.12`. The real floor is `requires-python` in `pyproject.toml`, set to match the only tested
  configuration. Both documents now say that instead of inventing a constraint.
- **The tier palette had three copies.** `TIER_COLORS` was defined identically in three
  components and `ScreenerTab` reimplemented `scoreColor` with raw hex instead of the CSS
  variables the rest of the app uses, so the screener would have drifted from every other tab the
  first time the theme changed. Verified no-op: its literals were exactly `--up` / `--gold` /
  `--down`.

### Not done, deliberately

- **No `.env` or env-var config.** Port 8000 was hardcoded in six places, but the real defect was
  the repetition, which the proxy change removed. Module constants stay.
- **`index.css` (2,033 lines) and the two largest tab components were not split.** Real
  single-contributor risks, but there are no component tests, so the diff would be unverifiable.
- **The Python floor was not lowered.** 3.12/3.13 would plausibly work; lowering it honestly means
  running the suite there first, which is a task, not a config edit.

### Repository

- Local tooling removed from git history. 38 `.claude/agents/*.md` files were committed in the
  first commit and deleted later, but a deletion only adds a "these are gone now" entry — anyone
  who cloned could still read every one with a single `git show`. Removed from the whole history
  with `git filter-repo`; the tree hash was byte-identical before and after, which is the proof it
  changed no current content.

  Verified, not assumed: **GitHub still serves the removed files to a direct request for the old
  SHA** after a force-push, because that does not trigger garbage collection. Recorded rather than
  chased — the content was agent role definitions with no credentials and no personal data, and
  the hash appears in no file, no commit message and no entry of the repo's public events API.
- Default branch `openBB-testing` → `main`, the experiment branch deleted, description rewritten
  from a keyword dump into a sentence, 14 topics set. Project name aligned across the repo slug,
  `pyproject.toml` and the README title.

---

## 2026-08-14 (f) — the price is as fresh as the feed allows, and says how fresh

Backend **402 → 408 passing** (16 network-deselected), frontend 46.

### Changed

- **The price is refetched on a 60-second cache instead of riding the 15-minute fundamentals
  cache.** Measured: `/analysis` returned 441.0 twice seconds apart while the uncached `/quote`
  said 441.2, because the price sat inside `get_fundamentals`'s TTL. Stacked on Yahoo's own
  15-minute delay that put the valuation screen up to **~30 minutes** behind the market. It is
  now ~15 — the vendor's floor — and `/analysis` and `/quote` agree.

  Five places read the price and all five read the same two `info` fields, so one refresh point
  fixed the DCF upside, the football-field price rule, the gap bridge, the momentum metrics and
  the score history with no call-site changes.

  60 seconds rather than uncached because one page view fires several endpoints at once — a
  Scorecard load hits `/score`, `/peers` and `/comps` — so this is one quote fetch per view
  instead of three or four, while staying far inside the delay it exists to work around.
  `get_quote` remains uncached; the Tracker depends on that.

### Added

- **`price_as_of` and `price_delayed_by_minutes` in the DCF assumptions**, rendered in the audit
  row. Both are the vendor's own figures, forwarded rather than estimated. The price was the
  denominator of the headline upside and the only input on that screen carrying no provenance,
  while beta, FCF, the equity premium and the FX rate all state theirs.

### Not done, deliberately

- **Market cap is not refreshed with the price.** It feeds the WACC weights, so refreshing it
  would make fair value drift intraday with no filing having changed — a valuation that will not
  reproduce minute to minute. Leaving it also keeps P/E, P/B, EV/EBITDA and `fcf_yield` mutually
  consistent as of one snapshot rather than half-refreshed. Pinned by a test: two different
  prices must leave `fair_value_per_share` and `wacc` identical while `upside_pct` moves.
- **The batch screener keeps the snapshot price.** A stale quote cannot reorder a ranking, and a
  fetch per ticker would roughly double the network work of a fifty-name run.
- **Yahoo's 15 minutes stays.** `docs/data-sources-review.md` already records that no free
  source clears it for HKEX.

### Fixed

- **The refresh copies rather than mutates.** `get_fundamentals` output is TTL-cached and shared
  between requests, so writing a price into it would hand a later caller statements and a price
  from different fetches with nothing saying so. Asserted directly, and mutation-checked by
  making it mutate, which fails that test alone.

---

## 2026-08-14 (e) — the app notices when the backend is running old code

Backend **399 → 402 passing** (16 network-deselected), frontend 46.

### Added

- **`source_changed_since_start` on `GET /api/health`**, and a banner when it flips. A digest
  of `backend/*.py` is captured at import and re-checked per call.

  This exists because the equity-bridge panel shipped at 14:17 against a backend started at
  13:28, so the API never returned `diagnostics.equity_bridge`, the panel correctly rendered
  `null`, and the result was indistinguishable from a feature that had never been built —
  diagnosed by hand, for the third time in one day. `ErrorBoundary` already told the reader to
  suspect a stale backend; now the app says it before anything looks broken.

- **`/health` replaces `/ai/status` as the frontend's poll.** It already carried the same AI
  block, so one 30-second timer now answers both questions instead of adding a second.

### Fixed

- **The digest reads text, not bytes.** A byte hash looked correct and was wrong on Windows:
  measured 2026-08-14, `git checkout` restored `sector_weights.py` with **252 CRLF** where the
  running process had loaded LF, so the guard reported a stale server for a file `git status`
  called unmodified. A banner nobody can clear is a banner people learn to ignore. Pinned by a
  test, and mutation-checked by reverting to `read_bytes()`, which fails it.

### Not done, deliberately

- **`--reload` is not recommended, and the README now says why.** Tried here first: WatchFiles
  logged `detected changes in 'backend\main.py'. Reloading...`, the replacement worker never
  started, and the old process kept serving — *with the log claiming it had reloaded*, which is
  worse than no reload at all. It also orphaned a child holding port 8000 after the parent was
  killed, so the next start failed with `WinError 10048` and the socket had to be freed by
  hand. The health flag does the job without pretending to fix it.

---

## 2026-08-14 (d) — the equity bridge carries four of its five terms

Backend **389 → 399 passing** (16 network-deselected), frontend 46.

### Changed

- **The EV→equity bridge implements the identity its own reference document states.**
  `docs/financial-models-reference.md:38` specifies
  `EV − Net Debt − Minority Interest − Preferred + Non-operating Assets`. The model
  implemented one term; `dcf_valuation` never read the balance sheet. Three are now read
  from the newest balance-sheet date, and the fourth is reported without being adopted.

  | | now | was | minority interest | marked securities |
  |---|---|---|---|---|
  | **0700.HK** | **498.67 (+3.6%)** | 427.75 (−11.1%) | −11.23 | **+82.11** |
  | AAPL | 140.00 (−55.0%) | 134.67 (−56.7%) | 0 | +5.33 |
  | MSFT | 269.64 (−44.7%) | (−45.7%) | 0 | +4.89 |
  | XOM | 157.30 (+3.7%) | 158.98 (+4.8%) | −1.75 | +0.07 |
  | O | 36.00 (−42.6%) | (−42.8%) | −0.73 | +0.86 |

  Tencent's verdict reverses **without any assumption entering the headline**, because the
  635bn of securities is already carried at fair value in the filing. Two directions across
  the set (Tencent up, XOM down), and no tier moved.

- **Associates and joint ventures are shown and excluded.** 348.7bn, +45.06/share on
  0700.HK, printed beside the headline as `fair_value_including_associates` and kept out of
  it — the same treatment the normalised base year already gets. Cost is neither a market
  value nor a floor, and the filing does not say which way it errs.

### Added

- **An equity-bridge panel on the Models tab.** Before this, a grep of `frontend/src/` for
  `totalDebt`, `balance_sheet`, `minority`, `associate` or `invest` returned **zero hits** —
  the reader could not see a single balance-sheet line anywhere in the product, and none of
  the 27 existing caveat strings mentioned what the valuation leaves out. The panel prints
  every term with its per-share effect and how it is carried. A company with nothing to
  bridge gets one line saying so, rather than silence that reads as "nothing was checked".

### Fixed

- **A consistency trap in the making.** `net_debt` was subtracted at four separate places —
  the headline, the WACC × terminal-growth grid, the growth sweep and the normalised base
  year. A bridge applied to some of them would have printed a sensitivity table whose centre
  cell disagreed with the fair value directly above it. Both grids now assert that their
  centre cell *is* the headline; mutation-checked by reverting one site, which fails that
  test and nothing else.

- **No cross-year fallback in the new reads.** `_value_at`, not `_latest`. MSFT reports
  `Long Term Equity Investment` at 2025-06-30 and nothing at 2026-06-30, so `_latest` would
  have carried a year-old balance into today's valuation — the period-drift defect that
  produced FY2025 EBIT over FY2023 interest once already. A vanished row reads nil and is
  named; a row never reported is silently nil, because flagging that would warn on all seven
  fixtures and train the reader to ignore warnings.

### Not done, deliberately

- **Associates are not marked.** Adding them at carrying cost would flip Tencent a second
  time on a number the filing does not support.
- **`comps.ev_implied` still uses the one-term bridge** (`comps.py:222`), so peer-multiple
  bars and the DCF bar on the same football field now differ in basis by ~71/share on
  0700.HK. Changing it moves every peer bar on every company and every verdict read off
  them, which is a different blast radius; logged in `TODOLIST.md` with the next
  football-field change as its trigger.

---

## 2026-08-14 (c) — beta and relative strength are measured, not read

Backend **373 → 389 passing** (16 network-deselected), frontend 46.

### Changed

- **Beta is regressed from price history instead of read from the vendor.** New
  `backend/market_series.py` runs cov/var over five years of weekly returns against the
  home index — `^HSI` for `.HK` tickers, `^GSPC` otherwise — cross-checked to 1e-9 against
  numpy's covariance and a least-squares slope. It sits above the existing ladder; the peer
  and reported tiers keep their old order, so a history outage restores exactly the previous
  behaviour rather than a third one. The vendor figure stays on screen as a cross-check.

  | | was | now | composite | fair value |
  |---|---|---|---|---|
  | XOM | 1.0 *(neutral default)* | **0.2888** → 0.30 | 70 → **74** | **+103%** |
  | 0700.HK | 0.745 *(vendor)* | **1.3192** | 73 → **70** | −34% |
  | AAPL | 1.086 | 1.1546 | 65 → 65 | −4.6% |
  | MSFT | 1.099 | 1.1412 | 71 → 71 | −3.0% |

  Two directions, and no tier moved. XOM's +103% is the size of an error that was already
  there: a neutral 1.0 standing in for a company whose measured beta is 0.29.

- **Relative strength is measured against the index the company actually trades on.**
  `rel_52w_change` benchmarked every ticker to the S&P 500. Both legs are now computed from
  weekly closes; 0700.HK reads −23.79% against the Hang Seng where the S&P gave −45.15%.
  Falls back to the old vendor scalars when bars are unavailable, and flags it.

- **`_ttl_cached` now keys on every argument, not just the ticker.** It was fine while every
  cached method took nothing else. Caching `get_history` on the old key would have served
  the chart's 1y hourly bars to the beta regression's 5y weekly request, or the reverse.

### Added

- `backend/tests/fixtures/bars/` — weekly closes for the seven fixtures plus both indices,
  144 KB. `capture_fixtures.py` gained `--bars-only` / `--fundamentals-only`, because
  regenerating the statements refetches live data and would move every pinned figure with it.

### Fixed

- **A UI message that became an accusation.** `ModelsTab` printed "(reported X, **not
  credible**)" whenever beta came from anywhere but the vendor. Once a measured beta can
  outrank a perfectly credible vendor one, "we had something better" and "your data is
  untrustworthy" stop being the same statement. The backend now reports
  `beta_reported_credible` and the UI says "vendor X", adding "not credible" only when the
  band actually rejected it.
- **`.src-tag.peer_median_relevered` had no style.** The class is the whole source string, so
  `.peer_median` never matched it — that tag has rendered unstyled since the re-levering tier
  was added. Pre-existing; fixed here because the same rule needed a `.computed` variant.

### Corrected

- **A stale figure I propagated.** Three documents stated 0700.HK's relative reading as
  −31.9% (from −13.6% and +18.3%). Those were live figures from an earlier date; yesterday's
  data-sources review copied them from `TODOLIST.md` without re-measuring. Computed from the
  committed bars it is **−23.79%** against the Hang Seng, or −45.15% against the S&P.
- **"yfinance's energy betas are broken" was wrong.** The regression says they were
  directionally right — XOM's vendor 0.173, measured 0.2888 and peers at 0.488 / 0.123 all
  agree the correlation is genuinely very low. What was broken is `BETA_MIN = 0.3`, which
  rejected every one of those readings and substituted a number nobody measured. The floor
  now binds on a *measured* value, which is logged as an open calibration question.

---

## 2026-08-14 (b) — the equity risk premium is sourced, and the data layer is audited

Backend **366 → 373 passing** (16 network-deselected), frontend 46.

### Changed

- **The equity risk premium is per market instead of a flat 5%.** `EQUITY_RISK_PREMIUM =
  0.05` was one number for every market and every year, with no source and no date — the
  largest remaining hardcoded constant in the model. It is replaced by Damodaran's published
  country table, vendored dated at `backend/market_risk_premiums.json`.

  | Market | was | now | effect on fair value |
  |---|---|---|---|
  | United States | 5.00% | **4.46%** | AAPL +9.2%, MSFT +9.8%, XOM +9.2% |
  | Hong Kong | 5.00% | **5.01%** | ~nil |
  | China (0700.HK reports CNY) | 5.00% | **5.14%** | 0700.HK **−1.8%** |

  It moves US valuations up and Tencent's down. That two-directional result is what makes it
  a correction rather than price tuning, and a test pins it so a future snapshot update
  cannot quietly make it one-way.

  Keyed on `financialCurrency`, deliberately unlike `tax_rate_for`, which keys on the
  trading currency: tax follows the filing jurisdiction, a discount rate follows the money.
  0700.HK trades HKD and reports CNY, so it is priced off China's premium.

  Vendored rather than fetched — the data changes twice a year, so a parser on the request
  path would be fragile for no benefit and would put a network call inside the offline test
  suite. The Models tab now names which of the three sources a valuation used
  (`damodaran_<date>` / `mature_market` / `platform_default`).

- **Golden scores.** One line moved: 0700.HK's `dcf_upside_pct` 82 → 80. Every other name is
  anchor-clipped at the −40 floor and unchanged; no composite and no tier moved.

### Added

- **`docs/data-sources-review.md`** — what the platform's numbers are actually made of.
  Records that there is effectively *one* data source rather than four, the three occasions
  this codebase has already proven that source wrong, a gap table saying which needs a free
  source can and cannot close, and the two fixes that need no new source at all (beta from
  price history, HK momentum against `^HSI`).

- **The yfinance licence position**, newly recorded as an open decision. It is
  personal-use-only and Yahoo's terms prohibit redistribution, which is fine locally and is a
  **blocker to resolve before the app is hosted or shared**. Kept for now because no free
  source covers Hong Kong fundamentals — FMP's free plan is US-only and Finnhub's
  international coverage is paid.

### Fixed

- **A test that stopped measuring its own subject.**
  `test_correcting_the_currency_also_corrects_the_wacc_weights` builds its comparison by
  flipping `financialCurrency`, which now also selects the ERP — so it was no longer
  isolating the capital-structure weighting effect it is named for. The premium is pinned
  across both runs there now. A genuine side effect of this change, caught by the suite.

### Not done, deliberately

- **The risk-free rate stays the US 10Y for every issuer**, and after measurement that is a
  decision rather than a backlog item. China's ten-year runs ~1.70% against the US 4.30%
  (−260bp) while China's country risk premium is only 0.91pp, so the legs do not cancel as
  `TODOLIST.md` had hoped — sourcing the rate would roughly *double* Tencent's valuation.
  A second problem also surfaced: discounting CNY flows at a CNY rate and converting at
  **spot** ignores interest-rate parity, which implies a low-rate currency trades at a
  forward premium. Today's treatment is wrong in a named way; the naive fix would be wrong
  in an unnamed way. Gated until spot-versus-forward is settled in writing.

---

## 2026-08-14 — the DCF bar carries its third assumption, and radius gets a rule

Backend **357 → 366 passing** (16 network-deselected), frontend 46.

### Changed

- **The football-field DCF bar now spans the base year as well as the rates.** The bar
  stressed WACC and terminal growth through the sensitivity grid and the starting growth
  rate through `growth_sensitivity` — three rate assumptions, and none of them the level
  those rates are applied to. `_dcf_band` now unions `fair_value_normalised` in, so the bar
  shows what the company's own multi-year average margin implies alongside what its newest
  filed year implies. Fair value is homogeneous of degree one in base FCF, so a level error
  there is permanent and undamped; it was the largest assumption the bar did not carry.

  Fires on two of four fixtures (risk-free pinned at 4.3%), and in both directions across
  the set, which is what distinguishes a band from a thumb on the scale:

  | | reported | normalised | bar before | bar after |
  |---|---|---|---|---|
  | XOM | 71.75 | 102.17 | 59.25–86.35 | **59.25–102.17** |
  | MSFT | 248.51 | 321.75 | 211.58–290.97 | **211.58–321.75** |
  | AAPL | 129.29 | 144.27 | 109.76–151.89 | unchanged, already inside |
  | 0700.HK | 663.32 | **628.00** | 561.47–781.62 | unchanged, already inside |

  The basis string names `+ base year` only when it moved an edge, following the rule the
  growth sweep's one-sided wording already set. The midpoint tick still marks the
  reported-year answer: this is a union, not a substitution.

- **Corner radius is four tokens instead of twelve values.** `--r-tag: 4px`,
  `--r-control: 6px`, `--r-surface: 10px`, `--r-pill: 999px` over 31 of 42 declarations.
  Visible movement is small and deliberate: four chips 5 → 6px, five surfaces 8 → 10px.
  `.tier-badge` (14px), `.chat-msg` (12px), `:focus-visible` and the concentric
  `.ff-track` / `.ff-bar` pair are kept as specials with the reasoning written beside them.

### Fixed

- **Ten "radii" that were really `height / 2`.** `.pillar-track` and `.pillar-fill` are 8px
  tall at 4px, `.ff-envelope` 6px at 3px, the scrollbar thumb 8px at 4px — pills expressed
  as numbers. The earlier audit had counted them as radius choices, and the three-token
  plan it produced would have flattened them into squircles. They now use `--r-pill`, which
  is pixel-identical for the exact halves and imperceptibly rounder for `.quality-*` and the
  3px swatches, already over-rounded past their own half-height.

### Not done, deliberately

- **The cyclical headline swap stays declined**, now on measurement rather than principle.
  XOM's FCF margins run 14.65 → 9.99 → 9.05 → **7.29%**, monotonically down, where MSFT,
  AAPL and 0700.HK oscillate: the four-year window holds a trend, not a cycle, so its mean
  is a lagged trend rather than a mid-cycle estimate. Separately, `SECTOR_MAP` routes
  `basic materials` to `industrials`, so no clean cyclical classification exists to key on.
  The scoring objection turned out to be nearly empty — `dcf_upside_pct` is anchor-clipped
  at −40, so XOM's metric moves 0 → 9 of 100 and the composite stays 70, tier A — but the
  two findings above stand. The bar union above takes the part of the value that costs no
  assumption. Full reasoning in `TODOLIST.md`.

---

## 2026-08-13 — the football field triangulates, and the base year stops being free

Backend **254 → 357 passing** (16 network-deselected), frontend 44 → 46. Two questions
answered: what the valuation chart is actually claiming when its bars disagree, and what
the DCF assumes by taking one filed year as its starting point.

### Changed

- **The growth clamp is gone.** `[0%, 25%]` was two economic judgements dressed as data
  hygiene. The floor grew shrinking companies at zero — fourteen analysts put XOM at
  −2.3%, and flooring it inflated fair value **15.7%**. The ceiling truncated a **42.6%**
  consensus from 55 analysts on NVDA. Replaced by a validity range of −50% to +200% that
  **rejects** a corrupt figure rather than truncating a genuine one, with the provenance
  labelled either way, so no number on screen is untraceable.

- **The explicit stage went 5 years to 1**, with a 9-year fade after it. The growth figure
  is a *one-year* consensus; holding it flat for five invented four years nobody forecast.
  Measured: AMD's 72.1% consensus compounded free cash flow **15.1×** over five flat years
  before any fade began, which is why its fair value ran from −81.4% clamped to +33.6%
  unclamped. One year at the forecast rate then a linear fade gives **7.2× on NVDA against
  13.5×** for the old plateau — most of the conservatism the cap was reaching for, without
  discarding a basis point of observed data. This is what let the ceiling go; the ceiling
  existed to survive the plateau, not to express a view about growth.

- **`analyst_upside` is no longer scored in any pillar.** It divided *someone's forecast of
  price* by price, while every other valuation metric divides a reported figure or the
  platform's own model. Worse, `dcf_valuation` already takes its growth from analyst
  consensus, so one source moved two of five V metrics with correlated errors of the same
  sign. The scoring curve also anchored 0% upside at **45/100**, i.e. near-neutral, against
  published targets that sit above price structurally — the seven fixtures scored a mean of
  **69** against a centred 50. Removed from scoring, kept on screen as labelled context,
  matching what the football field already did. Composite moved **−3 to +1**; no fixture
  changed tier.

- **Terminal growth shows its derivation** instead of appearing as a bare 2.5%, held under
  two displayed ceilings: long-run nominal GDP, and the risk-free rate per Damodaran. The
  cap applies **only** to the platform's default — a caller naming a rate gets that rate,
  because `solve_for_fair_value` sweeps past both ceilings on purpose and capping it there
  would report "closing this gap needs 7.01% perpetual growth" as unreachable, which is the
  most useful sentence the reconciliation produces.

### Added

- **The base year is now shown as the assumption it is.** Free cash flow enters the
  valuation linearly, so a base year 22% below normal is a valuation 22% below normal —
  permanently, through every projected year *and* the terminal value. Measured across the
  fixtures, the newest reported year sits below that company's own mean FCF margin for
  three of the four profitable names: **AAPL 0.90×, MSFT 0.78×, XOM 0.71×**, with 0700.HK
  the exception at 1.06×. Taking whatever period the vendor reported last is therefore a
  one-directional bias, and unlike the terminal-growth band it does not wash out across
  names — it penalises whoever is mid-investment or mid-cycle, corrupting exactly the
  cross-name ranking a screener exists for.

  `base_year_context` decomposes the base year **exactly** — `FCF/revenue = CFO/revenue −
  capex/revenue`, no residual and no assumption — so the panel separates a business
  *spending more* from one *earning less*. MSFT is the case it exists for: capex ran 13.3%
  → 18.1% → 22.9% → **34.9%** of revenue over four years while operating cash *rose* 41.3%
  → 55.1%. The reported year stays the headline; the normalised figure sits beside it and
  the platform explicitly declines to choose, because whether that capex wave ends is a
  forecast about the world, not a figure in the accounts.

  **The direction is the whole argument.** Normalisation moves 0700.HK *down* (+29.8% →
  +22.9% upside) while moving MSFT (−49.0% → −34.0%) and XOM (−52.7% → −32.6%) up. A change
  that narrowed every gap to the market price would be a price tracker, not a model, and a
  test pins both directions so a future change cannot quietly make it one-way.

- **The football field refuses to draw what does not apply.** The DCF bar is gated on
  `sector_weights.dcf_applies`, the same rule the scorer uses, so a REIT gets a struck-out
  row naming the reason rather than a confident number the Models tab suppresses one tab
  away. `peer_ev_revenue` is suppressed when target and peer operating margins differ by
  more than 2×: on 0700.HK the curated peer set medians **5.7%** operating margin (9988
  1.0%, 3690 −7.5%, 1024 10.5%) against Tencent's **34.3%**, so the peer median 1.84×
  revenue multiple implied **189.61** a share against a **439–471** cluster from every
  other multiple. That single number stretched the comps bar to **2.48× wide** and was the
  sole reason its verdict still read "in range" — a bar that broad contains any price.
  Analyst targets became context rather than a vote, with dispersion carried separately as
  an uncertainty signal.

- **A conviction grade that never varied was replaced by arithmetic.** It read LOW on all
  eleven names tested and the overlap zone was non-empty **once**; a signal that never
  varies is not a signal. The chart now leads with a bridge decomposing model value → price
  into named steps ending in an explicitly *unexplained* residual. The residual is left
  that way on purpose: it is the market pricing a longer advantage period, a lower discount
  rate or a higher terminal cash conversion than a ten-year fade at 2.5% can express, and
  closing it by tuning would make the DCF an expensive way to display the share price.

- **Market-implied terminal growth**, solved backwards from today's traded multiple, which
  is the more useful direction to read an exit multiple. Measured: AAPL 7.30%, MSFT 7.63%,
  0700.HK 3.23% against a 4.0% nominal-GDP line — so Tencent's price needs nothing unusual
  while Apple's needs free cash flow compounding above the economy in perpetuity.

### Fixed

- **White-on-accent failed WCAG AA at 3.68:1** (4.5:1 required) on the primary button, the
  active nav tab, the period picker, the segment controls and the user's own chat bubbles —
  all 13-14px body text. The hover state measured **4.80:1**, i.e. *more* readable than the
  resting state, which is backwards. Filled surfaces now use `--accent-fill` (#2b6fd9,
  4.80:1) with `--accent-fill-hover` (#1d4ed8, 6.70:1); `--accent` still drives strokes,
  links, focus rings and chart bars, all of which already passed.

- **71 user-visible strings** had em-dash and en-dash punctuation restructured into periods,
  colons, commas and parentheses. The `—` no-data glyph returned by `num`/`big`/`pct` was
  deliberately **kept**: in a column of financial figures a hyphen reads as a minus sign,
  and that glyph is a table convention rather than prose.

- **Four defects in the above, caught by reviewing the work rather than by the tests.** The
  base-year panel quoted its ratio against the mean of *all* years and its two legs against
  the mean of the *others*, so a reader recomputing from the table on screen got −5.8pp
  where the sentence beneath said −7.7pp. The driver sentence claimed "spending more, not
  earning less" for XOM, where capex rose **and** operating cash fell — both legs adverse.
  A first fix for that keyed on the two signs alone and contradicted itself on 0700.HK,
  naming operating cash the larger leg and calling it "a business spending more" in the same
  breath; the six reachable combinations now resolve in the backend where they are tested.
  And rounding was applied per period then averaged, compounding a display artefact instead
  of landing once at the output.

---

## 2026-08-10 (b) — the two decisions the review left open

Both items the three-lens review deliberately did not settle alone, now decided. Backend
**246 → 254 passing, and the 3 xfails are gone** — the calibration below fixed the
behaviour they were pinning.

### Fixed

- **Cash runway ignored capital expenditure**, which for a pre-profit manufacturer is most
  of the burn. RIVN's 2025 operating outflow is **0.78bn against 1.71bn of capex**, so
  runway read **27.3 quarters** — past the anchor table's top rung at 20, scoring 100 —
  where the free-cash-flow burn gives **8.5 quarters and 63**. Overstated by **3.2×**, on
  the single metric the pre-profit Health pillar leans hardest on.

  The rate now comes from `_statement_fcf`, so both legs share a period by construction.
  The *trigger* deliberately stays operating-outflow-negative rather than moving to
  free-cash-flow-negative, because **capex is discretionary in a way that operating burn is
  not**: a company whose operations fund themselves can stop building and survive, and does
  not have a runway problem to measure. Trigger and rate answer different questions on
  purpose, and a test pins the distinction — the mutation that widens the trigger initially
  survived every other test in the suite.

- **The scoring engine failed its own written acceptance criterion.**
  `docs/scoring-system-design.md` §5.2 specifies that a pre-profit name lands in **Tier
  3–5** and that "no bankrupt-adjacent name outranks a mega-cap compounder". RIVN scored
  **74 / Tier A**, ahead of AAPL 67 and MSFT 73.

  Beyond the runway defect, the `pre_profit_growth` profile weighted the pillar these
  companies fail at **15%** (quality 10 — gross margin 7.5%, operating margin −50.4%) and
  the pillar they ace at **35%** (growth 98). For a pre-profit company "can this become
  profitable" *is* the quality pillar's question, so burying it under growth measured the
  wrong thing. Rebalanced to **Q 0.25 / G 0.25**.

  Measured together: RIVN **74 → 60**, Tier **A → B**, health pillar 82 → 63. Only RIVN
  moved — `cash_runway_q` appears in one profile and the weight change touches only that
  profile, so the other six goldens are byte-identical. The final ordering puts every
  mega-cap above the cash-burner, which is what §5.2 asked for.

  **Two limitations, stated because they do not go away.** First, this re-calibrates curves
  that have **never been validated against forward returns**; §5.2 is a plausibility
  expectation written down in advance, not a market fact, so enforcing it substitutes one
  judgement for another rather than adding evidence. Second — and this matters for the only
  reason `score_history` exists — **the pre-profit series breaks here**: rows recorded
  before today come from the old formula, rows after from the new one, and there is **no
  backfill**. Any future calibration study must treat 2026-08-10 as a discontinuity for
  `pre_profit_growth` and for nothing else.

- **The Portfolio tab made the comparison the Screener refuses to make.** `ScreenerTab`
  carries a prominent warning that composites from different profiles are not one
  measurement — citing "a bank's 70 and a pre-profit growth company's 74", which were the
  live JPM and RIVN values. `PortfolioTab` then rendered those same composites in one
  column, adjacent rows, with no classification and no caveat.

  `store.latest_scores` already returned `classification`; the endpoint was dropping it.
  Each score now shows the profile that produced it, and the table carries the Screener's
  caveat **in the Screener's own wording** — two tabs describing one limitation differently
  is how it got lost in the first place. Not grouped: weights, P&L and concentration are
  portfolio-level figures that need a single list, and the portfolio lists holdings rather
  than ranking them.

---

## 2026-08-10 — currency correctness, scoring guards, a crash, and the tests that were missing

Full three-lens review (finance / engineering / UI) run against every fixture by executing
the code rather than reading it. Backend **153 → 246 passing** plus 3 deliberate xfails;
frontend **22 → 44**. Every behavioural fix below was mutation-tested: reintroducing the
defect fails only the tests that own it.

### Fixed

- **A company's statements and its shares can be in different currencies, and the DCF
  compared them directly.** 0700.HK reports in **CNY** and trades in **HKD** — confirmed
  against Tencent's published FY2024 revenue of RMB 660,257m, which the fixture matches to
  the yuan. Enterprise value was built from statement cash flows and bridged with
  `totalDebt`/`totalCash` (which follow the statements), then divided by shares and
  compared against an HKD price.

  Which `info` field sits on which side of the rate is **measured, not assumed** — yfinance
  documents none of it. Against the quarterly statements, 9988.HK's `totalDebt` and
  `totalCash` come back at **1.0000** and **0.9998** (reporting currency), while 0700.HK's
  `bookValue` and `trailingEps` sit **1.13×** their statement equivalents against a CNYHKD
  spot of 1.1627 (trading currency). `financialCurrency` was not in the `info` whitelist,
  so the app could not previously detect the mismatch at all.

  Corrected at seven boundaries: the DCF equity bridge, the WACC capital-structure weights,
  `resolve_beta`'s peer D/E (each peer on its own rate), `fcf_yield`, `ffo_yield`,
  `comps.ev_implied`, and Altman Z's `equity_liabilities` term. Measured on 0700.HK —
  upside **+30.5% → +44.5%**, fair value **628.44 → 695.47 HKD**, `fcf_yield` score 64 → 68,
  composite **74 → 75**. The unit-free diagnostics (terminal-value share, implied exit
  multiple) are deliberately *not* scaled; the WACC does move (7.69% → 7.66%) because its
  weights were genuinely mixed.

  `fx_rate` returns **None** rather than a fallback constant when unreachable — a stale
  risk-free rate moves a valuation a little, a wrong FX rate rescales all of it. Callers
  then withhold the upside, drop the two market-cap yields, and report Altman Z as `n/a`
  with the reason. Pinned by `-m network` tests so a provider change cannot move every HK
  valuation silently.

- **A dividend cut to zero *improved* the valuation pillar.** yfinance omits
  `dividendYield` for a non-payer rather than sending 0, and `None` reads as *unreported*,
  so the metric left the pillar average instead of scoring its 20-point floor — raising the
  average it left behind. Measured on JPM, changing nothing else: **1.68% → 58, 0.10% → 51,
  zero → 60**. A suspended dividend beat a token one and recovered the whole composite,
  across exactly the profiles where a cut matters most (staples, utilities, REITs, banks,
  insurers). Now scored as zero, with `dividend_yield_assumed_zero` raised only where the
  profile uses the metric. Latent on the fixtures — both are payers — so six direct tests
  pin it.

- **A cost basis of `0` took down the Portfolio tab, unrecoverably.** `unrealized_pnl` and
  `unrealized_pnl_pct` do not share a null condition — zero cost is a real gain and an
  undefined return — and the renderer read the second off the first's guard. The
  `TypeError` fired inside the component's own render, so `ErrorBoundary` unmounted the
  whole tab *including the add/edit form needed to fix the position*: the only way back was
  deleting `app.db`. Reachable by typing `0` in a field whose sibling placeholder suggests
  `0`. The row arithmetic moved out of the endpoint into `main.position_values` so the
  contract could be tested at all — being inline is why the shape shipped unchecked.

- **Two ratios paired figures from different fiscal years.** `_credit_spread` and
  `ratio_analysis`'s interest coverage each called `_latest` twice, independently, and
  `_latest` walks back until it finds *anything*: AAPL resolved EBIT at **2025-09-30** and
  Interest Expense at **2023-09-30**, so the 33.8× coverage on screen — and scored 100 in
  the Health pillar — was a ratio of two different businesses. Both legs are now pinned to
  the newest period reporting both, and that period is displayed. AAPL reads **29.06× in
  2023**; both score 100, so no composite moved and the goldens could never have caught it.

- **The DuPont leverage cap fired on banks.** JPM's equity multiplier is 12.2 because
  deposit-funded intermediation is what a bank is, and the guard cut ROE **78.4 → 70** while
  raising `dupont_leverage_cap_applied` — which reads to a user as an accusation of
  financial engineering. The bank profile already measures capital adequacy properly via
  `equity_assets`. Exempted through `sector_weights.LEVERAGE_IS_STRUCTURAL`: JPM quality
  **75 → 79**, composite **70 → 71**, flag gone. AAPL (multiplier 4.9, ROE 149%) stays
  capped — that is what the guard is for. REITs are deliberately not exempt.

- **A missing debt figure read as a debt-free company.** `(totalDebt or 0)` moved AAPL's
  fair value **143.99 → 147.41** with nothing on screen to say why, while `ratio_analysis`
  correctly returned `None` for the same input. The DCF still computes — refusing to value
  a company over one absent field is worse — but now names the leg it assumed, on the audit
  row.

- **`null >= 0` is `true` in JS**, so an unavailable portfolio P&L rendered green. Same bug
  already fixed once on the DCF upside chip.

### Changed

- **A DCF is no longer presented as an answer for company types it does not fit.** O
  returned a confident **−63.0%** upside off a base cash flow that treats a REIT's property
  acquisitions as maintenance capex; a bank has no `CFO − CapEx` at all. The scoring engine
  already knew — both profiles drop `dcf_upside_pct` — so the card now exports
  `dcf_applicable` and the Financial Models tab states it. The model is still shown; it is
  not shown as a result.
- **The DCF panel names its currency.** An unlabelled `628.44` sat four lines under a header
  reading `Mkt cap 4.33T HKD`, in a different unit. Where a conversion happened the audit
  row states the reporting currency and the rate used.

### Added

- **`tests/test_plausibility.py` — the §5.2 acceptance criteria as assertions.** The design
  doc specifies "RIVN … Tier 3–5" and "no bankrupt-adjacent name outranks a mega-cap
  compounder"; RIVN scores **74 / Tier A**, above MSFT 73, JPM 71, XOM 70 and AAPL 67. The
  profile weights the pillar it fails at 15% (quality 10 — operating margin −50.4%) and the
  one it aces at 35%, and `cash_runway_q` reads 27.3 quarters because it divides cash by
  operating burn and ignores capex.

  Nobody noticed because **`golden_scores.json` had recorded 74/A as the expected value**.
  Snapshot tests catch unintended change and are structurally blind to a wrong answer that
  never changes — the third time that limitation has bitten this codebase. Filed as
  `xfail(strict=True)`: reported in every run, and an error the moment a calibration change
  fixes it. The remedy is a pending decision, recorded in `TODOLIST.md`.

- **Tests for the two modules doing unaudited maths.** `comps.py` (20) — the
  football-field interquartile band, the positive-only peer median, the EV→equity bridge in
  `ev_implied`. `indicators.js` (24) — Wilder's RSI against his own worked dataset, MACD
  alignment and EMA seeding. Both were already correct; neither had a single test.

  Mutation testing then found two holes in the *new* tests: a period-2 RSI case cannot
  distinguish Wilder smoothing from a plain mean (at n=2 the recurrence collapses to
  `(avg + x)/2`), and nothing pinned the EMA's SMA seed until a slope-1 ramp was added,
  where the SMA seed puts MACD's first point at exactly **7.0** against **−4.97** for a
  raw-value seed.

- **`main.position_values`** and 11 tests, pinning which portfolio fields can be null and
  when — the contract whose violation caused the crash above.

---

## 2026-08-07 (c) — GMT+8 clock, 1-minute bars, chart drawings

### Fixed

- **The chart showed UTC, which matched neither the exchange nor the reader.**
  yfinance returns exchange-local timestamps and the backend converts them to
  epochs correctly, but lightweight-charts renders an epoch as UTC and has no
  timezone setting. Measured: AAPL's 09:30 ET open drew as **13:30**, and
  0700.HK's 09:30 HKT open drew as **01:30**. Intraday bars are now shifted to
  **GMT+8** at the chart boundary (`charttime.js`), one clock for every market.
  Daily and weekly bars are date strings and pass through untouched — a US daily
  bar dated 2026-08-06 is that session, not a moment to be shifted.
  Consequence, stated in the UI: a US session runs **21:30 → 03:59** in GMT+8 and
  therefore spans two calendar dates. Inherent to the choice, not a defect.

### Changed

- **1-day charts use 1-minute bars** (was 2m): 390 bars, the finest Yahoo serves
  and its most rate-limit-prone feed. No indicator behaviour changes — day-based
  windows already exceeded a single session at 2m.

### Added

- **Trendline and horizontal-level drawing tools.** lightweight-charts@5.2.0
  ships *no* drawing tools (checked: `TrendLine`/`DrawingTool`/`LineTool` — zero
  matches), only the primitive API, so the renderer, hit-testing, drag handles
  and pixel↔price/time conversion are all custom (`drawingPrimitive.js`).
  Draw, select, drag either endpoint, delete, clear. While a tool is active or a
  handle is held, the chart's own pan/zoom is switched off so the canvas does not
  fight the cursor for the gesture.
  Persisted in SQLite per ticker as **true UTC epochs**, never chart-space time,
  so a drawing survives a change of display timezone. `store.py`, `main.py`
- **The local AI can read your drawings** — through the deterministic engine, not
  by looking at pixels. `drawings.py` computes the price on the line today, its
  slope per day, distance from current price, and how many bars came within 0.5%
  of it; the AI receives those figures and comments on them. Every drawing is
  tagged `drawn_by: "user"` and the context block says in words that these are
  the reader's assertions rather than engine output — without that the model
  would discuss a hand-drawn level as though the system derived it, which is the
  one thing the AI in this app must never do.
  **Unverified end-to-end:** Ollama is still not installed, so the geometry is
  tested offline but no model has ever consumed it. See `TODOLIST.md`.

### Tests

153 offline (was 140): 13 new in `test_drawings.py` covering line extrapolation
beyond the drawn segment, degenerate (vertical) trendlines, touch counting at the
0.5% tolerance, and the user-assertion labelling that keeps a drawn level from
reading as a computed one.

---

## 2026-08-07 (b) — Ticker search, finer chart bars, day-based indicators

### Added

- **Typo-tolerant search box with a clickable result list**, replacing the bare
  text input that sent whatever you typed straight to yfinance — one wrong
  character produced an empty chart and no explanation.
  Two tiers, merged on one relevance scale (`search.py`):
  - **local**: SEC EDGAR's symbol/name list via `obb.equity.search(provider="sec")`
    — 10,398 US symbols, free, no key, cached to disk for 30 days. Fuzzy-matched
    with difflib. **2–3 ms** warm.
  - **remote**: `yf.Search`, the only route to Hong Kong and other non-US names.
  Ranking is tiered so an exact symbol always wins, but a remote hit outranks a
  local *name* match — the measured failure being that "tencent" matched Tencent
  **Music** (a US listing) while 0700.HK, the wanted answer, fell off the list.
  - Latency work: a first pass took **1.85 s** on "microsft" scanning all 10,398
    rows twice. Bucketing fuzzy candidates by first character plus difflib's own
    `real_quick_ratio`/`quick_ratio` prefilters brought the local tier to 2–3 ms.
    The trade-off is stated in the code: a typo *in the first character* is not
    corrected.
  - `enable_fuzzy_query=True` on the Yahoo call, which is **off by default**.
    With it off Yahoo returns nothing at all for `microsft` or `tencnt`; with it
    on both resolve (and `tencnt` -> 0700.HK), and the call gets *faster* —
    1645 ms -> 278 ms, because the no-match path is the slow one. A 3 s timeout
    keeps a slow lookup from stalling a per-keystroke dropdown.
- **One-click chips** under the search box for watchlist/holdings (new
  `/api/portfolio/tickers` — deliberately separate from `/api/portfolio`, which
  prices every position live) and recently viewed tickers (`recents.js`,
  localStorage).

### Changed

- **Chart bars are much finer up to 2 years** (`PERIOD_INTERVALS` in `main.py`).
  Measured against live Yahoo responses, because these are hard API limits:

  | period | was | now | bars |
  |---|---|---|---|
  | 1d | 15m | **2m** | 195 |
  | 5d | 60m | **5m** | 390 |
  | 1mo | 1d | **30m** | 299 |
  | 3mo / 6mo / 1y / 2y | 1d | **1h** | 441 / 868 / 1,749 / 3,487 |
  | 5y / max | 1d | 1d / 1wk | — |

  **5y and max cannot go finer.** Sub-hourly data is capped at the last 60 days
  (3mo at 30m returns *zero* bars) and hourly at 730 days (5y at 1h returns
  *zero* bars). `/history` now falls back to daily rather than rendering an
  empty chart when a name has no intraday history.

- **Indicator windows are now measured in trading days, not bars.** Every period
  in `indicators.js` counted bars, so finer candles silently redefined every
  indicator: on 1h bars "MA50" was a 50-bar ≈ **7.2-trading-day** average, and
  RSI(14) was ≈ 2 days. This already affected the 1d/5d tabs before this change;
  serving intraday bars up to 2y would have spread it across the whole chart.
  `/history` now returns a measured `bars_per_day` — derived from the data, not
  hard-coded, because Hong Kong's session is shorter than New York's — and
  `barsForDays()` converts. MA50 on a 1y hourly chart is now a 350-bar average,
  which is 50 trading days, as the label says.

  Consequence, stated plainly: a window that needs more history than the period
  holds is **not drawn**, because a 50-day average does not exist inside one
  session. On 1d and 5d no moving average is available; on 1mo, MA10 and MA20
  are, MA50 is not. The chart says which and why rather than drawing a
  differently-meaning line under the same label.

### Tests

140 offline (was 119): 21 new covering search ranking, typo tolerance, remote
failure degradation, the period->interval contract (including the two zero-bar
limits above), and `bars_per_day`.

---

## 2026-08-07 — Comparability, beta methodology, forensic checks

Acts on the priorities in [docs/quant-review-2026-08-06.md](docs/quant-review-2026-08-06.md)
§6 and four defects found reading the code afterwards. Every figure below was
measured against the seven committed fixtures with the risk-free rate pinned.

### Fixed

- **The Screener ranked across company types, which is not a defined comparison.**
  `score_batch` sorted every card by `composite_score` regardless of
  classification, and the UI numbered the result 1..N. Two composites from
  different profiles are outputs of different formulas: the profiles score
  different metric sets (RIVN's valuation pillar was one metric, AAPL's four),
  weight the pillars differently (G is 35% for pre-profit and 10% for a bank),
  score some shared metrics on different anchor curves (`RELAXED_ND_EBITDA`),
  and renormalize around whichever pillars had coverage.
  **Measured:** holding every pillar score fixed and changing *only* the weights
  to one common ruler moved three of seven positions — RIVN 2nd→6th, JPM 4th→2nd,
  O 7th→4th. Ranking is now grouped by classification and never crosses one;
  single-member groups are marked `comparable: false` and left unranked.
  On the default seven-ticker input only `technology` has two members, so the
  tab now shows plainly that there was almost no valid ranking in it.
  `main.py:score_batch`, `ScreenerTab.jsx`

- **The classifier read the one field the codebase had already rejected.**
  `classify()` chose `pre_profit_growth` off `info["freeCashflow"]`, which
  yfinance reports annually for some issuers and for a single quarter for others
  (MSFT 16.4B vs 67.0B on the statement, 0.24×). That field decides the
  *profile*, and the profile decides the whole model — a misroute changes every
  metric and weight, not one number. Now takes the period-verified statement FCF
  the rest of the app uses. **No fixture changes classification**; this closes a
  latent hazard rather than a live wrong answer. `sector_weights.py`, `scoring.py`

- **The football field drew the DCF bar from the sensitivity grid's corners.**
  The reference doc (§5.2) specifies the 25th–75th percentile; the code took
  min/max, which is the compounded worst and best case of two assumptions moved
  together. **Measured widths:** AAPL 55.27→26.73, MSFT 132.95→64.00, XOM
  30.26→14.42, O 32.50→14.31, 0700.HK 330.00→149.08. The width was load-bearing:
  0700.HK read `in range` only because of the corners and reads `price below`
  against the interquartile band. `comps.py`

- **The Momentum pillar contained a metric that opposed the other three.**
  `price_vs_200dma`, `range_52w_pos` and `rel_52w_change` all reward price going
  up; `analyst_upside` rewards price being *below* a target, so a rally raised
  three and lowered one and they partly cancelled. It is a valuation signal and
  now sits in the Valuation pillar for every profile. **Measured:** momentum
  moves up to 18 points (0700.HK 42→24), composite −3 to +1, AAPL crosses B→A
  (64→67). `sector_weights.py`

- **`ffo_yield` is not NAREIT FFO** — it is net income plus total D&A, with no
  deduction for gains on property sales. yfinance exposes no gain-on-sale-of-real-
  estate row at all, so the correct figure cannot be built from this source. The
  computation is unchanged (candidate adjustments scored 69–77 against 71 on O,
  ~0.5 composite points) but cards that score it now carry `ffo_yield_is_proxy`
  instead of implying a precision the data cannot support. `scoring.py`

### Changed

- **Peer betas are unlevered before the median and re-levered to the target**,
  per reference doc §1.1.2 — previously a raw levered median, which imported the
  peers' balance sheets along with their business risk:
  `Bu = Bl / (1 + (1-Tc)·D/E)`, then re-levered at the target's own D/E. Needs
  each peer's leverage, so `get_peer_snapshot` now carries `total_debt` (free —
  same `info` call). Degrades in order: re-levered median → levered median (when
  too many peers lack leverage) → neutral 1.0, and the result is held inside the
  same credibility band as a reported beta. `beta_source` records which path ran.
  This is the [Simply Wall St](https://github.com/SimplyWallSt/Company-Analysis-Model)
  spec item with the best evidence-per-hour; their published ERP and 5-year-average
  risk-free rate are **not** done (the free `treasury_rates` call returns only
  1 year — 249 rows, mean 4.27% vs spot 4.63%). Their terminal-growth-equals-10Y
  rule was deliberately **not** adopted: at a 4.6% yield it sets terminal growth
  above long-run nominal GDP, which reference doc §1.1.3 forbids.
  `financial_models.py`, `comps.py`, `data_provider.py`, `main.py`

### Added

- **Forensic checks panel** on the Scorecard: Altman Z, Piotroski F, Sloan
  accrual ratio, net share issuance — the four highest-evidence, lowest-cost
  gaps against GuruFocus, all computable from statements already fetched.
  **Displayed, never scored.** The composite already blends ~40 anchor curves
  that have never been validated against forward returns; four more unvalidated
  curves would move every score without adding evidence. Each row prints its
  published threshold so the reader applies it.
  Applicability is explicit rather than silent: Z returns `n/a` with a reason for
  banks and insurers (no working-capital or sales term) **and for REITs and
  utilities** — the O fixture scores 1.08, Altman's "distress" band, for an
  investment-grade REIT covering interest 2.0×, because Z's sales/assets and
  working-capital terms read an asset-heavy levered balance sheet as failure.
  Altman's Z'' variant covers those and is not implemented. `forensics.py`

### Tests

119 offline (was 94): 21 new in `test_forensics.py`, 5 new unlever/re-lever cases
in `test_valuation.py`. Golden snapshots regenerated — the diff is the record of
the pillar move and is reproduced above.

---

## 2026-08-06 (d) — Readability: ratio quality bars, revenue trend, scorecard verdict

Verified in a real browser over CDP.

### Fixed

- **The revenue trend chart could not show what it was for.** Bars were drawn as
  `revenue / max`, and because a mature company's revenue barely moves, every bar
  came out nearly the same length: AAPL's four years spanned **92.1%–100%** of the
  width — a 7.9pp visual difference for a real 8.6% change. XOM was worse: its
  revenue *fell* (−16.0%, +1.4%, −4.5%) and the bars did not show it at all.
  Truncating the bar axis would have made the difference visible by overstating
  it — a bar's length is its value — so the form changed instead, per the
  dataviz method (trend over time → line; above/below a baseline → diverging bar):
  - **level** is now a line with a near-range baseline, which is legitimate for a
    line and makes the shape readable;
  - **year-on-year change** gets its own zero-centred diverging bars, where the
    real spread lives.
  Every year's absolute revenue is still printed beside its bar, so no value is
  reachable only by hovering.

- **Revenue axis labels pointed at the wrong heights.** First pass placed the
  min/max labels at the top and bottom of the plot box while the line was inset
  by its padding. They are now pinned to the actual plotted y positions.

- **The football field's price marker was drawn inside every row**, so it read as
  a per-row tick rather than one reference. It is now a single rule spanning the
  plot with a value tag, plus a labelled min/mid/max axis and a per-method
  verdict (`price above` / `price below` / `in range`). The verdict wording is
  spelled out because "above" alone did not say *what* was above what.

### Added

- **Quality bars on every ratio.** The Financial Models tab showed raw numbers
  with no indication of whether they were good — the reader had to know from
  memory that a 1.0 current ratio is mediocre. Each ratio now carries the 0–100
  score the scorecard already computes from its calibrated anchor curves, as a
  small colour-banded bar. **No new thresholds were invented** — it reuses the
  engine covered by the golden tests, so the two tabs cannot disagree about the
  same number. Metrics a company's sector profile drops (EV/EBITDA for a bank)
  render a dashed "not scored for this type" bar rather than an empty gap.
  Measured on AAPL: EV/EBITDA 27.2 → **7**, operating margin 32.6% → **100**,
  current ratio 1.0 → **50**. `ModelsTab.jsx`

- **A computed verdict line on the Scorecard**, above the pillars: e.g. "Mixed
  overall at 64/100. Quality is the strongest pillar (82), valuation the weakest
  (22)." Deliberately composed from the pillar scores rather than written by the
  LLM — it must work with Ollama offline, never state a figure the engine did not
  produce, and say the same thing every time. It also names any pillar excluded
  from the composite and flags sub-HIGH confidence.

- `scoreColor` moved into `format.js` and shared, replacing the copy that lived
  in `ScorecardTab` — the Models tab needed the same banding and two definitions
  would have drifted.

### Changed

- The DCF panel title said "5-year FCFF", which stopped being true when the model
  became two-stage. It now reads "two-stage FCFF" and states the actual shape
  from the payload (`5 explicit years + 5-year fade`).
- Opening the Financial Models tab now also fetches `/api/score` (cached, so
  near-free) and therefore records a score-history row. Harmless — history is
  upserted once per ticker per UTC day, so it is the same row the Scorecard tab
  would have written.

### Not done (deliberately)

Two options offered and not chosen: expanding pillar metric detail by default,
and grouping the Scorecard into sections. Both left as-is.

---

## 2026-08-06 (c) — Chart: SEC event markers, volume axis, click-to-open, interactions

Verified in a real browser (headless Chrome driven over CDP), not by inspection.

### Fixed

- **Volume was drawn against the price axis.** The histogram sat on a hidden
  `priceScaleId: 'vol'` overlaid on the price pane, so the only visible axis
  beside 34M–132M volume bars was the *price* scale reading ~310. The data was
  never wrong — verified `auto_adjust=True` does not alter Volume and the API
  serves the true figures (AAPL 2026-07-06 = 53,590,000). Volume now has its own
  pane and its own scale, so it cannot be misread.
  *Known cosmetic limit:* in a pane this short lightweight-charts renders only
  the last-value badge (`49.18M`) and no intermediate ticks. Tried a custom
  price formatter to force them; it changed the badge format but produced no
  ticks either, so it was reverted rather than left as unexplained complexity.
  The value is readable from the badge and the hover legend.

- **News dots flashed and could not be clicked.** The popup was rendered under
  the cursor with `pointer-events: auto`. Hovering it took the mousemove away
  from the chart, the chart reported "cursor left", the popup unmounted, the
  chart got the cursor back, and it re-mounted — forever. Split into a
  `pointer-events: none` hover **preview** that cannot steal the cursor, and a
  **click-to-pin** panel that is the interactive one, with a close button.
  *Verified over CDP:* preview stayed visible on **20/20** jitter samples on the
  marker (the flash test), a click produced a pinned panel with a live link
  (`sec.gov/Archives/edgar/data/320193/...-index.htm`), and the panel survived
  the cursor moving away.

- **Markers only appeared on exact date matches.** A marker was drawn only where
  a bar's date equalled a news date, while the popup used a ±3-day window — so
  the dots and the popup disagreed, and any event on a non-trading day produced
  no dot at all. Events are now snapped to the next trading bar on or after
  their date (clamped to the last bar for events dated after it, e.g. today's
  news against yesterday's close), and both the dot and the lookup use that
  same bar.

### Added

- **SEC filings as chart events**, because the real cause of "only 2 dots" was
  the data, not the chart: yfinance returns 20 news items for AAPL spanning
  **3 distinct dates**, of which 2 fell inside the chart range. The chart was
  already drawing every dot it had. New `provider.get_filings()` (SEC via
  OpenBB — free, no key) adds **278 events across 140 distinct dates back to
  2021** for AAPL. Measured on a 5-year chart: **142 dot-bars, or 62 with
  insider filings off by default**, against 2 before.
  Filing types are mapped to categories (`10-K/10-Q → earnings`,
  `8-K → material`, `3/4/5 → insider`) and everything else — 144, SC 13G/A,
  PX14A6G — is dropped as chart noise.
  **US-only:** EDGAR has no CIK for HK listings, so `.HK` tickers return `[]`
  without paying a round-trip to fail, and the UI says so rather than leaving
  it unexplained.

- **`GET /api/stock/{ticker}/events`** — news + filings merged, with per-category
  counts and a `filings_supported` flag. Deliberately separate from `/news`:
  the AI context keeps consuming headlines only, because 217 Form 4 filings
  would crowd a 7B model's prompt out of the stories that explain a price move.

- **Marker type filter** — one chip per category with its live count; clicking
  toggles it. Insider filings (217 of 278 for AAPL) start **off**. Markers live
  in their own effect, so toggling a filter no longer rebuilds the chart and
  throws away your zoom.

- **Standard chart interactions**: magnet crosshair (snaps to OHLC), Lin/Log/%
  price-scale modes, zoom in/out buttons, Reset, and double-click-to-fit.
  Scroll-to-zoom and drag-to-pan already worked but were undocumented — the
  caption now says so.

### Verified, no change needed

Volume figures themselves: `auto_adjust=True` leaves Volume untouched, and the
served values match the source exactly.

---

## 2026-08-06 (b) — Valuation accuracy: beta, two-stage DCF, credit spread, jurisdiction tax

All measured on the committed fixtures with the risk-free rate pinned to 4.3% so
the before/after is not contaminated by treasury drift.

### Fixed

- **An unvetted beta was the single largest error in the whole valuation.**
  `_wacc()` trusted `info["beta"]` with only an `or 1.0` guard for `None`.
  yfinance reports **0.173 for XOM** — implausible for an oil major — which
  produced WACC 5.11% and made the stock look 33.9% undervalued. Sensitivity
  measured across the plausible range:

  | beta | WACC | fair value | upside |
  |---|---|---|---|
  | 0.17 (reported) | 5.11% | 203.02 | **+33.9%** |
  | 0.60 | 7.13% | 111.23 | −26.6% |
  | 0.90 | 8.53% | 83.69 | −44.8% |
  | 1.10 | 9.47% | 71.41 | −52.9% |

  A **79-point swing in upside from one field.** New `resolve_beta()` keeps a
  reported beta only inside `[0.3, 2.5]`, otherwise substitutes the median of the
  peers' betas, otherwise 1.0. The chosen beta, its source and the raw reported
  value are all returned so the substitution is auditable.
  *Live impact:* XOM upside **+32.8% → −55.7%**, scorecard 75 → **69**
  (`dcf_upside_pct` metric 84 → 0). `backend/financial_models.py`

- **Peer-median beta does not rescue the case that motivated it — and now says
  so.** Measured across sectors, peer betas are usually fine (AAPL 4/4 usable,
  JPM 4/4, KO 4/4, 0700.HK 3/4) but **yfinance's energy betas are broken
  sector-wide**: XOM's peers return CVX 0.488, COP 0.123, SHEL **−0.218**,
  BP **−0.212**. Only one clears the credibility band, and 0.488 is still
  implausible. A median of one observation is not a median, so `MIN_PEER_BETAS = 2`
  makes those cases fall through to the neutral 1.0 default rather than
  laundering a single bad number as "peer evidence".

- **Every company paid an identical cost of debt.** `cost_of_debt = rf + 0.015`
  was flat, so a net-cash issuer and a highly levered REIT were charged the same.
  Measured: all seven fixtures returned `cost_of_debt_after_tax = 0.046`,
  identical to four decimal places. Replaced with a synthetic-rating ladder keyed
  on interest coverage (EBIT / interest). *Live impact:* MSFT (55.4× coverage)
  and XOM (69.4×) pay 0.6%, O (2.04×) pays 3.0% — after-tax Kd 4.13% vs 6.03%.

- **Hong Kong issuers were taxed at the US 21%.** `tax_rate_for()` now resolves
  the statutory rate from the listing currency (HKD 16.5%, USD 21%); yfinance does
  not forward a country field through the `get_fundamentals` whitelist, so currency
  is the proxy. The same rate now feeds NOPAT in the `roic` metric, which had also
  been hardcoded at 21%. *Impact is small and was measured before being
  prioritised:* 0700.HK fair value 490.16 → 488.30 in isolation (0.4%), because tax
  only scales the debt leg and debt is 9% of that capital structure. 0700.HK
  `roic` metric 95 → 96.

- **FCF and net income could still drift apart.** `_statement_fcf()` and the
  net-income lookup scanned for their periods independently — they happened to
  agree on all seven fixtures, but nothing enforced it, which is how the FCF bug
  fixed earlier today arose in the first place. `_statement_fcf()` now returns
  `(period, value)` and `fcf_conversion` pins net income to that exact period via
  the new `_value_at()`, dropping the metric (with a
  `fcf_conversion_period_mismatch` flag) rather than computing a mixed-basis
  ratio. When FCF falls back to `info["freeCashflow"]` there is no verified period,
  so conversion is not computed at all.

### Changed

- **Two-stage DCF: 5 explicit years + 5 fade years, replacing a single 5-year
  fade.** The old shape compressed a durable compounder's entire growth phase into
  five years. *Measured (fair value, upside):* MSFT 179.89 → **319.49**
  (−63.1% → −34.5%), AAPL 112.68 → **143.99** (−63.8% → −53.7%), 0700.HK
  490.16 → **628.44** (+1.8% → +30.5%), O 19.29 → **23.18**.

  It also fixed the terminal-dominance problem as a by-product, which was not the
  stated goal: **terminal value fell from 72–88% of enterprise value to 51–66%**
  (XOM 88% → 51%, AAPL 72% → 55%, MSFT 73% → 60%), because ten explicit years
  capture value the perpetuity used to absorb.

- **DCF trust diagnostics** are now returned and shown in the Financial Models
  tab: `terminal_value_share` (with a >75% warning line, the conventional
  threshold above which the perpetuity rather than the forecast is driving the
  answer) and `implied_exit_ev_ebitda` — what multiple the terminal value assumes
  the market pays in year 10, next to today's multiple. This is the check that
  explains the mega-cap results: AAPL's DCF implies exiting at **8.5×** EBITDA
  against **27.2×** today, MSFT **5.0×** against **18.9×**. The model's negative
  verdict is an assumption of severe multiple compression, now visible instead of
  buried. The panel also surfaces the beta and its source, the credit spread and
  coverage, the tax rate, and the exact FCF period used.

- **Peer discovery falls back to FMP.** `suggest_peers()` keeps the curated map
  first — FMP is measurably worse where a curated list exists (UPS → HWM, GD, MMM)
  — and uses `obb.equity.compare.peers(provider="fmp")` only for the rest.
  Verified working on the free tier and it covers HK. *Impact:* ASML went from no
  peers to `MU, AMD, CSCO, AMAT` and its football field from 2 bars to 3.
  Successes are cached for the process lifetime; failures are not, matching the
  `risk_free_rate` convention. `backend/comps.py`

- `dcf_valuation()` stays a **pure function**. Peer betas are resolved by the
  caller and injected, and `main._peer_betas()` only fetches when the reported
  beta is already implausible — so the common path makes no extra network calls,
  the offline test suite stays offline, and the AI endpoints resolve it inside
  `asyncio.to_thread` rather than on the event loop.

### Score re-basing

Regenerating the golden snapshots moved three of seven fixtures. Every other
score is byte-identical.

| Ticker | Composite | Cause |
|---|---|---|
| XOM | 75 → **69** | beta 0.173 → 1.0; `dcf_upside_pct` 84 → 0 |
| 0700.HK | 73 → **75** | two-stage DCF + HK tax; `dcf_upside_pct` 52 → 82, `roic` 95 → 96 |
| MSFT | 72 → **72** | `dcf_upside_pct` 0 → 7 (valuation 31 → 33) |
| AAPL, JPM, O, RIVN | unchanged | AAPL's upside improved −63.8% → −53.7% but is still past the −40% anchor floor, so the metric stays 0 |

### Verified, no change needed

Checked against the fixtures before assuming a problem existed:
`Interest Expense` is reported **positive** by yfinance, so interest coverage was
never sign-flipped; the four DuPont inputs already resolve to one period on all
seven fixtures; `sharesOutstanding` agrees with `marketCap / price` to within
0.01% (RIVN 0.27%), so per-share fair value was never distorted; and
`revenue_cagr_3y` genuinely spans 3 years on every fixture.

### Still open

- The beta credibility band catches extremes, not a plausible-but-wrong 0.45.
- `EQUITY_RISK_PREMIUM` is still a flat 5% for every market and period, and HK
  issuers still discount at the US 10Y.
- XOM's growth input is 0% (analyst consensus), which does more work in its
  −55.7% result than the beta fix does. Growth sourcing was not in scope here.

---

## 2026-08-06 (a) — Score history, screener, portfolio; scoring FCF fix; async AI

### Fixed

- **The scorecard was still using the FCF source the DCF fix rejected.**
  The 2026-08-02 entry below fixed `dcf_valuation()` to read free cash flow from the
  cash-flow statement, but `scoring.py` was never updated and kept reading
  `info["freeCashflow"]` for **both** `fcf_yield` (valuation pillar) and
  `fcf_conversion` (quality pillar). Re-measured 2026-08-06, the field is still a
  single quarter for some issuers and annual for others: MSFT **0.244×**, GOOGL
  **0.309×**, 0700.HK 0.684×, XOM 0.875×, AAPL 1.091× of the annual statement.
  Worse, `fcf_conversion` divided that possibly-quarterly figure by net income taken
  from the *annual* income statement — a mixed-basis ratio, not a conversion rate.
  `extract_metrics()` now uses `_statement_fcf()` first and falls back to
  `info["freeCashflow"]` only when the statement lacks both legs, raising a new
  `fcf_from_info_unverified_period` flag when it does.
  *Impact* (fixtures, risk-free rate pinned): MSFT `fcf_conversion` metric score
  **7 → 30** and `fcf_yield` **21 → 38**, composite 70 → **72**; 0700.HK composite
  68 → **72** (valuation 46 → 59, quality 80 → 85); XOM 72 → **74**; AAPL 65 → **64**.
  Verified period alignment: `_statement_fcf` and the net-income lookup resolve to
  the same period on all six fixtures. MSFT's resulting 0.501 conversion is real —
  FY26 net income $133.7 B against $67.0 B FCF. `backend/scoring.py`,
  `docs/scoring-system-design.md`

- **Scorecard drew a full-width bar for pillars excluded from the composite.**
  `ScorecardTab` branched only on `data.score === null`, but a pillar can carry a
  real score *and* `insufficient: true`, in which case the composite drops it. A
  pillar could read 97 while contributing nothing. It now renders the score struck
  through with the availability percentage and an explicit "excluded from the
  composite" note. `frontend/src/components/ScorecardTab.jsx`

- **AI replies were not reproducible.** Ollama defaults to `temperature 0.8`, so the
  same question produced a different answer each time — next to a deterministic
  scoring engine. Now `temperature: 0`, fixed `seed`, `top_p: 1`.
  `backend/ai_client.py`

### Added

- **Score history (SQLite).** Every `/api/score/{ticker}` and every screener row
  upserts one row per ticker per UTC day into `backend/data/app.db`, storing the
  composite, all five pillars, tier, confidence, coverage — and **the price at
  scoring time**. That price column is the point: the anchor tables in `scoring.py`
  are hand-set heuristics that `docs/scoring-system-design.md` §5 admits are
  validated for consistency, not forward returns. Nothing was previously recorded,
  so the question could not even be asked. New `GET /api/score/{ticker}/history`
  and a composite-vs-price chart on the Scorecard tab. `backend/store.py`

- **Screener tab** — paste a list, score and rank it with the same deterministic
  engine. `POST /api/score/batch` (max 50 tickers, 4-way concurrent fetch,
  duplicates merged). Per `docs/scoring-system-design.md` §4.3, cards below 60%
  coverage are returned but marked `rankable: false` and excluded from the ordering
  rather than silently taking a place they cannot support. Measured: 6 tickers in
  5.1 s on a cold cache.

- **Portfolio tab** — watchlist and holdings with cost basis, live pricing,
  unrealized P&L, weights, top-1/top-3 concentration and a Herfindahl index. A row
  with 0 shares is a watchlist entry. The latest stored score is joined onto each
  row. `GET/POST/DELETE /api/portfolio*`

- **Bull vs bear debate** — `POST /api/ai/debate/{ticker}` runs three separate
  passes (bull → bear → verdict), each seeing the previous, instead of asking one
  model to hold all three views at once. The verdict is instructed not to split the
  difference and to name what would change its mind.

- **pytest suite, 57 tests, fully offline.** Replaces the hand-run
  `backend/test_scoring.py` assert script. Seven real `get_fundamentals` payloads are
  committed to `backend/tests/fixtures/` (280 KB), chosen to cover technology,
  bank, REIT, energy, pre-profit and HK paths plus MSFT as the FCF regression case.
  Golden snapshots of every card are checked in; regenerate deliberately with
  `UPDATE_GOLDEN=1` and review the diff. Verified the snapshots actually fail when
  the FCF fix is reverted (5 of 7 fixtures break; JPM and O correctly do not use FCF
  metrics). Live provider-contract tests are marked `network` and deselected by
  default. `backend/tests/`, `pytest.ini`

- **CI** — `.github/workflows/ci.yml`: ruff + pytest on Python 3.14, and
  oxlint + vite build for the frontend. `backend/requirements-test.txt` keeps the CI
  install to pytest/yfinance/pandas rather than the full 107-package runtime set.

### Changed

- **All AI endpoints stream.** `ai_client` moved from synchronous `requests` to
  `aiohttp`, and chat, outlook, narrative and debate are now `async def` returning
  newline-delimited JSON. Previously a 60–180 s CPU reply parked a uvicorn threadpool
  worker with a 300 s timeout and the UI showed nothing until it finished. Every
  blocking yfinance call inside an async endpoint goes through `asyncio.to_thread`,
  so moving to `async def` did not relocate the stall onto the event loop.
  Verified: `/api/health` takes 2.22 s alone and 2.23 s while a stream is running
  (the 2 s is the Ollama connect timeout itself), and three concurrent streams
  complete in 3.9 s versus 3.5 s for one. **No new dependency** — `aiohttp` 3.14.3
  was already present via OpenBB, and installing pytest shifted no versions.
  `AIUnavailable` becomes a terminal stream event rather than an HTTP error, because
  by the time the model fails the response headers are long gone.

- **TTL cache (15 min) on `get_fundamentals` and `get_peer_snapshot`.** One scorecard
  page load previously fetched the same ticker twice (`/api/score` plus
  `/api/stock/../comps`) on top of four peer snapshots. `get_quote` is deliberately
  left uncached — a live tracker must stay live. Measured: 2.57 s cold, 0.0000 s
  warm. `TODOLIST.md` deferred this until "the first FMP-backed endpoint entering the
  request path"; batch screening is the equivalent trigger, since it multiplies the
  repeat fetches by N. `backend/data_provider.py`

- `full_analysis()` is now wrapped by `_guard` on `/api/stock/{ticker}/analysis`, so a
  model-layer exception returns 502 with a message instead of a bare 500.

### Known gaps — deliberately not addressed here

- **The bull/bear debate and all streaming output are unverified end-to-end.** Ollama
  is not installed on this machine (`localhost:11434` unreachable), so only the
  offline path was exercised: all four AI endpoints emit a well-formed
  `ai_unavailable` event and the UI renders it. Token-level streaming, debate
  staging and reply quality have never been observed running.
- `_statement_fcf()` and the net-income lookup scan for their periods
  independently. They align on all seven fixtures and the golden tests will catch
  drift, but alignment is not enforced by construction.
- The methodology reference is still hard-truncated at 16,000 characters
  (`ai_client._reference_excerpt`), so the back half of a 1,087-line document never
  reaches the model. Retrieval instead of truncation is still open.
- Portfolio totals sum mixed currencies at face value with no FX conversion; the UI
  warns when holdings span more than one currency.

---

## 2026-08-02 — OpenBB installed; DCF correctness fixes

### Fixed

- **Momentum pillar was silently dropped from every scorecard.**
  `get_fundamentals()` whitelists the `info` fields it forwards, and five momentum
  inputs were missing: `twoHundredDayAverage`, `fiftyTwoWeekLow`, `fiftyTwoWeekHigh`,
  `52WeekChange`, `SandP52WeekChange`. Only 1 of pillar M's 4 metrics survived, so
  `available_fraction` (0.25) fell below the 0.4 threshold, `insufficient` was set, and
  the pillar's **15% weight was redistributed away** on every company.
  The bar shown in the UI came from `analyst_upside` alone and was badly unrepresentative
  — 0700.HK displayed momentum **97** while down 13.6% over 52 weeks.
  Verified all five fields are present for US and HK tickers alike.
  *Impact:* coverage 89–92% → **100%**, zero missing metrics. Composite moved −5 to +3;
  AAPL and KO crossed B → A. `backend/data_provider.py`

- **DCF base free cash flow could be off by 4x.**
  `dcf_valuation()` preferred `info["freeCashflow"]`, which yfinance reports annually for
  some issuers and quarterly for others — MSFT returned 16.4 B against a statement figure
  of 67.0 B (0.24x), rescaling the whole valuation. The statement is now the primary
  source and `info["freeCashflow"]` the fallback, recorded in `assumptions.fcf_source`.
  Added `_statement_fcf()`, which takes both legs from the **same** period; the previous
  fallback used two independent `_latest()` lookups and could pair this year's operating
  cash flow with last year's CapEx.
  *Impact:* MSFT fair value 37.57 → **166.50**; NVDA 25.84 → **50.59**;
  0700.HK 341.07 → **462.05** (upside −28.2% → −2.8%, scorecard 68 → 71).
  `backend/financial_models.py`

- **Risk-free rate was a hardcoded 4.3%**, ~38 bp stale against the actual US 10Y (4.68%).
  `_wacc()` now calls `data_provider.risk_free_rate()`, and reports the rate used in
  `assumptions.risk_free_rate`. `backend/financial_models.py`, `backend/data_provider.py`

- Provider interface was documented as "four methods" in both the module docstring and the
  README; it is **five** — omitting `get_peer_snapshot` would break the comps table and
  football field. `backend/data_provider.py`, `README.md`

### Added

- `risk_free_rate(fallback)` in `backend/data_provider.py` — US 10Y treasury yield via
  `obb.fixedincome.government.treasury_rates(provider="federal_reserve")`. Free, no API
  key. Cached once per calendar day; **failures are not cached**, so it resumes live rates
  as soon as connectivity returns. Sanity band `0 < rate < 0.25` guards against a provider
  switching to percent units. The `openbb` import is deferred into the function: backend
  startup stays at 1.3 s and only the first request that runs a DCF pays the ~4 s import.

- `backend/requirements.lock.txt` — 43 packages, the pre-OpenBB state. This is the rollback
  target if the `fastapi`/`uvicorn` downgrade ever causes trouble.
- `backend/requirements.post-openbb.txt` — 107 packages, the current state.

### Changed

- **OpenBB Platform 4.7.2 installed** into the existing venv: 41 MB, 66 wheels, no sdists
  (so no C compiler needed), on Python 3.14.6. Downgraded `fastapi` 0.141.1 → 0.136.3 and
  `uvicorn` 0.52.0 → 0.40.0; `pandas`, `numpy`, `pydantic` and `yfinance` were untouched.
  Verified after install: `pip check` clean, backend serves `/api/health` and
  `/api/score/AAPL`, `wacc_override` still honoured, football field intact, zero 500s.

- README corrected on three points that were **factually wrong**:
  the install size (~2 GB → 41 MB), the claim that OpenBB fixes sparse historical news
  (false on the free tier), and the claim that value turnover "becomes available with
  OpenBB" (unverified, now stated as not implemented).

### Investigated — no code change

- **Historical news is paywalled on both free tiers.** Verified by raw HTTP against each
  vendor, bypassing OpenBB: Tiingo `403 {"detail":"You do not have permission to access
  the News API"}`, FMP `402 Restricted Endpoint: not available under your current
  subscription`. Both keys are valid — the same keys return `200` on
  `tiingo/daily/AAPL/prices` and `fmp/stable/stock-peers`. **403/402 is a plan-entitlement
  refusal, not an authentication failure**; a bad key returns 401, which never occurred.
  Matches both vendors' published pricing (Tiingo News ✗ on free; FMP news starts at
  Starter $22/mo).

- **Caching layer deliberately deferred.** Installing OpenBB consumes no API quota, so it
  was not a prerequisite, and a cache actively obstructs integration debugging — you edit
  provider code, refresh, and get stale results. The correct trigger is the first
  FMP-backed endpoint going into the request path. See `TODOLIST.md`.

---

## 2026-07-31 — Initial platform

- FastAPI backend + React (Vite) frontend, three tabs: Tracker, Financial Models, Scorecard.
- yfinance data adapter behind a five-method `provider` interface.
- 5-year FCFF DCF with sensitivity grid, ratio analysis, DuPont decomposition, peer comps,
  football-field valuation ranges.
- Deterministic 0–100 scoring engine with a sector weight library and coverage-aware
  pillar weighting.
- Optional local AI (Ollama) for chat, outlook and scorecard narration — degrades to an
  "AI offline" state when absent.
