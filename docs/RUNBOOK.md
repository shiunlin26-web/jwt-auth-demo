# 維運手冊（Runbook）：上線之後會遇到的事，照著做

`DEBUGGING.md` 是「症狀 → 原因」，這份是「**情境 → 步驟**」。半夜壞掉、要換密鑰、要退版，照這裡做。

## 0. 每次部署後的檢查（30 秒）

1. 開 `https://jwt-auth-demo-backend.onrender.com/api/health`，看：
   - `db` 是 `ok`
   - `migration` 是最新的遷移編號（和 `backend/migrations/versions/` 最大的那個一樣）
   - `version` 是你剛推的 commit（GitHub 上 main 最新 commit 的前 7 碼對得上）
2. 開前端網址，登入、重新整理還在。
3. 改過 `frontend/vercel.json` 的那次部署（2026-12 加安全標頭的那次也算）多做一步：開 <https://developer.mozilla.org/en-US/observatory>（Mozilla HTTP Observatory，免費、不用登入），輸入前端網址掃一次，`Content Security Policy`、`X-Frame-Options`、`X-Content-Type-Options` 要是通過。再開前端網址按 F12 → Console，登入、重新整理、登出，不能有紅字 `Refused to ...`（被 CSP 擋了，`DEBUGGING.md` 有怎麼查）。

**合併之前**：PR 說它會新增或檢查環境變數時，先到 Render → Environment 對一次 `render.yaml`（Blueprint 不一定會把新的變數同步過去）。例：2026-12 起正式環境 `COOKIE_SECURE=false` 或沒有 `TRUSTED_PROXY_HOPS` 會拒絕啟動。拒絕啟動時舊版會繼續服務，網站不會壞，但新版就一直上不去，第 1 步的 `version` 會對不上。

`version` 對不上 = Render 還沒部署完，或 Auto-Deploy 沒觸發（見 DEBUGGING.md）。沒觸發先看兩個地方：
Render → Settings → Build & Deploy → **Auto-Deploy** 是不是 **After CI Checks Pass**（在 Dashboard 退版或指定 commit 部署過，Render 會自動把它關掉，見第 2 節），
以及 GitHub 上 main 最新 commit 的檢查有沒有一個沒過（After CI Checks Pass 只要有一個沒過，就跳過那個 commit）。

**只看 `db` 是 `ok` 不夠**：2026-10-28 到 12-07 線上一直停在舊版，`db` 一直是 `ok`。所以另外有每天的 **Live version** workflow（`.github/workflows/live-version.yml`）自動比一次 `version` 和 main，對不上就紅；改完 Render 設定想馬上確認，到 Actions → Live version → Run workflow。

有啟用關卡 25-D 的部署追蹤時（`.github/workflows/deploy.yml`），Actions 的 **Deploy** workflow 綠 = 這三件事已經自動檢查過（它等到 `version` 對上、`db` 是 ok 才綠）；紅就看它最後幾行和 Render 的 Events。

## 1. 網站掛了，先做什麼

1. **分段確認**：後端直接打 `/api/ping` → 後端 `/api/health` → 前端網址的 `/api/ping` → 登入。哪一段先壞就查哪一段。
2. **看 Render Events**：最近有沒有部署？部署失敗還是成功？如果是剛部署完就壞，直接做第 2 節退版。
3. **看 Render Logs**：log 是 JSON，一行一筆。找 `"level": "ERROR"`，或用使用者回報的 `request_id` 搜（回應的 `X-Request-ID` header）。
4. **看 Sentry**：有沒有新的 issue、發生幾次、哪個路徑。
5. 都正常但很慢或第一次逾時：免費方案冷啟動，等一分鐘再試。

## 2. 退版（上一版是好的，剛推的壞了）

Render 有一鍵退版，不用改程式碼：

