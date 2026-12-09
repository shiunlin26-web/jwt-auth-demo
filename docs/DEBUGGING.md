# 除錯手冊：症狀 → 原因 → 修法

這份是給「沒有 AI 可以問」的時候翻的。照**症狀**找，不用先知道原因。想練「怎麼找」：`LEARNING.md` 關卡 20 有除錯的固定流程和五題故障演練（`docs/drills/`）。
每一條都是這個專案真的踩過、或部署這條鏈上一定會遇到的。

**通用的三個動作**，任何症狀先做：

1. **看 log**。本機看跑 uvicorn 的終端機；Render 看 Logs 分頁；CI 看 Actions 的那一步。錯誤訊息的**最後幾行**通常就是答案。
2. **看 Network**。瀏覽器 DevTools → Network，點那個失敗的請求，看 Status、Response、Cookies 三個分頁。
3. **分段確認**。先確認後端活著（`/api/ping`），再確認前端打得到後端（Network 裡 `/api/ping` 是 200），最後才看登入。

**三個動作之後還找不到原因**（2026-12 加，借自 Matt Pocock 的 `diagnosing-bugs` skill，`docs/AI-WORKFLOW.md` 1.4）：

1. **先做出一個「一跑就壞」的指令**：一個 `curl`、一個 `uv run pytest -k ...`、一個點擊步驟都可以，每次跑都看得到同一個錯。做不出來就還沒到猜原因的時候，先把重現的步驟縮小。修好之後，這個指令要變成通過的測試（本 repo 修 bug 的做法：`HANDOFF.md` 第 2 節「每個修正先寫會紅的測試」）。
2. **猜原因要寫成可以被推翻的句子**：「如果原因是 cookie 的 Path 不對，那改成 `/` 之後 refresh 就會成功」。改了沒變，這個猜測就是錯的，換下一個；不要同時改兩個地方。
3. **臨時加的 log 用同一個前綴**，例如 `print("[DEBUG-a4f2]", ...)`。修好之後 `git grep DEBUG-a4f2` 一次找完、全部刪掉，不會漏一行在正式環境。
4. **貼 log 或輸出給別人（包括 AI）之前，先遮掉密鑰**：`.env` 的值、`Authorization: Bearer ...` 後面那串、cookie 裡的 `refresh_token`、資料庫連線字串的密碼。

---

## 安裝與啟動

