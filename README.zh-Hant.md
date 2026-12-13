# Auditable Valuation：繁體中文安裝及使用指南

英文版：[README.md](README.md)。本頁是安裝和入門指南；完整的計算方法、限制說明和更新紀錄只有英文版。

## 這是甚麼

這是一套把投資銀行常用估值模型寫成程式的工具，每一步都可以核對：

- 兩階段 FCFF DCF（自由現金流折現）
- 銀行和保險公司用的超額回報模型（excess return）
- REIT 用的每股股息折現模型
- 同業比較
- 0–100 評分卡

支援美股和港股。全部在你自己的電腦上運行；可選的本機 AI 只會解釋已算好的數字，不會把數據傳出去。

> **只作決策輔助，不是投資建議。** 使用任何數字之前，請先看
> [限制說明（英文）](docs/limitations.md)，每一項都附有量度依據。

## 網上示範和自行安裝的分別

| | 網上示範 | 自行安裝 |
|---|---|---|
| 網址 | <https://auditable-valuation.onrender.com> | 你電腦上的 `http://127.0.0.1:8000` |
| 可查的公司 | 固定 8 間：0002.HK、0700.HK、AAPL、JPM、MSFT、O、RIVN、XOM | 任何美股和港股代號 |
| 數據 | 2026-08-10 至 2026-08-19 擷取的真實數據，不會更新 | yfinance，報價延遲約 15 分鐘 |
| 可用分頁 | Scorecard、Financial Models、Portfolio | 全部六個 |
| AI 解釋 | 不可用 | 安裝 Ollama 後可用 |

示範站閒置 15 分鐘後會休眠，第一次打開可能要等約一分鐘。

**為甚麼不直接開放一個公開網站？** 即時數據來自 yfinance，它只限個人使用，Yahoo 的條款禁止自動擷取和轉發數據。所以完整版是每個人在自己電腦上運行、自己使用的工具。詳情見 [docs/data-sources-review.md](docs/data-sources-review.md) 第 3 節（英文）。

## 安裝前準備