1. Render → 服務 → 左邊 **Events**（或 Deploys）
2. 找到上一個 **Deploy live** 的紀錄 → 右邊「…」→ **Rollback to this deploy**
3. 等它變 Live，做第 0 節的檢查：`/api/health` 的 `version` 會變成上一版的 commit，這就是退成功的證明
4. 修好 main 之後要回最新：**Manual Deploy → Deploy latest commit**（選 latest commit，不要選指定某個 commit）
5. **Settings → Build & Deploy → Auto-Deploy 改回 After CI Checks Pass**，再做一次第 0 節的檢查

第 5 步一定要做：在 Dashboard 按 Rollback，Render 會**自動把 Auto-Deploy 關掉**（它的保護：免得下一次 push 把壞的又部署上去；在 Dashboard 指定某個 commit 部署也會關）。這時 push 到 main 不會部署，第 4 步只能手動。2026-10-28 關卡 11 演練退版之後沒改回來，之後五週合併的後端都沒上線，12-07 才發現（每天的 Live version workflow 就是為了這個加的，第 0 節）。

退版之後**記得修 main**：退版只是把線上換回舊 image，main 上壞的程式碼還在，第 4 步或 Auto-Deploy 改回來之後又會部署壞的版本。

> ⚠️ 退版不會退資料庫。如果壞的那版跑了遷移（例如加了欄位），舊版程式通常還是能跑（多一個欄位不影響）；
> 但如果遷移是「刪欄位、改型別」，舊版可能會壞。這就是為什麼遷移要寫成「先加、後刪」兩步，見第 3 節。
>
> ⚠️ **跨過遷移的退版在這個 repo 起不來**（2026-12 實測）：容器啟動時先跑 `alembic upgrade head`（`Dockerfile` 最後一行），
> 舊版的 image 不認得資料庫裡比較新的遷移編號，報 `Can't locate revision identified by '0009'` 就結束了。
> Rollback 會顯示失敗，現在的版本繼續服務（網站不會因此壞掉），但也退不回去。這時只能 roll forward：修 main、推上去。
> 上面那段「舊版通常還是能跑」只適用於沒有新遷移的退版。合併帶遷移的 PR 前多想一次：上線之後就回不去了。

### Kubernetes 的退版（關卡 23，只有本機 kind 或自己的叢集才用得到）

叢集版沒有按鈕，是指令：

```bash
kubectl -n jwt-auth-demo rollout history deployment/backend   # 現在在哪一版（每次換版一個 REVISION）
kubectl -n jwt-auth-demo rollout undo deployment/backend      # 退回上一個 REVISION
kubectl -n jwt-auth-demo rollout status deployment/backend    # 等它完成
```

undo 本身也是一次滾動更新（`maxUnavailable: 0`，零停機）。壞版本起不來（`ImagePullBackOff`、readiness 一直不過）時流量根本不會切過去、`rollout status` 會逾時，這時一樣 undo。退版不退資料庫、退完記得修 main，和上面 Render 的注意事項相同。

## 3. 遷移壞了

**正式環境不要手動 `alembic downgrade`。** 原則是 **roll forward**：推一個新的遷移把它改回去。

情境 A：**遷移在啟動時失敗**（Render log 的 alembic 段報錯，部署失敗）
- 舊版還在跑，線上沒壞，不用急
- 本機重現：把正式的錯誤訊息看懂，修遷移檔（這個遷移還沒成功跑過，可以改）
- 推新 commit → 重新部署

情境 B：**遷移成功了，但內容是錯的**（例如欄位名打錯）
- 不要改那個遷移檔，它已經跑過了，`alembic_version` 記得它
- 產生**新的**遷移去修正：改 `models.py` → `uv run alembic revision --autogenerate --rev-id 0010 -m "修正 ..."`（`--rev-id` 是四位數、接 `versions/` 裡最大的編號，2026-12 最大是 `0009`；寫成 `00010` 會排錯位置） → 檢查產生的檔案 → 推
- 這就是 roll forward

