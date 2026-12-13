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
 * The short words the backend sends are listed in names.js and its sentences in
 * sentences.js. Left in English: Yahoo's names for sectors and industries, news
 * headlines, and what the local AI writes.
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
    '<b>公允值（{method}）很可能偏高。</b>{currency} 的無風險利率是 {rate}%，低於模型假設的永續增長率 {growth}%，凡是以 {currency} 編製財務報表的公司，結果都會因此偏高。如果增長率不高於 {rate}%，公允值會是 <b>{held}</b>，而不是 <b>{value}</b>。',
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

  // ── Financial Models (phase 3.5, part 3) ────────────────────────────
  'Enter a ticker above to run the models.': '請在上方輸入股票代號，開始計算。',
  'Pulling financial reports and running models…': '正在讀取財務報表並計算模型…',
  'Mkt cap {amount} {currency}': '市值 {amount} {currency}',
  'Analyst target {target} ({n} analysts, {rating})': '分析師目標價 {target}（{n} 名分析師，{rating}）',

  'Fair value / share {currency}': '每股公允值 {currency}',
  'Fair value range / share {currency}': '每股公允值區間 {currency}',
  'Range: {basis}, as on the Scorecard': '區間：{basis}，與評分卡相同',
  'central estimate {value}': '中間估計 {value}',
  'Upside to central estimate': '與中間估計的差距',
  'Upside': '升幅空間',
  'Current price {currency}': '現價 {currency}',
  '{explicit} explicit year + {fade}-year fade to terminal': '{explicit} 年預測期 + {fade} 年逐步降至永續增長率',
  '{explicit} explicit years + {fade}-year fade to terminal': '{explicit} 年預測期 + {fade} 年逐步降至永續增長率',
  'Growth yr-1 %': '第 1 年增長率 %',
  'Terminal growth %': '永續增長率 %',
  'Return on equity %': '股本回報率 %',
  'Dividend growth %': '股息增長率 %',
  'Cost of equity %': '股本成本 %',
  'Calculating…': '計算中…',
  'Recalculate': '重新計算',
  'Type a WACC or a terminal growth rate above to see what the model gives at a rate of your own.':
    '你可以在上方輸入自己的 WACC 或永續增長率，看看模型得出甚麼結果。',
  'Type a cost of equity or a terminal growth rate below to see what the model gives at a rate of your own.':
    '你可以在下方輸入自己的股本成本或永續增長率，看看模型得出甚麼結果。',

  // the DCF's inputs
  'DCF valuation: two-stage FCFF': 'DCF 估值：兩階段公司自由現金流（FCFF）',
  'A discounted-cash-flow valuation does not apply to a {type}: free cash flow here is operating cash flow less capital expenditure, and for a REIT that capex is property acquisition rather than maintenance. The Scorecard leaves it out of the valuation pillar for the same reason. Read the peer multiples and the football field instead.':
    '現金流折現（DCF）不適用於{type}類公司：這裡的自由現金流是經營現金流減資本開支，而 REIT 的資本開支是收購物業，不是維修保養。評分卡的估值支柱也因此不計入 DCF。請改看同業倍數和估值區間圖。',
  'A discounted-cash-flow valuation does not apply to a {type}: free cash flow here is not a meaningful quantity for this balance sheet. The Scorecard leaves it out of the valuation pillar for the same reason. Read the peer multiples and the football field instead.':
    '現金流折現（DCF）不適用於{type}類公司：以這類公司的資產負債表來說，自由現金流沒有意義。評分卡的估值支柱也因此不計入 DCF。請改看同業倍數和估值區間圖。',
  'Inputs used': '採用的數據',
  'beta <b>{value}</b>': '貝塔系數 <b>{value}</b>',
  '(vendor {beta}, not credible)': '（Yahoo 的數字是 {beta}，不可信）',
  '(vendor {beta})': '（Yahoo 的數字是 {beta}）',
  "The index explains {pct}% of this company's week-to-week movement. The range is the 95% confidence interval for the slope — the wider it is, the less the exact figure should be leaned on.":
    '指數能解釋這間公司每週股價變動的 {pct}%。區間是這個系數的 95% 置信區間：區間越闊，越不應該依賴確切的數字。',
  '— regressed {raw}, held at the {used} band': '— 回歸結果是 {raw}，按界線採用 {used}',
  'risk-free <b>{rate}</b>': '無風險利率 <b>{rate}</b>',
  'equity premium <b>{rate}</b>': '股票風險溢價 <b>{rate}</b>',
  'credit spread <b>{rate}</b>': '信貸息差 <b>{rate}</b>',
  '(coverage {n}× in {period})': '（{period} 的利息保障倍數是 {n}×）',
  '(coverage {n}×)': '（利息保障倍數 {n}×）',
  'tax <b>{rate}</b>': '稅率 <b>{rate}</b>',
  'FCF <b>{amount}</b>': '自由現金流 <b>{amount}</b>',
  'info, period unverified': '來自 Yahoo 概覽，期間未經核實',
  'less <b>{amount}</b> stock comp': '已減去股份薪酬 <b>{amount}</b>',
  'forecast <b>{first}+{fade}y</b>': '預測期 <b>{first}+{fade} 年</b>',
  'statements in <b>{from}</b>, converted to <b>{to}</b> at {rate}':
    '財務報表以 <b>{from}</b> 計算，按 {rate} 兌換為 <b>{to}</b>',
  'price feed delayed {minutes} min': '股價延遲 {minutes} 分鐘',
  'price as of <b>{time}</b> {zone}, feed delayed {minutes} min': '股價時間 <b>{time}</b> {zone}，延遲 {minutes} 分鐘',
  'price as of <b>{time}</b> {zone}': '股價時間 <b>{time}</b> {zone}',
  '(multiples below are as of {period})': '（下面的倍數截至 {period}）',
  '(set by you, ceilings not applied)': '（由你設定，不受上限限制）',
  'anchor <b>{anchor}</b>, held under long-run nominal GDP <b>{gdp}</b> (nothing outgrows its economy forever). The risk-free rate <b>{rate}</b> is Damodaran’s second cap — the ten-year as a market read of long-run nominal growth — and it is reported here rather than applied, because a policy-set curve reads as policy, not growth':
    '基準是 <b>{anchor}</b>，不超過長期名義 GDP 增長率 <b>{gdp}</b>（沒有公司能永遠增長得比經濟快）。無風險利率 <b>{rate}</b> 是 Damodaran 的第二個上限，即以十年期國債孳息作為市場對長期名義增長的看法；這裡只列出而不採用，因為受政策左右的孳息反映的是政策，不是增長',
  'at that {rate} ceiling, fair value would be <b>{value}</b>': '如果採用 {rate} 這個上限，公允值會是 <b>{value}</b>',

  // trust checks
  'Trust checks': '可信度檢查',
  '{a} and {b}': '{a}和{b}',
  '{legs} not reported, assumed zero in the equity bridge — and total debt is the WACC debt weight, so the discount rate moved too':
    '沒有{legs}數據，拆解表當作零；總負債也是 WACC 的負債權重，所以折現率也受影響',
  '{legs} not reported, assumed zero in the equity bridge': '沒有{legs}數據，拆解表當作零',
  'no {from}/{to} rate: upside withheld, fair value is in {from}': '沒有 {from}/{to} 匯率：不計升幅空間，公允值以 {from} 計算',
  'terminal value {share} of EV': '終值佔企業價值 {share}',
  'above 75%: the perpetuity assumption, not the forecast, is driving this':
    '高於 75%：結果主要取決於永續增長的假設，而不是預測',
  "Terminal value is 1/(WACC − g) times the final year's cash flow, so it is {times}× here, and its sensitivity to a WACC error goes as the square of that. A narrow spread does not make the valuation wrong; it makes every input behind it matter more.":
    '終值是最後一年現金流的 1/(WACC − g) 倍，這裡即 {times} 倍，而 WACC 誤差的影響會按它的平方放大。差距窄不代表估值錯誤，只代表背後每項數據都更加重要。',
  'Cost of equity {equity} is below the pre-tax cost of debt {debt}, which cannot be true of one company: debt ranks ahead of equity. It happens here because beta × ERP is smaller than the credit spread. The figures are shown as computed rather than reordered.':
    '股本成本 {equity} 低於稅前債務成本 {debt}，同一間公司不可能如此，因為債權人的索償權優先於股東。這裡出現這個情況，是因為貝塔系數 × 股票風險溢價小於信貸息差。數字按計算結果列出，沒有調整。',
  'cost of equity below cost of debt': '股本成本低於債務成本',
  'implied exit {n}× EV/EBITDA': '終值相當於 {n}× EV/EBITDA',
  'vs {n}× today': '現時是 {n}×',
  'vs {n}× today (assumes compression of {pct}%)': '現時是 {n}×（即假設倍數收縮 {pct}%）',
  'vs {n}× today (assumes expansion of {pct}%)': '現時是 {n}×（即假設倍數擴張 {pct}%）',
  'today’s price implies {rate} perpetual growth': '現價意味永續增長率是 {rate}',
  ', which is above {gdp} long-run nominal GDP, so the market is pricing growth above the economy forever':
    '，高於長期名義 GDP 增長率 {gdp}，即市場認為公司會永遠增長得比經濟快',
  ', which is below {gdp} long-run nominal GDP, so the price needs nothing unusual':
    '，低於長期名義 GDP 增長率 {gdp}，所以現價不需要特別的條件來支持',
  'Jump to Trust checks, which names each one and why it fired.': '跳到「可信度檢查」，查看每一項和觸發原因。',
  '{n} trust checks flagged': '{n} 項可信度檢查有警示',
  '{n} trust check flagged': '{n} 項可信度檢查有警示',
  'Sensitivity: fair value across WACC (rows) × terminal growth (columns)': '敏感度：不同 WACC（橫行）和永續增長率（直行）下的公允值',
  'Sensitivity: fair value across the starting growth rate (the grid above holds it at {rate}%)':
    '敏感度：不同首年增長率下的公允值（上表固定為 {rate}%）',
  'This sweep moves the starting rate by up to 4 points each way whatever the forecast is, so a company expected to shrink is stressed on both sides as well.':
    '不論預測是多少，這個測試都會把首年增長率上下調整最多 4 個百分點，所以預期收縮的公司也會同時測試兩個方向。',

  // the bridge
  'Bridge: from enterprise value to a value per share': '拆解：由企業價值到每股價值',
  '— balance-sheet terms as of {period}': '— 資產負債表項目截至 {period}',
  'Equity bridge: enterprise value less net debt. As of <b>{period}</b> this company reports no minority interest, preferred equity or investments held outside the operating business, so there is nothing further to bridge.':
    '拆解：企業價值減淨負債。截至 <b>{period}</b>，這間公司沒有公布少數股東權益、優先股或營運業務以外的投資，所以沒有其他項目需要調整。',
  'Enterprise value less net debt': '企業價值減淨負債',
  'Minority interest': '少數股東權益',
  'a claim on the business held by someone else': '由其他人持有的公司權益',
  'Preferred equity': '優先股',
  'ranks ahead of the ordinary shares': '索償權優先於普通股',
  'Investment securities': '投資證券',
  'already carried at fair value in the {period} filing, so no mark is being invented — but a mark is a statement about that day, not today':
    '在 {period} 的報表中已按公允值入賬，不是我們自行估算；但那只反映當日的價值，不是今日的',
  '= <b>Fair value / share</b> — the central estimate above': '= <b>每股公允值</b>，即上面的中間估計',
  '{item} was reported in an earlier year and is absent from {period}: read as nil rather than carried forward':
    '較早年度有公布{item}，但 {period} 沒有：當作零，不會沿用舊數字',
  'Associates and joint ventures, <b>held at cost</b>': '聯營公司和合營企業，<b>按成本入賬</b>',
  'This last line is <b>not</b> in the fair value above. The stakes are carried at what they cost, and cost is neither a market value nor a floor — a long-held stake is usually worth more than it cost, an impaired one less, and the filing does not say which. Marking them would be a judgement about assets we cannot see, so the figure is shown and left out of the number. The rows above it are different in kind: the securities are already carried at fair value in the filing, and the deductions are claims on the business that are not the shareholders’.':
    '最後一行<b>沒有</b>計入上面的公允值。這些權益按成本入賬，而成本既不是市值，也不是下限：長期持有的權益通常比成本值錢，已減值的則較低，報表不會說明屬於哪一種。替它們估值，等於判斷我們看不到的資產，所以只列出數字，不計入結果。上面各行性質不同：投資證券在報表中已按公允值入賬，扣除的項目則是不屬於股東的權益。',
  'Enterprise value belongs to everyone with a claim on the business, so the deductions above remove the claims that are not the ordinary shareholders’, and the additions bring in what the cash-flow forecast never counted. A discounted cash flow values the operating business; an asset parked beside it earns nothing in that forecast and has to be added separately or it is valued at zero.':
    '企業價值屬於所有對公司有索償權的人，所以上面扣除不屬於普通股股東的部分，再加回現金流預測沒有計算的資產。DCF 只評估營運業務的價值；營運以外的資產在預測中沒有收入，如果不另外加回，就等於當作零。',

  // the base year
  'Base year: is {period} representative?': '基準年：{period} 是否具代表性？',
  'Operating cash / revenue': '經營現金流/收入',
  'Capex / revenue': '資本開支/收入',
  'FCF / revenue': '自由現金流/收入',
  'Stock comp / revenue': '股份薪酬/收入',
  '{n}-year average': '{n} 年平均',
  'The newest year is <b>{ratio}×</b> its own {n}-year average margin.': '最近一年的利潤率是公司 {n} 年平均的 <b>{ratio}×</b>。',
  'Against that average, operating cash moved <b>{operating}</b> of revenue and capital spending <b>{capital}</b>. More capital spending lowers free cash flow.':
    '與平均相比，經營現金流佔收入的比例變動了 <b>{operating}</b>，資本開支變動了 <b>{capital}</b>。資本開支越多，自由現金流越低。',
  '{points}pp': '{points} 個百分點',
  '<b>Capital spending</b> is the larger of the two.': '兩者之中，<b>資本開支</b>的影響較大。',
  '<b>Operating cash</b> is the larger of the two.': '兩者之中，<b>經營現金流</b>的影響較大。',
  'Both legs moved against free cash flow here.': '兩者都令自由現金流減少。',
  'Both legs moved in free cash flow’s favour.': '兩者都令自由現金流增加。',
  'Operating cash moved the other way, so this is a business spending more rather than earning less.':
    '經營現金流的方向相反，所以公司是開支增加，而不是賺少了。',
  'Lower capital spending more than offset the weaker operating cash.': '資本開支減少，足以抵銷經營現金流轉弱。',
  'Capital spending rose as well, but the extra operating cash outweighed it.': '資本開支也增加了，但經營現金流的增幅更大。',
  'Capital spending did not add to it, so the movement is in what the business earned.':
    '資本開支沒有加劇這個變動，所以變動來自公司賺到的錢。',
  'The two legs sum exactly to the change; nothing is assumed to attribute it.':
    '兩者相加正好等於總變動，計算歸因時沒有加入任何假設。',
  'It is close to its own average, so this choice moves the valuation little.': '它與公司本身的平均相近，所以選用哪一年對估值影響不大。',
  'The figure below discounts that average <b>net of the average stock-compensation charge</b> — {margin} − {charge} = <b>{net}</b> of revenue — because a normal year carries a normal charge. The central estimate instead nets the base year’s own charge, which is the one it actually reported.':
    '下面的數字以這個平均<b>減去平均股份薪酬</b>後折現，即收入的 {margin} − {charge} = <b>{net}</b>，因為正常的一年也有正常的薪酬支出。中間估計減去的則是基準年本身的支出，即公司實際公布的數字。',
  'On the reported year: <b>the central estimate above</b>, ticks to a filing': '按公布的年度：<b>即上面的中間估計</b>，可與報表核對',
  'On this company’s {n}-year average margin, net of stock comp, at today’s revenue':
    '按公司 {n} 年平均利潤率（已減股份薪酬）和現時收入計算',
  'On this company’s {n}-year average margin, at today’s revenue': '按公司 {n} 年平均利潤率和現時收入計算',
  'We do not choose between these. Which is right depends on whether the movement above persists: a judgement about the future, not a figure in the accounts, so the platform declines to make it for you. Note the adjustment is not one-way: it lowers companies whose newest year ran <i>above</i> their own average and raises those below, which is what separates a correction from a nudge toward the market price.':
    '我們不會在兩者之間替你選擇。哪一個正確，取決於上面的變動會否持續；那是對未來的判斷，不是賬目上的數字。留意這個調整不是單向的：最近一年<i>高於</i>自身平均的公司會被調低，低於平均的會被調高。這正是修正與遷就股價的分別。',
  'Base year: cash conversion has broken from this company’s own history': '基準年：現金流轉換率明顯偏離公司過往水平',
  'Free cash flow was <b>{now}</b> of net income in {period}, against <b>{usual}</b> across the other filed years, a {change} break. The DCF above uses the <b>reported</b> figure. The bridge below shows what a normal working-capital movement would give instead; if the two are close, the break is not working capital and the capital-expenditure line is where to look.':
    '{period} 的自由現金流是淨利潤的 <b>{now}</b>，其他年度是 <b>{usual}</b>，偏離了 {change}。上面的 DCF 採用<b>公布</b>的數字。下表列出營運資金變動如果正常，結果會是多少；如果兩者相近，原因就不在營運資金，應該查看資本開支。',
  'Normalised free cash flow': '正常化自由現金流',
  'Reported, and used above': '公布的數字（上面採用）',

  // excess return and dividend discount
  'Excess return: residual income on book equity': '超額回報：股東權益賬面值加剩餘收益',
  'Dividend discount: two-stage, per share': '股息折現：兩階段，以每股計算',
  'A discounted cash flow does not apply to this company type either, so there is no intrinsic fair value on this tab for it — a refusal is a result here, not a gap waiting to be filled. The inputs below re-run the model on assumptions you supply; what it refuses about arithmetic and seniority it goes on refusing whatever you type.':
    'DCF 也不適用於這類公司，所以這個分頁沒有它的內在公允值；拒絕估值本身就是結果，不是有待補上的空缺。你可以在下方輸入自己的假設，重新計算；但如果原因是計算上不可能，或者違反債權人優先於股東的原則，無論輸入甚麼，模型都會拒絕。',
  'A bank’s book equity is regulatory capital rather than an accounting artefact, so what a share is worth is what its return on equity earns above the cost of that equity, compounded. Deposits are raw material; there is no free cash flow here to discount.':
    '銀行的股東權益賬面值是監管資本，不只是會計數字，所以股份的價值，在於股本回報率超出股本成本的部分不斷累積。存款對銀行來說是原材料，沒有自由現金流可以折現。',
  'A REIT distributes by statute rather than by choice, so the dividend is the cash flow rather than a residual left after one. Per share throughout — REITs fund acquisitions by issuing equity, and the aggregate dividend grows with the share count as well as with the business.':
    'REIT 按法例規定派息，不是自行決定，所以股息本身就是現金流，不是現金流的剩餘。計算全程以每股為單位，因為 REIT 靠發行新股集資收購，股息總額除了隨業務增長，也會隨股數增加。',
  'Where the value comes from — {currency}, aggregate': '價值從何而來 — {currency}，總額',
  'Where the value comes from — {currency} per share': '價值從何而來 — {currency}，每股',
  'Book value of common equity': '普通股股東權益賬面值',
  '+ PV of excess returns': '+ 超額回報的現值',
  '+ PV of terminal excess return': '+ 預測期後超額回報的現值',
  '= Equity value': '= 股東價值',
  'Dividend / share, {period}': '每股股息，{period}',
  'PV of the explicit dividends': '預測期內股息的現值',
  '+ PV of the terminal dividend': '+ 預測期後股息的現值',
  '= Value / share': '= 每股價值',
  'What the model assumes': '模型的假設',
  'Return on equity': '股本回報率',
  'mean of {n} reported periods; the newest alone is {latest}, worth {value} a share':
    '{n} 個年度的平均；只計最近一年是 {latest}，相當於每股 {value}',
  'Spread over cost of equity': '超出股本成本的部分',
  'claimed to persist forever — the single largest assumption here, since competition and regulation should erode it':
    '假設永遠維持；這是最大的一項假設，因為競爭和監管理應令它逐漸收窄',
  'Book value growth': '賬面值增長率',
  'return on equity times a retention ratio of {ratio}': '股本回報率乘以盈利保留比率 {ratio}',
  'Payout the terminal phase needs': '永續期所需的派息比率',
  'against {payout} paid today — a gap is the model quietly assuming a change of policy':
    '現時派息比率是 {payout}；兩者有差距，代表模型假設派息政策會改變',
  'Price to book': '市賬率',
  'book value per share {value} {currency}': '每股賬面值 {value} {currency}',
  'book value per share {value} {currency}; {share} of it tangible': '每股賬面值 {value} {currency}，其中 {share} 是有形資產',
  'Dividend growth': '股息增長率',
  'compounded across {n} declared dividends; the mean year-on-year reads {mean}': '以 {n} 次已宣派股息計算的複合增長率；按年平均是 {mean}',
  'Cost of equity vs cost of debt': '股本成本與債務成本',
  'headroom over a pre-tax cost of debt of {debt}; below zero the model refuses, because a share cannot require less return than the bond above it':
    '高出稅前債務成本 {debt} 的幅度；如果低於零，模型會拒絕估值，因為股東要求的回報不可能低於優先於他們的債權人',
  'Cost of equity the price implies': '現價隱含的股本成本',
  'what the market is charging, against what CAPM says below — the gap, not the fair value, is the claim being made':
    '這是市場要求的回報，下面是 CAPM 計出的數字；值得留意的是兩者的差距，而不是公允值',
  'Dividend against FFO': '股息佔 FFO',
  'net income plus total depreciation — a proxy, not NAREIT FFO, since no gain-on-sale row is published':
    '淨利潤加全部折舊的近似值，不是 NAREIT 定義的 FFO，因為沒有出售物業收益的數據',
  'Trailing dividend yield': '往績息率',
  'share count grew {growth} across the reported periods': '股數在這些年度增加了 {growth}',
  'supplied': '由你輸入',
  'Terminal share of the answer': '終值佔結果的比例',
  '— above the conventional 75% warning line': '— 高於慣用的 75% 警戒線',
  'Sensitivity: fair value across cost of equity (rows) × return on equity (columns)':
    '敏感度：不同股本成本（橫行）和股本回報率（直行）下的公允值',
  'Sensitivity: fair value across cost of equity (rows) × terminal growth (columns)':
    '敏感度：不同股本成本（橫行）和永續增長率（直行）下的公允值',
  'The struck-through rows sit below this company’s own pre-tax cost of debt. The model computes them so you can see which way the answer moves, and refuses to report them as a fair value for the reason it gives when you type one in: a lender ranks ahead of a shareholder. Wherever this model draws a football field bar, that bar is built from the remaining rows only — though not from the figures on this screen, which are yours: the Scorecard runs the model on its own measured inputs.':
    '劃掉的各行低於公司的稅前債務成本。模型仍然計算，是讓你看到結果的變動方向，但不會視為公允值，原因與你自行輸入時看到的相同：債權人的索償權優先於股東。估值區間圖上這個模型的橫條，只用其餘各行計算；不過用的不是這個畫面上由你輸入的數字，因為評分卡會用它自己量度的數據計算。',
  'Sensitivity: fair value across the dividend growth rate (the grid above holds it at {rate}%)':
    '敏感度：不同股息增長率下的公允值（上表固定為 {rate}%）',
  'Growth': '增長率',
  'Fair value': '公允值',
  'Every input is empty by default and empty means measured, so recalculating a blank form returns exactly the figures already on screen. Nothing bounds what you may type, and the terminal share above is what says when a figure has stopped meaning anything: a cost of equity near the terminal growth rate puts almost the whole valuation in the perpetuity, and the model flags that past 75% rather than refusing it. An invented ceiling would only have hidden the same arithmetic.':
    '所有輸入格預設留空，留空代表採用量度所得的數據，所以不輸入任何數字就重新計算，結果會與畫面上完全相同。你可以輸入任何數字，沒有限制；上面的終值比例會告訴你結果何時失去意義：股本成本如果接近永續增長率，幾乎全部價值都來自永續期，超過 75% 時模型會標示，但不會拒絕。硬加一個上限，只會掩蓋同一個計算問題。',
  'Every figure above is converted from {currency} at {rate}; the ratios are unit-free and are not.':
    '以上金額由 {currency} 按 {rate} 兌換；比率沒有單位，不需要兌換。',
  'No rate was available between the reporting and trading currencies, so the comparison with price is withheld rather than made across two units.':
    '財務報表貨幣與交易貨幣之間沒有匯率，所以不與股價比較，以免混用兩種單位。',

  // the ratios and the revenue chart
  'Bars show each ratio’s 0–100 quality score from the scorecard’s calibrated ranges for this company type ({type}). A blank bar means the metric is not scored for this type.':
    '橫條是每個比率的 0–100 質素分數，按評分卡對這類公司（{type}）設定的範圍計算。空白橫條代表這項指標對這類公司不計分。',
  'Bars show each ratio’s 0–100 quality score from the scorecard’s calibrated ranges for this company type. A blank bar means the metric is not scored for this type.':
    '橫條是每個比率的 0–100 質素分數，按評分卡對這類公司設定的範圍計算。空白橫條代表這項指標對這類公司不計分。',
  'Not scored for this company type': '對這類公司不計分',
  'Quality score {score}/100': '質素分數 {score}/100',
  'Profitability': '盈利能力',
  'Gross margin': '毛利率',
  'Operating margin': '營業利潤率',
  'Net margin': '淨利潤率',
  'Valuation multiples': '估值倍數',
  'P/E (trailing)': '往績市盈率',
  'P/E (forward)': '預測市盈率',
  'Dividend yield': '息率',
  'Liquidity & solvency': '流動性與償債能力',
  'Current ratio': '流動比率',
  'Quick ratio': '速動比率',
  'Debt / equity': '負債對股東權益',
  'Interest coverage': '利息保障倍數',
  'Net debt': '淨負債',
  'DuPont ROE decomposition': '杜邦分析：拆解 ROE',
  '× Asset turnover': '× 資產周轉率',
  '× Equity multiplier': '× 權益乘數',
  '= ROE (composed)': '= ROE（相乘所得）',
  'Revenue growth': '收入增長率',
  'Earnings growth': '盈利增長率',
  'Net margin and asset turnover use {row}.': '淨利潤率和資產周轉率以{row}計算。',
  'Revenue trend (annual reports)': '收入趨勢（年報）',
  'No revenue history available.': '沒有收入紀錄。',
  'Line: revenue level (axis starts near the range, not zero; read its shape, not its height). Bars: year-on-year change, centred on zero.':
    '線：收入水平（縱軸由數據範圍附近開始，不是由零開始；請看走勢，不要看高度）。橫條：按年變動，以零為中心。',
  'Plotted from {row}.': '以{row}繪製。',

  // where an input came from (names.js)
  'US 10Y': '美國 10 年期國債',
  'China 10Y − default spread': '中國 10 年期國債 − 違約息差',
  'China 10Y − default spread (last good)': '中國 10 年期國債 − 違約息差（最近一次讀取）',
  'Hong Kong 10Y − default spread': '香港 10 年期政府債券 − 違約息差',
  'Hong Kong 10Y − default spread (last good)': '香港 10 年期政府債券 − 違約息差（最近一次讀取）',
  'USD proxy': '以美元利率代替',
  'platform default': '本程式預設值',
  'mature market': '成熟市場',
  'computed': '自行計算',
  'reported': 'Yahoo 提供',
  'peer median': '同業中位數',
  'neutral default': '預設中性值',
  'peer median relevered': '同業中位數（已按槓桿調整）',
  'user': '由你設定',
  'United States': '美國',
  'Hong Kong': '香港',
  'China': '中國',
  'total debt': '總負債',
  'total cash': '總現金',
  'minority interest': '少數股東權益',
  'preferred': '優先股',
  'marked securities': '投資證券',
  'associates at cost': '聯營公司權益',

  // ── sentences the backend writes (sentences.js) ─────────────────────
  'There are {ratio} times as many shares now as on the balance sheet of {period}, the last full-year statements. A merger paid for in shares does that. The figures this model starts from are from before and the shares are from after, so a value per share would mix two companies. It can be worked out again once the next annual report is in.':
    '現時的股數是 {period} 資產負債表（最近一份全年報表）的 {ratio} 倍，換股併購就會造成這種情況。模型所用的數字來自併購之前，股數卻來自併購之後，計出來的每股價值會混合兩間公司。下一份年報公布後才能重新計算。',
  '{claims}, so nothing is left for a share. A share cannot be worth less than zero: this says the model does not fit the company at these rates, and no fair value is given.':
    '{claims}，所以沒有價值留給股東。股份的價值不可能低於零：這表示在這些比率下，模型並不適合這間公司，因此不提供公允值。',
  'This model puts the whole business at {value}bn {currency}, less than the {debt}bn of net debt and other claims that come before shareholders':
    '模型估計整間公司值 {value}B {currency}，少於 {debt}B 的淨負債和其他比股東優先的權益',
  'The returns this model expects below the cost of equity use up the whole of the book value':
    '模型預期的回報低於股本成本，足以耗盡全部賬面值',
  'The {label} ({rate}) is only {gap} percentage points above the {growth} growth this model assumes for ever.':
    '{label}（{rate}）只比模型假設的永續增長率 {growth} 高 {gap} 個百分點。',
  'The {label} ({rate}) is not above the {growth} growth this model assumes for ever.':
    '{label}（{rate}）沒有高於模型假設的永續增長率 {growth}。',
  'The model divides by that gap. With a rate one point lower and growth half a point higher there is no answer, and a small change in either moves the result a great deal, so no fair value is given.':
    '模型要除以這個差距。只要折現率低一個百分點、增長率高半個百分點，就計不出答案；兩者稍有改動，結果便會大幅變化，因此不提供公允值。',
  'No positive free cash flow available — DCF not applicable (see reference doc: use relative valuation instead).':
    '沒有正數的自由現金流，所以 DCF 不適用（參考文件建議改用相對估值）。',
  'No market capitalisation reported, so the equity and debt weights cannot be formed and there is no WACC to discount at — DCF not applicable.':
    '沒有市值數據，計不出股本和負債的權重，也就沒有 WACC 可用來折現，所以 DCF 不適用。',
  'WACC ({rate}) must exceed terminal growth ({growth}).': 'WACC（{rate}）必須高於永續增長率（{growth}）。',
  'Cost of equity ({rate}) must exceed terminal growth ({growth}).': '股本成本（{rate}）必須高於永續增長率（{growth}）。',
  'No period reports positive common equity together with net income, so return on equity cannot be measured — excess return model not applicable. A negative-equity issuer is an option on recovering solvency rather than a going concern earning a stable spread.':
    '沒有一個年度同時有正數的普通股股東權益和淨利潤，計不出股本回報率，所以超額回報模型不適用。股東權益為負的公司，價值在於能否恢復償債能力，而不是持續賺取穩定的超額回報。',
  'No period reports a dividend against positive earnings, so the retention ratio that drives book-value growth cannot be measured — excess return model not applicable.':
    '沒有一個年度在有盈利時派息，計不出帶動賬面值增長的盈利保留比率，所以超額回報模型不適用。',
  'Retention ratio of {ratio} is outside {low} to {high} — the payout figure is not describing a payout, so the growth it implies cannot be used.':
    '盈利保留比率 {ratio} 超出 {low} 至 {high} 的範圍：這個派息數字反映的不是真正的派息，所以不能採用由它推算的增長率。',
  'Fewer than two periods report a dividend against a share count, so a dividend growth rate cannot be measured — dividend discount model not applicable.':
    '同時有股息和股數的年度不足兩個，計不出股息增長率，所以股息折現模型不適用。',
  'Measured dividend growth of {growth} is outside {low} to {high} — the dividend series is not describing a growth rate.':
    '計出的股息增長率 {growth} 超出 {low} 至 {high} 的範圍：這組股息數字反映的不是增長率。',
  "Cost of equity ({rate}) is below this company's pre-tax cost of debt ({debt}). A lender ranks ahead of a shareholder, so the discount rate this model would apply to every dividend is not one the company could raise equity at — no fair value is reported rather than one built on it.":
    '股本成本（{rate}）低於公司的稅前債務成本（{debt}）。債權人的索償權優先於股東，所以公司不可能以這個折現率集資；與其用它折現每一筆股息，不如不提供公允值。',
  'Operating cash flow, as reported': '經營現金流（公司公布）',
  'Less the reported working-capital movement': '減：公布的營運資金變動',
  'Plus a normal working-capital movement (median of other years)': '加：正常的營運資金變動（其他年度的中位數）',
  'Less capital expenditure': '減：資本開支',
  'The DCF and the market are within 10% of each other.': 'DCF 與股價相差不足 10%。',
  'The published consensus of {published} fell outside the range this model will accept as data, so it was rejected and {used} used instead.':
    '公布的分析師共識 {published} 超出模型接受的數據範圍，所以不採用，改用 {used}。',
  'Neither a consensus nor a trailing figure was available, so an assumed {used} was used.':
    '沒有分析師共識，也沒有過往數字，所以採用假設的 {used}。',
  'This DCF is not running on a forecast for this company; read the fair value as indicative only.':
    '這個 DCF 並非以這間公司的預測計算，公允值只供參考。',
  'The DCF sits {direction} the price, but only on the terminal assumption: at {growth} terminal growth — below the {gdp} an economy grows — the two agree. This is a disagreement about the forecast, not about the price.':
    'DCF {direction}股價，但差異只在永續增長率：如果採用 {growth}（低於經濟長期增長的 {gdp}），兩者便一致。分歧在於預測，不在於股價。',
  'The DCF sits {direction} the price, but {growth} near-term growth closes it, against a {consensus} consensus.':
    'DCF {direction}股價，但近期增長率如果是 {growth}，差距便會消失；分析師共識是 {consensus}。',
  'The DCF sits {direction} the price, but {growth} near-term growth closes it.':
    'DCF {direction}股價，但近期增長率如果是 {growth}，差距便會消失。',
  'The gap is about how fast this company grows, which is researchable.': '分歧在於公司增長得多快，這一點可以查證。',
  'Nothing defensible closes this gap: it would take {terminal} — against the {gdp} an economy grows — or {near}. The market is pricing something a perpetuity cannot express, so the DCF and the multiples will not agree here and neither is simply wrong.':
    '沒有站得住腳的假設可以消除這個差距：要麼是{terminal}（經濟長期增長只有 {gdp}），要麼是{near}。股價反映了永續模型無法表達的因素，所以 DCF 和同業倍數在這裡不會一致，但兩者都不能簡單說是錯。',
  '{growth} terminal growth': '永續增長率達到 {growth}',
  'no reachable terminal growth': '永續增長率無論多少都做不到',
  '{growth} near-term growth against a {consensus} consensus': '近期增長率達到 {growth}，而分析師共識是 {consensus}',
  'no near-term growth rate this model will accept': '近期增長率在模型接受的範圍內都做不到',
  '{leg} is not reported, so net debt is unknown — an enterprise value cannot be bridged to an equity one without it, and assuming the missing side is zero would move the result by the whole of it.':
    '沒有{leg}數據，所以不知道淨負債是多少。沒有淨負債，就不能由企業價值計出股東價值；如果把缺少的一項當作零，結果便會錯足那一項的金額。',
  'Operating margin {own} against a peer median of {peers} — a revenue multiple does not transfer across that gap.':
    '營業利潤率是 {own}，同業中位數是 {peers}，相差太遠，不適合套用同業的收入倍數。',
  'A discounted-cash-flow valuation does not apply to a {type}.': '現金流折現（DCF）不適用於{type}類公司。',
  'The excess return bar values it instead.': '改由「超額回報」一項估值。',
  'The dividend discount bar values it instead.': '改由「股息折現」一項估值。',
  "Converted to equity by subtracting net debt only, because these are the data vendor's multiples and its enterprise value does not deduct non-operating assets. The DCF bar uses a fuller bridge, since it discounts operating cash flows and those assets sit outside them — applying that same bridge here would count them twice.":
    '這裡只減去淨負債來計出股東價值，因為倍數來自 Yahoo，而它的企業價值沒有扣除非營運資產。DCF 折現的是經營現金流，不包括這些資產，所以採用較完整的拆解；如果在這裡套用同一個拆解，便會重複計算。',
  'Our DCF fair value, on the reported base year': '我們的 DCF 公允值（以公布的基準年計算）',
  "If the base year ran at this company's own {years}-year average margin ({ratio}x today)":
    '如果基準年的利潤率是公司自己的 {years} 年平均水平（現時是平均的 {ratio} 倍）',
  'This score is a snapshot of current fundamentals, valuation and price momentum against heuristic healthy ranges. It is NOT a prediction or a guarantee of future returns; it does not model catalysts, competitive shifts, or macro regime changes. Coverage and data quality limits apply. Decision support only — not financial advice.':
    '這個分數是把目前的基本面、估值和股價動力，與經驗上的健康範圍比較得出的快照。它不是預測，也不保證未來回報；它沒有計算催化因素、競爭形勢的轉變或宏觀環境的變化，並受數據的覆蓋範圍和質素所限。只供輔助決策，並非投資建議。',
  'Z is calibrated on manufacturers; a bank has no working-capital or sales term.':
    'Z 分數以製造業公司校準；銀行沒有營運資金和銷售額這兩項。',
  "Z reads the normal shape of an asset-heavy, levered, low-turnover business as distress. Altman's Z'' variant covers these and is not implemented.":
    "資產重、負債高、周轉慢是這類公司的常態，Z 分數卻會視為財困。Altman 的 Z'' 版本適用於這類公司，但本程式沒有採用。",
  'No total assets reported.': '沒有總資產數據。',
  'Statements and shares are in different currencies and no exchange rate was available, so the market-value term cannot be put on one basis.':
    '財務報表和股份以不同貨幣計算，又沒有匯率，所以市值一項無法換算到同一基礎。',
  'Missing inputs: {inputs}.': '缺少數據：{inputs}。',
  'Four of the nine tests need current ratio and gross margin, which a bank does not report.':
    '九項測試中有四項需要流動比率和毛利率，銀行不會公布這些數字。',
  'Needs two annual periods; fewer were reported.': '需要兩個年度的數據，但現有的不足兩年。',
  'Only {n} of 9 tests computable.': '9 項測試中只有 {n} 項可以計算。',
  'Needs net income and operating cash flow in one period.': '需要同一年度的淨利潤和經營現金流。',
  'Needs two periods of share count.': '需要兩個年度的股數。',
  'Computed from the same statements as the score, but deliberately not scored into it — published thresholds are shown so you apply them yourself. See docs/scoring-system-design.md §5.6.':
    '這些檢查與評分採用同一份財務報表，但刻意不計入分數；這裡列出公開的界線，由你自己判斷。詳見 docs/scoring-system-design.md §5.6。',
  "A REIT's net income is after depreciation on its property, which is not a cash cost, so paying out more than 100% of it is normal. REITs report funds from operations for this; Yahoo does not carry it.":
    'REIT 的淨利潤已扣除物業折舊，而折舊不是現金支出，所以派息超過淨利潤的 100% 屬正常。REIT 會為此公布營運所得資金（FFO），但 Yahoo 沒有提供。',
  'No free cash flow cover for a bank or insurer: its operating cash flow moves with deposits, loans and premiums, so the scorecard leaves free cash flow out for this type too.':
    '銀行和保險公司不設自由現金流覆蓋率：它們的經營現金流隨存款、貸款和保費變動，所以評分卡對這類公司也不計自由現金流。',
  'No free cash flow cover: the cash-flow statement has no capital expenditure line, as is usual for many REITs.':
    '沒有自由現金流覆蓋率：現金流量表沒有資本開支一項，這在不少 REIT 中很常見。',
  'Yahoo records no dividend for this company.': 'Yahoo 沒有這間公司的股息紀錄。',
  "The demo's captured data has no dividend history; the app installed on your own computer reads it live.":
    '示範資料沒有股息紀錄；安裝在你電腦上的版本會即時讀取。',
  'Dividend history unavailable: {why}': '未能取得股息紀錄：{why}',
  '10-K annual report': '10-K 年報',
  '10-Q quarterly report (period {period})': '10-Q 季度報告（截至 {period}）',
  '10-Q quarterly report': '10-Q 季度報告',
  '8-K material event (items {items})': '8-K 重大事項（項目 {items}）',
  '8-K material event': '8-K 重大事項',
  'Form {form} insider transaction': 'Form {form} 內部人士交易',
  'Data provider error: {why}': '數據來源出錯：{why}',
  "No data for ticker '{ticker}'": '沒有代號「{ticker}」的數據',
  "No price history for '{ticker}'": '沒有「{ticker}」的股價歷史',
  '{ticker} is not one of the demo tickers': '{ticker} 不在示範股票之列',
  'No tickers supplied.': '沒有輸入代號。',
  'Too many tickers ({n}); limit is {max}.': '代號太多（{n} 個），上限是 {max} 個。',
  'Ticker is required.': '請輸入代號。',
  'Price alerts are not available in demo mode: its prices are frozen, so an alert could never fire.':
    '示範模式不提供提示價：它的股價不會變動，提示永遠不會觸發。',
  "Could not read a price for '{ticker}', so there is no telling which side of the level it is on. Try again in a minute.":
    '未能讀取「{ticker}」的股價，無法判斷它在提示價之上還是之下。請稍後再試。',
  '{ticker} is at {level} now, so an alert there has nothing to wait for.': '{ticker} 現價正是 {level}，在這個價位設提示沒有作用。',
  "Only a horizontal line can carry an alert: a trendline's level changes with every bar.":
    '只有水平線可以設提示：趨勢線的價位隨每條 K 線改變。',
  'That line already has an alert.': '這條線已設有提示。',
  'The level must be a positive price.': '提示價必須大於零。',
  'Demo mode uses committed fixtures and reaches no vendor, so a key would do nothing — and this may not be your machine.':
    '示範模式只用預先儲存的資料，不會連接數據商，輸入金鑰沒有作用；而且這部電腦可能不是你的。',
  'An empty key is not a key. Use the delete path to remove one.': '金鑰不能留空。要移除金鑰，請使用刪除功能。',
  'OpenBB is not installed in this environment, so a key cannot be verified — and this refuses to store one it could not check.':
    '這個環境沒有安裝 OpenBB，無法驗證金鑰；未經驗證的金鑰不會儲存。',
  '{path} exists but could not be read as JSON ({why}). Fix or delete it by hand — refusing to overwrite it, because it may hold credentials for other providers.':
    '{path} 已存在，但不能以 JSON 格式讀取（{why}）。請自行修正或刪除；程式不會覆寫它，因為裡面可能有其他服務的憑證。',
  '{path} is valid JSON but not an object.': '{path} 是有效的 JSON，但內容不是物件。',
  'Local AI unreachable ({why}). Install/start Ollama first (see README).': '連接不到本機 AI（{why}）。請先安裝並啟動 Ollama（見 README）。',

  'cost of equity': '股本成本',
  'above': '高於',
  'below': '低於',
  'Total debt': '總負債',
  'Cash': '現金',
  'working_capital_assets': '營運資金/總資產',
  'retained_earnings_assets': '保留盈利/總資產',
  'ebit_assets': 'EBIT/總資產',
  'equity_liabilities': '市值/總負債',
  'sales_assets': '銷售額/總資產',
};
