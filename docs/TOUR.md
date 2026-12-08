# 專案導覽：從零讀懂整個專案（到關卡 25）

給**剛接手這個專案的人**，也給**複習用**。

`LEARNING.md` 是照「關卡」寫的，記錄每一關**改了什麼**。
這份是照「**一個請求怎麼跑**」寫的，帶你把**現在的程式碼**從頭讀一遍，不管它是哪一關加的。

---

## 怎麼用這份文件

- 分成 **19 站**（第 0～18 站），一站讀 1～3 個檔案，大約 15～30 分鐘；16～18 站是基礎設施（關卡 21～24），沒有 Docker 的機器可以只讀不跑
- 每站的格式都一樣：
  - **讀哪些檔案**（照順序讀）
  - **一句話**：這站在做什麼
  - **比喻**
  - **重點**（⭐ 越多越重要）
  - **自我檢查**：答得出來就可以往下一站；答不出來，回去看程式或問人
- 細節不重複寫，會標「詳見 LEARNING.md 關卡 X」
- **建議邊讀邊跑**：後端、前端都開著，瀏覽器開 DevTools 的 Network 分頁

### 路線圖

| 站 | 主題 | 檔案 | 重要度 |
|---|---|---|---|
| 0 | 全景：這專案在做什麼 | `README.md` | ⭐⭐⭐ |
| **後端** | | | |
| 1 | 後端怎麼啟動 | `main.py`、`config.py`、`database.py`、`origin_secret.py`、`security_headers.py`、`token_cleanup.py` | ⭐⭐ |
| 2 | 資料表長怎樣 | `models.py`、`migrations/` | ⭐⭐ |
| 3 | 門口檢查：請求格式 | `schemas.py` | ⭐⭐ |
| 4 | 工具箱：密碼與 token | `security.py` | ⭐⭐⭐ |
| 5 | 註冊與登入 | `routes/auth.py`（register、login）、`rate_limit.py` | ⭐⭐⭐ |
| 6 | 帶通行證進門 | `dependencies.py`、`routes/users.py` | ⭐⭐⭐ |
| 7 | 續期：refresh 輪替 | `routes/auth.py`（refresh） | ⭐⭐⭐ |
| 8 | 登出與改密碼 | `routes/auth.py`（其餘） | ⭐⭐ |
| 9 | 自動化測試 | `backend/tests/`、`frontend/src/**/*.test.ts(x)` | ⭐ |
| **前端** | | | |
| 10 | 前端怎麼啟動、換頁 | `main.tsx`、`app/router.tsx`、`app/AppLayout.tsx`、`pages/ErrorPage.tsx` | ⭐⭐ |
| 11 | 守門員 | `auth/RequireAuth.tsx`、`auth/GuestOnly.tsx`、`auth/ServerUnreachable.tsx` | ⭐⭐ |
| 12 | 登入狀態放哪 | `auth/authStore.ts`、`auth/authService.ts`、`auth/useAuth.ts`、`auth/useMe.ts` | ⭐⭐⭐ |
| 13 | 跟後端講話 | `api/client.ts`、`api/auth.ts`、`api/queryClient.ts` | ⭐⭐⭐ |
| 14 | 畫面 | `pages/`、`components/`、`schemas/` | ⭐ |
| **總複習** | | | |
| 15 | 前後端串起來走一遍 + 踩過的坑 | — | ⭐⭐⭐ |
| **基礎設施（關卡 21～24）** | | | |
| 16 | 請求的旁路：指標與追蹤 | `metrics.py`、`tracing.py`、`main.py`（log middleware） | ⭐⭐ |
| 17 | 註冊之後：outbox → worker → consumer | `outbox.py`、`routes/auth.py`（register）、`models.py`、`worker.py`、`consumer.py` | ⭐⭐⭐ |
| 18 | 同一個 image 的三種跑法 | `backend/Dockerfile`、`infra/compose.yaml`、`infra/k8s/`、`.github/workflows/infra.yml` | ⭐⭐ |

**時間不夠的話**：先走 0 → 4 → 5 → 6 → 7 → 12 → 13 → 15，這幾站就是 JWT 登入的核心。基礎設施只看 17。

---

## 第 0 站：全景

**讀**：`README.md` 的「專案結構」

### 一句話

一個「**註冊、登入、保持登入、登出**」的完整範例，前端 React、後端 FastAPI、資料庫 PostgreSQL。

### 三個角色

```
瀏覽器（React，port 5173）  ←→  後端（FastAPI，port 8000）  ←→  資料庫（PostgreSQL）
```

### ⭐⭐⭐ 整個專案最核心的觀念：兩張卡

拿**健身房**來比喻：

| | 🎫 Access token（通行證） | 💳 Refresh token（會員卡） |
|---|---|---|
| 用途 | 每次進門給警衛看 | 通行證過期時，拿去櫃台換新的 |
| 有效期 | 短（30 分鐘） | 長（7 天） |
| 放在哪 | 前端**記憶體**（Zustand store），重新整理就消失 | 瀏覽器 **httpOnly cookie**，JS 讀不到 |
| 長怎樣 | JWT（裡面寫著「我是 user 5，幾點到期」，有簽名） | 一串隨機字，資料庫存它的雜湊值 |
| 警衛怎麼檢查 | 看簽名對不對（**驗簽名本身不用查資料庫**）；這個專案另外用主鍵查一列 user，對版本號（第 6 站） | 櫃台**要查資料庫**（token 表） |

**為什麼要兩張？**
- 只有一張長效卡：被偷了，小偷可以用很久
- 只有一張短效卡：使用者每 30 分鐘就要重新登入一次
- 兩張搭配：通行證被偷頂多能用 30 分鐘；會員卡放在 JS 讀不到的地方，比較難偷

### 自我檢查

- [ ] 重新整理網頁後，access token 還在嗎？那為什麼還是登入狀態？
- [ ] 驗 access token 的簽名需要查資料庫嗎？這帶來什麼好處和壞處？這個專案為什麼還是多查了一列 user（提示：第 6 站的 `ver`）？

---

# 後端

## 第 1 站：後端怎麼啟動

**讀**：`main.py` → `config.py` → `database.py`

### 一句話

`uvicorn main:app` 執行 `main.py` → 讀設定 → 準備好資料庫連線 → 掛上所有 API。

### 比喻

開店前的準備：看營業手冊（config）、接好水管（database）、掛上各櫃台的招牌（router）。

### 重點

**⭐⭐ `config.py`：所有設定集中在一個地方**（詳見 LEARNING.md 關卡 2）
- `.env` 裡的值都是字串，`Settings` 會自動轉成正確型別（`int`、`bool`）
- **沒有預設值的欄位就是必填**（`database_url`、`jwt_secret`），沒填的話後端**直接起不來**
  - 這叫 **fail fast**：寧可啟動就失敗，也不要等到有人登入時才爆 500
