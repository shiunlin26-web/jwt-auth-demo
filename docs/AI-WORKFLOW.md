# AI-WORKFLOW.md：和 AI 一起開發的工作方式（研究、規則分類、哪些規則有 hook 把關）

> 2026-12-08 整理。給學習者和接手的 AI 看：外面的人怎麼和 Claude Code 一起開發、哪些做法適合這個專案、
> 這個專案的規則各由誰把關（hook、CI、還是要 AI 或人判斷）。
> **規則的正本還是 `AGENTS.md`**（任何 AI 工具都讀它）；這份只是把規則分類、說明為什麼這樣分。
> 第 1、2 節是研究（有日期，外面的東西會變，以官方文件為準）；第 3 節是規則分類表。

<!-- 研究段落（第 1、2 節）在下面補上 -->

## 3. 規則分類表

**怎麼讀**：「誰把關」有五種。

- **hook**：Claude Code 的 hook，在 AI 動手前或回覆後由程式自動檢查（第二段做，做完在這欄標 ✅）。**只管得到 Claude Code**，Cursor、Codex、學習者自己在 VS Code 按的按鈕都管不到。
- **CI**：`.github/workflows/` 已經在檢查，沒過就不能合併（main 有 branch protection）。
- **平台**：GitHub 的 branch protection、`.gitignore` 這類不靠 AI 自覺的設定。
- **AI**：要 AI 讀懂情境自己判斷，機器判斷不了；寫在文件裡，靠 AI 遵守、靠 PR 審查抓。
- **人**：學習者自己做或自己決定的事。

挑 hook 的標準（三個都要）：**一定要遵守**（違反會造成難救的後果，或學習者明確抓過）、**能機械判斷**（看指令或檔名就知道，不用懂語意）、**很少誤擋**（誤擋會卡住之後每一個對話）。

### 3.1 會被 AI 做錯、而且做錯很難救的（hook 候選）

| # | 規則 | 出處 | 誰把關 | 為什麼這樣分 |
| --- | --- | --- | --- | --- |
| R1 | 和學習者對話一律用繁體中文（程式碼、指令、錯誤訊息、檔名照原文） | `AGENTS.md:60`、`docs/HANDOFF.md:28` | **hook**（第二段）+ AI | 對話被壓縮之後 AI 換成英文回、被學習者抓到過（`AGENTS.md:60` 的括號）。壓縮後 AI 只剩摘要，規則可能不在眼前，所以要在每次送出訊息、壓縮或接續之後再注入一次；回覆完能用「扣掉程式碼、網址、路徑後，中文字和英文字的比例」判斷，夾英文術語不會誤擋 |
| R2 | 不改 `backend/migrations/versions/` 裡已存在的檔案（新增遷移可以） | `AGENTS.md:63`、`AGENTS.md:79` | **hook**（第二段） | 已經跑過的遷移被改了，正式資料庫不會重跑，各環境的資料表從此不一樣；CI 的 `alembic check` 只比對「最後的結構」，抓不到「改了舊檔」。看檔名就能判斷：那個資料夾、檔案已經存在、動作是寫入 |
| R3 | 不碰 `.env`、任何含密鑰的東西；`.env` 永遠不進 git | `AGENTS.md:66`、`AGENTS.md:80` | `.gitignore`（平台）+ **hook**（第二段） | `.gitignore` 擋得住 `git add .`，擋不住 `git add -f`；而且 AI **讀**了 `.env`，密鑰就送進對話、到了外部服務，收不回來。檔名是 `.env` 或 `*.env`（`.env.example` 不算）就能判斷 |
| R4 | git 不用 `--no-verify`、不做空 commit 繞過檢查 | `AGENTS.md:73` | **hook**（第二段） | 看指令就能判斷（`--no-verify`、`git commit -n`、`--allow-empty`），正常工作用不到，幾乎不會誤擋。本 repo 現在沒有 git hook，`--no-verify` 目前繞不過什麼；但規則是寫給「搬去別的專案」的模板用的，練習專案加了 pre-commit 就有用 |
| R5 | main 一律走 PR，不 force push main | `docs/HANDOFF.md:130`（第 5 節第 6 條） | GitHub branch protection（平台）+ **hook**（第二段） | 伺服器端已經擋，hook 是在本機先擋、給一句中文說明，免得 AI 被拒之後想別的辦法繞。看指令就能判斷（`git push` 帶 `--force`／`-f`／`+main`，目標是 main） |