情境 C：**本機練習 downgrade**（只在本機或測試 DB 做）
```bash
uv run alembic current        # 現在在哪一版
uv run alembic history        # 所有版本
uv run alembic downgrade -1   # 退一版
uv run alembic upgrade head   # 再升回去
```

**安全的改表習慣**：刪欄位、改型別分兩次部署。第一次先讓程式不再用它（並加新欄位），第二次才刪。這樣舊版程式碰到新的表結構也不會壞（例如新版剛上線、舊版還在服務的那段時間）。但退版本身還是退不過遷移：這個 repo 的容器啟動時先跑遷移，舊 image 不認得新的編號就起不來（第 2 節的 ⚠️）。**加必填（NOT NULL）欄位要給資料庫預設值**：新版啟動時先跑遷移，切流量之前舊版還在服務，舊版的 INSERT 不知道有新欄位，沒有預設值就整個失敗（遷移 0008 的 `family_id` 就是這樣做的，2026-12）。

## 4. 換 JWT_SECRET

什麼時候要換：懷疑外洩、離職交接、定期（例如一年一次）。

**這個專案換密鑰幾乎無感**，因為：
- access token 是 JWT，換了密鑰舊的全部失效，但它本來就只有 30 分鐘（改 `JWT_ISSUER`、`JWT_AUDIENCE` 效果一樣）
- refresh token **不是** JWT，是隨機字串、DB 存雜湊，和密鑰無關，照常有效
- 所以使用者下次請求 401 → 前端自動 refresh → 拿到新密鑰簽的 access token。**不用重新登入**

步驟：
1. 本機產生：`uv run python -c "import secrets; print(secrets.token_urlsafe(32))"`
2. Render → Environment → 改 `JWT_SECRET` → Save（Render 會自動重新部署）
3. 第 0 節檢查；自己登入的那台重新整理，應該還在登入狀態

## 4.1 啟用與換 ORIGIN_SECRET（後端只收經過 Vercel 的請求）

2026-12 起（C5）：Vercel 轉發 `/api` 時帶 `x-origin-secret` 標頭（`frontend/vercel.json` 的 `routes`），後端設了 `ORIGIN_SECRET` 就只收帶對的請求（`backend/origin_secret.py`），別人不能跳過 Vercel 直接打 Render。`/api/ping`、`/api/health` 不檢查（Render 的健康檢查、每天的 Live version 直接打 Render）。

**順序很重要：一定是 Vercel 先、Render 後。** 反過來的話，Vercel 還沒帶秘密，所有 API 都會 403（網站登不進去）。出事時的退路：Render → Environment 刪掉 `ORIGIN_SECRET` → Save，Render 重新部署完（免費方案要幾分鐘）就恢復，這段時間還是 403。