- 其他檔案都用 `from config import settings` 拿設定
- 【2026-12】`ENVIRONMENT`：沒設就當成 `production`（預設站在安全的那一邊）。`_check_production` 在正式環境擋兩種設定，啟動時就拒絕：`COOKIE_SECURE=false`、`TRUSTED_PROXY_HOPS` 沒設。本機、CI 的 `.env` 要寫 `ENVIRONMENT=development`

**⭐ `main.py`**
- `CORSMiddleware`：只有「除錯時直接打後端網址」才用得到（`VITE_API_URL` 的逃生口）。平常本機走 Vite 代理、正式走 Vercel 轉發，前後端同站，不需要 CORS（關卡 10；`LEARNING.md` 關卡 19 觀念 4）
- `include_router`：把 `routes/auth.py`、`routes/users.py` 的 API 掛上來
- 【關卡 22】`setup_metrics(app)`、`setup_tracing(app)`：指標與追蹤，兩個開關預設關（第 16 站）
- 【關卡 24】`lifespan`：`OUTBOX_WORKER=inline` 時在同一個程序開一個背景 task 跑 outbox worker（第 17 站）
- 【2026-12】`lifespan` 也開一個背景 task 定期清過期的 refresh token（`token_cleanup.py`：啟動時清一次，之後每 6 小時）
- **一個請求經過的層（middleware），由外到內**：後加的在外層
  1. `OriginSecretMiddleware`（`origin_secret.py`，【2026-12 C5】，最後加、在最外層）：設了 `ORIGIN_SECRET` 時，沒帶對 Vercel 轉發時加的秘密標頭就回 403；`/api/ping`、`/api/health` 例外（健康檢查直接打 Render）
  2. `record_metrics`（指標）
  3. `log_requests`：每個請求一行 log、`X-Request-ID`、`Cache-Control: no-store`，`/api/` 底下的回應加上安全標頭（`security_headers.py`）
  4. `CORSMiddleware`
  5. 路由（`routes/`）
- 安全標頭為什麼在後端加：C5 之後 `/api` 由 Vercel 的 `routes` 轉發，`vercel.json` 的 `headers` 不會套到 `/api` 的回應上。500（`unhandled_error`）和 C5 的 403 不經過 `log_requests`，各自加

**⭐ `database.py`**
- `engine`：資料庫連線池，整個程式共用一個
- `get_session()`：每個請求借一條連線，用完自動還（`async with`）

### 自我檢查

- [ ] `.env` 少填 `JWT_SECRET` 會發生什麼事？什麼時候發生？
- [ ] 前端網址改成 `localhost:3000`，要改哪個設定？

---

## 第 2 站：資料表長怎樣

**讀**：`models.py` → `migrations/versions/`（`0001` 起九個檔，照順序）

### 一句話

`models.py` 定義四張表（登入的 `user`、`refreshtoken`，加關卡 24 的 `outboxevent`、`processedevent`），**Alembic** 負責把定義變成資料庫裡真正的表。

### 登入的兩張表（另外兩張見第 17 站）

```
user                              refreshtoken
├── id                            ├── id
├── email（不能重複）              ├── token_hash   ← 只存雜湊，不存原文
├── hashed_password ← 不存明碼     ├── user_id      → 指向 user.id
├── created_at                    ├── revoked      ← 用過了沒
├── last_login_at（關卡 5 加的）   ├── expires_at
└── token_version（2026-12）       ├── created_at
    ← 登出所有裝置、改密碼時 +1    └── family_id（2026-12）← 同一次登入換出來的票共用一個
```

一個 user 可以有好幾張 refresh token：每次登入開一組（一個 `family_id`），之後每次 refresh 換出來的新票都屬於同一組。

### 重點

**⭐⭐ Alembic（詳見 LEARNING.md 關卡 5）**
- 比喻：資料庫的「**改裝紀錄本**」。每一頁（遷移檔）寫一次改裝內容，照順序施工
- 為什麼需要它：舊做法 `create_all` **只會建新表，不會改已存在的表**（關卡 1 就因此出過 500）
- 改資料表的固定流程：
  1. 改 `models.py`
  2. `uv run alembic revision --autogenerate --rev-id 0010 -m "說明"`：產生遷移檔（編號接在 `versions/` 現有最大的之後，現在是 `0009`；固定四位數）
  3. **打開遷移檔檢查**（autogenerate 不一定完全正確）
  4. `alembic upgrade head`：套用到資料庫
- `0003` 加 nickname、`0004` 刪掉 nickname：這是你自己練習的紀錄，示範「改錯了就再寫一個遷移改回來」，**不要去改已經套用過的遷移檔**

### 自我檢查

- [ ] 為什麼存 `hashed_password` 和 `token_hash`，而不是原文？
- [ ] 同事 `git pull` 後看到新的遷移檔，他要執行什麼指令？

---

## 第 3 站：門口檢查：請求格式

**讀**：`schemas.py`

### 一句話

規定「前端送來的資料長什麼樣子」和「後端回傳什麼」，格式不對**還沒進到你的程式就被擋掉**（422）。

### 比喻

櫃台的**申請表格**：欄位沒填、格式錯，櫃台直接退件，不會送進辦公室。

### 重點

**⭐⭐ 密碼規則（詳見 LEARNING.md 關卡 0）**
- 8～72 個**可列印 ASCII 字元**（英文、數字、空白、符號）
- 為什麼是 72：bcrypt 最多處理 72 bytes。中文一個字 3 bytes，會超過然後爆 500，這就是關卡 0 修的 bug
- `@field_validator("password")` + `@classmethod`：「這個函式負責檢查 password 欄位」，`raise ValueError` 就會變成 422

**⭐⭐ 同一份資料，不同表格**

| Schema | 用在哪 | 密碼要套規則嗎 |
|---|---|---|
| `UserCreate` | 註冊 | ✅ 要 |
| `UserLogin` | 登入 | ❌ 不用（規則改了的話，舊使用者會登不進來） |
| `ChangePasswordRequest` | 改密碼 | 舊密碼不用、新密碼要 |
| `UserRead` | 回傳使用者資料 | — （**刻意沒有** `hashed_password`） |

### 自我檢查

- [ ] 為什麼登入時不檢查密碼規則？
- [ ] 前端 `schemas/auth.ts` 也有一份規則，為什麼後端還要再檢查一次？

---

## 第 4 站：工具箱：密碼與 token

**讀**：`security.py`（全部都是小函式，不碰資料庫）

### 一句話

所有「加密、簽名、產生隨機字」的工具都在這裡。