| 症狀 | 原因 | 修法 | 關卡 |
| --- | --- | --- | --- |
| `uv: The term 'uv' is not recognized`（`node`、`npm` 同理） | `setup.ps1` 另開一個 PowerShell 裝工具、寫進使用者 PATH；**已經開著的程式**（VS Code、Windows Terminal）還拿著開啟當下的舊 PATH，從它們開的新終端機都找不到。`setup.ps1` 只修好它自己那個視窗 | **VS Code**：repo 的 `.vscode/settings.json` 已讓每個新終端機找得到（要用「開啟資料夾」開 repo 根目錄並信任；已開的終端機關掉重開）。**其他視窗**：整個 Windows Terminal 關掉重開（新分頁不夠），或在那個視窗跑 `$env:Path = "$env:USERPROFILE\.local\bin;$env:Path"`（只對那個視窗有效） | 9、工具 |
| `npm ci` 失敗：`EPERM: operation not permitted, unlink ...\rolldown-binding.win32-x64-msvc.node` | `npm ci` 先刪整個 `node_modules` 再裝；這個檔案（Vite 打包用的）正被執行中的程式載入，Windows 不准刪。最常見是另一個終端機的 `npm run dev` 或 `npm test` 還開著（2026-11-02 實際遇到） | 先把跑前端的終端機 `Ctrl+C` 關掉（`Get-Process node` 確認沒有了），再重跑 `setup.ps1` 或在 `frontend` 跑 `npm ci`。失敗那次 `node_modules` 已刪一半，前端在重裝前跑不起來 | 工具 |
| `setup.ps1` 問連線字串時打錯了 | Read-Host 沒有上一步 | `Ctrl+C` → `Remove-Item backend\.env -ErrorAction SilentlyContinue` → 重跑；已經寫入的話 `notepad backend\.env` 直接改 | 工具 |
| `setup.ps1` 明明裝過 Git 又裝了一次（winget 或下載 MinGit），接著「git pull」失敗（exit code 1） | 終端機視窗的 PATH 是舊的，找不到已經裝好的 git，腳本就再裝一份；那次 `git pull` 為什麼回 1 沒查到（推測是新裝的那份沒裝成功）。2026-11-06 遇過 | 把終端機程式**整個關掉重開**（不是只開新分頁），先跑 `(Get-Command git).Source`，印得出路徑再跑 `setup.ps1` | 工具 |
| commit 訊息後面多了一段指令原文（例如 `"; git push } else { ...`）或多出 `"` | 把整行 `git commit -m "…"` 貼進 VS Code 原始檔控制的訊息框；在 PowerShell 裡用 `-m "…"` 也發生過多出引號（原因沒查到）。2026-11 遇過好幾次 | VS Code 的訊息框只貼訊息的純文字；用指令的話先 `$m = '訊息'`（單引號、自己一行）再 `git commit -m $m`。已經推上去的就留著，不要為了改訊息 force push | 工具 |
| `& .\scripts\setup.ps1` 說「指令碼執行被停用」 | Windows 預設的執行原則擋 `.ps1` | 用 `powershell -ExecutionPolicy Bypass -File scripts\setup.ps1 -SkipTests` 執行 | 工具 |
| `setup.ps1` 一跑就一堆 `Unexpected token`、`Missing closing '}'`，錯誤訊息裡的中文是亂碼 | PowerShell 5.1 讀沒有 BOM 的 UTF-8 檔案會用系統 ANSI 編碼（繁中是 CP950），中文全錯、全形符號被當成語法 | 檔案要存成 UTF-8 **with BOM**（repo 裡已是；`.editorconfig` 有 `[*.ps1] charset = utf-8-bom`）。自己寫 `.ps1` 時 VS Code 右下角選「UTF-8 with BOM」 | 工具 |
| `uv run pytest` 要跑三、四分鐘 | 測試資料庫在 Neon（新加坡），每個測試好幾趟網路來回 | 正常。平常用 `setup.ps1 -SkipTests`；本機有 Postgres 的話把 `TEST_DATABASE_URL` 指到本機會變 20 秒 | 18 |
| `ModuleNotFoundError: No module named 'xxx'` | 指令沒用 `uv run` 開頭，用到系統的 Python | 指令前加 `uv run`；在 `backend` 跑 `uv sync` | 9 |
| `npm run dev` 報 `SyntaxError: The requested module 'node:util' does not provide an export named 'styleText'`，錯誤最後一行是 `Node.js v18.x` | 跑到的 Node 太舊。Vite 8 底層的 Rolldown 要 Node 20.19 以上（專案 `engines` 要求 `>=22.22`）。常見是機器預裝的舊 Node 排在 PATH 前面，或裝完新版沒重開終端機 | `where.exe node` 看第一行是哪一個；移除舊版（設定 → 應用程式 → Node.js）或把新版目錄移到 PATH 前面，重開終端機確認 `node -v`。新版 `setup.ps1` 遇到太舊的 Node 會自動重裝 | 工具 |
| `npm run dev` 報 `Cannot find native binding`，底下一層層 `Cannot find module '@rolldown/binding-win32-x64-msvc'` | `node_modules` 是在舊版 Node 下裝的：npm 對 engines 不符的**選用**套件會安靜地跳過、不報錯，所以 Rolldown 的原生套件根本沒裝，當時的 `npm ci` 看起來卻成功 | 先確認 `node -v` 是 22 以上，在 `frontend` 跑 `Remove-Item -Recurse -Force node_modules` 再 `npm ci`。**不要**照錯誤訊息刪 `package-lock.json`，repo 的 lockfile 是對的，刪了會重新產生一份、弄髒 git | 工具 |
| 啟動時 `ValidationError ... Field required` | `.env` 少了必填設定（`DATABASE_URL`、`JWT_SECRET`），或 `.env` 不在 `backend` 裡；正式環境則是平台的環境變數沒設 | 本機補 `.env`；Render 到 Environment 分頁補 | 2、10 |
| 啟動時 `ValidationError ... jwt_secret ... at least 32 characters` | `JWT_SECRET` 太短 | `uv run python -c "import secrets; print(secrets.token_urlsafe(32))"` 重新產生 | 2 |
| 啟動時 `Value error, 正式環境的設定不安全，拒絕啟動`，下一行是 `ENVIRONMENT 沒設，所以當成 production…`，底下列出 `COOKIE_SECURE=false`、`TRUSTED_PROXY_HOPS 沒設` | 2026-12 起 `ENVIRONMENT` 沒設就當成正式環境，正式環境漏設或設錯就拒絕啟動（`config.py` 的 `_check_production`）。本機的 `.env` 是那之前建的，沒有 `ENVIRONMENT=development` | `backend/.env` 加一行 `ENVIRONMENT=development`。重跑 `setup.ps1`／`setup.sh` 也會補：`.env` 沒有 `ENVIRONMENT` 時只加這一行，其他設定不動 | 2 |
| `relation "user" does not exist` / `column ... does not exist` | 資料表沒建或不是最新 | `uv run alembic upgrade head`；正式環境看 Render log 裡 alembic 那段有沒有失敗 | 5 |
| `alembic check` 印出 `Detected sequence named 'user_id_seq' as owned by integer column 'user(id)', assuming SERIAL and omitting`（`refreshtoken_id_seq` 也一行） | 不是錯：Alembic 看到 id 欄位自動編號用的序列，當成 SERIAL 處理、不列成差異（2026-12-09 用現在的 `models.py` 重跑還是這樣） | 看最後一行：`No new upgrade operations detected.` 就是 `models.py` 和遷移一致 | 5 |
| `TypeError: connect() got an unexpected keyword argument 'sslmode'` | Neon 的連線字串沒改成 asyncpg 格式 | 開頭 `postgresql+asyncpg://`、`sslmode=require` 改 `ssl=require`、刪掉 `channel_binding` | README |
| `npm install`／`npm ci` 出現 `EBADENGINE` 警告 | Node 比 `package.json` 的 `engines`（22.22 以上）舊 | 升級 Node；`setup.ps1` 會自己重裝到對的版本 | README |
| `npm ci` 最後印 `N moderate severity vulnerabilities`，建議跑 `npm audit fix --force` | 有套件被通報漏洞；常常在 eslint 這類只在開發時用的工具裡，不會跟著網站上線 | 先跑 `npm audit --omit=dev` 看上線會用到的套件有沒有問題（2026-12-09 是 0）。**不要** `npm audit fix --force`：它會直接跳大版本，可能把設定弄壞；更新交給 Dependabot 的 PR 和每週的 Audit workflow | 13 |
| `The SQLAlchemy asyncio module requires that the Python 'greenlet' library is installed` | SQLAlchemy 2.1 起不再自動裝 `greenlet` | `pyproject.toml` 已寫 `sqlalchemy[asyncio]`，在 `backend` 重跑 `uv sync` | 8 |
| 本機前端打 `/api/...` 回 500 或 `ECONNREFUSED` | Vite 轉發不到後端：後端沒在 8000 跑 | 先起後端（`uv run uvicorn main:app --reload --port 8000`） | 0 |