- **Python 3.12、3.13 或 3.14**：從 <https://www.python.org/downloads/> 下載。3.15 暫時不能用。
- **不需要 Node.js**，只要下載的是 Release 頁的 `-app.zip`（見下一節）。如果用 git 或 **Code → Download ZIP** 下載原始碼，就要先安裝 Node.js 20.19 或以上（22 版需要 22.12 或以上），從 <https://nodejs.org/> 下載 LTS 版本。
- 可選：**Ollama**，用於本機 AI 解釋。見英文 README 的 [Install guidance](README.md#install-guidance)。
- 可選：**FMP 免費 API key**，用於自動尋找同業公司。沒有也可以運行，見 [docs/credentials.md](docs/credentials.md)（英文）。

## 安裝

1. **下載程式。** 打開[最新版本的下載頁](https://github.com/Gerald-ger/auditable-valuation/releases/latest)，在 **Assets** 下載名稱以 **`-app.zip`** 結尾的檔案，然後解壓。旁邊的「Source code」是給開發者的原始碼，需要 Node.js。
2. **執行安裝。**
   - Windows：在資料夾裡雙擊 **`install.bat`**
   - macOS／Linux：在終端機進入該資料夾，輸入 `bash install.sh`
3. **等待完成。** 第一次安裝要下載一百多個 Python 套件，需時幾分鐘。如果出錯，腳本會停在出錯的那一步，並說明原因。

Windows 可能會在執行前要求你確認，因為這些檔案沒有數碼簽署。它們都是純文字檔，可以先用記事本打開看內容。

### 用 Docker 安裝（可選）

如果電腦已有 Docker，就不用安裝 Python，也不用下載 ZIP。在終端機執行以下兩個指令，每個都是一行：

```bash
docker build -t auditable-valuation https://github.com/Gerald-ger/auditable-valuation.git
docker run -d --name auditable-valuation -p 127.0.0.1:8000:7860 -e DEMO_MODE=0 -v auditable-valuation-data:/home/app/src/backend/data auditable-valuation
```

第一次需時幾分鐘，完成後打開 `http://127.0.0.1:8000`。

- **請保留指令中的 `127.0.0.1`。** 沒有它，同一網絡的人都可以打開你的 app，而 app 沒有登入功能。
- **停止和重開：** `docker stop auditable-valuation`、`docker start auditable-valuation`。
- 持倉、提醒和分數歷史存在 Docker 的資料卷，更新後仍會保留。
- 用 Docker 時不能使用 AI 解釋。更新方法和 FMP key 的設定見[英文說明](docs/development.md#the-full-app-in-docker-on-your-own-computer)。

## 啟動和停止

- **Windows：** 雙擊 **`run.bat`**。它會開一個伺服器視窗，等伺服器準備好後自動打開瀏覽器。關閉伺服器視窗即可停止。
- **macOS／Linux：** 輸入 `bash run.sh`，瀏覽器會自動打開；按 Ctrl-C 停止。
- 網址是 `http://127.0.0.1:8000`。
- **8000 端口被佔用時：**
  - Windows：在該資料夾開啟命令提示字元，先輸入 `set PORT=8123`，再輸入 `run.bat`。
  - macOS／Linux：輸入 `PORT=8123 bash run.sh`。

## 更新到新版本

你的持倉、觀察名單和分數歷史存在 `backend/data/app.db`，更新時要保留這個檔案：

- **用 ZIP 更新：** 把新版本解壓到新的資料夾，將舊資料夾的 `backend/data/app.db` 複製到新資料夾的相同位置，然後在新資料夾執行 `install.bat`（或 `bash install.sh`）。
- **用 `git pull` 更新：** 這個檔案會自動保留，再執行一次 `install.bat`（或 `bash install.sh`）即可。

## 介面語言

頁面頂部的分頁旁邊有「繁體中文／English」按鈕。瀏覽器設為中文時，第一次打開就會顯示繁體中文；你的選擇會被記住。

翻譯仍在進行中：走勢圖、選股、持倉和 API 金鑰四個分頁已有中文；評分卡、估值模型，以及由後端產生的句子（例如模型拒絕計算的原因）暫時仍是英文。

## 六個分頁

| 分頁 | 用途 |
|---|---|
| 走勢圖（Tracker） | 股價圖（K 線、均線、RSI、MACD、預設關閉的 ±2 標準差帶）、畫趨勢線和水平線、新聞和 SEC 文件標記，並在最後一根 K 線之後標出下次業績日。可設定價格提醒（輸入價位，或選取一條水平線）；網站開著時每 60 秒檢查一次 |
| 估值模型（Financial Models） | 自動讀取財報，計算 DCF（假設可改，附敏感度表）、財務比率和 DuPont 分解。銀行、保險和 REIT 會換用合適的模型 |
| 評分卡（Scorecard） | 0–100 綜合分、五個支柱、估值區間圖、價差拆解、股息、同業比較、分數歷史 |
| 選股（Screener） | 貼上一串代號，用同一套引擎評分和排名；不同類型的公司不會混在一起排。可一鍵載入恒生指數或道指 30 的成分股，並註明清單日期和來源 |
| 持倉（Portfolio） | 觀察名單和持倉：以港元計的盈虧、比重和集中度，過去 12 個月收到的股息和成本息率，每隻股票的最新分數、最近的除息日和下次業績日。下方的技術篩選列出每隻股票的 RSI、MA20/50 交叉、距 52 週高位和成交量異動，可按條件篩選 |
| API 金鑰（API Key） | 設定 FMP key；儲存前會先試用一次，確認有效才寫入 |

## 怎樣讀評分卡

- **綜合分和等級：** S 為 80 或以上，A 為 65–79，B 為 50–64，C 為 35–49，D 為 0–34。
  - 等級旁的「Not yet tested against returns」是提醒：等級未經回報驗證，見下面「分數不是評級」。
- **五個支柱：** 估值（Valuation）、質素（Quality）、財務健康（Health）、增長（Growth）、動力（Momentum）。
  - 權重按公司類型而定，例如銀行不會用適合軟件公司的比率來評。
  - 點擊支柱，可以看到它用了哪些指標。
- **信心度（confidence）：** 按數據覆蓋率（coverage）而定。85% 或以上為 HIGH，60–84% 為 MEDIUM，低於 60% 為 LOW。
- **估值區間圖（football field）：**
  - 把現價放在各種估值方法的區間旁邊。
  - 模型不適用時，該行會被劃掉並寫明原因，不會硬給一個數字。
  - 分析師目標價只作參考，不計入分數。
- **價差拆解（bridge）：** 把模型價值和現價之間的差距拆成幾步，最後一步是「無法解釋的部分」。
- **法證檢查：** Altman Z、Piotroski F、應計比率和淨股份發行。只顯示作參考，不計入分數。
- **股息：** 同樣只作參考，不計入分數。
  - 過去 12 個月每股股息和息率，以及最近十年每年派息。派息次數異常的年份會標出，例如由一年一次改為一年兩次。
  - 5 年和 10 年增長率，比較的是「過去 12 個月」和五年、十年前的同一段 12 個月，所以派息日期移動不會被誤當作加息。
  - 派息比率和自由現金流覆蓋率，取自年報。銀行和保險公司不計自由現金流覆蓋率。
  - **扣除預扣稅後的息率，以香港居民計：** 美國公司 30%，H 股（在內地註冊）10%，香港公司 0%。系統只在能確定時才預先選定稅率，其餘情況請自己選擇；亦可選「Before tax」不計稅。這只是預扣稅，不是稅務意見。

- **頁內說明：** 評分卡和 Financial Models 頂部都有「How to read this page」，底部有詞彙表（Glossary），兩者預設收起，按一下就會打開。兩者都是英文，詞彙表以英文解釋介面上用到的術語。

## 分數不是評級

- **從未用未來回報驗證過。** 評分是把目前的基本面、估值和股價動力，對照經驗上的健康範圍得出的快照。S 級不代表會升，D 級也不代表會跌。
- **不同類型公司的分數不能直接比較。** 例如銀行的 71 分和未盈利公司的 60 分，來自兩條不同的公式。Screener 因此不會跨類型排名。
- **公允值是估計，不是目標價。**
  - Financial Models 先顯示公允值區間，中間估計（central estimate）放在下面。這個區間與評分卡估值區間圖上同一模型的區間相同。
  - 在示範數據中，終值佔企業價值 55–77%。
  - beta、增長率或折現率稍有改動，結果就可以差很遠。
  - 請用敏感度表和可改的假設自己測試。
- **報價延遲約 15 分鐘。** 數據來自非官方的 yfinance，Yahoo 改動網站時，數字可能出錯或缺漏。

## 常見問題

- **找不到 Python 或 Node：** 安裝後，重新打開資料夾視窗，有需要時重新開機，再執行一次安裝腳本。
- **安裝到一半失敗：** 錯誤訊息會說明是哪一步。修正後直接再執行一次，已完成的部分會沿用。
- **某些面板空白或數字缺漏：** 可能是 yfinance 暫時拿不到數據，稍後再試。如果一直如此，歡迎到 GitHub 開 issue。
- **AI 顯示 offline：** 需要另外安裝 Ollama，其他功能不受影響。

## 授權

AGPL-3.0，見 [LICENSE](LICENSE)。在自己電腦上個人使用沒有額外義務；如果把它作為網絡服務提供給別人，就必須同時公開完整源碼（AGPL 第 13 條）。
