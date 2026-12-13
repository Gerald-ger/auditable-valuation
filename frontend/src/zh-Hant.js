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
 * Not translated yet, so shown in English: the Scorecard and Financial Models
 * tabs, and the sentences the backend writes.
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

  // ── company types, on the Screener and the Portfolio ────────────────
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
    '暫時沒有任何股票。請在上方新增代號，或在評分卡分頁按「+ Watchlist」。',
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
};