### 重點

| 函式 | 做什麼 | 比喻 |
|---|---|---|
| `hash_password` / `verify_password` | bcrypt 雜湊、比對密碼 | 把密碼打成果汁：打得出來，倒不回去 |
| `create_access_token` | 簽一張 JWT：`{"sub": "5", "iat": 簽發時間, "exp": 到期時間, "iss": 誰簽的, "aud": 給誰用, "ver": 版本號}` | 開通行證，蓋上**只有後端有的印章**（`JWT_SECRET`） |
| `decode_access_token` | 驗簽名、驗過期、驗 `iss` 和 `aud` | 警衛看印章是不是真的、過期了沒 |
| `create_refresh_token` | 產生 32 bytes 隨機字串 | 做一張會員卡 |
| `hash_token` | SHA-256 雜湊 | 資料庫只存會員卡的「指紋」 |

**⭐⭐⭐ JWT 的兩個特性**（詳見 LEARNING.md 關卡 1 補充觀念）
1. **內容任何人都看得到**（只是 base64，不是加密），所以裡面不能放密碼等機密
2. **但沒人能偽造**：改了內容，簽名就對不上。沒有 `JWT_SECRET` 簽不出合法的 token

**⭐ 為什麼密碼用 bcrypt，token 用 SHA-256？**
- 密碼是人想的，可能很好猜 → 要用**很慢**的 bcrypt，讓暴力猜測變得很貴
- token 是 32 bytes 隨機字，根本猜不到 → 快速的 SHA-256 就夠

### 自我檢查

- [ ] 把 JWT 貼到 jwt.io 能看到什麼？能改掉裡面的 user id 嗎？
- [ ] `JWT_SECRET` 外洩會怎樣？

---

## 第 5 站：註冊與登入

**讀**：`routes/auth.py` 的 `register`、`login`，以及上面的 `set_refresh_cookie`、`issue_refresh_token`

### 註冊流程

```
收到 email + 密碼（已經過 UserCreate 檢查；同一個 IP 每分鐘最多 10 次，超過 429）
→ 查 email 有沒有人用過（有 → 400）
→ 【關卡 24】設了 MAX_USERS、帳號數已經到上限 → 503（在雜湊密碼之前擋，不浪費 bcrypt 的時間）
→ 密碼雜湊後存進 user 表（先 flush 拿 id）
→ 【關卡 24】同一個交易再寫一筆 outbox 事件「有人註冊了」，commit 後叫醒 worker（第 17 站）
   （兩個人同時用同一個 email 註冊：第一步都查不到，晚到的那個 `flush`（INSERT）撞到 email 的唯一限制、丟 `IntegrityError` → 一樣回 400）
→ 回傳 UserRead（201）
```

### ⭐⭐⭐ 登入流程

```
收到 email + 密碼（同一個 IP 每分鐘最多 10 次，超過 429）
→ 【2026-12】這個 email 先佔一個「失敗」名額（rate_limit.py 的 reserve_login_attempt）：
   15 分鐘內失敗 10 次就 429，被擋的期間密碼對也一樣擋
→ 找 user、比對密碼（錯 → 401，訊息故意不說是哪個錯；email 不存在也照樣跑一次 bcrypt，回應時間一樣）
→ 成功：清掉這個 email 的失敗紀錄
→ 【2026-12】鎖住這個 user 的那一列（lock_user），讀出 token_version；
   比對密碼的這段時間剛好有人改了密碼或登出所有裝置 → 401
→ 簽 access token（裡面帶 ver = token_version）
→ 更新 last_login_at、順便清掉這個人過期的 refresh token
→ 產生 refresh token（新的一組 family_id）：DB 存雜湊，原文放進 cookie
→ commit
→ 回傳 { access_token }（cookie 在 response header 的 Set-Cookie 裡）
```

### 重點

**⭐⭐⭐ refresh token 的 cookie 設定**（`set_refresh_cookie`）

| 參數 | 意思 |
|---|---|
| `httponly=True` | JS 讀不到 → 網站被注入惡意 JS 也偷不走 |
| `samesite="lax"` | 別的網站發起的請求不帶這個 cookie → 防 CSRF |
| `secure` | 只在 HTTPS 傳送。本機是 http 所以設 False，正式環境要 True |
| `path="/api/auth"` | 只有呼叫 `/api/auth/*` 時才帶上，其他 API 不會帶（關卡 10 起所有 API 都在 `/api` 底下） |

**⭐ session 的用法**：`session.add()` 只是「排進待辦」，`await session.commit()` 才真正寫進資料庫。

### 自我檢查

- [ ] 為什麼登入失敗時不告訴使用者「email 不存在」或「密碼錯誤」？
- [ ] access token 放在 response body，refresh token 放在 cookie，為什麼分開放？

---

## 第 6 站：帶通行證進門

**讀**：`dependencies.py` → `routes/users.py`

### 一句話

`get_current_user` 是**警衛**：任何 API 只要寫 `Depends(get_current_user)`，就必須帶有效的 access token 才進得去。

### 流程

```
請求 header：Authorization: Bearer eyJhbGc...
→ HTTPBearer 取出 token（沒帶 → 401）
→ decode_access_token 驗簽名、驗過期（失敗 → 401）
→ 用 payload["sub"] 去 DB 找 user（找不到 → 401）
→ payload["ver"] 和 user.token_version 不一樣（登出所有裝置、改密碼之前發的）→ 401
→ 把 user 交給 API 函式
```

### 重點

**⭐⭐⭐ `Depends`（依賴注入）**
- 比喻：API 函式說「我需要一個已登入的 user」，FastAPI 就**先幫你跑警衛**，通過了才把 user 交給你
- `/api/me` 只有 `return current_user` 一行，因為檢查都在警衛那邊做完了
- 以後新增「要登入才能用」的 API，參數加上 `current_user: User = Depends(get_current_user)` 就好

**⭐⭐ 401 是前端的暗號**：前端看到 401，就會以為「通行證過期了」而去換新的。所以「目前密碼打錯」這種情況要回 **400** 而不是 401（見第 8 站）。

### 自我檢查

- [ ] 要新增一個 `GET /my-orders`，怎麼讓它只有登入的人能用？
- [ ] 被刪掉的使用者拿著還沒過期的 token 來，會發生什麼事？

---

## 第 7 站：續期：refresh 輪替

**讀**：`routes/auth.py` 的 `refresh`（**整個專案最值得慢慢讀的一個函式**）

### 一句話

拿會員卡換新通行證。**每換一次，會員卡也換一張新的，舊的作廢**（輪替）。

### ⭐⭐⭐ 流程

