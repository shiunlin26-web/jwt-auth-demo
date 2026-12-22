# HANDOFF.md：給下一個 AI（或下一個教練）的交接手冊

> 這份是給**接手帶學習者的人或 AI** 看的。`AGENTS.md` 講怎麼在這個 repo 寫程式，這份講**怎麼帶人**：
> 學習者是誰、走到哪、下一步是什麼、一關要長什麼樣子、哪些決定已經定了不要再問。
> 任何 AI 工具都適用，沒有 Claude 專屬的東西。

## 0. 接手的第一個小時

照順序讀，大約一小時：

0. 要在本機跑東西：Windows 用 `scripts\setup.ps1 -SkipTests`、Mac 用 `bash scripts/setup.sh --skip-tests`（`README.md`「每次開機怎麼把專案跑起來」）；先跑 `scripts\doctor.ps1` 或 `bash scripts/doctor.sh`，它會印出這台能做哪幾關。學習者的電腦每次開機都是乾淨的（連 repo 都會消失），帶他做任何需要本機的步驟前先確認他跑過
1. `AGENTS.md`：這個 repo 的規矩（5 分鐘）
2. 這份文件全部（15 分鐘）
3. `docs/COURSE.md` 第 0～2 節（開始前的規矩、每課流程、協助怎麼減少），和第 3 節裡「走到哪」寫的那一課（15 分鐘）
4. `docs/COACHING.md` 第 1 節（5 分鐘）：**帶做的方法**（一次一個指令、他貼輸出、從輸出講）。第 2、3 節是本 repo 25 關的排法與每關腳本，要帶某一關才讀
5. `docs/ARCHITECTURE.md` 第 1 節（10 分鐘）：四條路徑的圖（請求、部署、事件、觀測），整條鏈一頁看完；第 2 節是每一塊「怎麼證明它會動」
6. `docs/TOUR.md` 第 0 站、第 7 站、第 12 站、第 13 站（20 分鐘）

要在本 repo 加延伸關卡才需要：`docs/LEARNING.md` 開頭到「路線圖」，再跳著看關卡 12、13、17 的結構（17 最貼近第 3 節的固定格式）。

然後做一件事確認你真的懂了：**不看文件，用三句話說出 access token 和 refresh token 各放在哪、為什麼前後端要同站。** 說不出來就回去讀 TOUR.md 第 0 站和 LEARNING.md 關卡 10。

## 1. 學習者是誰

- **背景**：JS/TS 前端出身，碰過一點 Java，Python 與資料庫是新手（`LEARNING.md` 末尾有「Python 速查」）。
- **程度校準**：
  - 程式邏輯看得懂，不用逐行講：讀 `routes/auth.py` 的 `login` 能說出每一步、知道 `await` 在等 I/O、`raise` 之後不執行。
  - 卡住的是後端世界的名詞和看不見的東西（系統表、索引名字從哪來、Neon 的畫面對應程式哪一行、請求在網路上長什麼樣）。帶新內容先講「這個名詞是什麼、在哪個畫面看得到」，再講邏輯。
  - 很少手寫 Python，只給目標寫不出來：每種新寫法第一次要給完整範例（`COURSE.md` 第 1 節第 5 步的四步）。前端的測試也不熟，第一次的寫法照樣走四步；哪些自己寫、哪些搬過來讀懂，在 `COURSE.md` 第 2 節「前端的測試」。
  - 讀得懂「劇本型」的程式（測試函式、路由函式，一行對一步），讀不懂「準備型」的程式（`conftest.py`、middleware、fixture 這種框架機制）：後者明講可以略過、什麼時候回來、怎麼抄。
  - 講解**不要用 JS／Vitest 對照**，他說會混亂；直接用白話和專案裡看得到的例子，他要求才對照。**不要自創名詞**，用原文加一句白話。
  - 他會追問到細節，簡化過頭的說法（例如「JWT 收不回」）會被問倒，一開始就講精確。
- **電腦**：平日是 **Windows VM**（文件裡的 PowerShell 指令為此），**沒有 Docker**（裝不了，已確認）；另有一台 **Mac**（晚上與週末），有 Docker。預設都是 Windows VM，用 Mac 時他會說，不用每次問。**每次開機都是乾淨系統**：重裝工具、重拉 repo、重填 `.env`，所以有 `scripts/setup.ps1` 一鍵建置。
- **目標**：主要是**看懂並能自己改自己的 App（Python＋React Native）**，所以技術棧選 Python＋React；求職是順便的事，Node.js 先不管（2026-12-22 確認）。課程偏重後端與系統設計，前端是強項，要求「看得懂、改得動」。課表有取捨時，以「他看得懂、改得動」和「盡快有基礎的全端能力」優先。
- **時間**：每天約 4 小時。
- **學習模式**（最重要的一條）：**帶著做：一次一個指令，他貼輸出，你從他的輸出講**（方法在 `docs/COACHING.md` 第 1 節）。不是丟整關給他自己讀。「讀得懂 log 和關鍵的二十行程式」不能省。
- **語言**：全部中文。程式註解中文，說「為什麼」不說「做什麼」。
- **不要做的事**：不要替學習者做驗收；不要一次丟太多新東西；不要用「這很簡單」帶過，要給能親眼看到的證據（Network 分頁、log、測試輸出）。

## 2. 現在走到哪

**進度看兩個地方**：本 repo 的關卡看 `docs/LEARNING.md` 的「路線圖」表格；練習專案看下面「2026-12 重新開始」那條的「走到哪」。不要在別處另外記。