## CI

| 症狀 | 原因 | 修法 | 關卡 |
| --- | --- | --- | --- |
| `安裝套件` 那步紅：`The lockfile at uv.lock needs to be updated` | 改了 `pyproject.toml` 沒更新 lock 檔，`--locked` 拒絕 | 本機在 `backend` 跑 `uv sync`（會更新 `uv.lock`），一起 commit | 9 |
| `npm ci` 紅：`package.json and package-lock.json are not in sync` | 同上，前端版 | 本機 `npm install`，把 `package-lock.json` 一起 commit | 9 |
| 部署到 Render 後健康檢查打不通、部署失敗，或本機 `docker run -p 8000:8000` 連不到；log 裡 uvicorn 說 `running on http://127.0.0.1:8000` | 後端只聽容器自己的 loopback，外面連不到。CI 的 Smoke test 用 `docker run --network host`（容器和 runner 共用網路），這個錯在 CI **不會**紅 | Dockerfile 的 `--host 0.0.0.0` | 9 |
| `Smoke test` 紅：`正式環境的 /docs 應該是 404，實際是 200`（或 `/openapi.json`） | 容器是用 `ENVIRONMENT=production` 跑的，正式環境不該公開 API 文件；`main.py` 建 `FastAPI(...)` 時的 `docs_url` 等三個參數被改掉了 | 照 `main.py` 的寫法：`is_production` 時三個都是 `None` | 9 |
| `Smoke test` 紅，log 裡 alembic 報錯 | 遷移在容器啟動時失敗，uvicorn 根本沒起來 | 看 alembic 的錯誤；通常是遷移檔有問題或 `DATABASE_URL` 連不上 | 9 |
| CI 綠但正式環境壞 | CI 的環境變數、DB、Python 版本和正式環境不同 | 比對 `ci.yml` 的 `env:` 和 Render 的 Environment；看 Render log | 10 |