```
cookie 裡的 refresh token
→ 雜湊後查出票是誰的，先鎖住這個人（lock_token_owner → lock_user）
→ 再查這張票，並鎖住這一列（with_for_update）
→ 找不到 → 401
→ 已經 revoked（用過了）→ 🚨 可能被偷了！刪掉這次登入換出來的所有 refresh token（同一個 family_id）→ 401
→ 過期 → 刪掉 → 401
→ 舊的標記 revoked、發新的 refresh token（沿用同一個 family_id，放進 cookie）
→ 簽新的 access token 回傳
```

### 重點

**⭐⭐⭐ 重複使用偵測（reuse detection）**（詳見 LEARNING.md 關卡 1）
- 正常使用者手上只會有**最新的**那張會員卡
- 如果有人拿**已經換過的舊卡**來，代表這張卡至少有兩個人拿著，其中一個是小偷
- 分不出誰是小偷，所以那次登入換出來的票**全部作廢**（同一個 `family_id`），那台裝置要重新登入；別台裝置是別次登入，不受影響（2026-12 以前是所有裝置一起登出；RFC 9700 第 4.14 節的做法也是撤銷「那次授權」）
- 這就是為什麼用過的 token 標記 `revoked`，而不是直接刪掉：要留著才認得出「這張用過了」

**⭐⭐ `with_for_update()`**：同一張卡同時來兩個請求時，第二個要等第一個做完才能讀。不然兩個都會換成功。2026-12 起前面先鎖了使用者（下一點），同一張卡的兩個請求在那裡就已經排隊；這一層留著當第二道保險。

**⭐⭐ 先鎖使用者（`lock_user`，2026-12 加的）**：`with_for_update()` 只鎖「這一張」。換票換到一半（新票寫進去了、還沒 commit）時，另一個請求來撤銷（重複使用偵測、登出所有裝置、改密碼），它的 DELETE 等到鎖之後**看不到那張新票**（Postgres 預設的隔離等級下，一句 SQL 只看得到它開始時已經 commit 的資料），新票就漏掉了，攻擊者一直換票就有機會躲過偵測。所以會改 refresh token 的操作都先鎖使用者那一列，同一個人的操作排隊、一次一個。

**⭐⭐ `MissingGreenlet` 的坑**
- `commit()` 之後，物件的屬性會「過期」，再讀會觸發重新查詢資料庫，在 async 裡會直接報錯（500）
- 解法：**commit 之前**先把要用的值存到變數（`user_id = rt.user_id`）

**⭐ 重複使用偵測那段要在 `raise` 之前 `commit`**：`raise` 之後的程式碼不會執行，刪除就不會生效。

### 自我檢查

- [ ] 小偷偷到一張 refresh token，在使用者之前先用掉了，接下來會發生什麼？
- [ ] 為什麼 `user_id = rt.user_id` 要寫在 `commit()` 前面？

---

## 第 8 站：登出與改密碼

**讀**：`routes/auth.py` 的 `logout`、`logout_all`、`change_password`，以及 `revoke_all_refresh_tokens`

### 比較

| API | 要帶 access token 嗎 | 做什麼 | 影響範圍 |
|---|---|---|---|
| `POST /api/auth/logout` | ❌ 靠 cookie | 刪掉這次登入換出來的整組 refresh token（同一個 `family_id`；2026-12 以前只刪送來的這張）、清 cookie | 這台裝置 |
| `POST /api/auth/logout-all` | ✅ | 刪掉這個人**所有** refresh token | 所有裝置 |
| `POST /api/auth/change-password` | ✅ | 改密碼 → 刪掉所有 refresh token → **幫這台發一張新的** | 其他裝置登出，這台保持登入 |

### 重點

**⭐⭐⭐ 原本的限制，2026-12 補上了**（LEARNING.md 關卡 3 寫的是補之前的情況）
- 原本「登出所有裝置」之後，其他裝置手上的 **access token 還能用到過期**（最多 30 分鐘）：警衛只看印章，沒辦法提前作廢
- 現在每個會員有一個**版本號**（`user.token_version`），印在通行證上（`ver`）。登出所有裝置、改密碼時版本號加一，舊通行證下一個請求就 401
- 不用黑名單表：警衛本來就要用 `sub` 去名冊找這個人，順便對一下版本號，沒有多一次查詢
- 單一裝置登出不加版本號：只是丟掉這台的會員卡，其他裝置照常

**⭐⭐ 改密碼打錯舊密碼回 400，不是 401**：回 401 的話，前端會以為通行證過期而跑去 refresh（第 6 站的暗號）。

### 自我檢查

- [ ] 手機遺失，按了「登出所有裝置」，撿到手機的人還能用多久？
- [ ] 為什麼 `logout` 不需要 access token？

---

## 第 9 站：自動化測試

**讀**：`tests/conftest.py` → `tests/helpers.py` → `tests/test_auth.py` 挑幾個測試看

### 一句話

把「手動點點看」寫成程式，`uv run pytest` 一次跑完所有情境（數量以輸出為準：2026-12-08 是後端 190 個、前端 62 個），改了程式馬上知道有沒有改壞。

### 重點

**⭐⭐ 安全第一**：測試會**清空資料表**，所以一定要用另一個資料庫（`TEST_DATABASE_URL`）。`conftest.py` 開頭會檢查，兩個一樣就拒絕執行。

**⭐ `conftest.py` 做的三件事**（詳見 LEARNING.md 關卡 4）
1. 每個測試前清空資料（`clean_database`，`autouse=True` 自動套用）
2. 把 API 的資料庫換成測試資料庫（`dependency_overrides`）
3. 提供 `client`：一個假的瀏覽器，會自動存 cookie

**⭐ 讀一個測試**：準備（註冊）→ 動作（登入）→ 檢查（`assert` 狀態碼、cookie、資料筆數）

**前端也有了**（關卡 16）：`frontend/src/**/*.test.ts(x)`，用 Vitest 跑、MSW 當假後端。`client.test.ts` 測攔截器（401 換證、single-flight、`_retry`），`refresh.test.ts` 測跨分頁的鎖和「只有 401 才登出」，`RequireAuth.test.tsx`、`GuestOnly.test.tsx` 測守門員的四種狀態（含 2026-12 加的「連不上伺服器」），`auth.test.ts` 測註冊、登入、登出的逾時，`LoginForm.test.tsx` 等測表單。`npm test` 兩秒跑完。

### 自我檢查

- [ ] 怎麼只跑名字裡有 refresh 的測試？（`uv run pytest -k refresh`）
- [ ] `make_client` 和 `client` 差在哪？什麼測試需要它？

---

# 前端

## 第 10 站：前端怎麼啟動、換頁

**讀**：`main.tsx` → `app/router.tsx` → `app/AppLayout.tsx`

### 一句話