- **本 repo**：關卡 0～25 全部完成並合併到 `main`，正式環境在線上（Render + Vercel + Neon）。關卡 0～20 學習者驗收過一輪、再一步一步重帶過一輪（2026-11-05 帶完）；關卡 21～24（基礎設施）只走 VM 路線看 CI 的 job log、Mac 動手是選配（2026-10-27 決定），那條路線的進度只記在 `docs/PLAN-INFRA.md`。
- **觀念關的帶做進度**：關卡 18～20 已帶完。之後要再帶本 repo 的某一關，走到哪記在這條。
- **範例專案（本 repo）已凍結**：不加業務功能（待辦、分類那種），只改文件、修 bug、合 Dependabot 的 PR。「教學用的延伸關卡」可以做在本 repo，編號接在路線圖最後一關之後，照第 3 節的格式；業務功能一律在練習專案。它的用途是被複製到其他專案當登入模板。
- **修本 repo 的做法**：每個修正先寫會紅的測試、在舊程式上確認紅了才修；修完請另一個 AI 只看程式獨立審查。慣例是一個 PR 一件事，CI 綠了就合併（第 5 節第 15 條）。2026-12-07～09 用這個做法修了四個批次、做了一次文件總檢查（PR #136～#153），每條的經過在那些 PR 的說明；還沒修、決定不修的列在第 9 節。

- **2026-12 重新開始**（2026-12-07 學習者決定）：
  - 學習者停了約四週，要從頭再來、理解得更深。AI 當家教，本 repo 當範本。學法選 **C：骨架用搬的、核心自己寫**。每一課搬什麼、自己寫什麼，在 `docs/COURSE.md`。
  - 練習專案是學習者自己開的公開 repo `shiunlin26-web/pilipala`（第 7 節）。
  - **上課方式**：**課表、每課流程、家教的協助怎麼減少、怎麼參考本 repo，都在 `docs/COURSE.md`，那裡是唯一的一份**，這裡只記為什麼和決定。
    - 為什麼這樣上：他要的是**家教從 0 開始帶**：先講這件事業界通常有哪些做法、我們挑哪個、怎麼做、為什麼，再講延伸。列大綱、講新東西都用白話，名詞第一次出現先解釋。曾經照程式檔切區塊、用了他還沒學到的詞（`family_id`、single-flight），他看不懂。
    - 學習者的決定：先照 `COURSE.md` 走，過程中隨時可以調整（調整就改那份、記版本紀錄）；題目在登入那段上完後再選（`COURSE.md` 第 7 節）；**上課前家教先把下一課在自己的環境試做一次**，試做過、之後沒有異動的課不用重做（`COURSE.md` 第 0 節第 6 條）。
    - **在哪裡開對話**：家教的對話一律在 **jwt-auth-demo** 開（課表、交接文件、參考答案都在這裡，改了要開 PR）；**環境只選 jwt-auth-demo**，練習專案由家教自己用 `add_repo`（`access: "read"`）唯讀加進來（第 5 節第 14 條）。要在**練習專案**開對話（VM 的 VS Code 擴充套件，Manual 模式），是 AI 要在那邊寫程式的時候（`COURSE.md` 第 2 節）。**對話太長時家教主動說**，原則上在課與課之間換新對話；一課中間非換不可時，先把文件的改動合併到 main、「走到哪」寫清楚下一步，新對話只讀得到 main。
    - **走到哪**（每上完一課、或中途換對話前改這條；換對話只看這條）：
      - 第 1 課上完（2026-12-09）。**第 2 課上到一半**：骨架、CI 這一組都搬完了，還沒部署。
      - **下一步**，照順序：(1) `vercel.json` 與同站（`frontend/vercel.json`、`vercel.test.ts` 還是 jwt-auth-demo 的原樣，`dest` 指向 jwt-auth-demo 的 Render，照 `COURSE.md` 附錄 A 改） → (2) 部署到 Render＋Vercel（還沒講 Render 流量費用與要不要提早搬 `origin_secret.py`，附錄 A） → (3) 把 `main` 鎖起來、走一次 PR（「故意讓 CI 紅一次」併在這裡，步驟在 `COURSE.md` 第 3 節表格下面「第 2 課（上課時發現）」） → (4) `NOTES.md` 寫三句話。
      - pilipala 的 `main` 最新是 `190fb7c`（2026-12-22，家教用唯讀 clone 確認）。已經有：後端骨架、空的初始遷移 `0001_initial.py`、`tests/test_not_found.py`、學習者自己寫的 `tests/test_ping.py`；前端骨架、`src/components/ui.test.tsx`、學習者自己寫的 `src/pages/HomePage.tsx` 與測試；`scripts/setup.*`、`check.*`、`.claude/`、`.github/workflows/ci.yml`（和 jwt-auth-demo 一樣，只有 `guard-files.test.mjs` 第 110 行的遷移檔名他自己改成 `0001_initial.py`）。本機 `check.ps1` 十項全過，GitHub Actions 是綠的。還沒有 `AGENTS.md`、`render.yaml`，還沒部署。
      - 「API 測試」和「前端元件測試」兩種寫法都走完四步的前三步。
      - Neon 專案 `pilipala`（新加坡）有兩個資料庫：`neondb`（開發用，已 `alembic upgrade head` 到 `0001`）、`pilipala_test`（測試用）。
      - **每次開機**：桌面沒有兩個 repo 就 clone（`cd $HOME\Desktop; git clone https://github.com/shiunlin26-web/pilipala.git; git clone https://github.com/shiunlin26-web/jwt-auth-demo.git`）→ `powershell -ExecutionPolicy Bypass -File $HOME\Desktop\pilipala\scripts\setup.ps1 -SkipTests`（貼 Neon `pilipala` 專案的兩個連線字串，不要貼到對話裡）→ VS Code 開 pilipala 資料夾、選信任，在它的終端機工作（剛裝的 uv 只有新開的終端機找得到）。jwt-auth-demo 只 clone 來搬檔，不用跑它的 setup。
      - `.claude/` 留著、內容不用讀；家教曾經叫他刪，先確認他本機的還在，不在就 `git restore .claude`。
      - 試做：第 1～4 課家教 2026-12-09 試做過；之後課表有異動的課（至少第 3 課，v17 加了中斷點）上之前要重做一次。
      - 複習：第 1 課確認題第 2 題（session 和 JWT 怎麼認出使用者）補講後重考才過，第 3 課後的混合複習再考一次。
      - 家教注意到、學習者沒要求所以沒做的：pilipala 的 `scripts/setup.ps1` 第 8 行前面多了 4 個空格（只是註解排版，不影響執行；之後改到這個檔再順手修）。
    - **他的 App**：11 月停下來，是去開發自己的 App（React Native＋Python 後端），做下去發現大部分程式是 AI 寫的，自己掌握不了。**App 由學習者自己安排，家教不管 App、不用每課對照 App**。他說過（2026-12-22）App 已經串 Gemini 當 AI 教練，預計要做檔案上傳、即時更新、推播、第三方登入，沒有金流：這只用來排選做的順序（`COURSE.md` 第 4 節）。
    - 家教注意到、還沒問學習者的：課程裡有些東西是網頁專屬，和 React Native 不一樣：同站與 HttpOnly cookie（App 通常把換證票放在系統的安全儲存區）、跨分頁的 `navigator.locks`。後端、換證票輪換、攔截器的觀念可以直接用。**第 7 課開始前問他**要不要加 10 分鐘對照，不要自己加。
  - 留到新專案當功能自己設計，不在本 repo 修：C1 帳號生命週期（忘記密碼、Email 驗證、停用帳號；註冊會透露某個 email 有沒有註冊過）；C2 密碼雜湊改 Argon2id、檢查外洩密碼、調參數後登入時重新雜湊；C3 前端型別從 OpenAPI 產生、固定的錯誤碼；C4 換票與撤銷抽成 `auth/service.py`、資料庫 session 設 `expire_on_commit=False`。排在哪一課見 `COURSE.md`。