**第一次啟用：先觀察、再擋**（前提：PR #148 已合併；Vercel 的正式部署和 Render 都已經是合併後的版本，`/api/health` 的 `version` 對得上 main）。2026-12-08 第一次啟用直接擋，Vercel 沒帶對秘密、網站停了十幾分鐘（原因當時看不出來），所以改成這個順序：
1. 產生秘密：`uv run python -c "import secrets; print(secrets.token_hex(32))"`（在 `backend/`；或 PowerShell 的 `RandomNumberGenerator`），存到密碼管理器。**不要貼到對話、文件、commit 裡**
2. Vercel → Settings → Environment Variables：`ORIGIN_SECRET`，環境勾 **Production** 和 **Preview** → Save
3. Vercel → Deployments → 最上面那筆 Production → ⋯ → **Redeploy**，等到 **Ready**（環境變數改了要重新部署才生效）
4. Render → Environment：`ORIGIN_SECRET`（同一個值）和 **`ORIGIN_SECRET_ENFORCE` = `false`**（只觀察：不對的請求照常放行；照打 `false`，拼錯的話設定驗證不過、新版起不來）→ Save，等部署完
5. 經過 Vercel 打一次，看回應標頭 `x-origin-secret-check`（只觀察模式才有）：`curl.exe -s -D - -o NUL https://jwt-auth-demo-zeta.vercel.app/api/me`（Mac 把 `NUL` 換成 `/dev/null`；也可以請 AI 打）
   - `ok`：Vercel 帶對了，往下
   - `placeholder`：Vercel 送的是字面上的 `$ORIGIN_SECRET`，環境變數沒代進去：檢查第 2 步的名字、環境有沒有勾 Production、第 3 步有沒有做
   - `mismatch`：值不一樣，或 Vercel 的值是空的：兩邊重新貼一次。**Render 那邊的前後空白會自動去掉，Vercel 那邊不會**，貼的時候不要帶換行
   - `missing`：Vercel 沒帶這個標頭：`vercel.json` 的 `routes` 沒生效（先確認正式部署是 PR #148 之後的版本）
   - 沒有這個標頭：Render 還沒部署完，或 `ORIGIN_SECRET` 沒設上
   - 不用翻 Render 的 Logs：log 同一類每分鐘只記一次，掃描器先打的話，自己的請求可能不會被記
6. 確認沒問題後，Render 刪掉 `ORIGIN_SECRET_ENFORCE`（預設就是 true＝真的擋）→ Save，等部署完
7. 驗證：
   - 直接打 Render：`curl.exe -s -o NUL -w "%{http_code}" https://jwt-auth-demo-backend.onrender.com/api/me` → `403`（Mac 把 `NUL` 換成 `/dev/null`）
   - 帶假的秘密直接打 Render：同上加 `-H "x-origin-secret: fake"` → `403`
   - 經過 Vercel：`https://jwt-auth-demo-zeta.vercel.app/api/me` → `401`（不是 403：過了這一關，只是沒登入）
   - 經過 Vercel 但自己帶假的秘密：同上加 `-H "x-origin-secret: fake"` → 還是 `401`（Vercel 的 `set` 會蓋掉訪客帶的值；是 403 的話代表沒蓋掉，先照退路恢復，再查）
   - 開前端網址登入、重新整理、登出，都正常；`/api/health` 照常
   - API 的回應也有安全標頭：`curl.exe -s -D - -o NUL https://jwt-auth-demo-zeta.vercel.app/api/ping` 看得到 `x-content-type-options: nosniff`（`-D -` 是印出回應標頭；不用 `-I`，後端不接受 HEAD、會回 405）。2026-12-08 起這些標頭是後端自己加的：`/api` 改走 `routes` 之後，`vercel.json` 的 `headers` 不會加到 `/api` 的回應

**換秘密**（懷疑外洩、定期）：網站不中斷的順序是
1. Render：`ORIGIN_SECRET_PREVIOUS` 設成舊的、`ORIGIN_SECRET` 設成新的 → Save（這時新舊都收）
2. Vercel：`ORIGIN_SECRET` 改成新的 → Redeploy
3. 確認網站正常後，Render 刪掉 `ORIGIN_SECRET_PREVIOUS`

換過之後，舊的 Vercel 部署（Preview、或用 Instant Rollback 退回的舊版）可能還送舊的值，會拿到 403。**在 Vercel 退版之前，先確認 Render 還收那組值**（必要時把舊的放回 `ORIGIN_SECRET_PREVIOUS`）

被偷的後果：別人又能直接打 Render，回到沒有這一層的狀態，**拿不到使用者的資料**；換掉就好。

## 5. 換資料庫密碼或連線字串

1. Neon → 專案 → Roles → Reset password（或換成新的連線字串）
2. Render → Environment → 改 `DATABASE_URL`（記得 asyncpg 格式）→ Save → 自動重新部署
3. 中間會有幾十秒連不上，`/api/health` 的 `db` 會是 `error`，部署完就恢復

## 6. 備份與還原