`main.tsx` 先檢查登入狀態，再依照網址顯示對應頁面。

### 重點

**⭐⭐ `main.tsx`**
- `initializeAuth()`：網頁一打開就拿會員卡試著換通行證（第 12 站）
- 不等它做完就先畫畫面（顯示「載入中」），檢查完畫面自動更新
- `<QueryClientProvider>`：包住整個 App，底下所有元件共用一份「後端資料的快取」（第 12、13 站）；右下角的小圖示是它的 Devtools

**⭐⭐ `router.tsx`：路由是一棵樹**（詳見 LEARNING.md 關卡 7）

```
AppLayout（導覽列）                       ← errorElement：AppLayout 自己出錯，整頁換成 ErrorPage
└── （沒有網址的一層）                    ← errorElement：頁面出錯，只換掉頁面那塊，導覽列還在
    ├── GuestOnly（只給未登入的人）
    │   ├── /login
    │   └── /register
    ├── RequireAuth（要登入）
    │   ├── /
    │   └── /settings
    └── *（找不到頁面）
```

- 外層的 `element` 會**包住**裡面的頁面
- `<Outlet />` = 「子頁面放這裡」的空位
- 【2026-12】`errorElement`：元件丟出錯誤時，換成 `pages/ErrorPage.tsx`（「這一頁出了問題」），不會整個畫面變白。放兩層的理由見上面的註解和 `router.tsx` 開頭

**⭐ `AppLayout.tsx`**：每一頁共用的導覽列，依登入狀態顯示不同連結。`NavLink` 會知道自己是不是目前的頁面（用來加粗）。

### 自我檢查

- [ ] 要新增一個「要登入才能看」的 `/orders` 頁，要改哪裡？
- [ ] 打開網頁的瞬間，畫面為什麼會先閃一下「載入中」？

---

## 第 11 站：守門員

**讀**：`auth/RequireAuth.tsx` → `auth/GuestOnly.tsx` → `auth/ServerUnreachable.tsx`

### 一句話

兩個守門員，一個擋「沒登入的人」，一個擋「已登入的人」。

| 狀態 | RequireAuth（首頁、設定） | GuestOnly（登入、註冊） |
|---|---|---|
| loading | 載入中 | 載入中 |
| unreachable（2026-12）：開頁時連不上後端 | 「連不上伺服器」＋重試按鈕 | 「連不上伺服器」＋重試按鈕 |
| 未登入 | 導到 `/login`，**記住原本想去哪** | 顯示頁面 |
| 已登入 | 顯示頁面 | 導回原本想去的頁面（或首頁） |

### 重點

**⭐⭐ 登入成功後是誰負責跳轉？** 不是 `LoginForm`，是 **GuestOnly**：
登入 → store 有 token → 狀態變成「已登入」→ GuestOnly 重新渲染，發現已登入 → 自動導走。
**登出也一樣**：狀態變成「未登入」→ RequireAuth 自動導到 `/login`。

這就是「**狀態驅動畫面**」：程式只負責改狀態，畫面自己跟著變。

**⭐ `<Navigate replace state={...}>`**
- `replace`：取代這筆瀏覽紀錄，按「上一頁」不會又回到進不去的頁面
- `state`：附帶資料給下一頁（這裡記住原本想去的路徑）

**⭐⭐ 為什麼多了 unreachable（2026-12）**：開頁時拿會員卡換通行證，遇到網路斷線、5xx（例如 Render 冷啟動）、逾時，**不知道到底有沒有登入**，票可能還是好的。原本這時當成沒登入、顯示登入頁，登入過的人以為被登出了。現在兩個守門員都顯示 `ServerUnreachable`，按「重試」再跑一次 `initializeAuth()`；不知道有沒有登入時，不決定要導去哪。

**⭐ 前端守門員只是使用體驗**：真正的保護在後端的 `get_current_user`。前端的檢查可以被繞過，後端的不行。

### 自我檢查

- [ ] 沒登入時直接打開 `/settings`，登入後會到哪一頁？為什麼？

---

## 第 12 站：登入狀態放哪

**讀**：`auth/authStore.ts` → `auth/authService.ts` → `auth/useAuth.ts` → `auth/useMe.ts`

### 一句話

**公布欄**（store）記前端自己的狀態、**辦事員**（service）去後端辦事、**服務窗口**（useAuth）給畫面用；**使用者資料**另外放在快取裡（useMe）。

| 檔案 | 比喻 | 內容 |
|---|---|---|
| `authStore.ts` | 📋 公布欄 | accessToken、notice、initialized、initFailed（**前端自己的狀態**） |
| `authService.ts` | 🧑‍💼 辦事員 | initializeAuth、login、logout、logoutAll、changePassword |
| `useAuth.ts` | 🪟 服務窗口 | 元件用 `const { status, login } = useAuth()` |
| `useMe.ts` | 🗂️ 資料櫃的一格 | 元件用 `const { data: me, refetch } = useMe()`（**後端資料的副本**，由 TanStack Query 管） |

### 重點

**⭐⭐⭐ Zustand 的兩種看法**（詳見 LEARNING.md 關卡 8）

| 誰 | 怎麼寫 | 特性 |
|---|---|---|
| 畫面（元件） | `useAuthStore((s) => s.accessToken)`、`useAuthStore(selectStatus)` | 盯著看，**一變就自動重新渲染** |
| 非畫面（axios、service） | `useAuthStore.getState()` | 瞄一眼當下的值 |

axios 不是元件，以前用 React Context 拿不到 token，Zustand 兩邊都能用。

**⭐⭐ 狀態用「算」的，不另外存**（`selectStatus`）
- 還沒初始化 → loading（初始化失敗 `initFailed` → unreachable，2026-12）；有 token → 已登入；沒 token → 未登入
- 這樣不可能出現「token 清掉了，狀態卻還是已登入」的矛盾

**⭐⭐ 每個辦事員函式都是同一個模式**：呼叫 API → 把結果寫上公布欄。畫面不用知道細節。

**⭐⭐ 兩種狀態，兩個工具**（詳見 LEARNING.md 關卡 12）
- token、initialized、initFailed、notice 是**前端自己的**狀態 → Zustand
- user 是**後端資料的副本**，會過期、要重抓、要顯示載入中 → TanStack Query（`useMe.ts`）
- `useMe` 只在 `status === "authenticated"` 時抓；登入成功後**不用**手動呼叫 `getMe()`，它看到狀態變了會自己去抓

**⭐ `useAuth` 的好處**：關卡 8 把底層從 Context 換成 Zustand，但 `useAuth()` 的用法沒變，**所有元件一行都不用改**。

### 自我檢查