## 部署：後端（Render）

| 症狀 | 原因 | 修法 | 關卡 |
| --- | --- | --- | --- |
| 部署一直 `Deploy failed`，log 最後是 `ValidationError ... Field required` | 環境變數沒設（最常見是 `DATABASE_URL` 或 `JWT_SECRET`） | Environment 分頁補上，Manual Deploy | 10 |
| 部署 `Deploy failed`，log 最後是 `正式環境的設定不安全，拒絕啟動` | 2026-12 起正式環境會檢查設定：Render 的 Environment 裡 `COOKIE_SECURE=false`，或少了 `TRUSTED_PROXY_HOPS` | Environment 分頁照訊息改（`render.yaml` 是對的值：`COOKIE_SECURE=true`、`TRUSTED_PROXY_HOPS=2`），Manual Deploy。新版起不來時舊版繼續服務，網站不會中斷 | 10 |
| 正式網址的 `/docs`、`/openapi.json` 是 404 | 預期：正式環境不公開 API 文件（2026-12 起，`main.py`），等於不把每個端點和欄位的地圖送給攻擊者 | 要看文件在本機開 <http://localhost:8000/docs>（`.env` 有 `ENVIRONMENT=development`） | 10 |
| 部署 2026-12 那版之後，每個登入中的人第一個請求 401，接著自己恢復 | 舊的 access token 沒有 `iss`、`aud`、`ver`，新版不收；前端看到 401 自動換票，拿到新格式的 | 預期，只發生一次，使用者看不出來。部署切換的那幾秒新舊兩版同時在服務，舊版不收新版簽的 token（帶 `aud`），同一個人可能連續 401、看到一次錯誤訊息，重試就好，不會被登出。之後改 `JWT_ISSUER`、`JWT_AUDIENCE`、`JWT_SECRET` 也會這樣 | 11 |
| 部署顯示 live，但開網址一直 502 或 `Bad Gateway` | 後端沒聽 Render 給的 `$PORT`，或聽 `127.0.0.1` | Dockerfile 的 CMD 要用 `--host 0.0.0.0 --port ${PORT:-8000}` | 10 |
| 第一個請求等 30～60 秒（超過 120 秒 Vercel 會放棄、回 **502**），第二次就正常 | **免費方案冷啟動**：Render 閒置 15 分鐘休眠、Neon 閒置 5 分鐘休眠 | 不是 bug。等它醒來再試一次。要避免只能付費 | 10 |
| 閒置一段時間後第一個請求 500：`connection is closed` / `ConnectionDoesNotExistError` | Neon 休眠後連線池裡的舊連線死了 | `database.py` 的 `pool_pre_ping=True`（已加）。還發生就看是不是 Neon 那邊的 compute 被關掉 | 10 |
| 隨機出現 `prepared statement "__asyncpg_stmt_1__" already exists` | 用了 Neon 的 pooled 連線字串（主機含 `-pooler`）但 asyncpg 的 statement cache 沒關 | `database.py` 已自動處理；或改用非 pooled 的連線字串 | 10 |
| log 裡 alembic 說 `Can't locate revision identified by 'xxxx'` | 正式 DB 的 alembic 版本和程式碼裡的遷移檔對不上（通常是在本機改了遷移檔的 id，或正式 DB 是從別的分支升上去的） | 看 `alembic_version` 表裡的值；對照 `migrations/versions/`；不要手改，先搞清楚哪一邊是對的 | 5、11 |

## 部署：前端（Vercel）與前後端串接