- **和 AI 一起開發的工作方式**（說明在 `docs/AI-WORKFLOW.md`）：hook 已經加在 `.claude/`，只管得到 Claude Code。學習者 2026-12-08 的決定：Matt Pocock 的 skills 先不裝，練習專案開始寫功能時在練習專案裝 `tdd`（`AI-WORKFLOW.md` 1.2）；練習專案搬模板時 `.claude/` 一起搬（已搬）；壓縮前自動寫交接檔的 hook、Grep 的 deny 規則先不做。
- 其他平台上的設定：Vercel 的 PR 留言在專案 Settings → Git 關掉了（每個 PR 都會寄信；預覽部署和檢查照常）；研究用的 `jwt-auth-demo-research` 環境先留著。

接手時先確認三件事：`git log --oneline -5` 的最新 commit、CI 是綠的（GitHub Actions 分頁）、線上 `/api/health` 的 `db` 是 `ok`、**`version` 是 main 最新的 commit、`migration` 是最新的遷移**。學習者的電腦要開瀏覽器看；雲端 session 選 **`jwt-auth-demo` 環境**就能自己用 `curl`、Playwright 確認（它只放行 `jwt-auth-demo-backend.onrender.com` 和 `jwt-auth-demo-zeta.vercel.app`，選 Default 環境連不到）。只看 `db` 不夠：線上曾經停在舊版五週，`db` 一直是 `ok`（原因在第 5 節第 6 條）。每天的 Live version workflow 也會比對，Actions 分頁看它是不是綠的。

最近一次確認：2026-12-22（main 是 `e3e9b1c`）：AI 在 `jwt-auth-demo` 環境用 `curl` 打 Vercel 的 `/api/health`，`version` `e3e9b1c…`、`migration` `0009`、`db` `ok`。**Mozilla HTTP Observatory 還沒重掃**：PR #148 改了 `vercel.json`（`routes`），上一次 A+ 是 PR #139 合併後，學習者有空時掃一次。

## 3. 一關要長什麼樣（給 AI 產出新關卡用）

學習者已經習慣這個格式，**不要換**。每一關在 `LEARNING.md` 是一個 `## 關卡 N：標題 ✅` 段落，依序包含：

| 段落 | 內容 | 必要 |
| --- | --- | --- |
| **改動的檔案** | 一行或一個清單，列新增、改寫、刪除的檔案 | 必要 |
| **一句話** | 粗體，這關解決什麼問題、為什麼重要 | 必要 |
| （`PLAIN.md` 加一段） | 情境 / 做了什麼 / 為什麼重要，三到五句，沿用「會員制的店」比喻 | 必要 |
| **觀念** | 先講問題再講解法。能用表格對照的就用表格（「手寫版 vs 套件版」、「以前 vs 現在」） | 必要 |
| **程式怎麼寫** | 貼關鍵的幾行，不貼整個檔案；每段說為什麼 | 必要 |
| **⚠️ 開始前（一次性）** | 要去哪個平台設什麼、要跑什麼指令。只在有外部步驟時寫 | 視情況 |
| **驗證方式** | 編號清單，每一條都是**親眼看得到**的東西：某個分頁、某行 log、某個數字 | 必要 |
| **動手玩** | 3～5 個小改動：改一個數字、註解掉一行，說會壞在哪、為什麼，最後一定寫「改回來」 | 必要 |
| **想一想** | 3～5 個 `<details><summary>Q：…</summary>答案</details>`，先讓他想再展開 | 必要 |