- [ ] 為什麼 access token 放在 store（記憶體）而不是 localStorage？
- [ ] `clearSession` 被呼叫後，畫面會發生哪些連鎖反應？（提示：包含 `queryClient.ts` 裡的那段 `subscribe`）
- [ ] 如果練習專案多了「待辦清單」，它該放 Zustand 還是 TanStack Query？為什麼？

---

## 第 13 站：跟後端講話

**讀**：`api/client.ts` → `api/auth.ts` → `api/queryClient.ts`

### 一句話

所有請求都經過 axios。需要登入的請求有**攔截器**：自動貼通行證，被退回（401）就自動換證重寄。抓回來的**後端資料**放進 TanStack Query 的快取。

### ⭐⭐⭐ 兩個 axios 實例

| | `publicApi` | `api` |
|---|---|---|
| 攔截器 | 沒有 | 有 |
| 用在 | 註冊、登入、refresh、登出 | `/api/me`、logout-all、change-password |

**登入一定要用 `publicApi`**：密碼錯也是 401，走 `api` 的話會被誤當成「通行證過期」而去 refresh。

### ⭐⭐⭐ 攔截器

```
請求攔截器：送出前 → 從 store 拿 token → 貼上 Authorization: Bearer xxx

回應攔截器：收到 401
  → 已經重寄過（_retry）？ → 放棄
  → 蓋上 _retry 章
  → refreshAccessToken() 換新通行證（同分頁共用一個進行中的換票；跨分頁用 navigator.locks 排隊）
      → 換到了：寫進 store、貼新 token、重寄原本的請求
      → refresh 回 401：clearSession("登入已過期，請重新登入")
      → 網路斷線、5xx、逾時：不登出，把錯誤交給呼叫端顯示（票可能還是好的，例如 Render 冷啟動）
```

**⭐⭐ 逾時（2026-12）**：原本都沒有，連線卡住就永遠停在「載入中」或「登入中...」。
- refresh 請求 130 秒（`REFRESH_TIMEOUT_MS`）：不能短。伺服器可能已經換了票、回應還在路上，這時放棄，下次拿舊票去換會被當成重複使用。正式環境裡 Vercel 120 秒會先回 502，這個逾時只在連線本身卡住時用到
- 排隊等鎖 160 秒（`LOCK_WAIT_TIMEOUT_MS`）：要比 refresh 久，前一個分頁可能正在合法地等一個很慢的 refresh
- 註冊、登入、登出（`api/auth.ts`）也用 130 秒（`AUTH_REQUEST_TIMEOUT_MS`）
- 逾時的錯誤訊息由 `getErrorMessage` 換成中文「伺服器太久沒有回應，請稍後再試一次」

### 重點

**⭐⭐⭐ single-flight（`refreshPromise`）**（詳見 LEARNING.md 關卡 1、6）
- 三個請求同時 401，**只送一次** refresh，其他兩個等同一個結果
- 為什麼一定要：refresh 會**輪替**。如果送三次，第二次拿的是已經作廢的舊卡 → 觸發**重複使用偵測** → 那次登入整組作廢、被登出！
- 兩個分頁也會這樣，而 `refreshPromise` 每個分頁各一份。所以送出前先拿 `navigator.locks` 的鎖（同一個網站所有分頁共用），排在後面的分頁拿到鎖時，前一個的新卡已經存進 cookie（2026-12 加的）
- 這是前端（single-flight）和後端（輪替 + 重複使用偵測）**必須搭配**的地方

**⭐ `getErrorMessage`**：把後端的 `detail`（字串或 422 的陣列）整理成人看得懂的文字。

**⭐ `api/auth.ts`**：一個後端 API 對應一個函式，型別 `User` 對應後端的 `UserRead`。

**⭐⭐ `api/queryClient.ts`**：快取本體。`staleTime` 決定資料多久算過期；最後那段**訂閱 store**，token 一消失就清掉整個快取，換帳號時才不會看到上一個人的資料。TanStack Query **不管 HTTP**，它只負責「什麼時候呼叫 `getMe()`、結果存哪、誰要重新渲染」；401 換證還是攔截器的事。

### 自我檢查

- [ ] 拿掉 `_retry` 會發生什麼事？
- [ ] 拿掉 single-flight（鎖留著），同時發三個請求剛好都 401，結果會怎樣？鎖也拿掉呢？

---

## 第 14 站：畫面

**讀**：`pages/` 挑一個、`components/LoginForm.tsx`、`schemas/auth.ts`

### 一句話

`pages/` 是「一個網址一個頁面」，`components/` 是頁面裡可以重複使用的零件。

### 重點

- **⭐ 表單的固定寫法**（`LoginForm`，詳見 LEARNING.md 關卡 14）：
  - `useForm({ resolver: zodResolver(schema), mode: "onTouched" })`：規則交給 Zod，欄位狀態交給 React Hook Form；離開欄位才第一次驗，之後邊打邊更新
  - `<TextField label="Email" error={errors.email?.message} {...register("email")} />`：把欄位接上表單；`TextField` 幫你接好 label 和錯誤訊息（`aria-describedby`）
  - `<form onSubmit={handleSubmit(onSubmit)}>`：驗證全過才呼叫 `onSubmit`，按 Enter 也能送出
  - `onSubmit` 裡 `try` 呼叫 `useAuth` 的函式，`catch` 把 `getErrorMessage(error)` 放進元件自己的 `useState`（不進表單狀態，理由見 LEARNING.md 關卡 15）
  - 按鈕 `disabled={isSubmitting}`：只在送出中擋連點。不用「沒填好就灰掉」（2026-12 改的）：灰掉的按鈕鍵盤跳不到、螢幕閱讀器說不出為什麼；按下去才驗證，錯的欄位標紅、游標跳過去
- **⭐ 註冊完帶 email 到登入頁**：`navigate("/login", { state: { registeredEmail } })`，登入頁用 `useLocation().state` 讀出來
- **⭐ `schemas/auth.ts`**：Zod schema，跟後端 `schemas.py` 一樣的規則，只為了**即時提示**，真正把關的是後端。`z.infer` 同時產生型別
- `UserPanel` 顯示 token 前 40 字是**學習用**，正式專案要拿掉
- **⭐ `components/ui.tsx`**：`TextField`（label + 輸入框 + 提示或錯誤，2026-12 加的）、`TextInput`、`Button`、`Hint`、`Alert` 五個共用元件，Tailwind 的 class 集中在這裡（詳見 LEARNING.md 關卡 15）

### 自我檢查

- [ ] 想在登入表單加一個「記住我」的勾選框，要改哪些檔案？（提示：前端、schema、cookie 的 max_age）

---

# 總複習

## 第 15 站：前後端串起來走一遍

一邊看這張表，一邊在瀏覽器實際操作、看 Network 分頁。