| 症狀 | 原因 | 修法 | 關卡 |
| --- | --- | --- | --- |
| 所有 API 都回 `403` `{"detail":"Forbidden"}`，`/api/ping`、`/api/health` 正常 | Render 設了 `ORIGIN_SECRET`，但 Vercel 沒帶對的秘密。原因有幾種：`placeholder`（Vercel 沒把環境變數代進去）、`mismatch`（值不一樣）、`missing`（沒帶）、`duplicate`（帶了兩個） | 先恢復：Render 刪掉 `ORIGIN_SECRET`，或設 `ORIGIN_SECRET_ENFORCE=false` 只觀察：經過 Vercel 打一次，回應標頭 `x-origin-secret-check` 直接告訴你是哪一種。再照 `RUNBOOK.md` 4.1 的順序重來。Render 的 Logs 也會記（搜 `origin secret rejected`、看 `reason` 欄位），但同一類每分鐘只記一次，被掃描器先記走的話看不到自己那次，以回應標頭為準 | C5 |
| 本機前端打 API 都是 `403` | 本機 `backend/.env` 設了 `ORIGIN_SECRET`；Vite 的代理不會帶秘密 | 本機不要設 `ORIGIN_SECRET`（`.env.example` 有寫） | C5 |
| 網頁打開了，但註冊、登入都失敗，Console 出現 `SyntaxError: Unexpected token '<'` | 前端打 `/api/...` 拿到的是 HTML（Vercel 的 404 頁或 index.html），不是 JSON：`vercel.json` 的 `/api` 轉發沒生效或目的地網址錯 | 檢查 `frontend/vercel.json` 的 `routes` 裡 `/api/(.*)` 那條，`dest` 是你的 Render 網址、結尾是 `/api/$1`（2026-12 C5 起 `/api` 在 `routes`，不在 `rewrites`）；Vercel 專案的 Root Directory 要是 `frontend`（否則讀不到 `vercel.json`） | 10 |
| Console 出現 `Refused to load ...` 或 `Refused to evaluate a string as JavaScript`，後面接 `because it violates the following Content Security Policy directive` | 2026-12 起 `vercel.json` 有 CSP：script、樣式、圖片、連線都只准自己的網域，不准 `eval`／`new Function`。新加的第三方資源（字型、分析工具、CDN）、用了 `eval` 的套件會被擋；設了 `VITE_API_URL` 直接打後端的話，每個 API 請求都會被擋（本來就不該設） | 本機用 `npm run build && npm run preview` 重現（`vite.config.ts` 把 `vercel.json` 的標頭套到 preview；`npm run dev` 沒套，因為開發伺服器要插 inline script）。真的要用就在 CSP 加那個網域，不要加 `'unsafe-inline'`、`'unsafe-eval'`；能關掉 `eval` 就關（zod 的例子：`src/schemas/zodConfig.ts`）。`e2e/security-headers.spec.ts` 會抓 | 10 |
| `/api/...` 回 404，Response 是 Render 的 `Not Found` | 轉發到了 Render，但路徑少了 `/api`，或後端沒把 API 掛在 `/api` 底下 | `routes` 的 `dest` 要是 `https://xxx.onrender.com/api/$1`；後端 `main.py` 的 `APIRouter(prefix="/api")` | 10 |
| 登入成功，**重新整理後掉登入**；DevTools → Application → Cookies 看不到 `refresh_token` | 1. cookie 是跨站設的（前端直接打 Render 網址，`VITE_API_URL` 設了）→ SameSite=Lax 不帶 2. `COOKIE_SECURE=true` 但網址是 http 3. cookie 的 path 和請求路徑對不上 | 1. 拿掉 `VITE_API_URL`，走 `/api` 代理 2. 正式環境一定是 https；本機 `.env` 設 `ENVIRONMENT=development`，cookie 就不加 Secure（2026-12 前是設 `COOKIE_SECURE=false`） 3. path 要是 `/api/auth` | 10 |
| cookie 看得到，但 `/api/auth/refresh` 的 Request Headers 沒有 Cookie | path 不對：cookie 的 path 是 `/api/auth`，請求路徑不是以它開頭 | 確認前端 baseURL 是 `/api`（不是 `/api/`、不是後端網址） | 10 |
| Console 出現 CORS 錯誤 | 前端沒走代理、直接打後端網域 | 平常不該出現；確認 `VITE_API_URL` 沒設、`vercel.json` 的 `routes` 正確 | 10 |
| 直接開 `https://xxx.vercel.app/settings` 是 404，從首頁點過去才正常 | SPA 的路由由前端處理，Vercel 沒有 `/settings` 這個檔案 | `vercel.json` 的 `rewrites`（只有一條）：非 `/api/` 的路徑都回 `index.html` | 10 |
| 經過 Vercel 的 `/api/...` 全部 404，Response 是純文字 `Not Found`、標頭有 `x-render-routing: no-server`，但直接打 Render 的 `/api/ping` 是通的 | Vercel 轉發到了一個 Render 不認識的主機名稱。最常見是在 Deployments 按 Redeploy 時選到**最早 Import 的那筆**，它的 `vercel.json` 還是佔位字串 | 推一個 commit 到 main 讓 Vercel 從 git 重新部署；或 Deployments 找最新的 git 部署按 Promote to Production。之後 Redeploy 永遠選最上面那筆 | 10 |
| 改了 Vercel 的環境變數，網站沒變 | `VITE_*` 變數是 **build 時**打包進去的，改了要重新 build | Deployments → 最新那筆 → Redeploy | 10 |
| Render Dashboard 找不到以前的服務，以為被新的蓋掉 | 新服務在 Overview 的 Ungrouped Services，舊服務在某個 Project 裡；Project 只是分組 | 點 My projects；或把新服務 Move to project | 10 |
| 推了程式碼，Vercel 有部署、Render 沒有 | Render 只看 `render.yaml` 的 `branch: main`；或 Render 的 Auto-Deploy 被關掉（在 Dashboard 按過 Rollback 或指定 commit 部署，Render 會自動關掉） | 確認推的是 main；Render 服務 Settings → Build & Deploy → Auto-Deploy 改回 After CI Checks Pass，再 Manual Deploy → Deploy latest commit（`RUNBOOK.md` 第 2 節） | 10 |