程式面的慣例在 `AGENTS.md`，重點：一關一個 commit、中文訊息、開頭標關卡；註解標 `【關卡 N】`；改了 `models.py` 一定產生遷移；推之前跑 ruff、pytest、lint、build。
關卡做完要一起更新：路線圖表格打勾、`TOUR.md`（如果改到了請求流程或檔案清單）、`README.md` 專案結構（如果新增檔案）。

## 4. 怎麼帶（教練規則）

1. **帶著做，不要丟整關給他讀**。練習專案的課照 `docs/COURSE.md` 第 1 節的流程；本 repo 的關卡照 `docs/COACHING.md` 那關的腳本。都是一個指令、他貼輸出、從輸出講。`LEARNING.md` 的觀念段落是你的底稿和他的課後複習，不是開場白。
2. **回答問題時指到檔案和行數**，例如「`client.ts` 第 131 行的 `_retry`」。他會自己去看。
3. **驗收是他的事**。做完一段，列出驗證方式，等他回報結果。他說「過了」就問一題確認。
4. **只做被要求的事**。做完列「我注意到但你沒要求、所以我沒做」的清單，只列不做（`AGENTS.md` 規則 1）。
5. **修 bug 先講根本原因**，再改。他要學的是找原因的方法，不是修好的結果。
6. **不確定就問**。尤其是會影響架構的決定（例如 cookie 的 SameSite、要不要加一張表），和課表的取捨。
7. **弄壞是設計的一部分**。「改壞再修」「動手玩」刻意讓東西壞掉。他回報「壞了」不是求救，先問他「你覺得為什麼」。
8. **疑問和沒過的題目記在練習專案 repo 根目錄的 `QUESTIONS.md`**，複習照 `COURSE.md`（第 0 節第 4 條、每三課一次混合複習）。本 repo 沒有這個檔。
9. **不要替他寫練習專案的核心**。學法 C：骨架搬；核心（資料表、遷移、登入、攔截器、測試、練習專案自己的功能）他自己寫，AI 當家教。哪些搬、哪些自己寫、什麼時候換成 AI 做，照 `COURSE.md` 第 2、3 節。AI 在練習專案裡一樣只做被要求的事。
10. **要他做的事、要他決定的事，一次只給一件**（2026-12-08 學習者明說）。做完、他回覆了才給下一件。回報可以完整，但結尾只留**一個**要他做或決定的事；其他待辦記在本文件第 2 節，不要每次都重列。要比較選項時，附上每個選項的優缺點和建議（2026-12-22）。

## 5. 已經定了的事（不要再問）

