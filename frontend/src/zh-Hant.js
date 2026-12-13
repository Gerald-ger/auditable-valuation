/**
 * Traditional Chinese for the interface, keyed by the English sentence it
 * replaces. How it is used, and why the English is the key, is in i18n.js;
 * i18n.test.js checks that nothing is missing, left over or missing a value.
 *
 * Wording, decided with the reader on 2026-12-13: Chinese for the terms a Hong
 * Kong investor reads in Chinese, with the English abbreviation kept where it is
 * what the reader will meet elsewhere (RSI, MACD, DCF, REIT). The tabs, which
 * the rest of the text refers to by name:
 *
 *     Tracker 走勢圖 · Financial Models 估值模型 · Scorecard 評分卡
 *     Screener 選股 · Portfolio 持倉 · API Key API 金鑰
 *
 * The Scorecard's wording follows README.zh-Hant.md, which had named its parts in
 * Chinese first (公允值, 估值區間圖, 法證檢查).
 *
 * Not translated yet, so shown in English: the Financial Models tab, and the
 * sentences the backend writes. The short words it sends are in names.js.
 */
export default {
  // ── the page around the tabs ────────────────────────────────────────
  'Tracker': '走勢圖',
  'Financial Models': '估值模型',
  'Scorecard': '評分卡',
  'Screener': '選股',
  'Portfolio': '持倉',
  'API Key': 'API 金鑰',
  'Search unavailable — reload the page.': '搜尋功能暫時不能使用，請重新載入頁面。',
  '<b>Not available in demo mode.</b> This tab needs data the capture does not carry: daily open/high/low/volume bars, news, SEC filings and a peer group. Rather than draw a chart with holes in it, demo mode withholds the tab — a stripped chart reads as a broken one. Open <b>Scorecard</b> or <b>Financial Models</b> above, which the capture answers in full.':
    '<b>示範模式不提供這個分頁。</b>它需要示範資料沒有的數據：每日開市價、最高價、最低價和成交量、新聞、SEC 文件，以及同業公司。與其畫出一張殘缺的圖，示範模式選擇不顯示，因為殘缺的圖看起來就像壞了。請打開上方的<b>評分卡</b>或<b>估值模型</b>，示範資料足以完整顯示這兩個分頁。',
  '<b>Your FMP key is configured, but its last call failed.</b> Peer discovery has fallen back to the keyless tier, so comps for anything outside the curated list are thinner than they should be. Usually the key is wrong or the free tier’s daily quota is spent — the <b>API Key</b> tab will tell you which, and replacing the key there checks it against FMP before storing it. Everything else is unaffected.':
    '<b>你已設定 FMP 金鑰，但上一次使用時失敗。</b>程式已改用不需金鑰的方式尋找同業，所以內置名單以外的公司，同業比較的資料會較少。通常是金鑰不正確，或免費版的每日限額已用完；<b>API 金鑰</b>分頁會告訴你是哪一種。在那裡更換金鑰時，程式會先向 FMP 驗證才儲存。其他功能不受影響。',
  '<b>The backend is running older code than this project folder.</b> Python files changed after the server started, so new fields are missing from its responses and any panel that reads one will simply not appear. Restart it — <code>-m uvicorn backend.main:app --port 8000</code> — then reload this page.':
    '<b>後端正在執行的程式碼比專案資料夾的舊。</b>伺服器啟動後 Python 檔案有改動，所以它的回應缺少新欄位，需要這些欄位的面板不會出現。請重新啟動後端（<code>-m uvicorn backend.main:app --port 8000</code>），然後重新載入本頁。',
  '<b>Demo mode — real data, frozen.</b> Eight companies’ financial statements and prices exactly as captured between <b>2026-08-10</b> and <b>2026-08-19</b> (see <code>backend/tests/fixtures/PROVENANCE.md</code>). Nothing here is fabricated and nothing is live, so every number is reproducible — these are the same bytes the test suite pins its golden scores to. No API key and no network are used. <b>Scorecard</b> and <b>Financial Models</b> answer in full; <b>Tracker</b> and <b>Screener</b> do not. Anything you save in <b>Portfolio</b> is written to a separate demo database and never reaches your own.':
    '<b>示範模式：真實數據，固定不變。</b>這裡有八間公司的財務報表和股價，全部是 <b>2026-08-10</b> 至 <b>2026-08-19</b> 期間擷取的原始數據（見 <code>backend/tests/fixtures/PROVENANCE.md</code>）。沒有任何虛構數字，也沒有即時數據，所以每個數字都可以重現；測試程式核對分數時用的也是同一批數據。示範模式不需要 API 金鑰，也不會連線。<b>評分卡</b>和<b>估值模型</b>可以完整使用，<b>走勢圖</b>和<b>選股</b>則不能。你在<b>持倉</b>儲存的內容會寫入獨立的示範資料庫，不會影響你自己的資料。',
  'The full app, with live data for any US or Hong Kong ticker, runs on your own computer: <en>install guide</en> (<zh>繁體中文</zh>).':
    '完整版在你自己的電腦上運行，可查任何美股和港股的最新數據：<zh>安裝及使用指南</zh>（<en>英文版</en>）。',
  '<b>Not available in demo mode.</b> Demo mode serves the committed fixtures and reaches no vendor at all, so an API key would change nothing — and if this is a hosted demo, the machine storing it would not be yours.':
    '<b>示範模式不提供這個分頁。</b>示範模式只用預先儲存的數據，不會連接任何數據供應商，所以設定 API 金鑰不會有任何作用。如果這是網上的示範站，儲存金鑰的電腦也不是你的。',
  'Data: yfinance (OpenBB adapter ready) · AI: local Ollama · Decision support only, not financial advice.':
    '數據：yfinance（可接駁 OpenBB）· AI：本機 Ollama · 只供輔助決策，並非投資建議。',

  // ── search ──────────────────────────────────────────────────────────
  'Search ticker or company: AAPL, Tencent, 0700.HK': '搜尋代號或公司名稱：AAPL、Tencent、0700.HK',
  'Search for a stock by ticker or company name': '按代號或公司名稱搜尋股票',
  'Searching…': '搜尋中…',
  'No listing matches “{query}”.': '找不到符合「{query}」的股票。',
  'In your portfolio or watchlist': '在你的持倉或觀察名單內',
  'Recently viewed': '最近看過',

  // ── errors, the AI panels ───────────────────────────────────────────
  'This panel failed to render.': '這個面板無法顯示。',
  'The most common cause is a <strong>stale backend</strong>: if the API is still running an older build than the page, a response can arrive in a shape the UI does not expect. Restart the backend, then reload.':
    '最常見的原因是<strong>後端版本過舊</strong>：如果後端的版本比網頁舊，回應的格式可能和網頁預期的不同。請重新啟動後端，然後重新載入頁面。',
  'Where it threw': '出錯位置',
  'Try again': '再試一次',
  'Local AI is offline. Install and start Ollama to enable this (see README).':
    '本機 AI 未啟動。安裝並啟動 Ollama 後即可使用（見 README）。',
  'Financial Expert Chat': '財務專家對話',
  'Local AI online': '本機 AI 已連線',
  'Local AI offline': '本機 AI 未連線',
  'The chat will activate automatically.': '對話功能之後會自動啟用。',
  'Ask about {name}, e.g. “Is the current P/E justified?” or “Which valuation model fits this company?”':
    '可以問有關 {name} 的問題，例如「現時的市盈率合理嗎？」或「哪個估值模型適合這間公司？」',
  'a stock': '某隻股票',
  'Thinking…': '思考中…',
  'Ask your financial expert…': '向財務專家提問…',
  'Send': '傳送',

  // ── Tracker ─────────────────────────────────────────────────────────
  'Enter a ticker above to start tracking.': '請在上方輸入股票代號。',
  'Mkt cap': '市值',
  'P/E': '市盈率（P/E）',
  '52w': '52 週',
  'Price history': '股價走勢',
  'News could not be loaded, so the chart has no news markers': '無法載入新聞，所以圖上沒有新聞標記',
  'SEC filings could not be loaded, so the chart has no filing markers': '無法載入 SEC 文件，所以圖上沒有文件標記',
  'News and SEC filings could not be loaded, so the chart has no markers': '無法載入新聞和 SEC 文件，所以圖上沒有標記',
  '{source} could not be loaded': '無法載入 {source}',
  'Loading…': '載入中…',
  '{n} bars at {interval}': '共 {n} 根 K 線，每根 {interval}',
  '(+{n} before it, so MA50 reaches the left edge — pan left to see them)':
    '（之前另有 {n} 根，令 MA50 由左邊緣開始顯示；向左拖可看到）',
  'times in {zone}': '時間為 {zone}',
  '(a US session runs 21:30-04:00 and so spans two dates)': '（美股交易時段為 21:30-04:00，橫跨兩日）',
  '· scroll to pan · ctrl+scroll to zoom · drag to pan · double-click to fit · hover a dot to preview, click to open its stories':
    '· 滾動或拖曳可左右移動 · Ctrl＋滾動可縮放 · 按兩下可還原範圍 · 指向圓點可預覽，按下可打開相關新聞',
  'News behind the chart': '走勢背後的新聞',
  'News could not be loaded.': '無法載入新聞。',
  'No news available for this ticker.': '這隻股票沒有新聞。',
  'MACRO': '宏觀',
  'COMPANY': '公司',
  'AI outlook (past · present · future)': 'AI 展望（過去 · 現在 · 未來）',
  'Analyzing…': '分析中…',
  'Generate': '產生',

  // ── the chart ───────────────────────────────────────────────────────
  'Candles': 'K 線',
  'Line': '線圖',
  'Lin': '線性',
  'Linear price scale': '線性價格刻度',
  'Log': '對數',
  'Logarithmic: equal % moves get equal vertical distance': '對數刻度：升跌幅的百分比相同，圖上的垂直距離就相同',
  'Percentage change from the first visible bar': '相對於畫面上第一根 K 線的百分比變動',
  'Volume': '成交量',
  'Price ±{k} standard deviations of the last {n} bars, centred on MA{n}. A measure of how wide this name has been trading lately, not a signal: about 88% of closes sit inside, so a touch happens roughly twice a month and means little on its own.':
    '以 MA{n} 為中線，上下各 {k} 個標準差（按最近 {n} 根 K 線計算）。它顯示這隻股票近期的波動幅度，不是買賣訊號：約 88% 的收市價在範圍內，所以大約每月會觸及兩次，單獨來看意義不大。',
  'Zoom in': '放大',
  'Zoom out': '縮小',
  'Back to the selected range (or double-click the chart). Pan left for the indicator run-up.':
    '回到所選範圍（也可在圖上按兩下）。向左拖可看到計算指標所用的較早 K 線。',
  'Fit all data (or double-click the chart)': '顯示全部數據（也可在圖上按兩下）',
  'Reset': '重設',
  'Magnet on: the price line and any line you draw snap to a bar’s open, high, low or close — never to a moving average. Click to read prices at any point instead.':
    '磁吸已開：價格線和你畫的線會貼到 K 線的開市價、最高價、最低價或收市價，不會貼到移動平均線。按一下可改為讀取任何位置的價格。',
  'Magnet off: the price line and new lines follow the pointer exactly.': '磁吸已關：價格線和新畫的線會完全跟隨指標位置。',
  'Magnet': '磁吸',
  'Leave full screen (Esc)': '離開全螢幕（Esc）',
  'Full screen': '全螢幕',
  'Exit': '離開',
  'Needs {n} bars; this chart has {have}.': '需要 {n} 根 K 線，這張圖只有 {have} 根。',
  '{n}-bar average ≈ {span} at {interval} bars': '{n} 根 K 線的平均值，每根 {interval}，約等於 {span}',
  'Indicator windows count bars. At {interval} bars, MA50 spans ≈ {span}.':
    '指標按 K 線數目計算。每根 {interval} 時，MA50 約等於 {span}。',
  'bars @ {interval}': '每根 K 線 {interval}',
  '{names} needs more bars than this chart holds ({n}). Windows are measured in bars, so a longer period, or a finer interval, fills them.':
    '{names} 需要的 K 線比這張圖的 {n} 根多。指標按 K 線數目計算，選較長的時段或較短的間距就可以顯示。',
  '{names} need more bars than this chart holds ({n}). Windows are measured in bars, so a longer period, or a finer interval, fills them.':
    '{names} 需要的 K 線比這張圖的 {n} 根多。指標按 K 線數目計算，選較長的時段或較短的間距就可以顯示。',
  '{n} day': '{n} 日',
  '{n} days': '{n} 日',
  '{n} week': '{n} 週',
  '{n} weeks': '{n} 週',
  '{n} month': '{n} 個月',
  '{n} months': '{n} 個月',
  '{n} sessions': '{n} 個交易日',
  '{n} min': '{n} 分鐘',
  '{n} h': '{n} 小時',
  '{n} bars': '{n} 根 K 線',

  'Draw': '畫線',
  'Cursor': '選取',
  'Select and drag existing lines': '選取和拖動已畫的線',
  'Trendline': '趨勢線',
  'Click the start, then the end': '先按起點，再按終點',
  'Horiz line': '水平線',
  'Click once to place a price level': '按一下以設定價位',
  'Delete': '刪除',
  'Clear all': '全部清除',
  'Click the end point to finish the trendline.': '按終點以完成趨勢線。',
  'Click the start point.': '請按起點。',
  'Click a price level.': '請按一個價位。',
  '{n} saved · your lines are stored and read by the AI outlook and chat.':
    '已儲存 {n} 條 · 你畫的線會保留，AI 展望和對話也會參考。',

  'Markers': '標記',
  'Earnings': '業績',
  '8-K event': '8-K 重大事項',
  'Company news': '公司新聞',
  'Macro news': '宏觀新聞',
  'Insider': '內部人士交易',
  '{n} {kind} events in range': '範圍內有 {n} 個「{kind}」標記',
  'No {kind} events for this ticker': '這隻股票沒有「{kind}」標記',
  '1 marker shown · click a dot to open its stories': '顯示 1 個標記 · 按圓點可打開相關新聞',
  '{n} markers shown · click a dot to open its stories': '顯示 {n} 個標記 · 按圓點可打開相關新聞',
  'SEC filings are US-only, so this ticker has news markers only': 'SEC 文件只限美股，所以這隻股票只有新聞標記',
  'the next earnings line is placed by counting weekdays, so holidays are not taken out':
    '下次業績日的虛線按平日數推算位置，沒有扣除假期',
  'Next earnings {when}': '下次業績 {when}',
  'Next earnings {when} est.': '下次業績 {when}（估計）',
  '{start} to {end}': '{start} 至 {end}',
  '1 event · {date} (click to open)': '1 項 · {date}（按一下打開）',
  '{n} events · {date} (click to open)': '{n} 項 · {date}（按一下打開）',
  '+{n} more…': '另有 {n} 項…',
  '{date} · 1 event': '{date} · 1 項',
  '{date} · {n} events': '{date} · {n} 項',
  'Close this list': '關閉',
  'news': '新聞',
  '{date} · day only': '{date} · 只有日期',
  'This source reports a date but no time, so the marker sits on the session open.':
    '這個來源只提供日期，沒有時間，所以標記放在當日開市的位置。',
  'Publisher timestamp, {zone}. When the story was filed, not necessarily when the market learned.':
    '發布者提供的時間（{zone}）。這是新聞發出的時間，市場不一定在這一刻才知道。',

  // ── price alerts ────────────────────────────────────────────────────
  'Price alerts': '價格提醒',
  'Alert': '提醒',
  'Alert set': '已設提醒',
  'alert': '提醒',
  'alert fired': '提醒已觸發',
  'This line already has an alert; it is listed under Price alerts': '這條線已設有提醒，列於「價格提醒」之下',
  'Alert me when the price reaches the selected horizontal line': '股價到達所選水平線時提醒我',
  'Alert when {ticker} reaches': '{ticker} 到達此價位時提醒我',
  'price': '價格',
  'Set alert': '設定提醒',
  'or select a horizontal line on the chart and press <b>Alert</b>.': '或在圖上選取一條水平線，再按<b>提醒</b>。',
  'No alerts set.': '未設定任何提醒。',
  'your line': '來自你畫的線',
  'Re-arm': '重新啟用',
  'Checked every 60 seconds while this page is open, against the quote the Tracker shows, which Yahoo delays for some exchanges (0700.HK by 15 minutes). A price that reaches a level and turns back between two checks is missed. Nothing is checked while the page is closed; a level the price crossed and stayed beyond fires at the first check after it reopens. An alert fires once, then waits to be re-armed.':
    '頁面開著時每 60 秒檢查一次，用的是走勢圖所顯示的報價；部分交易所的報價有延遲（0700.HK 延遲 15 分鐘）。如果股價在兩次檢查之間到達價位又折返，就不會觸發。頁面關閉時不會檢查；期間股價如果越過價位並停留在另一邊，重新打開頁面後的第一次檢查就會觸發。每個提醒只觸發一次，之後要重新啟用。',
  'Last checked {time}.': '上次檢查：{time}。',
  'No price could be read for {tickers} at that check.': '該次檢查讀不到 {tickers} 的價格。',
  'Desktop notifications on': '桌面通知已開啟',
  'Desktop notifications are blocked for this site; alerts still show at the top of the page':
    '瀏覽器已封鎖本網站的桌面通知；提醒仍會在頁面頂部顯示',
  'This browser cannot show desktop notifications; alerts show at the top of the page':
    '這個瀏覽器不支援桌面通知；提醒會在頁面頂部顯示',
  'Turn on desktop notifications': '開啟桌面通知',
  'Price alert: {what}': '價格提醒：{what}',
  '<b>Price alert: {what}.</b> {detail}.': '<b>價格提醒：{what}。</b>{detail}。',
  '{ticker} rose to {level}': '{ticker} 升至 {level}',
  '{ticker} fell to {level}': '{ticker} 跌至 {level}',
  'Last price {price}': '最新價 {price}',
  'Last price {price}, quoted {time}': '最新價 {price}，報價時間 {time}',
  'Fired {time} at {price}': '已於 {time} 觸發，當時股價 {price}',
  'Waiting for a rise to it · last {price}': '等待升至此價位 · 最新價 {price}',
  'Waiting for a fall to it · last {price}': '等待跌至此價位 · 最新價 {price}',
  'At the level at the last check · last {price}': '上次檢查時正好在此價位 · 最新價 {price}',
  'Open {ticker}': '打開 {ticker}',
  'Dismiss': '關閉',

  // ── Screener ────────────────────────────────────────────────────────
  'Screener: score and rank a list': '選股：為一批股票評分和排名',
  'Load an index:': '載入指數：',
  'Hang Seng Index': '恒生指數',
  'Dow Jones 30': '道瓊斯 30',
  'Hang Seng Indexes Company, constituent list on hsi.com.hk': '恒生指數公司，hsi.com.hk 的成分股名單',
  'Holdings of the SPDR Dow Jones Industrial Average ETF (DIA)': 'SPDR 道瓊斯工業平均指數 ETF（DIA）的持股',
  '{n} members as of {date}, from <a>{source}</a>. An index changes at its reviews; this list changes only when it is refreshed.':
    '截至 {date} 共 {n} 隻成分股，來源：<a>{source}</a>。指數在檢討時會更換成分股，這份名單則要更新程式才會改變。',
  'Tickers separated by commas or spaces, e.g. AAPL, MSFT, 0700.HK': '以逗號或空格分隔股票代號，例如 AAPL, MSFT, 0700.HK',
  'Scoring…': '評分中…',
  'Score all': '全部評分',
  'Max 100 tickers. Each is fetched, scored and stored to history. A first run on a cold cache took 22 seconds for the Dow 30 and 80 for the 95 Hang Seng names.':
    '最多 100 隻。每隻股票都會下載數據、評分並存入歷史。首次執行時沒有快取，道指 30 隻需時 22 秒，恒指 95 隻需時 80 秒。',
  'Fetching fundamentals and scoring…': '正在下載財務數據並評分…',
  'Ranking: within company type only': '排名：只在同類公司之間比較',
  '{n} ranked in 1 group': '{n} 隻已排名，共 1 組',
  '{n} ranked in {groups} groups': '{n} 隻已排名，共 {groups} 組',
  '{n} below 60% coverage (listed, not ranked)': '{n} 隻的數據覆蓋率低於 60%（只列出，不排名）',
  '{n} failed': '{n} 隻失敗',
  "Scores are <strong>not compared across company types</strong>. Each profile scores a different metric set, weights the pillars differently, and uses different anchor curves for some shared metrics, so a bank's 70 and a pre-profit growth company's 74 are outputs of two different formulas, not two readings on one scale. Compare within a group; across groups, compare pillars.":
    '<strong>不同類型公司的分數不作比較</strong>。每類公司用不同的指標和權重，部分共用指標的評分曲線也不同，所以銀行的 70 分和未盈利增長公司的 74 分，是兩條不同公式的結果，不是同一把尺上的兩個讀數。請在同一組內比較；要跨組比較，請看各個支柱的分數。',
  '{n} comparable': '{n} 隻可作比較',
  'only one company of this type: listed, not ranked': '這類公司只有一間：只列出，不排名',
  'Ticker': '代號',
  'Tier': '等級',
  'Score': '評分',
  'VAL': '估值',
  'QUA': '質素',
  'HEA': '健康',
  'GRO': '增長',
  'MOM': '動力',
  'Conf': '信心度',
  'Cov': '覆蓋率',
  'HIGH': '高',
  'MEDIUM': '中',
  'LOW': '低',
  'Open in the Scorecard tab': '在評分卡分頁打開',
  'excluded from the composite': '不計入綜合評分',
  '* pillar excluded from its composite (under 40% of metrics available). Rows below 60% coverage are not ranked: per the scoring design, a thin card must not take a place in a ranking it cannot support. Click a row to open it in the Scorecard tab.':
    '* 該支柱不計入綜合評分（可用指標不足 40%）。數據覆蓋率低於 60% 的股票不排名：按評分設計，數據不足的評分卡不應在排名中佔一個位置。按任何一行可在評分卡分頁打開。',
  'Failed: {list}': '失敗：{list}',

  // ── company types ───────────────────────────────────────────────────
  'technology': '科技',
  'communication svcs': '通訊服務',
  'consumer': '非必需消費',
  'consumer staples': '必需消費',
  'healthcare': '醫療保健',
  'energy': '能源',
  'industrials': '工業',
  'logistics': '物流',
  'utilities': '公用事業',
  'real estate reit': '房地產信託（REIT）',
  'financials bank': '銀行',
  'financials insurance': '保險',
  'pre profit growth': '未盈利增長公司',
  'default': '一般',

  // ── Portfolio ───────────────────────────────────────────────────────
  'Pricing your positions…': '正在讀取持倉價格…',
  'Add or update a position': '新增或更新持倉',
  'Shares': '股數',
  '0 = watch only': '0 = 只觀察',
  'Cost basis / share': '每股成本',
  'optional': '可不填',
  'Note': '備註',
  'Save': '儲存',
  'Nothing tracked yet. Add a ticker above, or use “+ Watchlist” on the Scorecard tab.':
    '暫時沒有任何股票。請在上方新增代號，或在評分卡分頁按「+ 觀察名單」。',
  'Market value': '市值',
  'Unrealized P&L': '未實現盈虧',
  'needs a cost for {tickers}': '需要填寫 {tickers} 的成本',
  'Dividends, last 12 months': '過去 12 個月股息',
  'Yield on cost needs a cost basis for every holding': '每項持倉都要填寫成本，才可計算成本息率',
  '{pct}% yield': '息率 {pct}%',
  '{pct}% on cost': '成本息率 {pct}%',
  'Holdings': '持有',
  '+{n} watching': '另觀察 {n} 隻',
  'Top weight': '最大比重',
  'top 3: {pct}%': '首 3 大：{pct}%',
  'Concentration (HHI)': '集中度（HHI）',
  'Positions and watchlist': '持倉和觀察名單',
  'Price': '股價',
  'Cost': '成本',
  'Value': '市值',
  'Weight': '比重',
  'P&L': '盈虧',
  'Dividends 12m': '12 個月股息',
  'Ex-dividend': '除息日',
  'paid {date}': '派息日 {date}',
  'passed': '已過',
  'est.': '估計',
  'none': '沒有',
  '{amount} {currency} a share from {n} payment': '每股 {amount} {currency}，共派 {n} 次',
  '{amount} {currency} a share from {n} payments': '每股 {amount} {currency}，共派 {n} 次',
  'scored {date}': '評分日期 {date}',
  'Scores come from the last time you ran the Scorecard or Screener on that ticker; they are not refreshed here. Click a ticker to open it.':
    '分數來自你上一次在評分卡或選股為該股票評分的結果，這裡不會更新。按代號可打開。',
  '<strong>Scores are not comparable across company types</strong>. The profile beside each one names the formula that produced it, and two profiles score different metrics on different weights. Compare within a type; across types, open the scorecards and compare pillars.':
    '<strong>不同類型公司的分數不能比較</strong>。分數旁邊的公司類型說明用了哪條公式，不同類型有不同的指標和權重。請在同類公司之間比較；要跨類型比較，請打開評分卡看各個支柱。',
  'Dividends are each holding’s payments over the last 12 months times the shares you hold now, before withholding tax: a record of what was paid, not a forecast.':
    '股息是每項持倉過去 12 個月的每股派息，乘以你現時的股數，未扣除預扣稅。這是已派發的紀錄，不是預測。',
  "The demo's captured data carries no dividend history, ex-dividend or earnings dates.": '示範資料沒有股息紀錄、除息日或業績日。',
  'Dates are the latest Yahoo has: a passed ex-dividend date means the next one is not announced yet, and an earnings date marked est. is Yahoo’s estimate rather than the company’s announcement.':
    '日期是 Yahoo 提供的最新資料：除息日標示「已過」，代表下一次尚未公布；業績日標示「估計」，代表是 Yahoo 的估計，並非公司公布的日期。',
  'No dividend history for {tickers}: the dividend total is withheld rather than added without it.':
    '讀不到 {tickers} 的股息紀錄：股息總額因此不顯示，以免算漏。',
  'No dividend history for {tickers}: the dividend total is withheld rather than added without them.':
    '讀不到 {tickers} 的股息紀錄：股息總額因此不顯示，以免算漏。',
  'No exchange rate for {currencies}: the totals are withheld rather than added across units, and each row is shown in its own currency.':
    '沒有 {currencies} 的匯率：總額因此不顯示，以免把不同貨幣直接相加；每一行以其原本貨幣顯示。',
  'Holdings span {currencies}; value, cost, P&L and dividends are converted to {currency} at today’s rate. Price and cost per share stay in each holding’s own currency.':
    '持倉涉及 {currencies}；市值、成本、盈虧和股息按今日匯率換算為 {currency}。股價和每股成本以各持倉的原本貨幣顯示。',

  // ── technical screen ────────────────────────────────────────────────
  'Technical screen': '技術篩選',
  '<b>Not available in demo mode.</b> The capture carries weekly closes only, and every figure here needs daily bars with their volume.':
    '<b>示範模式不提供這個面板。</b>示範資料只有每週收市價，而這裡的數字都需要每日 K 線和成交量。',
  'Reading {n} of {total} charts…': '正在讀取圖表，尚餘 {n} / {total}…',
  '{n} read': '已讀取 {n} 隻',
  'MA{fast}/{slow} cross in the last {n} sessions': '最近 {n} 個交易日內 MA{fast}/{slow} 交叉',
  'Within {n}% of the 52-week high': '距 52 週高位 {n}% 以內',
  'Volume ≥ {x}× the {n}-day average': '成交量 ≥ {n} 日平均的 {x} 倍',
  'From 52-week high': '距 52 週高位',
  'Close': '收市價',
  'Volume vs {n}-day avg': '成交量對 {n} 日平均',
  '52-week high {price}': '52 週高位 {price}',
  'Reading the chart…': '正在讀取圖表…',
  'Chart unavailable: {why}': '無法讀取圖表：{why}',
  'Crossed on {date}': '於 {date} 交叉',
  'MA{n} above': 'MA{n} 在上',
  'MA{n} below': 'MA{n} 在下',
  '{side}, no cross in the last year': '{side}，過去一年沒有交叉',
  '{side}, crossed up {when}': '{side}，{when}向上交叉',
  '{side}, crossed down {when}': '{side}，{when}向下交叉',
  'on the latest session': '最近一個交易日',
  '{n} session ago': '{n} 個交易日前',
  '{n} sessions ago': '{n} 個交易日前',
  '{n} of {total} meet every condition selected.': '{total} 隻之中有 {n} 隻符合所選的全部條件。',
  'RSI and the two averages are computed from the same daily bars, with the same functions, as the Tracker’s 1y chart, so each matches its right-hand end; click a ticker to open it. The 52-week high is Yahoo’s, from traded prices: the chart’s bars are adjusted for dividends, so on a payer its highest bar sits a little lower. Volume compares the latest session with the {volume} before it, and while the market is open that session is still in progress, so the ratio reads low until the close. A cross counts if it happened in the last {within} sessions, the latest included. <strong>The thresholds are conventions</strong> (RSI 30 and 70 are the chart’s own bands), and none has been tested against what followed.':
    'RSI 和兩條移動平均線所用的每日 K 線和計算方法，與走勢圖的 1y 圖相同，所以數字和圖的最右端一致；按代號可打開走勢圖。52 週高位是 Yahoo 按實際成交價提供的數字；圖上的 K 線已就股息調整，所以派息股在圖上的最高點會略低。成交量以最近一個交易日對比之前 {volume} 個交易日；開市期間當日仍在進行，所以收市前的比率會偏低。交叉以最近 {within} 個交易日計算，包括最近一日。<strong>這些門檻只是常用慣例</strong>（RSI 30 和 70 即圖上的兩條界線），從未驗證之後的股價表現。',

  // ── API key ─────────────────────────────────────────────────────────
  'Could not reach the backend.': '無法連接後端。',
  'Checking…': '檢查中…',
  'Financial Modeling Prep API key': 'Financial Modeling Prep API 金鑰',
  'No key set.': '未設定金鑰。',
  'Peer discovery falls back to a curated list of 23 tickers and a keyless screener below it. That works — comps for anything outside the curated list are just thinner than they would be with a key.':
    '程式會用內置的 23 隻股票名單尋找同業，名單以外則用不需金鑰的篩選方式。這樣也可以運作，只是名單以外的公司，同業比較的資料會比有金鑰時少。',
  'A key is set, and its last call to FMP failed.': '已設定金鑰，但上一次向 FMP 查詢時失敗。',
  'Usually the key is wrong or the free tier’s daily quota is spent. Peer discovery has fallen back to the keyless tier in the meantime.':
    '通常是金鑰不正確，或免費版的每日限額已用完。目前已改用不需金鑰的方式尋找同業。',
  'A key is set and working.': '已設定金鑰，運作正常。',
  'The last call to FMP succeeded.': '上一次向 FMP 查詢成功。',
  'A key is set.': '已設定金鑰。',
  'It has not been used yet, so there is nothing to report about it. Saving it again would check.':
    '金鑰尚未使用過，所以未知是否有效。再儲存一次就會檢查。',
  'Key': '金鑰',
  'Replace the stored key': '更換已儲存的金鑰',
  'Paste your key': '貼上你的金鑰',
  'Save and verify': '儲存並驗證',
  'Remove': '移除',
  '<b>That key was rejected by FMP, so nothing was changed.</b> Whatever was stored before is still stored. Check for a stray space or a truncated paste — and if FMP itself is down or the free tier’s daily quota is spent, a perfectly good key is refused here too, so it is worth trying again later before assuming the key is wrong.':
    '<b>FMP 拒絕了這個金鑰，所以沒有作出任何改動。</b>之前儲存的內容仍然保留。請檢查有沒有多餘空格或貼漏了字。如果 FMP 本身出現故障，或免費版的每日限額已用完，正確的金鑰也會被拒絕，所以請稍後再試，才判斷金鑰是否有誤。',
  '<b>Where this goes.</b> Into <code>~/.openbb_platform/user_settings.json</code> on this machine — the file OpenBB already reads, outside the repository and never committed. Only the one <code>fmp_api_key</code> field is changed; anything else in that file, including other providers’ credentials, is read back and written out untouched, and the previous version of the whole file is kept beside it as <code>user_settings.json.bak</code>. The key is not sent anywhere except to FMP itself, and no endpoint here will hand it back — <code>/api/health</code> reports only whether one is set.':
    '<b>金鑰存在哪裡。</b>存在這台電腦的 <code>~/.openbb_platform/user_settings.json</code>，也就是 OpenBB 本來會讀取的檔案。它在專案資料夾以外，不會被上傳。程式只會更改 <code>fmp_api_key</code> 這個欄位，檔案內其他內容（包括其他供應商的金鑰）會原樣保留，整個檔案的上一個版本也會備份為 <code>user_settings.json.bak</code>。金鑰只會傳送給 FMP，程式不會再顯示它；<code>/api/health</code> 只會回報有沒有設定金鑰。',
  '<b>Nothing is written until the key works.</b> Saving sends one real request to FMP first; only a key that comes back working is stored. A rejected one never reaches the file, so trying a key out cannot cost you the one you already have.':
    '<b>確認金鑰有效才會寫入。</b>儲存時會先向 FMP 發出一次真實查詢，成功才會儲存。被拒絕的金鑰不會寫入檔案，所以試用新金鑰不會令你失去原有的金鑰。',
  '<b>Skipping this is fine.</b> A free key at <code>site.financialmodelingprep.com</code> buys automatic peer discovery across FMP’s coverage instead of the built-in list of 23. Everything else — the DCF, the scorecard, the statements — needs no credential at all.':
    '<b>不設定也可以。</b>在 <code>site.financialmodelingprep.com</code> 可取得免費金鑰，讓程式在 FMP 涵蓋的所有公司中自動尋找同業，而不限於內置的 23 隻。其他功能，包括 DCF、評分卡和財務報表，都不需要任何金鑰。',

  // ── Scorecard ───────────────────────────────────────────────────────
  'Enter a ticker above to build a scorecard.': '請在上方輸入股票代號，以產生評分卡。',
  'Scoring fundamentals, valuation and momentum…': '正在評估基本面、估值和股價動力…',
  'Error: {message}': '錯誤：{message}',
  'The tiers are fixed bands of a score built from hand-set curves. Whether higher tiers went on to return more has not been checked: that needs about two quarters of the score history this app records each time a stock is scored.':
    '等級是分數的固定分段，而分數來自人手設定的曲線。等級較高的股票，之後的回報是否較高，至今仍未驗證：這需要大約兩季的分數歷史，而本程式會在每次評分時記錄。',
  'Not yet tested against returns': '未經回報驗證',
  '{ticker} · profile: {profile} · confidence {confidence} (coverage {pct}%)':
    '{ticker} · 類型：{profile} · 信心度{confidence}（覆蓋率 {pct}%）',
  'flags: {list}': '標示：{list}',
  '✓ On watchlist': '✓ 已在觀察名單',
  '+ Watchlist': '+ 觀察名單',
  'Explaining…': '解釋中…',
  'Explain with AI': '用 AI 解釋',
  'AI offline': 'AI 未連線',

  '{tier} overall at {score}/100.': '綜合評分 {score}/100，整體{tier}。',
  '{best} is the strongest pillar ({high}), {worst} the weakest ({low}).':
    '最強的支柱是{best}（{high}），最弱是{worst}（{low}）。',
  'The five pillars are closely balanced ({low}-{high}).': '五個支柱的分數接近（{low}-{high}）。',
  'Confidence is {confidence}: only {pct}% of metrics available.': '信心度{confidence}：只有 {pct}% 的指標可用。',
  '{pillars} was excluded from the composite.': '{pillars}不計入綜合評分。',
  '{pillars} were excluded from the composite.': '{pillars}不計入綜合評分。',
  ' and ': '、',
  ', ': '、',

  'Pillar breakdown (click a pillar for metric detail)': '支柱明細（按一下支柱可看各項指標）',
  'why these weights?': '權重從何而來？',
  'The five pillars do not count equally, and the split comes from the company\'s type rather than being picked per company. {ticker} is scored as "{profile}": {split}.':
    '五個支柱的權重並不相等，它按公司類型而定，不是逐間公司挑選。{ticker} 按「{profile}」類型評分：{split}。',
  'Why it differs by type: sectors valued on intrinsic cash flow get more Valuation and Quality, capital-regulated financials move to P/B and ROE, income payers to yield and balance-sheet durability, pre-profit companies to growth and survival. A bank has no EV/EBITDA or free-cash-flow yield to score, so its profile drops them rather than grading it on the ratios that suit a software firm.':
    '按類型而不同的原因：以內在現金流估值的行業，估值和質素的權重較高；受資本監管的金融機構，改看 P/B 和 ROE；以派息為主的公司，看息率和資產負債表是否穩健；未盈利的公司，看增長和生存能力。銀行沒有 EV/EBITDA 或自由現金流收益率可評，所以這個類型不計這些指標，而不是用適合軟件公司的比率來評銀行。',
  "The profile sets which metrics each pillar contains too — click a pillar to see the ones it scored. These percentages are the profile's: a pillar excluded for thin data has its share redistributed across the rest.":
    '公司類型也決定每個支柱包含哪些指標；按一下支柱，可看到它評了哪些。這些百分比是該類型的設定：因數據不足而不計入的支柱，其權重會分配給其餘支柱。',
  'no metrics available, weight redistributed': '沒有可用指標，權重已分配給其他支柱',
  'only {pct}% of metrics available, excluded from the composite, weight redistributed':
    '只有 {pct}% 的指標可用，不計入綜合評分，權重已分配給其他支柱',

  'Analyst target': '分析師目標價',
  '<b>{pct}%</b> vs price': '較股價 <b>{pct}%</b>',
  '{n} analysts': '{n} 名分析師',
  'too few for a range': '人數太少，不足以成為區間',
  '{facts}.': '{facts}。',
  '<b>not included in any score.</b> A target price is a twelve-month forecast of where the stock will trade, not an estimate of what the business is worth, and published targets sit above price on average. Shown so you can see it; excluded so it cannot quietly move your grade.':
    '<b>不計入任何分數。</b>目標價是對未來十二個月股價的預測，不是對公司價值的估計，而且公布的目標價平均高於股價。列出來是讓你看到；不計分，是為了不讓它暗中影響等級。',

  'Valuation range (football field)': '估值區間圖（football field）',
  'Loading ranges…': '正在載入區間…',
  'No valuation ranges available.': '沒有可用的估值區間。',
  'price below': '股價較低',
  'price above': '股價較高',
  'in range': '股價在內',
  'Methods agree between {low} and {high}': '各方法的共同區間：{low} 至 {high}',
  'Context only: a target is a forecast of the price, not a valuation of the business. Excluded from the agreement zone.':
    '只供參考：目標價是對股價的預測，不是對公司的估值，所以不計入各方法的共同區間。',
  "This method's growth rate comes from analyst consensus, so it is not independent of the analyst-target row.":
    '這個方法的增長率取自分析師共識，所以與分析師目標價並非互相獨立。',
  'shared input': '共用數據',
  'context': '參考',
  '{n} analysts span {pct}% of the mean target, {band} agreement. Measured across 20 large caps this ranges from 15% to 106%.':
    '{n} 名分析師的目標價，最高與最低之差相當於平均目標價的 {pct}%，{band}。在 20 隻大型股上量度，這個比例介乎 15% 至 106%。',
  '{n} peers resolved, but the thinnest multiple plotted rests on only {min}.':
    '找到 {n} 間同業，但圖上數據最少的一個倍數只有 {min} 間支持。',
  '{min}/{n} peers': '{min}/{n} 間同業',
  'Full spread {low}-{high} across {n} multiples': '{n} 個倍數的完整範圍：{low}-{high}',
  'Held open to stay visible: the actual range is {low} to {high}, a single estimate with no width at all':
    '為了看得見而加闊：實際區間是 {low} 至 {high}，只有一個估計，本身沒有闊度',
  'Held open to stay visible: the actual range is {low} to {high}': '為了看得見而加闊：實際區間是 {low} 至 {high}',
  'Mid {value}': '中點 {value}',
  '<b>{method}:</b> not applicable. {why}': '<b>{method}：</b>不適用。{why}',
  '<b>{method}:</b> not shown. {why}': '<b>{method}：</b>不顯示。{why}',
  '<b>{method}:</b> {why}': '<b>{method}：</b>{why}',
  '<b>{method}:</b> not used. {why}': '<b>{method}：</b>沒有採用。{why}',
  '<b>The {method} fair value is likely too high.</b> The risk-free rate for {currency} is {rate}%, below the {growth}% the model assumes the company grows for ever, and that raises the result for every company that reports in {currency}. With growth held at {rate}%, it would be <b>{held}</b> and not <b>{value}</b>.':
    '<b>公允值（{method}）很可能偏高。</b>{currency} 的無風險利率是 {rate}%，低於模型假設公司永久增長的 {growth}%，凡是以 {currency} 編製財務報表的公司，結果都會因此偏高。如果增長率不高於 {rate}%，公允值會是 <b>{held}</b>，而不是 <b>{value}</b>。',
  'The exchange quotes this share in {quoted}, a hundredth of 1 {shown}. The prices and values on this page are in {shown}.':
    '交易所以 {quoted} 為這隻股票報價，即 1 {shown} 的百分之一。本頁的股價和估值以 {shown} 計算。',

  'Why our value differs from the price': '為何我們的估值與股價不同',
  '= adjusted value': '= 調整後價值',
  'Market price': '股價',
  'Unexplained gap': '無法解釋的差距',
  'This gap is not a rounding error in the model. It is a disagreement.': '這個差距不是模型的捨入誤差，而是看法不同。',
  'To pay today’s price you have to believe at least one of: the company’s advantage runs well beyond our ten-year window, the right discount rate is below our CAPM figure, or terminal cash conversion exceeds today’s.':
    '要接受今日的股價，你至少要相信以下其中一項：公司的優勢會維持到我們的十年預測期之後很久；合適的折現率低於我們以 CAPM 計算的數字；或永續期的現金轉換率高於今日。',
  'The market is paying <b>less</b> than our adjusted value, so the disagreement runs the other way: it is pricing a shorter runway, a higher required return, or a risk the accounts do not carry.':
    '市場願意付的價錢<b>低於</b>我們的調整後價值，所以分歧是相反方向：市場認為增長期較短、要求較高的回報，或計入了賬目沒有反映的風險。',
  'We leave it unexplained rather than close it, because a model tuned until it agreed with the price would only be telling you the price.':
    '我們保留這個差距，而不設法消除它，因為一個調整到與股價一致的模型，只會把股價重複告訴你一次。',

  'The methods agree between <b>{low}</b> and <b>{high}</b>. That band, not any single bar, is the defensible fair value.':
    '各方法的共同區間是 <b>{low}</b> 至 <b>{high}</b>。站得住腳的公允值是這個區間，而不是任何一條橫條。',
  '<b>The methods do not overlap at all.</b> No price is considered fair by both {low} and {high}, so this chart cannot give you a fair value, only what the disagreement is about.':
    '<b>各方法完全沒有重疊。</b>沒有一個價位同時被{low}和{high}視為合理，所以這張圖不能給你一個公允值，只能告訴你分歧在哪裡。',
  'Midpoints sit <b>{pct}%</b> apart ({low} {lowMid} vs {high} {highMid}), <grade>{conviction} conviction</grade>.':
    '中點相差 <b>{pct}%</b>：{low}是 {lowMid}，{high}是 {highMid}，<grade>一致程度{conviction}</grade>。',
  '{low} and {high} measure different things, so LOW is the usual reading here rather than a warning about this company in particular. The figures below are the ones that vary.':
    '{low}和{high}量度的是不同的東西，所以「低」在這裡是常見結果，並不是針對這間公司的警告。下面的數字才會因公司而異。',
  'Separately, {n} analysts span <b>{pct}%</b> of their own mean, <b>{band}</b> agreement on the outlook.':
    '另外，{n} 名分析師的目標價，最高與最低之差相當於其平均值的 <b>{pct}%</b>，對前景的看法<b>{band}</b>。',
  'Separately, {n} analysts span <b>{pct}%</b> of their own mean, <b>{band}</b> agreement on the outlook, so the forecast itself is contested, not just the valuation method.':
    '另外，{n} 名分析師的目標價，最高與最低之差相當於其平均值的 <b>{pct}%</b>，對前景的看法<b>{band}</b>，所以連預測本身也有爭議，不只是估值方法不同。',
  '<b>Why the DCF differs from the price:</b> {why}': '<b>DCF 與股價不同的原因：</b>{why}',
  '<b>What separates them:</b> the DCF compounds at <b>{pct}%</b> taken from analyst consensus.':
    '<b>兩者的分別：</b>DCF 採用的增長率是 <b>{pct}%</b>，取自分析師共識。',
  '<b>What separates them:</b> the DCF compounds at <b>{pct}%</b>.': '<b>兩者的分別：</b>DCF 採用的增長率是 <b>{pct}%</b>。',
  'It agrees with the peer multiples at <b>{pct}%</b>. So the question is not which bar to believe. It is whether this company grows faster than {pct}% a year. Decide that, and the chart resolves itself.':
    '如果增長率是 <b>{pct}%</b>，DCF 就會與同業倍數一致。所以問題不是應該相信哪一條橫條，而是這間公司每年的增長會否高於 {pct}%。有了這個答案，圖上的分歧就有結論。',
  '<b>What today’s price already assumes:</b> to justify it with a perpetuity, free cash flow has to compound at <b>{pct}%</b> forever, above the {gdp}% an economy grows long-run. The market is pricing growth above the economy in perpetuity; the DCF cannot express that, which is most of why the two bars disagree.':
    '<b>今日股價已包含的假設：</b>以永續增長計算，自由現金流要永遠每年增長 <b>{pct}%</b>，才能支持這個股價，高於經濟長期增長的 {gdp}%。市場反映的是永遠快過整體經濟的增長；DCF 無法表達這一點，這是兩條橫條不一致的主要原因。',
  '<b>What today’s price already assumes:</b> to justify it with a perpetuity, free cash flow has to compound at <b>{pct}%</b> forever, below the {gdp}% an economy grows long-run, so the price needs nothing unusual to hold. Here the gap between the bars is about the forecast, not the terminal assumption.':
    '<b>今日股價已包含的假設：</b>以永續增長計算，自由現金流要永遠每年增長 <b>{pct}%</b>，才能支持這個股價，低於經濟長期增長的 {gdp}%，所以這個股價不需要特別的條件來支持。這裡兩條橫條的差距在於預測，而不是永續期的假設。',
  'Bars are the fair-value range each method produces; the tick inside a bar is its midpoint, and the faint outer bar is the method’s full spread where it has one. The vertical rule is today’s price ({price}). A bar sitting entirely to its right means that method sees the stock as cheap.':
    '橫條是每種方法得出的公允值區間；橫條內的短線是中點，外圍較淡的橫條是該方法的完整範圍（如有）。垂直線是今日股價（{price}）。橫條完全在垂直線右邊，代表按該方法計算，股價偏低。',

  'Forensic checks': '法證檢查',
  'not included in the score': '不計入分數',
  'bankruptcy risk · safe > 2.99, distress < 1.81': '破產風險 · 安全 > 2.99，財困 < 1.81',
  'fundamental improvement · strong ≥ 7, weak ≤ 2': '基本面改善 · 強 ≥ 7，弱 ≤ 2',
  '(net income − operating cash flow) / avg assets · lower is better': '（淨利潤 − 經營現金流）÷ 平均資產 · 越低越好',
  'Net share issuance': '淨股份發行',
  'year-on-year diluted share count · negative is a buyback': '攤薄後股數的按年變動 · 負數代表回購',
  'uses {what}': '以{what}',
  'n/a': '不適用',

  'Peer comparison': '同業比較',
  'Peer tickers, comma-separated': '同業代號，以逗號分隔',
  'Apply': '套用',
  'Company': '公司',
  'P/E fwd': '預測市盈率',
  'EV/Rev': 'EV/收入',
  'P/B': '市賬率（P/B）',
  'EV/Revenue': 'EV/收入',
  'Forward P/E': '預測市盈率',
  'Trailing P/E': '往績市盈率',
  'Op margin': '經營利潤率',
  'Rev growth': '收入增長',
  'Peer median': '同業中位數',
  'No data for: {list}': '沒有數據：{list}',
  'No peer suggestions for this ticker. Type peer tickers above and Apply.':
    '這隻股票沒有建議的同業。請在上方輸入同業代號，再按「套用」。',

  'Score history (composite vs price when scored)': '分數歷史（綜合評分對比評分時的股價）',
  'No snapshots yet. Every time you score this ticker a dated row is stored, so this fills in on its own.':
    '暫時沒有紀錄。每次為這隻股票評分，都會儲存一項有日期的紀錄，所以之後會自動累積。',
  '1 snapshot so far ({date}: score {score}, price {price}). A trend needs at least two. Come back after the next scoring day.':
    '目前只有 1 項紀錄（{date}：評分 {score}，股價 {price}）。最少要有兩項才看得出趨勢，請在下一個評分日之後再看。',
  'composite {from} → {to} ({change})': '綜合評分 {from} → {to}（{change}）',
  'price {from} → {to}': '股價 {from} → {to}',
  'Date': '日期',
  'Scores are a snapshot, not a forecast. This chart shows what happened; it does not validate the method.':
    '分數是快照，不是預測。這張圖只顯示已發生的事，不能證明評分方法有效。',
  '{n} snapshots stored.': '已儲存 {n} 項紀錄。',

  'Bull vs bear debate': '好淡辯論',
  'Run debate': '開始辯論',
  'Debating…': '辯論中…',
  'Building the bull case…': '正在寫看好的理由…',
  'Bull case': '看好的理由',
  'Bear case': '看淡的理由',
  'Verdict, and what would change it': '結論，以及哪些情況會改變它',
  'Three passes on a CPU-only 7B model takes several minutes; the text streams in as it is written.':
    '在只用 CPU 的電腦上，7B 模型跑完三輪需要幾分鐘；文字會邊寫邊顯示。',

  // ── the dividend panel ──────────────────────────────────────────────
  'Dividends': '股息',
  'Loading dividends…': '正在載入股息…',
  'Dividend data unavailable: {why}': '無法讀取股息數據：{why}',
  'Last 12 months': '過去 12 個月',
  '{n} payment, {from} to {to}': '{n} 次派息，{from} 至 {to}',
  '{n} payments, {from} to {to}': '{n} 次派息，{from} 至 {to}',
  'before tax': '未扣稅',
  '{pct} after tax withheld': '扣稅後 {pct}',
  'Growth a year': '每年增長',
  '5 yr': '5 年',
  '10 yr: {pct}': '10 年：{pct}',
  'upcoming': '尚未到',
  'latest, already passed': '最近一次，已過',
  'Tax withheld for a Hong Kong resident': '香港居民被扣的預扣稅',
  'Before tax': '未扣稅',
  'Proposed because the company is {why}.': '預先選定的原因：{why}。',
  'Choose the one that applies. {why}.': '請選擇適用的一項。{why}。',
  'Source: {source}.': '來源：{source}。',
  'Hong Kong does not tax dividends itself, so what is withheld abroad is the whole tax.':
    '香港本身不對股息徵稅，所以在外地扣除的就是全部稅款。',
  'Year': '年份',
  'Per share ({currency})': '每股（{currency}）',
  'Payments': '次數',
  '{year} to date': '{year} 至今',
  'usually {n}': '通常 {n} 次',
  'Per share by ex-date, in {currency} as Yahoo reports it; a dividend declared in renminbi or US dollars is Yahoo’s conversion, and special dividends are included.':
    '每股股息按除息日計算，採用 Yahoo 提供的 {currency} 數字；以人民幣或美元宣派的股息由 Yahoo 換算，特別股息也包括在內。',
  'the trading currency': '交易貨幣',
  'Paid in every calendar year since {since}.': '自 {since} 年起每年都有派息。',
  'Paid in every calendar year since {since}; first dividend on record {first}.':
    '自 {since} 年起每年都有派息；紀錄中最早的股息在 {first} 年。',
  'Nothing paid in the last full calendar year; first dividend on record {first}.':
    '上一個完整年度沒有派息；紀錄中最早的股息在 {first} 年。',
  'Growth compares the latest 12 months with the same 12 months five and ten years earlier, so a change in how many payments fall in a calendar year does not read as a raise.':
    '增長率比較的是最近 12 個月，和五年、十年前的同一段 12 個月，所以某一年的派息次數改變，不會被當作加息。',
  'No dividend in {years}; growth measured from a restart overstates the trend.':
    '{years} 年沒有派息；由恢復派息起計的增長率會高估趨勢。',
  'Yahoo’s own indicated yield is {pct}, more than three times away from the trailing figure. Check the company’s dividend announcements before relying on either.':
    'Yahoo 本身顯示的息率是 {pct}，與往績息率相差超過三倍。採用任何一個之前，請先查閱公司的股息公告。',
  'From the annual statements': '取自年報',
  'Fiscal year to': '財年截至',
  'Payout': '派息比率',
  'Free cash flow cover': '自由現金流覆蓋率',
  'loss year': '虧損年度',
  'Payout is dividends paid to ordinary shareholders over net income. Free cash flow cover is operating cash flow less capital spending, over the same dividends; under 1× means that year’s dividend was not covered.':
    '派息比率是派給普通股股東的股息除以淨利潤。自由現金流覆蓋率是經營現金流減資本開支，再除以同一筆股息；低於 1 倍，代表該年的自由現金流不足以支付股息。',

  // ── short words the backend sends (names.js) ────────────────────────
  'valuation': '估值',
  'quality': '質素',
  'health': '財務健康',
  'growth': '增長',
  'momentum': '動力',
  'Strong': '強勁',
  'Solid': '穩健',
  'Mixed': '參差',
  'Weak': '偏弱',
  'Fragile': '脆弱',

  'earnings yield fwd': '預測盈利收益率',
  'fcf yield': '自由現金流收益率',
  'ev ebitda': 'EV/EBITDA',
  'p b': '市賬率（P/B）',
  'ev sales': 'EV/銷售額',
  'dcf upside pct': 'DCF 潛在升幅',
  'valuation upside pct': '估值模型潛在升幅',
  'dividend yield': '息率',
  'ffo yield': 'FFO 收益率',
  'roe': '股本回報率（ROE）',
  'roa': '資產回報率（ROA）',
  'roic': '投入資本回報率（ROIC）',
  'operating margin': '經營利潤率',
  'gross margin': '毛利率',
  'fcf conversion': '自由現金流轉換率',
  'net debt ebitda': '淨負債/EBITDA',
  'interest coverage': '利息保障倍數',
  'current ratio': '流動比率',
  'debt equity': '負債對股東權益',
  'cash runway q': '現金可用季數',
  'equity assets': '股東權益佔總資產',
  'revenue growth': '收入增長',
  'revenue cagr 3y': '3 年收入複合增長率',
  'earnings growth': '盈利增長',
  'pe gap': '往績市盈率高於預測的幅度',
  'price vs 200dma': '股價對 200 日線',
  'range 52w pos': '52 週區間內的位置',
  'rel 52w change': '52 週相對大市表現',
  'analyst upside': '分析師目標價升幅',
  'no interest expense': '沒有利息支出',
  'nothing left for shareholders': '股東應佔價值低於零',

  'fcf_from_info_unverified_period': '自由現金流取自 Yahoo 摘要，期間未經核實',
  'fx_rate_unavailable': '沒有匯率，不計收益率',
  'shares_issued_since_statements': '年報後曾大量發行新股，不計收益率',
  'roe_skipped_negative_equity': '股東權益為負，不計 ROE',
  'fcf_conversion_period_mismatch': '沒有同期盈利，不計現金流轉換率',
  'no_interest_expense': '沒有利息支出',
  'debt_equity_skipped_negative_equity': '股東權益為負，不計負債對股東權益',
  'rel_52w_change_from_vendor_scalars': '52 週相對表現採用 Yahoo 的現成數字',
  'ffo_yield_is_proxy': 'FFO 收益率為近似值',
  'revenue_cagr_from_operating_revenue': '收入複合增長率以營業收入計算',
  'dividend_yield_assumed_zero': '沒有息率數據，當作零',
  'dupont_leverage_cap_applied': 'ROE 靠高槓桿支持，分數已設上限',

  'safe': '安全',
  'grey': '灰色地帶',
  'distress': '財困',
  'strong': '強',
  'middling': '中等',
  'weak': '弱',
  'low': '低',
  'high': '高',
  'buyback': '回購',
  'flat': '持平',
  'dilution': '攤薄',
  'Operating Revenue in place of Total Revenue, which is not reported': '營業收入代替總收入（沒有提供總收入）',
  'period-end share count in place of average shares, which are not reported': '期末股數代替平均股數（沒有提供平均股數）',

  '{name} ({basis})': '{name}（{basis}）',
  'DCF': 'DCF',
  'Excess return': '超額回報',
  'Dividend discount': '股息折現',
  'Peer multiples': '同業倍數',
  'Analyst targets': '分析師目標價',
  'sensitivity 25th–75th': '敏感度表第 25–75 百分位',
  'sensitivity range': '敏感度表全範圍',
  'growth (downside only)': '增長（只影響下限）',
  'growth (upside only)': '增長（只影響上限）',
  'base year': '基準年',
  'ROE x cost of equity, 25th-75th': 'ROE × 股本成本，第 25–75 百分位',
  'ROE x cost of equity': 'ROE × 股本成本',
  'cost of equity x terminal growth, 25th-75th': '股本成本 × 永續增長率，第 25–75 百分位',
  'cost of equity x terminal growth': '股本成本 × 永續增長率',
  'dividend growth': '股息增長',
  'dividend growth (downside only)': '股息增長（只影響下限）',
  'dividend growth (upside only)': '股息增長（只影響上限）',
  'implied': '推算',
  'tight': '分歧小',
  'moderate': '分歧中等',
  'wide': '分歧大',
  'strong_buy': '強力買入',
  'buy': '買入',
  'hold': '持有',
  'underperform': '跑輸大市',
  'sell': '沽售',

  'No tax withheld': '沒有預扣稅',
  'H share, incorporated in mainland China: 10%': 'H 股，在內地註冊：10%',
  'US company: 30%': '美國公司：30%',
  'Hong Kong levies no withholding tax on dividends (Financial Services and the Treasury Bureau, Prevailing tax policy)':
    '香港不對股息徵收預扣稅（財經事務及庫務局，現行稅務政策）',
  'Guo Shui Han [2011] No. 348; the Mainland and Hong Kong double taxation arrangement caps dividends at 10%':
    '國稅函 [2011] 348 號；內地與香港避免雙重徵稅的安排把股息稅率上限定為 10%',
  'IRS Publication 515, 30% on US-source dividends to a non-resident; the US has no income tax treaty with Hong Kong':
    'IRS Publication 515，向非居民派發的美國來源股息扣 30%；美國與香港沒有所得稅協定',
  'listed in the US, and Yahoo places the company in the United States': '公司在美國上市，Yahoo 也把它列為美國公司',
  'listed in Hong Kong, and Yahoo places the company in Hong Kong; if it is incorporated elsewhere, choose again':
    '公司在香港上市，Yahoo 也把它列為香港公司；如果它在其他地方註冊，請重新選擇',
  "Yahoo gives the company's address, not where it is incorporated, and that decides the tax: an H share withholds 10%, most other Hong Kong listings nothing":
    'Yahoo 只提供公司的地址，沒有提供註冊地，而稅率取決於註冊地：H 股扣 10%，其他港股大多不扣稅',

  // ── how to read the page ────────────────────────────────────────────
  'How to read this page': '如何閱讀本頁',
  'The score is a 0–100 snapshot of current fundamentals, valuation and price momentum, measured against hand-set healthy ranges. It is not a forecast.':
    '評分是 0–100 的快照，把目前的基本面、估值和股價動力，與人手設定的健康範圍比較。它不是預測。',
  'The letter is a fixed band of that score. Whether higher letters went on to return more has not been checked yet, which is what the tag beside it says.':
    '字母等級是這個分數的固定分段。等級較高的股票，之後的回報是否較高，至今仍未驗證；等級旁邊的標籤說的就是這一點。',
  'Five pillars make up the score, weighted by the company’s profile: a bank is not scored on the metrics a software company is. Compare scores only within one profile.':
    '分數由五個支柱組成，權重按公司類型而定：評銀行的指標，與評軟件公司的不同。分數只適合在同一類型之內比較。',
  'Confidence is the share of metrics that could be computed, weighted by pillar: HIGH from 85%, MEDIUM from 60%. A pillar with under 40% of its metrics is left out of the composite and says so.':
    '信心度是能夠計算的指標所佔的比例，按支柱加權：由 85% 起為「高」，由 60% 起為「中」。可用指標不足 40% 的支柱不計入綜合評分，並會註明。',
  'In the valuation range chart, each bar is one method’s range of fair values and the vertical rule is today’s price. A bar entirely to the right of the rule means that method sees the stock as cheap. Analyst targets are drawn for context and do not vote.':
    '在估值區間圖中，每條橫條是一種方法得出的公允值區間，垂直線是今日股價。橫條完全在垂直線右邊，代表按該方法計算，股價偏低。分析師目標價只供參考，不計入判斷。',
  'Anything set off by a dashed line or tag is shown for you to judge and is not in the score: the forensic checks, the dividend panel and the analyst target.':
    '以虛線或虛線標籤標示的內容，只列出來供你判斷，不計入分數：包括法證檢查、股息面板和分析師目標價。',
  'Each model leads with a fair-value range and gives its central estimate beneath it. The range comes from the model’s own sensitivity table and is the same bar the Scorecard draws for it.':
    '每個模型先顯示公允值區間，下面是中間估計。區間來自模型本身的敏感度表，與評分卡上同一模型的橫條相同。',
  'Most companies get a discounted cash flow. Banks and insurers get an excess return model and REITs a dividend discount model, because a DCF does not fit them; a model that does not fit is struck out with the reason rather than given a number.':
    '大部分公司使用現金流折現（DCF）。銀行和保險公司使用超額回報模型，REIT 使用股息折現模型，因為 DCF 不適合它們。不適用的模型會被劃掉並寫明原因，不會硬給一個數字。',
  'The rows under the result show every input used and where it came from, how the terminal growth rate was set, and trust checks such as how much of the value lies beyond the forecast.':
    '結果下面列出用過的每項數據和它的來源、永續增長率如何設定，以及可信度檢查，例如有多少價值來自預測期之後。',
  'The assumptions can be edited and recalculated. A number moved until the answer looks right only tells you the price; the sensitivity tables show how far each assumption moves the result.':
    '假設可以修改並重新計算。把數字調到答案看起來合理為止，只會得出現時的股價；敏感度表則顯示每項假設對結果的影響有多大。',
  'The base-year panel shows whether the latest year was typical, and the bridge shows each step from enterprise value to a value per share.':
    '基準年面板顯示最近一年是否正常；拆解表則列出由企業價值到每股價值的每一步。',
  'Each ratio has a 0–100 bar on the Scorecard’s scale for this company type. A dashed bar means the ratio is not scored for this type.':
    '每個比率都有一條 0–100 的評分條，尺度與評分卡對這類公司所用的相同。虛線評分條代表這個比率對這類公司不計分。',

  // ── the glossary ────────────────────────────────────────────────────
  // Each Chinese term is shown with the English one after it (Guide.jsx).
  'Glossary': '詞彙表',
  'Accrual ratio': '應計比率',
  'Net income minus operating cash flow, divided by average assets. Lower is better: earnings backed by cash rather than by accounting entries.':
    '淨利潤減經營現金流，再除以平均資產。越低越好：代表盈利有現金支持，而不是來自會計分錄。',
  'Altman Z': 'Altman Z 分數',
  'A bankruptcy-risk score built from five financial ratios. Above 2.99 is read as safe, below 1.81 as distress.':
    '由五個財務比率組成的破產風險分數。高於 2.99 視為安全，低於 1.81 視為財困。',
  'Beta': '貝塔系數（Beta）',
  'How far the share price moves with its home index (the S&P 500, or the Hang Seng for a Hong Kong listing), from five years of weekly returns. R² says how much of the movement the index explains; a low R² means a weak measurement.':
    '股價跟隨當地指數（標普 500 指數，港股則用恒生指數）變動的程度，以五年的每週回報計算。R² 表示指數能解釋多少變動；R² 低，代表這個數字不太可靠。',
  'Central estimate': '中間估計',
  'A model’s answer at its base assumptions, shown beneath the fair-value range. It need not sit at the middle of the range.':
    '模型按基本假設得出的答案，顯示在公允值區間下面。它不一定在區間的正中間。',
  'Cost of equity': '股本成本',
  'The return shareholders require: the risk-free rate plus beta times the equity risk premium.':
    '股東要求的回報：無風險利率，加上貝塔系數乘以股票風險溢價。',
  'DCF (discounted cash flow)': '現金流折現',
  'Values the business by forecasting its free cash flow and discounting it at WACC. Here: one explicit year at the forecast rate, then a nine-year fade to terminal growth.':
    '預測公司的自由現金流，再以 WACC 折現，得出公司的價值。本程式的做法：第一年按預測增長率計算，之後九年逐步降至永續增長率。',
  'Dividend discount model': '股息折現模型',
  'Used for REITs: the present value of the dividend per share, grown and then discounted at the cost of equity.':
    '用於 REIT：把每股股息按增長率推算下去，再以股本成本折現，得出現值。',
  'DuPont': '杜邦分析',
  'Return on equity split into net margin × asset turnover × equity multiplier, showing whether it comes from profitability, efficiency or leverage.':
    '把股本回報率拆成淨利潤率 × 資產周轉率 × 權益乘數，看出回報來自盈利能力、效率還是槓桿。',
  'Enterprise value': '企業價值',
  'What the operating business is worth to everyone with a claim on it. Taking away net debt and the other claims gives the value to shareholders.':
    '營運業務對所有有權分享的人（包括債權人和股東）的總價值。減去淨負債和其他人的權益，就是股東所佔的價值。',
  'Ex-dividend date': '除息日',
  'Shares bought on or after this date do not receive the next dividend.': '在這一天或之後買入的股份，收不到下一次股息。',
  'Excess return model': '超額回報模型',
  'Used for banks and insurers: book equity plus the present value of the return on equity earned above the cost of equity.':
    '用於銀行和保險公司：股東權益的賬面值，加上股本回報率超出股本成本那部分的現值。',
  'FCF cover': '自由現金流覆蓋率',
  'Free cash flow divided by dividends paid. Below 1× the dividend was not covered by that year’s free cash flow.':
    '自由現金流除以已派股息。低於 1 倍，代表該年的自由現金流不足以支付股息。',
  'Free cash flow': '自由現金流',
  'Operating cash flow less capital expenditure.': '經營現金流減去資本開支。',
  'HHI (Herfindahl index)': '赫芬達爾指數',
  'The sum of the squared portfolio weights: one divided by the number of holdings when they are equal, 1.0 when everything is in one.':
    '各項持倉比重的平方總和：比重相等時，等於持倉數目的倒數；全部集中在一項時為 1.0。',
  'Implied growth': '隱含增長率',
  'The perpetual growth rate today’s price would need, read against long-run nominal GDP.':
    '今日股價所需要的永續增長率，用來與長期名義 GDP 增長比較。',
  'Payout ratio': '派息比率',
  'Dividends paid divided by net income. Not shown in a loss year.': '已派股息除以淨利潤。虧損年度不顯示。',
  'Piotroski F': 'Piotroski F 分數',
  'Nine pass-or-fail tests of profitability, leverage and efficiency. 7 or more is strong, 2 or less weak.':
    '九項測試，涵蓋盈利能力、槓桿和效率，每項只分合格或不合格。7 分或以上為強，2 分或以下為弱。',
  'Profile': '公司類型',
  'The company type, such as bank, REIT or pre-profit, that sets which metrics are scored and how the pillars are weighted.':
    '例如銀行、REIT 或未盈利公司。它決定評哪些指標，以及各個支柱的權重。',
  'Sensitivity table': '敏感度表',
  'Fair value across a grid of two assumptions. The fair-value range is its middle half (25th to 75th percentile), widened where the growth sweep or a normalised base year reaches further.':
    '兩項假設在不同組合下的公允值。公允值區間取其中間一半（第 25 至 75 百分位）；如果改變增長率或採用正常化基準年的結果超出範圍，區間會相應擴闊。',
  'Terminal growth': '永續增長率',
  'The rate cash flows are assumed to grow at forever after the forecast, held below long-run nominal GDP.':
    '假設現金流在預測期之後永遠按這個比率增長，並設定在長期名義 GDP 增長之下。',
  'Terminal value share': '終值佔比',
  'The part of the value that lies beyond the forecast. Above 75% is flagged: the answer then rests mostly on the terminal assumptions.':
    '預測期之後的價值所佔的比例。超過 75% 會標示出來：這時答案主要取決於永續期的假設。',
  'Trailing yield': '往績息率',
  'Dividends with an ex-date in the last 12 months, divided by the price.': '除息日在過去 12 個月之內的股息總和，除以股價。',
  'WACC': '加權平均資本成本',
  'The cost of equity and the after-tax cost of debt, weighted by market capitalisation and debt.':
    '股本成本和稅後債務成本，按市值和負債加權平均。',
  'Yield on cost': '成本息率',
  'Dividends per share over the last 12 months, divided by the price you paid per share.': '過去 12 個月的每股股息，除以你的每股買入價。',
};