## 維護（關卡 11）

| 症狀 | 原因 | 修法 | 關卡 |
| --- | --- | --- | --- |
| `/api/health` 的 `version` 和 main 最新 commit 對不上（每天的 Live version workflow 紅） | Render 還沒部署完、Auto-Deploy 設成 After CI Checks Pass 但那個 commit 有一個檢查沒過、或 Auto-Deploy 是 Off（Dashboard 退版後會自動變 Off；2026-10-28～12-07 就是這樣） | Render Events 看最近一次部署；GitHub 看 main 最新 commit 的檢查；Render Settings 看 Auto-Deploy | 11 |
| `/api/health` 回 503，`db` 是 `error`（2026-12 以前狀態碼是 200） | 資料庫連不上：`DATABASE_URL` 錯、Neon 專案被刪或暫停、剛換密碼 | Render Logs 找 `health check: database unreachable` 那筆的 traceback | 11 |
| `/api/health` 的 `migration` 不是最新 | 啟動時的 `alembic upgrade head` 沒成功 | Render Logs 找 alembic 段的錯誤；見 RUNBOOK 第 3 節 | 11 |
| Sentry 沒收到任何東西 | `SENTRY_DSN` 沒設或設錯；或程式有接住例外（接住的不會送） | Render Logs 啟動時有沒有 `Sentry 已啟用`；用 `/api/_boom` 測 | 11 |
| 500 但 log 裡找不到 | middleware 之前就壞了（例如 `config.py` 讀設定失敗），或 log 等級設太高 | 看 Render Logs 啟動段；`LOG_LEVEL` 不要高於 INFO | 11 |
| Render Logs 裡的 log 是一整段 JSON 看不懂 | 正式環境 `LOG_JSON=true` 是刻意的，一行一筆、可搜尋 | 用 Logs 的搜尋欄搜 `request_id`、`"status": 500` | 11 |
| 直接 push main 被拒絕：`protected branch` | branch protection 生效了 | 開分支、開 PR、CI 綠了再 Merge | 11 |

## 頻率限制（關卡 17）