### 情境 A：第一次登入

| # | 前端 | 後端 | 資料庫 |
|---|---|---|---|
| 1 | `LoginForm` → `authService.login` → `publicApi.post("/auth/login")`（baseURL 是 `/api`，所以實際送到 `/api/auth/login`） | | |
| 1.5 | 正式環境：Vercel 的 `routes` 轉發到 Render，順便加上秘密標頭 `x-origin-secret`（C5，第 1 站） | `OriginSecretMiddleware` 比對秘密標頭 | |
| 2 | | `UserLogin` 檢查格式 → 這個 email 佔一個失敗名額（滿了 429）→ 比對密碼 → 鎖住 user、對版本號 → 簽 access token | 查 user、鎖 user 那一列 |
| 3 | | 產生 refresh token（新的一組 `family_id`），`Set-Cookie` | 新增 refreshtoken（雜湊） |
| 4 | 把 access token 寫進 store → 狀態變「已登入」→ GuestOnly 導到首頁 | | |
| 5 | `useMe` 看到已登入 → `api.get("/me")`（攔截器自動貼 token）→ 存進 query 快取 → 畫面顯示 email | `get_current_user` 驗 JWT | 查 user |

### 情境 B：重新整理網頁

| # | 前端 | 後端 |
|---|---|---|
| 1 | 記憶體清空，store 回到初始值（loading） | |
| 2 | `initializeAuth` → `refreshAccessToken()`（瀏覽器自動帶 cookie） | `refresh`：輪替，回傳新 access token + 新 cookie |
| 3 | 寫進 store → 狀態變「已登入」→ `useMe` 自動 `getMe()` | |

### 情境 C：30 分鐘後點「重新取得我的資料」

| # | 前端 | 後端 |
|---|---|---|
| 1 | `refetch()` → `getMe()` → `api.get("/me")`，帶著過期的 token | `get_current_user` → 401 |
| 2 | 回應攔截器：蓋 `_retry` 章 → refresh | 輪替，回傳新 token |
| 3 | 寫進 store → 重寄 `/api/me` | 200 |
| 4 | query 只看到「`getMe()` 成功了」→ 更新快取 → 「上次更新」時間變了，使用者沒感覺到中間換過證 | |

### 情境 D：7 天後回來

cookie 的 `max_age` 也是 7 天，瀏覽器已經把會員卡丟了 → refresh 沒帶 cookie → 後端回 401 `No refresh token` → `initializeAuth` 換不到 → 狀態「未登入」→ RequireAuth 導到 `/login`。（cookie 還在、但資料庫裡的票過期了，會回 401 `Refresh token expired`，結果一樣。）

### 情境 E：refresh token 被偷

小偷先用了那張會員卡（輪替成功）→ 使用者之後拿舊卡來 → 後端發現 `revoked` → 回 401 `Refresh token reused`，**刪掉那次登入換出來的整組票**（同一個 `family_id`）→ 小偷手上的新卡也失效了，這台要重新登入；別台裝置是別次登入，不受影響（2026-12 以前是刪掉這個人全部的票）。小偷手上的 access token 不會被撤銷，最多還能用到過期（30 分鐘）；要立刻作廢它，按「登出所有裝置」或改密碼（第 8 站的版本號）。

### 情境 F：開頁時連不上後端（2026-12）

| # | 前端 | 後端 |
|---|---|---|
| 1 | `initializeAuth` → `refreshAccessToken()` | 冷啟動中、5xx，或網路斷了 |
| 2 | 丟出錯誤（不是 401）→ `setInitFailed(true)` → 狀態 unreachable | |
| 3 | 守門員顯示 `ServerUnreachable`：「連不上伺服器」＋重試 | |
| 4 | 按重試 → 再跑一次 `initializeAuth()`（先回到 loading） | 這次醒了：輪替，回傳新 token |

---

## 第 16 站：請求的旁路：指標與追蹤

**讀**：`metrics.py` → `tracing.py` → `main.py` 的 log middleware（`trace_id` 那三行）

### 一句話

每個請求除了回應，還順手留下三種痕跡：一行 log（關卡 11）、幾個累計的數字（指標）、一棵「走了哪幾站」的樹（追蹤）。後兩個都是開關，預設關，線上 Render 沒開。

### 比喻

店門口的計數器（進來幾個人、平均等多久）和每位客人身上的追蹤器（在哪個櫃台停了多久）。計數器老闆每 5 秒抄一次（Prometheus 來拉），追蹤器的紀錄送到一個集中站（collector）。

### 重點

**⭐⭐ `metrics.py`**（詳見 LEARNING.md 關卡 22）
- middleware 數 `http_requests_total{method, route, status}` 和耗時直方圖 `http_request_duration_seconds`
- `route` 用**路由樣板**（`/api/auth/login`），沒對上的記 `unmatched`：label 的值要有限，不然每個 id 一條時間序列
- `GET /metrics` 刻意不在 `/api` 底下（Vercel 不轉發），而且 `METRICS_ENABLED` 才開；抓 `/metrics` 本身不算進去

**⭐⭐ `tracing.py`**
- `OTEL_EXPORTER_OTLP_ENDPOINT` 沒設就 `return None`，什麼都不掛
- 設了：FastAPI 每個請求一個 span、asyncpg 每句 SQL 一個子 span；span 帶回應的 `X-Request-ID`；`/api/ping`、`/metrics` 不追蹤
- 送去哪由環境變數決定（本機 collector、Grafana Cloud），程式不動

**⭐ `main.py`**：log 的 `extra` 多一個 `trace_id`。從 log 的一行找得到 trace，從 trace 的 request id 找得到 log。

### 自我檢查

- [ ] 為什麼 `route` 不能用 `/todos/123` 這種實際路徑？
- [ ] 線上沒設這兩個變數，請求會變慢嗎？多了什麼程式在跑？
- [ ] 一個 `/api/health` 的 trace 裡會有幾個 SQL 子 span？（看 `main.py` 的 `health`）

---

## 第 17 站：註冊之後：outbox → worker → consumer

**讀**：`routes/auth.py` 的 `register`（`flush` → `enqueue` → `commit` → `wake_worker`）→ `outbox.py`（開頭註解，然後 `enqueue`、`publish_pending`、`run_worker`、`handle_event`、`run_consumer`）→ `models.py` 的 `OutboxEvent`、`ProcessedEvent` → `worker.py`、`consumer.py` → `main.py` 的 `lifespan`

### 一句話

「有人註冊了」這件事和使用者寫進**同一個交易**，之後由 worker 撿出來送到 Kafka（沒有 Kafka 就印到 log），consumer 收到才做事，而且同一筆只做一次。

### 比喻