### 3.2 CI 或平台已經在檢查的

| # | 規則 | 出處 | 誰把關 | 為什麼這樣分 |
| --- | --- | --- | --- | --- |
| R6 | 改了 `models.py` 一定要產生遷移 | `AGENTS.md:63` | CI：`alembic check`（`.github/workflows/ci.yml:101`） | CI 比對 models 和遷移，對不上就紅，不用 hook |
| R7 | 改 `pyproject.toml` 要 commit `uv.lock`；改 `package.json` 要 commit `package-lock.json` | `AGENTS.md:64` | CI：`uv sync --frozen`（`ci.yml:85`）、`npm ci`（`ci.yml:183`） | 鎖檔對不上時這兩個指令會失敗 |
| R8 | 推之前跑 ruff format／check、pyright、pytest、prettier、eslint、typecheck、vitest、build | `AGENTS.md:65` | CI 跑同一套（`ci.yml:87`～`107`、`185`～`198`） | 本機先跑是省一輪 CI 的時間；漏跑 CI 會紅，不會壞掉 main |
| R9 | 型別、格式、lint、測試、CI 全綠才合併 | `AGENTS.md:67`、`docs/HANDOFF.md:134` | CI + branch protection | 合併鍵在 CI 紅的時候按不下去 |
| R10 | 每個 workflow 寫 `permissions:`；action 用 commit SHA 釘 | `.github/workflows/ci.yml:24` 的註解 | CI：`backend/tests/test_repo_config.py` | 已經是測試 |
| R11 | `infra.yml` 的 `paths` 要含前端程式 | `docs/PLAN-INFRA.md:34` | CI：`test_repo_config.py` 的 `test_infra_只改前端程式的PR也要跑e2e` | 已經是測試；「基礎設施 job 不放 `ci.yml`」本身是 AI 判斷 |
| R12 | `.env` 不進 git | `AGENTS.md:66` | `.gitignore` | 見 R3 |

### 3.3 要 AI 判斷的（寫在文件裡，靠 PR 審查抓）