| 症狀 | 原因 | 修法 | 關卡 |
| --- | --- | --- | --- |
| 登入回 429「這個帳號登入失敗次數太多」 | 同一個 email 15 分鐘內失敗 10 次（`LOGIN_FAILURE_LIMIT`），不管從哪個 IP 來；不存在的 email 也算 | 等回應的 `Retry-After` 秒數。被擋的期間密碼對也一樣擋（不然攻擊者看「這次不是 429」就知道猜中了），所以沒辦法靠成功登入一次解開；還沒到上限時，成功登入一次會清零。計數在記憶體，後端重啟也會清。被人故意打錯而擋住本人是已知的取捨（`rate_limit.py` 的註解） | 17 |
| 登入回 429「請求太頻繁」，但只試了一兩次 | 頻率限制把所有人算成同一個 IP：`TRUSTED_PROXY_HOPS` 比實際代理層數少（正式環境要 2） | 開 `ENABLE_DEBUG_ENDPOINTS` 看 `/api/_ip` 的 `x_forwarded_for` 有幾段，據此設 hops | 17 |
| 本機 `TRUSTED_PROXY_HOPS=0`，curl 帶 `X-Forwarded-For` 換假 IP 就繞過頻率限制；`/api/_ip` 的 `client_host` 是自己填的值 | uvicorn 預設相信從 `127.0.0.1` 連進來的 `X-Forwarded-For`，在程式拿到請求前就改了 `request.client.host` | 本機做這個實驗時啟動加 `--no-proxy-headers`（`Dockerfile` 與 k8s 已明寫）；線上不受影響，Render 連進容器的來源不是 127.0.0.1 | 17 |
| 後端啟動或第一次登入就 500：`parameter \`response\` must be an instance of starlette.responses.Response` | 被 `@limiter.limit` 裝飾的端點少了 `response: Response` 參數 | 加上參數（slowapi 要用它塞標頭） | 17 |

## 基礎設施（關卡 21～24）

| 症狀 | 原因 | 修法 | 關卡 |
| --- | --- | --- | --- |
| compose 的 `backend` 一直 `unhealthy` | image 是 `python:3.13-slim`，沒有 curl，healthcheck 用 curl 永遠失敗 | healthcheck 用 image 裡有的工具（Python 的 `urllib`，見 `infra/compose.yaml`） | 21 |
| `up --wait` 等很久才說 backend unhealthy | 啟動要先跑遷移，healthcheck 在那之前就開始算 | `start_period` 給遷移的時間；`logs backend` 看 alembic 那段有沒有錯 | 21 |
| Playwright 說找不到瀏覽器 | 瀏覽器不在 npm 套件裡 | `npx playwright install chromium`（CI 加 `--with-deps`） | 21 |
| E2E 全部 timeout | 後端沒起（compose 沒 `up`）或 Vite 代理的 8000 沒人聽；`webServer` 只起前端 | 先 `curl localhost:8000/api/ping` | 21 |
| prettier 檢查紅在 `test-results/.last-run.json` | Playwright 跑過留下的檔 | 進 `.prettierignore` 與 `.gitignore` | 21 |
| `docker compose down` 後 Prometheus、Redpanda 還在跑 | 沒帶 `--profile`，profile 裡的服務不會被關 | `down` 也要帶同一個 `--profile` | 22、24 |
| Grafana 開起來沒有儀表板 | provisioning 的目錄沒掛進容器，或 json 壞掉 | `docker compose logs grafana` 搜 `provisioning`；`curl localhost:3000/api/dashboards/uid/jwt-backend` | 22 |
| collector 的 log 沒有 span | 後端沒拿到 `OTEL_EXPORTER_OTLP_ENDPOINT`（要寫在 `up` 指令前面）；或才剛打、還沒到每 5 秒一批 | `logs backend` 找 `OpenTelemetry 追蹤已啟用`；等 8 秒再看 | 22 |
| Prometheus 查到的數字比 `/metrics` 小 | 取樣：5 秒抓一次，抓的時候請求還沒打完 | 預期行為，等下一次抓 | 22 |
| OTel 的 SQLAlchemy instrumentation 裝不上 | 只支援到 SQLAlchemy 2.0，專案是 2.1 | 掛在 asyncpg 驅動層（`tracing.py`） | 22 |
| Grafana Cloud 回 401 | Instance ID 拿錯（要 OTLP 卡片上的）、base64 有換行、token 沒 write 權限、header 的空格沒寫成 `%20` | 重做 LEARNING 關卡 22「開始前」第二段的第 2～4 步 | 22 |
| `kubectl apply -k` 說檔案在 overlay 目錄外 | kustomize 不讓 overlay 直接引用上層的單一檔案 | 給那個目錄自己的 `kustomization.yaml`，用目錄引用（`infra/k8s/ci/`） | 23 |
| `kind load` 之後 pod 仍 `ErrImagePull` | tag 對不上（overlay 的 `newTag` 和 load 的 tag 不同），或 `imagePullPolicy: Always` 想去 registry 拉 | 對齊 tag；`IfNotPresent` | 23 |
| 壞 image 時 `rollout status` 逾時 | 預期行為：新 pod 永遠不 Ready，`maxUnavailable: 0` 不讓舊的關 | `get pods` 看舊 pod 仍 Running、Service 仍 200，`rollout undo` | 23 |
| Job `backend-migrate` 第二次 apply 被拒 | Job 的 spec 建好不能改 | `kubectl delete job backend-migrate` 再 apply，或名字帶版本 | 23 |
| 改了 ConfigMap 沒生效 | pod 不會因此自動重啟 | `kubectl rollout restart deployment/backend` | 23 |
| consumer 的 log 一直沒有 `consumed` | topic 不存在（`redpanda-init` 沒跑完）、或 `KAFKA_BOOTSTRAP_SERVERS` 用了 localhost | `rpk topic list`；compose 內用服務名 `redpanda:9092` | 24 |
| 本機 `OUTBOX_WORKER=inline` 沒看到 `published` | 改了 `.env` 沒重啟（`--reload` 不看 `.env`） | Ctrl+C 重啟 | 24 |
| pytest 裡 `asyncio.Event` 報 attached to a different loop | 模組層建的 Event 綁在第一個測試的 loop | 在 `run_worker` 裡建 Event，存進模組變數（`outbox.py`） | 24 |
| Neon 的免費計算時數被 worker 吃掉 | worker 每 5 秒輪詢，資料庫永遠不休眠 | Render 設 `OUTBOX_POLL_SECONDS=600`，靠鈴即時 | 24 |