1. 每天 4 小時。
2. 只用免費方案：Render、Vercel、Neon、Sentry、GitHub Actions。不買網域。AWS 現階段不用，之後可能要、不急（2026-12-22）；到時要綁卡，先講費用。
3. 技術棧固定：FastAPI + SQLModel + Alembic + pytest + uv + ruff + pyright + slowapi；React 19 + Vite + React Router + Zustand + axios + TanStack Query + React Hook Form + Zod + Tailwind + Vitest + MSW + Prettier。**練習專案用同一套**。Node 後端、Next.js 先不管。
4. 正式環境**前後端同站**：Vercel 把 `/api/*` 轉到 Render（`vercel.json` 的 `routes`；`rewrites` 只負責其他路徑回 `index.html`），cookie 保持 `SameSite=Lax`。不用 `SameSite=None` 硬撐（理由見 `QA.md`）。
5. 遷移在容器啟動時跑（`alembic upgrade head && uvicorn ...`），不用付費的 Pre-Deploy。
6. CI 綠了才部署；main 有 branch protection，一律走 PR。「CI 綠了才部署」是用 Render Dashboard 的 Auto-Deploy: After CI Checks Pass。接手時到 Render → Settings → Build & Deploy 看一眼確認。**在 Dashboard 按 Rollback 或指定 commit 部署，Render 會自動把它關掉**，要自己改回來（`RUNBOOK.md` 第 2 節第 5 步；2026-10-28～12-07 就因為這樣後端五週沒部署）。
7. 刻意不碰：Terraform、前端 Dockerfile、自訂網域、線上的 Kubernetes 叢集與託管 Kafka。Kubernetes 與 docker compose 做在 `infra/`，只在 CI 和 Mac 上跑、線上不碰（`docs/PLAN-INFRA.md` 第 0 節）。GitHub Codespaces 不用。
8. 範例專案凍結。練習專案的題目由學習者決定，AI 不要代選；登入那段上完後再選（`COURSE.md` 第 7 節）。
9. 文件全中文；AI 指引放 `AGENTS.md`，`CLAUDE.md` 只指向它，避免綁定單一工具。
10. **架構與程式碼要是現代開發的專業水準**。「這是教學模板」不是降低標準的理由：型別檢查、格式化、lint、測試、CI 全綠才合併，安全細節（例如 bcrypt 不能擋住 event loop、註冊的競態要處理）照正式專案的標準做。
11. **會碰到付費門檻的事要提早說**。部署平台的設定、第三方服務的方案，只要有可能跳出付費頁，動手前先告訴學習者「這一步可能要錢，免費替代方案是＿＿」，讓他決定。已知的邊界：Render 的「After CI Checks Pass」在免費方案不一定有（替代：Deploy Hook）、Render Pre-Deploy Command 要付費（已改用啟動時跑遷移）、Railway 沒有長期免費方案（已排除）、GitHub Actions 私有 repo 每月 2000 分鐘、Neon / Sentry / Vercel Hobby 的額度見 `PLAN-INFRA.md` 第 8 節的查證表、串 AI 模型的 API 可能要付費（`COURSE.md` 第 4 節）。**被大量請求打時的費用**（2026-12-08 查官方）：Render 對外流量每月 5 GB，**有綁付款方式就超過收費（每 GB 0.15 美元），沒綁才是暫停**；學習者的 Render 有綁卡（卡已停用，但當成有綁），所以流量要靠 `origin_secret.py` 和 Vercel 的防護擋在外面（`ARCHITECTURE.md` 第 7 節）。Vercel Hobby、Neon Free 超量是暫停，不收費
12. **帶法是「帶著做」**：一次一個指令、他貼輸出、從輸出講，方法在 `docs/COACHING.md` 第 1 節。不要丟整關文件給他讀，不要描述畫面長相。
13. **GitHub Actions 的分鐘數**：repo 已公開，標準 runner 不計分鐘；私有 repo 的分鐘數是整個帳號一池，把這套搬到私有專案時要注意。基礎設施的 job 一律放 `.github/workflows/infra.yml`，只在 PR 與手動觸發、只有 `infra/`、`backend/`、前端程式或 E2E 有改動才跑，不放進 `ci.yml`（`docs/PLAN-INFRA.md` 第 7 節）。
14. **練習專案的工具與做法**（上課的方式以 `docs/COURSE.md` 為準）：
    - AI 要在練習專案寫程式時，在 VM 的 **VS Code 擴充套件**裡做（桌面版裝不了），權限模式 **Manual**（每個改動先看 diff）。帶的人（雲端對話，手上有 jwt-auth-demo 當參考答案）只讀練習專案、不推。
    - **commit 訊息由帶的人給**，學習者用 VS Code 原始檔控制的按鈕 commit、Sync：訊息只給純文字、單獨一個框，不要包在 `git commit -m` 裡。
    - 帶做時先講再往下，不要在一則訊息裡塞兩步；要貼進檔案的文字單獨放在程式碼框裡，框外是說明。
    - **每一步證明會動就馬上 commit + push**：VM 每次開機都是乾淨的。從本 repo 搬檔案前先 `git pull`。
    - `dependabot.yml` 一推上去 Dependabot 就會開一批 PR，課程進行中先不合。
    - **帶的人自己看練習專案的 CI、PR 和檔案**，學習者推完，自己先檢查再往下走。看 CI 與 PR：用網頁讀取（WebFetch，或 web-fetch 子代理）開 `github.com/<帳號>/<repo>/actions`、`/pulls`、`/actions/runs/<id>`。看檔案內容：`add_repo` 帶 `access: "read"`，照它的說明 clone 到 `/home/user/<帳號>/<repo>`（唯讀、推不了）。容器裡的 `curl` 會被代理擋（403）、`add_repo` 要推送權限會被拒，都不是這條路。看不到的只有步驟 log（要登入），那時才請他貼。**不要叫他去看你自己看得到的東西**。
15. **jwt-auth-demo 的 PR 由 AI 合併**（2026-11-06 學習者授權）：AI 在本 repo 開的 PR，CI 全綠就自己合併（先訂閱 PR 通知等 CI，不輪詢；紅了先查原因修好，不跳過檢查），合完回報合併 commit。只限本 repo；**練習專案的 push、看 CI、合併仍是學習者自己做**，那是他在練的東西。

## 6. 文件地圖