原則只有一條：**刪資料前先備份**。這個專案的 `user` 表就是全部的資產。下面是一次半小時的演練（第一次重帶到關卡 11 時做；之後每次要做危險操作前，把第 1～2 步當備份用）。

**名詞先講**

- **還原窗（restore window）**：Neon 把每一筆改動的歷史留著，這段時間內的任何一刻都能回去。免費方案是 **6 小時**（2026-10 的額度，變動以 <https://neon.com/docs/introduction/plans> 為準）。超過 6 小時的錯誤，免費方案救不回來，所以「發現得早」比什麼都重要。
- **分支（branch）**：Neon 的資料庫可以像 git 一樣開分支，是整個資料庫的複本，開了不用錢（免費方案最多 10 個）。「從歷史還原」做的事就是：在你指定的那一刻開一個新分支、把連線切到它、名字換回 `main`，舊的那份改名留著。**連線字串不變，Render 不用重設**，過程中斷線幾秒。
- **快照（snapshot）**：手動拍一張的備份，免費方案 1 張。要做危險操作前先拍。
- **psql**：Postgres 的命令列工具，打 SQL 用。Neon 後台的 SQL Editor 是它的網頁版，不用裝。
- **`pg_dump`**：把整個資料庫倒成一個 `.sql` 檔的工具，和平台無關，是「我自己手上有一份」的備份。

### 6.1 演練（任何電腦，只要能開瀏覽器，不用裝東西）

| # | 做什麼 | 預期 | 講什麼 |
| --- | --- | --- | --- |
| 1 | 線上網站註冊一個演練帳號 `drill@example.com`，登入成功後登出 | 看得到「登入成功」 | 這就是等一下要「不小心刪掉」的資料 |
| 2 | Neon 後台 → **正式那個專案**（`jwt-auth-demo-prod`，Render 連的；本機用的 `jwt-auth-demo` 不是）→ **SQL Editor**（左邊選單）→ 確認上面選的分支是 `main`、資料庫是 `neondb`，跑 `SELECT id, email, created_at FROM "user" ORDER BY id DESC LIMIT 5;` | 第一列是 `drill@example.com`；**記下現在的時間（UTC）** | 這是免費的 psql，不用裝；`"user"` 要加雙引號，因為 user 在 Postgres 是保留字，不加會查到別的東西 |
| 3 | 同一個 SQL Editor 跑 `DELETE FROM "user" WHERE email = 'drill@example.com';` | `DELETE 1` | 模擬手滑。真實情況常是「遷移寫錯」或「WHERE 漏了」 |
| 4 | 線上網站用 `drill@example.com` 登入 | 登入失敗（帳號不存在） | 資料真的沒了；這就是「要還原」的那一刻 |
| 5 | 同一個專案 → **Branches** → 點 `main` → **Backup & Restore**（有的版本叫 Restore）→ **Restore from history** → 時間選第 2 步記下的那一刻（刪除之前）→ 確認 | 幾秒後完成；Branches 頁多了一個名字帶 old 和時間戳的分支 | 那個多出來的分支就是「刪掉之後」的狀態，留著是為了「還原錯了可以再回去」 |
| 6 | 線上網站再登入一次 `drill@example.com` | 登入成功 | 資料回來了，而且 Render 什麼都沒動 |
| 7 | 開 `/api/health` | `"db":"ok"`、`"migration"` 和還原前一樣 | 連線字串沒變；遷移版本也在資料庫裡，所以跟著一起回到那一刻 |
| 8 | Branches → 刪掉第 5 步多出來的舊分支 | 分支數回到 1 | 免費方案 10 個分支，演練完要收；正式情況確認沒問題再刪 |
| 9 | 線上網站用 `drill@example.com` 登入 → 帳號設定 → **登出所有裝置**；然後 SQL Editor 再跑一次第 3 步的 `DELETE` | `DELETE 1` | 收尾；這次是故意的，不用還原。**一定要先「登出所有裝置」**：第 6 步登入後 `refreshtoken` 表有列指著這個 user（換過票的話還有蓋章的舊列），直接 DELETE 會撞外鍵 `refreshtoken_user_id_fkey`（`violates foreign key constraint`）；導覽列的「登出」只刪這次登入的票（同一個 `family_id`），別次登入（別的瀏覽器、沒按登出就關掉的）留下的還在，不夠。或用 SQL：`DELETE FROM refreshtoken WHERE user_id = <id>;` 再刪 user |