櫃台辦完入會，不是當場打電話通知各部門（電話不通客人就辦不了），而是在同一本帳上多記一行「待通知」；跑腿的定時來撿待通知的去送；收件部門登記單號，同一張單來兩次只處理一次。

### ⭐⭐⭐ 流程

```
POST /api/auth/register
→ 查 email（有 → 400）；帳號數到 MAX_USERS → 503
→ session.add(user)、flush 拿到 user.id
→ enqueue：同一個 session 再 add 一筆 OutboxEvent（topic=user.registered）
→ commit：使用者和事件一起成功、或一起失敗
→ wake_worker()：按鈴，同一個程序裡的 worker 立刻醒（分開跑的 worker 靠輪詢）

worker（run_worker）
→ 撿 published_at IS NULL 的事件（FOR UPDATE SKIP LOCKED，多個 worker 各撿各的）
→ publisher.send：有 KAFKA_BOOTSTRAP_SERVERS 送 Kafka，沒有就印 log
→ 標 published_at → commit

consumer（run_consumer）
→ 讀 topic → handle_event：INSERT processedevent（主鍵 = 事件 id），撞到 → duplicate、跳過
→ 做事（這裡只記 log）→ commit → 才 commit offset
```

### 重點

**⭐⭐⭐ 為什麼不在請求裡直接送**（詳見 LEARNING.md 關卡 24 觀念 1）：先 commit 再送，送之前當掉事件就丟了；先送再 commit，commit 失敗信已經寄了。outbox 讓「要送」變成資料庫裡的一列，和使用者同生共死。

**⭐⭐ at-least-once + 冪等**：worker 送完才標記，標記前當掉會再送一次；所以 consumer 用 `processedevent` 的主鍵擋第二次。事件 id 用 uuid，貫穿 outbox、Kafka 的 key、processedevent。

**⭐⭐ 同一個 image、三種跑法**：compose 的 `worker`、`consumer` 服務只是換 `command`；線上 Render 免費方案開不了第二個服務，`OUTBOX_WORKER=inline` 讓 `lifespan` 在 web 程序裡開一個背景 task，`LogPublisher` 印到 log。

**⭐ 鈴與輪詢**：`OUTBOX_POLL_SECONDS` 是保底（Render 設 600 秒讓 Neon 能休眠），鈴負責即時。

### 自我檢查

- [ ] `enqueue` 搬到 `commit` 之後會壞在哪一種情況？
- [ ] consumer 收到同一筆兩次，是哪張表擋住了第二次？
- [ ] 線上沒有 Kafka，註冊事件去了哪裡？在哪裡看得到？

---

## 第 18 站：同一個 image 的三種跑法

**讀**：`backend/Dockerfile` → `infra/compose.yaml`（開頭註解、`postgres`、`backend` 兩個服務）→ `infra/k8s/base/deployment.yaml`、`migrate-job.yaml` → `.github/workflows/infra.yml`（每個 job、每個 step 的 `name` 就是一句話）

### 一句話

Dockerfile 做出一個 image；Render、compose、Kubernetes 都跑同一個 image，差別只在「誰先誰後、連哪個資料庫、幾個副本、怎麼換版」這些描述檔。

### 比喻

同一張光碟，放在家裡的播放器（compose）、出租店（Render）、電影院的放映系統（Kubernetes）。光碟不變，變的是機器和規矩。

### 重點

| | Render（線上） | compose（本機） | Kubernetes（kind） |
|---|---|---|---|
| 誰起 | 平台 | `docker compose up` | Deployment 保證 N 個副本 |
| 遷移 | Dockerfile 的 CMD 先跑 | 同左 | 獨立的 Job（多副本不能各跑一次） |
| 資料庫 | Neon | 容器 `postgres`，主機名就是服務名 | CI 用的 Postgres；正式用託管 |
| 副本 | 1 | 1 | 2，`maxUnavailable: 0` |
| 活著／能服務 | `healthCheckPath: /api/ping` | `healthcheck` + `depends_on: service_healthy` | liveness `/api/ping`、readiness `/api/health` |
| 設定 | 環境變數頁 | `environment` | ConfigMap + Secret（真值不進 git） |
| 退版 | Rollback 按鈕 | 換 tag 再 up | `rollout undo` |
| 證明它會動 | 線上 `/api/health` | `infra.yml` 的 `compose`、`e2e` job | `k8s` job |

**⭐⭐ CI 就是證明**：`infra.yml` 五個 job（compose、e2e、observability、k8s、messaging）各證明一塊，只在 PR 跑、依路徑過濾。沒有 Docker 的機器看這些 job 的 log 就等於跑過一遍（`COACHING.md` 關卡 21～24 的 VM 路線）。

**⭐ 零停機是數出來的**：`k8s` job 換版期間在叢集裡每 0.5 秒打一次 Service，80 次全部 200；靠的是 `maxUnavailable: 0`、readiness、`preStop` 三件事。

### 自我檢查

- [ ] 為什麼 Kubernetes 的遷移不能放在 Dockerfile 的 CMD 裡，Render 卻可以？
- [ ] compose 裡後端的 `DATABASE_URL` 主機為什麼是 `postgres` 不是 `localhost`？
- [ ] 換版期間「80 次全部 200」靠哪三個設定？少一個會怎樣？

---

## 踩過的坑（只留已經修掉的）

現在還會遇到的症狀都在 `DEBUGGING.md`（症狀 → 原因 → 修法），這裡不重抄。下面三個是程式已經改掉、新 clone 不會再碰到的，留著當歷史：

| 症狀 | 原因 | 學到什麼 | 關卡 |
|---|---|---|---|
| 中文密碼註冊 500 | bcrypt 只能處理 72 bytes | 輸入要在門口（schema）擋好 | 0 |
| Alembic `UnicodeDecodeError` | Windows 讀 `alembic.ini` 的中文註解 | 設定檔保持 ASCII | 5 |
| `greenlet` 找不到 | SQLAlchemy 2.1 不再自動安裝 | 用 `sqlalchemy[asyncio]` | 8 |

---

## 讀完之後

- 每一站的「自我檢查」都答得出來，就代表你讀懂這個專案了
- 想知道某一關**為什麼**這樣設計 → `LEARNING.md` 對應的關卡
- 要把登入功能**搬到別的專案** → `CHAIN.md` 附錄 A 的搬家清單（`LEARNING.md` 關卡 6 那段是當時的舊版）
- 下一步 → 關卡 0～25 全部完成了。要開練習專案 → `CHAIN.md`；基礎設施想親手跑 → `infra/README.md`、`COACHING.md` 關卡 21～24；整條鏈一頁看完 → `ARCHITECTURE.md`；換一個 AI 工具繼續 → 先讓它讀 `HANDOFF.md`