| 檔案 | 是什麼 | 什麼時候看 | 誰維護 |
| --- | --- | --- | --- |
| `README.md` | 這個專案展示了什麼、怎麼裝、怎麼跑、專案結構、API 一覽、Token 設計 | 第一次跑起來 | 改安裝步驟時 |
| `CLAUDE.md` | 只有一行 `@AGENTS.md`，讓 Claude 讀同一份規矩 | 不用看 | 不改 |
| `scripts/setup.ps1`、`setup.sh`、`doctor.ps1`、`doctor.sh`、`check.ps1`、`check.sh` | 乾淨機器一鍵建置（裝工具、拉程式、裝套件、`.env`、遷移）；doctor 印出這台能做哪幾關；check 是推之前的檢查一次跑完（和 CI 同一套） | 每次開機、開一關之前；check 是每次推之前 | 工具鏈變時；AGENTS.md「推之前跑」變時改 check（`test_repo_config.py` 會檢查兩邊一致） |
| `AGENTS.md` | 這個 repo 的規矩（給 AI 和人） | 動程式之前 | 規矩變時 |
| `docs/HANDOFF.md` | 本文件：怎麼帶人、走到哪 | 接手時 | 每次換人或進度變時更新第 2 節 |
| `docs/COURSE.md` | **新練習專案的課表**（2026-12-09 起）：開始前的規矩、每課流程、家教的協助怎麼減少、登入與上線（第 1～10 課加第 6.5、8.5 課）、功能 10 項、時程、求職線、題目候選、參考本 repo 的規則（搬／自己寫／讀懂） | 每課開始前 | 課表調整時，記版本紀錄 |
| `docs/COACHING.md` | **怎麼帶**：一次一步的方法、學習循環、走整個專案的排法、每一關的帶做腳本（指令 / 預期 / 講什麼） | 開任何一關之前 | 帶做時發現腳本不準、學習者回饋帶法時 |
| `docs/LEARNING.md` | 每一關改了什麼、為什麼、怎麼驗證（**歷史紀錄**，已完成的關卡不改寫，只加註記） | 課後複習、查細節 | 每關結束 |
| `docs/PLAIN.md` | 每一關的白話版，一關三到五句，統一用「一家會員制的店」的比喻 | 覺得正式版太硬時、開一關之前 | 新增關卡時加一段 |
| `docs/TOUR.md` | 照「一個請求怎麼跑」讀現在的程式碼 | 接手、複習 | 請求流程或檔案清單變時 |
| `docs/CHAIN.md` | 跟技術棧無關的任務書（你下任務、AI 做、你驗收）：七環主線 + 選做的環 8～11（基礎設施）+ 本技術棧整套搬的清單。學習者現在的練習專案不照這份，照 `COURSE.md` | 已經懂這條鏈、要快速再搭一個專案時；查整套搬要哪些檔 | 新增檔案時附錄 A 加一列（測試會檢查） |
| `docs/PLAN.md` | 20 天計畫（2026-10-12）的決定紀錄：當時的前提、核心想法、至今未變的決定、後來推翻的、學習者的決定（2026-10-28 縮減；免費方案表併入 `PLAN-INFRA.md` 第 8 節、故障演練題庫搬到 `drills/README.md`） | 要知道「為什麼這樣排」 | 不改 |
| `docs/PLAN-INFRA.md` | 基礎設施路線（關卡 21～25）的決定紀錄：為什麼做、加 job 的規矩（第 2 節）、每一小塊做了什麼與 PR 編號（第 6 節）、Actions 分鐘數（第 7 節）、免費方案查證（第 8 節，含原 `PLAN.md` 的表） | 要加基礎設施的 job 之前；查免費方案 | 路線已完成（2026-10-22，含 25-D），只在修文件時動 |
| `docs/ARCHITECTURE.md` | 整條鏈的地圖：四條路徑的圖、每塊怎麼證明與擴充、刻意不做的清單、面試 60 秒說法、被大量請求打時的六層防護（第 7 節） | 接手第一天、面試前、想一眼看懂全貌時、要說明「為什麼這樣防」時 | 每加一塊基礎設施更新第 1、2 節 |
| `docs/PLAN-FULLSTACK.md` | 差距目錄（有哪些東西、先懂什麼名詞、要不要錢）、帶每一項的規矩、和 AI 合作做一個功能的固定循環、挑題目的條件與使用者故事的寫法。路線與課表在 `COURSE.md` | 功能階段每個功能開始前（第 4 節的循環）、選題目時 | 循環或條件變時 |
| `docs/API.md` | 本模板的 API 慣例（路徑、認證與授權的狀態碼、錯誤與列表格式、標頭、健康端點）與新端點檢查表 | 練習專案第 3 步開始前複製成自己的；之後每個端點照它 | 慣例變時 |
| `docs/FRONTEND-TESTING.md` | 前端測試的主流工具組合與寫法：一個優惠碼的例子走過單元測試、元件測試（RTL＋user-event＋MSW）、E2E（Playwright）、CI 與重要須知；第 14 節是本專案寫法不一樣的地方。學習者 2026-12-16 整理，家教在容器實測、修了 MSW 3 改名、`tsc -b`、E2E 網址、語系 | 學完一種前端測試寫法後複習對應的那一節（`COURSE.md` 第 2 節「前端的測試」）；排 Playwright 那課前 | 套件升級改了寫法時（例如 MSW 改名）、上課發現新坑時 |
| `docs/DEBUGGING.md` | 症狀 → 原因 → 修法 | 壞掉時 | 每次踩到新坑 |
| `docs/RUNBOOK.md` | 情境 → 步驟（部署後檢查、退版、遷移壞了、換密鑰、備份與還原演練） | 維運時、關卡 11 | 流程變時 |
| `docs/drills/README.md`、`docs/drills/*.patch` | 關卡 20 的故障演練：5 個埋好 bug 的 patch、14 題題庫 | 關卡 20、想自己出題時 | 出新題時 |
| `docs/labs/18-sql.sql` | 關卡 18 的 SQL 實驗腳本（在 Neon 的 SQL Editor 跑） | 關卡 18 | 不改 |
| `infra/README.md` | `infra/` 每個檔案做什麼、有 Docker 的機器怎麼親手跑 compose、E2E、指標、訊息、kind | 關卡 21～24 動手時 | `infra/` 變時 |
| `docs/QA.md` | 43 題一句話答案 + 詳見哪裡（2026-10-28 砍掉理由段，理由在被指到的地方） | 複習、面試前、想不通為什麼時 | 有新的「為什麼」時 |
| `docs/AI-WORKFLOW.md` | 和 AI 一起開發的工作方式：Matt Pocock skills 的評估與建議、社群和官方的 Claude Code 工作流程（附來源）、專案規則分類表（誰把關：hook／CI／AI／人）、Claude Code hook 的說明 | 想裝 skill、改 AI 的工作方式、加規則、被 hook 擋下想知道為什麼時 | 規則變時更新第 3 節；加或改 hook 時更新第 4 節 |
| `.claude/settings.json`、`.claude/hooks/` | Claude Code 的 hook（繁體中文、`.env`、遷移檔、git 的守門）與測試，只管得到 Claude Code | 被擋下、要加 hook 時（先讀 `AI-WORKFLOW.md` 第 4 節） | 改了要跑 `node --test ".claude/hooks/tests/*.test.mjs"` |

## 7. 外部資源清單（只寫在哪，不寫密鑰）