## 登入邏輯（本機就會遇到）

| 症狀 | 原因 | 修法 | 關卡 |
| --- | --- | --- | --- |
| 打開網頁顯示「連不上伺服器，還不知道你有沒有登入」和「重試」按鈕 | App 啟動時用 cookie 換票（`/api/auth/refresh`），沒有拿到 200 或 401：網路斷線、後端 5xx（最常見是 Render 冷啟動 30～60 秒，或 Vercel 等太久回 502）、或 130 秒都沒回應。2026-12 起才有這個畫面，以前這種情況直接顯示登入頁，登入過的人以為被登出 | 等一下按重試。一直出現就照開頭的「分段確認」：`/api/ping`、`/api/health`、Render Logs；Network 看 `/api/auth/refresh` 的 Status | 修正 2026-12 |
| 畫面出現「這一頁出了問題」，有重新整理和回首頁 | 某個元件 render 時丟出錯誤，`app/router.tsx` 的 `errorElement` 接住（2026-12 以前是英文的 `Unexpected Application Error!` 加 stack） | Console 看 React Router 印出的錯誤和 stack；本機 `npm run dev` 時錯誤頁會直接顯示錯誤訊息 | 修正 2026-12 |
| 同時發三個請求、或開兩個分頁，使用者突然被登出；後端有 `Refresh token reused` | 幾個請求各自去 refresh，晚到的用了已輪替的舊 token → 被當成重複使用，那次登入整組作廢 | 前端 single-flight（`client.ts` 的 `refreshPromise`，同分頁）和 `navigator.locks`（跨分頁排隊）。兩個都在還發生：找有沒有別的程式繞過 `refreshAccessToken()` 直接打 `/auth/refresh` | 1 |
| 換了 `JWT_SECRET`，使用者會全部被登出嗎？ | 不會。access token 是 JWT，換了密鑰舊的全部失效；refresh token 是隨機字串、資料庫存雜湊，和密鑰無關 | 幾乎無感：下一個請求 401 → 前端自動 refresh → 拿到新密鑰簽的 access token。真的看到有人被登出，查的是 refresh token 過期或被撤銷，不是密鑰。`RUNBOOK.md` 第 4 節 | 11 |
| 登出所有裝置（或改密碼）後，另一台的 access token 還能用 | 2026-12 起不該發生：`token_version` 加一，舊 token 下一個請求就 401（`dependencies.py`）。還能用表示線上跑的是更早的版本，或那個端點沒經過 `get_current_user`。（2026-12 前這是預期行為：access token 不查 DB，過期前都有效） | `/api/health` 的 `version` 對 main 最新的 commit；需要登入的端點一定要 `Depends(get_current_user)` | 3 |
| commit 之後讀物件屬性出現 `MissingGreenlet` | async SQLAlchemy 在 commit 後把屬性標成過期，再讀會偷偷查 DB | commit **前**先把要用的值存到變數 | 1 |