| # | 規則 | 出處 | 為什麼不做成 hook |
| --- | --- | --- | --- |
| R13 | 只做被要求的事，做完列「我注意到但你沒要求、所以我沒做」 | `AGENTS.md:72`、`docs/HANDOFF.md:114` | 「被要求」是語意，機器不知道學習者要了什麼 |
| R14 | 不為了讓測試過而改測試、跳過測試 | `AGENTS.md:73` | 規格改了就該改測試（批次 4 有，PR 說明寫清楚），機器分不出「改規格」和「作弊」 |
| R15 | 不確定就先問；已經定了的事不要再問 | `AGENTS.md:74`、`docs/HANDOFF.md:121` | 語意 |
| R16 | 修 bug 先講根本原因再改 | `AGENTS.md:75`、`docs/HANDOFF.md:115` | 語意 |
| R17 | 一關（一個問題）一個 commit | `AGENTS.md:61` | 「一個問題」是語意 |
| R18 | commit 訊息中文、開頭標類別（`關卡 N：`、`docs：`、`修正：`） | `AGENTS.md:61` | 能機械判斷，但：訊息的寫法很多（`-m`、heredoc、`-F` 檔案），解析容易誤擋；學習者自己用 VS Code 按鈕 commit，hook 管不到；寫錯了 PR 上看得到、改得回來。不值得冒誤擋的風險 |
| R19 | 程式註解中文、說「為什麼」、新東西標 `【關卡 N】` | `AGENTS.md:62` | 「說為什麼」是語意 |
| R20 | 不用 `create_all` | `AGENTS.md:63` | `main.py` 的註解和測試環境合法地提到它（`backend/main.py:49`、`282`），用字串擋會誤擋 |
| R21 | 不改寫 `docs/LEARNING.md` 已完成關卡（可以加註記） | `AGENTS.md:81`、`docs/HANDOFF.md:152` | 「加註記」允許、「改寫」不允許，看 diff 才分得出來 |
| R22 | 會碰到付費門檻的事，動手前先說 | `AGENTS.md:68`、`docs/HANDOFF.md:135` | 語意 |
| R23 | 前端只打自己網域的 `/api`，不設 `VITE_API_URL` | `AGENTS.md:32`、`docs/HANDOFF.md:187` | 程式審查的事 |
| R24 | 每個修正先寫會紅的測試，在舊程式上確認紅了才修 | `docs/HANDOFF.md:47` | 順序只能從 PR 說明和 commit 看 |
| R25 | 修完請另一個 AI 只看程式獨立審查 | `docs/HANDOFF.md:47` | 流程 |
| R26 | 本 repo 的 PR，CI 全綠由 AI 合併（merge commit）；訂閱通知不輪詢 | `docs/HANDOFF.md:139` | 流程 |
| R27 | 開 PR 前先 `git fetch origin main`，有新的先合進來 | `docs/COACHING.md:32` | 可以做，但「什麼時候算要開 PR」機器不知道 |
| R28 | 改了程式檔（連註解）之後，grep 文件裡引用那個檔案的行數 | `docs/COACHING.md:33` | 要判斷行號有沒有跑掉，是語意 |
| R29 | 文件地圖只有一份（`HANDOFF.md` 第 6 節） | `AGENTS.md:11` | 語意 |
| R30 | 範例專案凍結，不加業務功能 | `docs/HANDOFF.md:37` | 語意 |
| R31 | 新端點照檢查表 | `docs/API.md:87` | 審查清單 |
| R32 | Dependabot 的 PR 被取代時，PR 說明寫「合併後請關掉 #N」 | `docs/RUNBOOK.md:165` | 流程 |

### 3.4 帶人的規則（只有 AI 判斷得了）

| # | 規則 | 出處 |
| --- | --- | --- |
| R33 | 帶著做：一次一個指令，他貼輸出，從輸出講；不要丟整關給他讀 | `docs/HANDOFF.md:27`、`:111`，`docs/COACHING.md:9`～`16` |
| R34 | 預期值用數字或字串，不描述畫面長相 | `docs/COACHING.md:11` |
| R35 | 先名詞、再在哪看、最後邏輯；不要自創名詞 | `docs/COACHING.md:21`、`:24`，`docs/HANDOFF.md:24` |
| R36 | 收尾三段；他說「下一關」才開下一關 | `docs/COACHING.md:29` |
| R37 | 驗收是他的事，不替他說「過了」 | `docs/HANDOFF.md:113`、`docs/COACHING.md:37` |
| R38 | PowerShell 指令列打中文會變 `?`，預期值用英文片段 | `docs/COACHING.md:30` |
| R39 | 練習專案 `ledger`：他下任務、AI 做、他驗收；commit、push、合併他自己做；commit 訊息只給純文字、單獨一個框 | `docs/HANDOFF.md:119`、`:138`、`:139` |
| R40 | 不要叫他去看你自己看得到的東西 | `docs/HANDOFF.md:138` |
| R41 | 只用免費方案，不買網域 | `docs/HANDOFF.md:126` |

這一類沒有一條能做成 hook：都要看對話的內容和學習者的狀態。R1（繁體中文）是唯一能從回覆的文字直接判斷的帶人規則。