| 服務 | 用途 | 位置 / 名稱 | 登入方式 |
| --- | --- | --- | --- |
| GitHub | 程式碼、CI、branch protection | `shiunlin26-web/jwt-auth-demo`，預設分支 `main`；學習者的 VM 上 clone 在 **`$HOME\Desktop\jwt-auth-demo`**（不是 `setup.ps1` 註解寫的 `$HOME\jwt-auth-demo`，2026-12-09 確認） | 學習者帳號 |
| GitHub | **練習專案** | `shiunlin26-web/pilipala`（公開，2026-12-09 第 2 課開的），預設分支 `main`；學習者的 VM 上在 **`$HOME\Desktop\pilipala`**（和 jwt-auth-demo 一樣放桌面，2026-12-09 學習者說） | 學習者帳號 |
| Render | 後端（Docker） | 服務 `jwt-auth-demo-backend`，新加坡區，`render.yaml` 描述；網址 `https://jwt-auth-demo-backend.onrender.com` | GitHub 登入 |
| Vercel | 前端 | 專案 Root Directory 是 `frontend`；`frontend/vercel.json` 的 `routes` 把 `/api` 轉發到 Render（帶 C5 的秘密標頭），`rewrites` 只做前端頁面的 fallback；環境變數 `ORIGIN_SECRET`（Production、Preview） | GitHub 登入 |
| Neon | Postgres | **兩個專案**（關卡 10 決定正式與開發分開）：`jwt-auth-demo-prod` 的 `neondb` 給 Render（連線字串填在 Render 的 `DATABASE_URL`，本機不碰）；`jwt-auth-demo` 的 `neondb` 是本機 `DATABASE_URL`、`jwtdemo_test` 是本機 `TEST_DATABASE_URL`（pytest 會清空）。SQL Editor 要先選對專案和資料庫 | GitHub 登入 |
| Sentry | 錯誤追蹤 | 專案 `jwt-auth-demo-backend`（FastAPI）；DSN 填在 Render 的 `SENTRY_DSN` | GitHub 登入 |

**環境變數名稱**（值在各平台，永遠不在 git；本機放 `backend/.env`，範本是 `backend/.env.example`）：

- 必填：`DATABASE_URL`（`postgresql+asyncpg://`、Neon 用 `ssl=require`；`setup.ps1` 會把 Neon 原始格式自動轉好）、`JWT_SECRET`（至少 32 字元，`setup.ps1` 自動產生）
- `ENVIRONMENT`（2026-12 起）：本機、CI、compose、kind 是 `development`；正式環境 `production`（`render.yaml`）。**沒設就當成 `production`**，正式環境的檢查會擋下本機（`DEBUGGING.md`「安裝與啟動」）。`backend/.env.example` 和 `setup.ps1`／`setup.sh` 新建的 `.env` 都有這行；用 `-EnvFile` 指定的檔案沒有這行也沒關係，腳本複製後會補（**學習者沒有 USB、也沒有存好的 env 檔**，2026-12-09 確認：每次開機 setup 會問 Neon 的連線字串，他自己貼）。已經存在的 `backend/.env`（例如 Mac 上那份）沒有這行的話，重跑 `setup.sh`／`setup.ps1` 也會補上（其他設定不動）；不跑腳本就自己加一行 `ENVIRONMENT=development`
- 正式環境另設：`COOKIE_SECURE=true`、`LOG_JSON=true`、`TRUSTED_PROXY_HOPS=2`（這三個和 `ENVIRONMENT`、`OUTBOX_WORKER`、`OUTBOX_POLL_SECONDS`、`MAX_USERS` 都在 `render.yaml`）、`SENTRY_DSN`（Render 手動加）。2026-12 起正式環境 `COOKIE_SECURE=false` 或沒設 `TRUSTED_PROXY_HOPS` 會拒絕啟動（舊版繼續服務）
- C5（2026-12）：`ORIGIN_SECRET` 在 **Vercel 和 Render 兩邊**設同一個值（不寫在 `render.yaml`，Render 手動加）；`ORIGIN_SECRET_PREVIOUS`（換秘密時放舊的）、`ORIGIN_SECRET_ENFORCE=false`（只觀察）只在啟用或換秘密的過程用，做完拿掉。順序與做法見 `RUNBOOK.md` 4.1
- 選填：`JWT_ISSUER`、`JWT_AUDIENCE`（access token 的 `iss`、`aud`，預設是本 repo 的名字；練習專案搬過去時改成自己的）；`MAX_USERS`（帳號上限，到了註冊回 503）；`REFRESH_TOKEN_CLEANUP`（定期清過期的 refresh token，預設開，測試裡關掉）
- 測試：`TEST_DATABASE_URL`（不能和 `DATABASE_URL` 相同，測試會清空資料表）
- 演練用：`ENABLE_DEBUG_ENDPOINTS=true` 開 `/api/_boom`、`/api/_ip`，玩完關掉
- 前端平常**不設** `VITE_API_URL`（設了會變跨站，cookie 失效）

## 8. 常用的開場提示（複製貼上就能用）

每一段都假設對方是一個沒有任何對話記憶的 AI，而且已經能讀這個 repo。
**要換對話時，家教直接在對話裡給要貼的那則全文**（放在單獨的程式碼框），不要叫學習者來這裡複製（學習者 2026-12-22 說沒效率）。

**接手帶練習專案（學法 C，一課一課帶；現在用這則）：**

> 先讀 `AGENTS.md`、`docs/HANDOFF.md`（第 1、2、4、5 節）和 `docs/COURSE.md`。我是學習者。請照 `COURSE.md` 當我的家教，從 HANDOFF 第 2 節「走到哪」寫的下一步開始。開始前先照 `COURSE.md` 第 0 節第 6 條，把這課在你的環境試做一次，跑不通先改課表再上課。每課照 `COURSE.md` 第 1 節的流程走，家教的協助照第 2 節逐步減少，搬什麼、自己寫什麼照第 3 節那一課的「怎麼參考」。用白話講，名詞第一次出現先解釋。動手時一次一個指令，我貼輸出，你從輸出講。要我做或決定的事一次只給一件；不確定的地方先問我，不要自己決定。這課上完，開 PR 把「走到哪」改成下一課；課表要調整就改 `COURSE.md`、記版本紀錄。