**要講清楚的兩件事**：
- 還原是**整個資料庫**回到那一刻，不是只有那一筆。中間別人的註冊、登入紀錄也會一起消失，所以真實情況要先用 Neon 的 **Time Travel**（同一頁，可以在還原窗內的任一刻跑唯讀查詢）確認「回到哪一刻損失最小」，不要急著按。
- 6 小時過了就沒了。所以第 6.2 節的手動備份不是多餘的。

### 6.2 手動備份（Mac，選配；平日的 VM 沒有 psql 就跳過）

```bash
brew install libpq && brew link --force libpq          # 只裝 psql、pg_dump，不裝整個 Postgres
pg_dump "postgresql://<user>:<pass>@<host>/<db>?sslmode=require" > backup-$(date +%F).sql
ls -la backup-*.sql                                      # 幾十 KB 起跳，0 就是失敗
head -30 backup-$(date +%F).sql                           # 看得到 CREATE TABLE "user"
```

連線字串用 Neon 原本的格式（`postgresql://`、`sslmode=require`，Neon 後台 Connect 按鈕那串），**不是** `.env` 裡的 asyncpg 格式。檔案含密碼雜湊，**不要進 git**（`.gitignore` 擋了 `backup-*.sql`，檔名照上面的格式就不會被加進去）。

還原這個檔案到本機試一次（Mac，有 Docker）：

```bash
docker compose -f infra/compose.yaml up -d --wait postgres
docker compose -f infra/compose.yaml exec -T postgres psql -U postgres -d jwtdemo < backup-$(date +%F).sql
docker compose -f infra/compose.yaml exec -T postgres psql -U postgres -d jwtdemo -c 'SELECT count(*) FROM "user";'
docker compose -f infra/compose.yaml down -v
```

`count` 和線上一樣就代表這份備份是能用的。**沒有還原過的備份不算備份。**

## 7. 清理

- 過期的 refresh token：登入時會順便清那個人的（關卡 3）；2026-12 起 web 程序啟動時、之後每 6 小時再清一次所有人的（`backend/token_cleanup.py`，`REFRESH_TOKEN_CLEANUP=false` 可以關）。Render Logs 搜 `expired refresh tokens deleted` 看每次清了幾張，`refresh token cleanup failed` 是那一次出錯（下一輪會再試）。
- **Dependabot 的 PR 被自己的 PR 取代時**（例如自己重新安裝套件、一次升了同一批），在自己 PR 的說明寫「合併後請關掉 #N」，合併後到 #N 留一句「已由 #M 取代」再按 Close pull request。Dependabot 不會自己關（#136 合併後 #111 就一直開著）；`Closes #N` 這種關鍵字只能關 issue，對 PR 沒有作用。也可以在 #N 留言 `@dependabot close`：效果一樣，而且它不會再開同一個更新。
- Render 免費方案每月 750 小時共用；Sentry 免費每月 5000 個錯誤。`/api/_boom` 演練完記得把 `ENABLE_DEBUG_ENDPOINTS` 關回 `false`。

## 8. 新人（或未來的你）接手

閱讀順序在 `HANDOFF.md` 第 0 節。維運的人多做兩件事：拿到 Render、Vercel、Neon、Sentry 四個平台的存取權（GitHub 帳號登入即可）；做一次本文第 0 節，確認自己看得懂 `/api/health` 和 Render Logs。