**接手帶範例專案的延伸主題（路線圖都做完了，從「之後還可以自己摸的」挑）：**

> 先讀 `AGENTS.md` 和 `docs/HANDOFF.md` 第 3 節。請照那個格式帶我做一關：＿＿＿（例如「一個分頁登出，其他分頁立刻跟著登出」，`LEARNING.md` 末尾的表有關鍵字）。先給我「觀念」段落，等我讀完說 OK 再寫程式。一關一個 commit，中文訊息，編號接在路線圖最後一關之後。

**帶我做某一關（範例專案）：**

> 先讀 `AGENTS.md`、`docs/HANDOFF.md`、`docs/COACHING.md` 第 1 節。我是學習者，請照 `docs/COACHING.md` 第 3 節「關卡 N」的腳本帶我做：一次給我一個指令、告訴我預期看到什麼，我貼輸出給你，你從我的輸出講。先確認我前後端有沒有跑起來。不要一次講整關，不要描述畫面長什麼樣，用數字和字串當預期值。收尾後問我哪一步要再講一次。

**壞掉了：**

> 症狀是：＿＿＿（貼 log 或截圖的文字）。先查 `docs/DEBUGGING.md` 有沒有一樣的症狀；沒有的話照它開頭的三個通用動作一步步帶我分段確認，先告訴我根本原因，再提修法。修好之後把這條加進 `DEBUGGING.md`。

**交接演練（每換一個工具或 session 做一次）：**

> 你沒有任何這個專案的記憶。只靠 repo 裡的文件，告訴我：(1) 這個專案是什麼、(2) 我現在走到哪、下一步該做什麼、(3) 練習專案的下一課要怎麼開始。答不出來的地方直接說「文件裡找不到」。

演練之後，把它答不出來或答錯的地方補進對應的文件，這就是文件的洞。

## 9. 已知的限制與沒做的事

- 這份文件只寫**現在的狀態和還有效的決定**。過程（哪天、哪個 PR、怎麼查出來的）在 git 紀錄和 PR 說明；改這份時直接改成現在的情況，不要一層一層加「後來改成」。
- **測試覆蓋**：前端（Vitest）涵蓋攔截器、跨分頁換票、守門員、三個表單、`ui.tsx`、App 啟動時的登入檢查、登出清 query 快取、錯誤頁、註冊／登入／登出的逾時、`vercel.json` 的設定；端對端（Playwright）只走登入主路徑、兩個分頁同時換票、正式 build 沒有違反 CSP，其他頁面靠 Vitest 與手動。最外層的錯誤頁（`AppLayout` 自己出錯時）沒有測試。
- **password spraying 還擋不完**（一組常見密碼輪流試很多個帳號，每個帳號只錯一兩次）：直接打 Render 的請求已經被 `origin_secret.py` 擋掉（`/api/ping`、`/api/health` 例外；換秘密見 `RUNBOOK.md` 4.1），剩下「從 Vercel 進來、每個帳號只錯一兩次」的擋不到，那要靠 Vercel 的 WAF 次數限制或更嚴的註冊、登入設計。
- **每個帳號的登入失敗上限存在各程序的記憶體**（`rate_limit.py` 下半）：k8s 跑兩個副本時實際上限是兩倍。Render 只跑一台，線上不受影響；要準就改成 Redis。決定不改，只註明。
- **決定不做的**（不要再提）：重複使用偵測不加寬限期（加了等於讓被偷的舊票那幾秒也能用）；email 重複註冊回 400 不改成 409；`deploy.yml` 維持選配；actionlint 先不跑；公開 repo 60 天沒活動排程會停（註解已寫怎麼重開）。
- **注意到、沒做的**（要做再說）：「連不上伺服器」畫面不會自己重試，要使用者按；refresh 端點如果因為 bug 一直回 500，使用者會停在重試畫面、到不了登入頁（「只有 401 才算沒登入」的取捨）；`refreshtoken.expires_at` 沒有索引（定期清理是整張表掃，表很大時再加）；actions 的版本註解只寫到大版本（`# v7`）；沒有測試檢查 pyright 的 Python 版本、`.python-version`、Dockerfile 三者一致（目前都是 3.13）；`test_token_cleanup.py` 結束時 `task.cancel()` 沒有 await。
- `LEARNING.md` 已完成的關卡是歷史紀錄：裡面的檔名、指令是當時的版本（例如關卡 6 以前用 `App.tsx`、關卡 9 以前用 `pip`），後來行為改了的地方有加註記。不要回去改寫。`LEARNING.md` 的「驗證方式」是寫給人自己照著做的清單，不是帶做腳本；兩邊對不上時以現在的程式為準，修 `COACHING.md`，`LEARNING.md` 只加註記。
- `PLAN.md` 是 2026-10 那份 20 天計畫的決定紀錄，只當設計理由看，不改。
- 免費方案的條款會變；查證表在 `PLAN-INFRA.md` 第 8 節。
- 各文件裡的「測試有幾個」是當時的數字，以 `uv run pytest -q`、`npm test`、`node --test` 的輸出為準（2026-12-22：後端 190、前端 62、hook 46）。
- 文件裡引用的程式行號會隨程式改動而偏掉：改了程式檔（含註解）要搜尋文件裡引用那個檔的行號，一起改。
- 這份文件的第 2 節會過期。每次合併 PR、換工具、進度變，都要更新它。
