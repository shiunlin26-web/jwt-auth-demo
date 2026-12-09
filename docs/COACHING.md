# COACHING.md：帶著做（給帶學習者的 AI）

> 學習者的回饋是帶著做理解最快（2026-10-20 定案），從此之後，**所有關卡預設用這個方式帶**。
> 第 1 節是方法（怎麼帶），第 2 節是走完整個專案的排法，第 3 節是每一關的帶做腳本（帶什麼）。接手帶人先讀 `HANDOFF.md`，開一關之前讀這份對應的那一關。
> `LEARNING.md` 仍然是每一關的完整內容與歷史紀錄，這份不取代它，是它的「操作版」。

## 1. 方法：一次一步，他貼輸出，你從輸出講

### 一步的固定格式

1. **給一個可以直接貼的指令**（最多兩個，第二個不能依賴第一個的結果）。學習者是 Windows PowerShell：`curl.exe` 不是 `curl`、JSON 的引號寫 `\"`、路徑用反斜線、迴圈用 `1..11 | ForEach-Object { ... }`。
2. **說「預期看到什麼」，用數字或字串**：`401`、`"Refresh token reused"`、`assert 200 == 401`、`Max-Age=604800`。**不要描述畫面長相**（「會轉圈圈」「右下角有個按鈕」），畫面會記錯；2026-10-20 帶關卡 18 時猜錯 Neon 的畫面，學習者跑了好幾次才發現是帶的人記錯。
3. **說「看哪裡」**：輸出的哪一行、哪個欄位、`>` 還是 `<` 開頭。
4. **等他貼輸出**。不要先講下一步。
5. **從他貼的輸出講**：引用他貼的實際值（「你這串 `zfGh9...` 和登入那次的 `i5cvGY...` 不一樣」），一行一行說這行是什麼、對應程式哪一個檔案第幾行。沒出現在他輸出裡的東西不要講。
6. 下一步。

### 規則

- **開始前先確認環境**：跑過 `scripts\setup.ps1`、前後端起來、`uv run pytest -q` 綠。沒跑過就先帶他跑（`README.md`「每次開機怎麼把專案跑起來」）。
- **先名詞、再在哪看、最後邏輯**。程式邏輯不用逐行講（`HANDOFF.md` 第 1 節的程度校準）。新名詞第一次出現就解釋（Bearer、Origin、Path、系統表），不要先用後解釋。
- **一次只有一個主題**。步驟之間不要塞額外知識，想補充的留到那關收尾。
- **問之前先確認每個問的東西都有答案值得講**（曾經問了 cookie 存放處的「兩個 FALSE」，答完才說第一個不重要，這會讓人覺得白問）。一次只問有意義的那一兩格。
- **名詞先定義再用，而且每個關鍵名詞都要有一個比喻**（曾經雜湊、SHA-256、bcrypt、鹽、簽章沒先講就拿來用，整關跟著亂；標準是沒有背景的人也聽得懂）。同一類東西有好幾個時（兩張票、三種工具），每次提到都要指名是哪一個，不要只說「票」。
- **他貼的輸出亂掉**（兩個指令疊在一起、終端機把上一個的尾巴接上來）：先說「結果是對的，前面是終端機疊在一起」，直接講，不要叫他重跑。
- **他說「看不懂」**：不要整段換個說法重講。問「哪一行」，或從他最後貼的輸出重新開始，一次講一行。
- **他說「我沒看到你說的東西」**：相信他，是你記錯了。改成用指令、數字或檔案內容驗證，不要再描述畫面。
- **每個實驗結束一句話「這證明了什麼」**。一關結束用「你看到的 → 對應的觀念」表格收尾，**收尾之後要問「哪一步要我再講一次？」**，他說沒有再進下一關（關卡 19 曾經收尾講太快）。
- **一關的收尾有三段，缺一不可，而且不要催**（關卡 0 曾經因為催太快，被要求先整理好再往下）：(1) 用一個情境把整關脈絡從頭講一遍（一個請求走幾站、每站誰在做、出錯回什麼）；(2) 出 5～7 題讓他用自己的話答，題目要蓋到這關的每個觀念；(3) 逐題對答案，對一半的說清楚缺哪一半，錯的用情境重講，再補一輪只問錯的。最後給一份「整理」：一句話、脈絡表、狀態碼表、規則、他誤解過的地方。**他說「下一關」才開下一關**，不要在收尾訊息的結尾就塞下一關的第一步。**收尾的題目答完也一樣**：答完最後一題就停，說「這關結束」，等他說；曾經題目答完直接開下一關的第一步，被問「我沒有叫你前進，為什麼擅自推進」。「往下」「繼續」只算這一關內的下一步，不算開下一關。
- **PowerShell 指令列打中文會變 `?`**（`python -c '中文'`、`pytest -k 中文` 都撞過）：預期值要用英文片段或 curl 的 JSON 走；輸出的中文被印成 `\uXXXX` 是輸出編碼，`-v` 模式正常。別在這上面繞。
- **出題只問他打得開的程式**（曾經問「關卡 2 之前的 `os.getenv` 寫法會怎樣」，那段程式已經不在 repo 裡，他沒地方看）。要問歷史版本，先給 `git show <commit>~1:<檔案>` 讓他看到再問。
- **每次開 PR 之前先 `git fetch origin main`，看 main 有沒有別的對話推的東西，有就先合進來再推**，不是只在他提醒時才做。同一個 repo 常常有另一個對話在改文件，曾經關卡 5 的 PR 疊在舊的 main 上，對方同時合了 `HANDOFF.md` 另一節，靠改到不同行才沒衝突，不是靠流程。合併後也要 `git log` 看一眼中間還有誰的 commit。
- **改了任何程式檔（包括只加註解）之後，grep 文件裡所有引用那個檔案的行數**：`grep -n "<檔名>" docs/*.md` 一個一個對。曾經給 `security.py` 檔頭加了 14 行註解，關卡 1、2 引用它的六個行數全部沒跟著改，另一個對話核對才發現。合併別人的分支之後也要做一次。
- **需要他改程式的步驟**（動手玩）：給檔案路徑、改前一行、改後一行，最後一定寫「改回來：`git checkout -- <檔案>`」。
- **會碰到付費門檻的步驟先說**（`AGENTS.md`）。
- **一關帶完更新 `HANDOFF.md` 第 2 節的「觀念關的帶做進度」**，寫到哪一關、哪一步。
- 驗收還是他的事：你給預期值，他回報，對不上就一起找原因，不要替他說「過了」。

### 學習循環（跟技術棧無關，每關、每個練習專案的每一環都照這六步）

1. **先知道它解決什麼問題**：三句白話，不看程式（`PLAIN.md`）。
2. **一個指令，看輸出，對應到程式的那一行**：從輸出倒回去找程式，不是讀整個檔案（本文件第 3 節）。
3. **弄壞一個東西，看它怎麼壞**：改一行、看錯誤、改回來（「動手玩」、`docs/drills/`）。
4. **用自己的話講一遍**：講不出來就是沒懂，回到第 2 步（「想一想」、每關收尾表）。
5. **寫一行筆記**：「看到什麼 → 代表什麼」，寫在他自己的筆記裡，隔天看得懂才算。
6. **隔幾天用指令再驗一次**：不看筆記直接跑，說得出預期值才是真的會了。帶下一關開頭時，先抽前一關的一步讓他重跑。

練習專案的變化：第 2 步變成「他先寫驗收標準，AI 做完他用指令驗」（`CHAIN.md` 每一環的驗收標準）。

### 腳本的格式

每一關：**前置**（要開什麼、要有什麼帳號）→ **步驟表**（步 / 指令或操作 / 預期 / 看到之後講什麼）→ **收尾表** → **可選的動手玩**（指到 `LEARNING.md` 那關的編號，不重抄）。指令以現在的程式為準（`/api/...`、`uv run`），`LEARNING.md` 關卡 0～8 寫的是當時的舊路徑。

下面用到的帳號：`t@test.com` / `Passw0rd!x`（不存在就先在步驟裡註冊）。要查資料庫時用 Neon 的 SQL Editor。

---

## 2. 走完整個專案的排法（2026-10-20 學習者決定：從關卡 0 重新帶一遍）

之前的關卡是 AI 做、學習者驗收，沒有一步一步帶過。現在從頭帶一遍，兩種節奏：

| 節奏 | 關卡 | 每關時間 | 做法 |
| --- | --- | --- | --- |
| **仔細走** | 0、1、2、3、4、5、8、12、17、18、19、20 | 1～2 小時 | 第 3 節的腳本全部做完，收尾表、問「哪一步再講一次」、至少一個動手玩 |
| **快速走** | 6、7、9、10、11、13、14、15、16 | 20～30 分鐘 | 讀 `PLAIN.md` 那段，只做腳本的前兩步親眼看一次就過。9、10 只看 log，不改平台設定。**11 例外**：加三個演練（備份還原、Render 退版、本機 alembic 退版），各 5～30 分鐘，都是按平台的按鈕、不改設定、不會跳付費頁（學習者 2026-10-28 問「只做還原就夠了嗎」，決定補退版兩項；Sentry 與換密鑰跳過，理由在關卡 11 腳本） |

順序照編號。每天約 4 小時，預計 5～7 天。走到哪記在 `HANDOFF.md` 第 2 節。關卡 21～24（基礎設施，`PLAN-INFRA.md`）重帶走完之後只走「VM 路線」（看 CI 的 log，每關一小時）；「Mac 路線」是選配，有興趣的週末再做，兩條路線的預期值一樣。重帶走完先開練習專案（`PLAN-FULLSTACK.md` 第 1 節）。仔細走的關如果他說「這個我已經懂了」，抽腳本中間一步讓他講預期值，講得出就跳過。

## 3. 每一關的帶做腳本

### 關卡 0：密碼規則

**搭配看的程式**：`backend/schemas.py` 第 13～67 行（`PRINTABLE_ASCII`、`check_password_chars`、`UserCreate`、`UserLogin`）；`backend/routes/auth.py` 第 143～194 行（`register`；關卡 24 在裡面多了上限檢查、flush、outbox、叫醒 worker 這幾段）；`backend/security.py` 的 `hash_password`、`verify_password`；`frontend/src/schemas/auth.ts` 的 `passwordSchema`

**前置**：後端跑起來。

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | `curl.exe -s -i localhost:8000/api/auth/register -H "Content-Type: application/json" -d '{\"email\":\"t@test.com\",\"password\":\"abc1234\"}'` | `422`，`detail` 是陣列，`type` 是 `string_too_short`、`msg` 是英文 `at least 8 characters` | 422 是「格式不對」。擋在 `backend/schemas.py` 的 `min_length`（Pydantic 內建，所以是英文），還沒碰到資料庫；`detail` 的四個欄位 `loc`、`type`、`msg`、`input` |
| 2 | 同上，密碼換 `中文密碼中文密碼` | `422`，`type` 是 `value_error`、`msg` 是中文「只能包含英文字母」 | 自己寫的驗證器 `check_password_chars`（`schemas.py:16`），所以是中文。bcrypt 只看前 72 個 **byte**，一個中文字 3 個 byte。與其默默截掉不如老實擋。PowerShell 畫面上指令會顯示 `????`，看回應的 `input` 確認送的是中文 |
| 3 | 同上，密碼換 `('a'*73)`：`-d ('{\"email\":\"t@test.com\",\"password\":\"' + ('a'*73) + '\"}')` | `422`，「最多 72」 | 72 這個數字就是 bcrypt 的上限 |
| 4 | 同上，密碼 `Passw0rd!x` | `201`，內容有 `id`、`email`，沒有密碼；多了 `x-ratelimit-*` | 201 是「成功而且建立了東西」。422 沒有 `x-ratelimit-*` 是因為擋在進函式之前，頻率限制掛在函式上 |
| 5 | 再跑一次步驟 4 | `400`，`detail` 是一句字串 | 400 是「你送的東西有問題」。`detail` 字串 = `routes/auth.py` 自己 raise 的 `HTTPException`，陣列 = Pydantic。順便講 `register` 四塊：函式頭（裝飾器、`data: UserCreate`、`Depends`）、查重、建立（明碼只活到 `hash_password`）、commit 的 `try/except IntegrityError`（資料庫例外不翻譯成 HTTPException 就是 500）。關卡 24 之後中間多了兩段先跳過：`MAX_USERS` 額滿回 503（示範站的保險）、`flush` + `enqueue` 把「有人註冊了」事件和使用者寫進同一個交易，關卡 24 再講 |
| 6 | 用 7 個字元的密碼**登入**：`-d '{\"email\":\"t@test.com\",\"password\":\"abc1234\"}'` 打 `/api/auth/login` | `401`，不是 422 | 登入不檢查密碼規則，只回「帳號或密碼錯」，不給攻擊者線索 |
| 7 | 瀏覽器 `localhost:5173/register`，密碼打 `short` | 按鈕不能按、出現提示文字 | 前端驗證是體驗，後端驗證是安全，規則兩邊各一份 |
| 8 | 在 `backend`：`uv run python -c "from schemas import UserCreate; UserCreate(email='a@b.com', password='abc')"` | traceback，最後一行 `ValidationError: 1 validation error for UserCreate`，上面兩行是 `pydantic/main.py` 的 `__init__` | Pydantic 在「建物件」那一刻丟錯，FastAPI 接住轉成 422，`register` 沒被呼叫。traceback 從最後一行往上讀（關卡 20 第 2 條）。`uv` 找不到：`$env:Path = "$env:USERPROFILE\.local\bin;$env:Path"` |
| 9 | 3 個中文字註冊：`-d '{\"email\":\"t@test.com\",\"password\":\"中文字\"}'`（先讓他猜一個錯還是兩個） | `422`，**只有一個** `string_too_short`，`input` 是中文 | `Field(min_length)` 先跑、`@field_validator` 後跑，前面沒過就停，所以一個欄位一次只報一個錯。**不要用 `python -c` 測中文**：PowerShell 會把中文變成 `???`，只有 curl 這條路中文活得下來 |
| 10 | email 和密碼同時填壞：`-d '{\"email\":\"abc\",\"password\":\"abc\"}'` | `422`，`detail` 有**兩個**物件，`loc` 分別是 `email`、`password` | 陣列是為了裝多個欄位的錯；每個欄位仍然只報第一條沒過的規則。這是 Pydantic 的行為，不是 HTTP 的規定 |

**收尾一句話**：422 格式錯、400 內容不能收、401 你是誰我不認得、500 我壞了。前三個是「你的問題」，最後一個是「我的問題」。
**收尾要講到**：驗證器有順序（一個欄位一次一個錯、多個欄位各報一個）/ 例外只認 `HTTPException` 和驗證失敗，其他不翻譯就是 500，但只翻譯預料得到的 / 400 的 `detail` 形狀是前後端約定，本專案自己 raise 的一律字串（`getErrorMessage` 只認字串和 Pydantic 陣列）/ 401 只能用在身分問題，因為攔截器會去 refresh / 登入不查規則 / 明碼只活到 bcrypt 那行，前端先 hash 沒用（hash 會變成密碼本身）/ 輸出形狀由 `response_model=UserRead` 決定。
**他誤解過的地方（2026-10-20，出題時針對這些）**：「422 一次一個錯是為了保密」（是順序）；「500 是認得的那兩種」（反了）；「其他例外都要 try/except」（只接預料得到的）；「回應沒密碼是存進去那行決定的」（是 `response_model`）；「前端 hash 是重複 hash 的問題」（是 hash 變成密碼本身）；「400 是包裝認不得的例外」（是「內容不能收」，自己檢查到的也回 400）。
**動手玩**：`LEARNING.md` 關卡 0 的 1、3。

### 關卡 1：Refresh token 輪替與重複使用偵測

**搭配看的程式**：`backend/routes/auth.py` 的 `set_refresh_cookie`（34）、`issue_refresh_token`（47）、`revoke_refresh_token_family`（77）、`lock_user`（100，2026-12 加的）、`login`（200）、`refresh`（262）；`backend/security.py` 的 `_hash_password_sync`（29）、`create_access_token`（59）、`decode_access_token`（74）、`create_refresh_token`（89）、`hash_token`（98）；`backend/models.py` 的 `RefreshToken`（40 行 `family_id`）；`frontend/src/api/client.ts` 的 `postRefresh`（71）、`refreshAccessToken`（83～101：single-flight 與跨分頁的 `navigator.locks`）與 response 攔截器（121～146）

**前置**：後端跑起來、帳號存在。這關和關卡 19 共用同一套 curl，先帶哪一關都可以。

**先講名詞，再開始**（2026-10-21 帶做時沒先講，後面全部跟著亂）：
- **雜湊**：碎紙機加印表機。丟一張紙進去，出來一條固定長度的亂碼；同一張紙永遠同一條；從亂碼拼不回紙。
- **SHA-256**：快的雜湊機，同樣輸入永遠同樣輸出，64 字。給 refresh token 用，因為票是隨機的猜不到、而且要拿雜湊當 key 查表。
- **bcrypt**：給密碼用的雜湊機，慢（成本 12 = 揉 4096 遍 = 約 0.1 秒一次）而且每次撒一把隨機的「鹽」，同一個密碼每次結果不同。輸出固定格式 `$2b$12$` + 22 字鹽 + 31 字結果，鹽不是祕密，直接寫在裡面；驗證時先用 email 找到人，從他那串讀出鹽、重算、比對。慢是為了讓小偷猜很多次划不來（你付一次 0.1 秒，他付幾百萬次）；鹽是為了讓同一個密碼在不同人那裡結果不同、事先算好的表沒用。
- **簽章**（access token 用的）：不是加密。內容誰都看得懂，但改一個字就對不上；只有拿 `JWT_SECRET` 的後端算得出正確簽章。
- **三樣東西三種工具**：密碼 → bcrypt（存起來比對）；refresh token → SHA-256（存起來查表）；access token → 簽章（不存，驗簽）。
- **每次說「票」都要指名是哪張**。整關的 cookie 存放處、cookie、名冊、作廢、刪除、reused、Invalid 全部是 **refresh token** 的事；access token 沒有「舊的」這回事，過期就丟。

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | `curl.exe -s -c jar.txt localhost:8000/api/auth/login -H "Content-Type: application/json" -d '{\"email\":\"t@test.com\",\"password\":\"Passw0rd!x\"}'` 然後 `type jar.txt` | JSON 有 `access_token`；cookie 存放處最後一行 `#HttpOnly_localhost FALSE /api/auth FALSE <秒數> refresh_token <43 字>` | cookie 存放處 = curl 的 cookie jar（`-c`/`--cookie-jar` 寫入、`-b` 讀出），本機就是 `jar.txt`，模擬瀏覽器的 DevTools → Application → Cookies。**不要再自創「罐子」這種詞**，學習者問「罐子是什麼、你自創的？」。只問 `/api/auth`（Path：只有打這路徑才帶）和**第二個** `FALSE`（Secure 沒開，http 也送；正式是 TRUE）。第一個 FALSE 是 curl 內部欄位，**不要問**。43 字 = `secrets.token_urlsafe(32)`：32 個隨機 byte 用 base64 印成可讀的字（3 byte → 4 字，所以 43）。`set-cookie` = 後端請瀏覽器把這張存起來 |
| 2 | `curl.exe -v -b jar.txt -c jar.txt -X POST localhost:8000/api/auth/refresh` | `>` 有 `Cookie: refresh_token=舊值`；`<` 有 `set-cookie: refresh_token=新值`；`* Replaced cookie` | `-b`/`--cookie` 從 cookie 存放處帶出去、`-c`/`--cookie-jar` 存回來，是 curl 自己的參數（`curl.exe --help all \| Select-String cookie`）。後端五段：`Cookie(...)` 取票（265）→ `hash_token`、先鎖這張票的主人（`lock_token_owner`，277）、再查表並用 `with_for_update` 鎖那張票（280～282）→ 舊的 `revoked = True`（320）→ `issue_refresh_token` 發新的，沿用同一個 `family_id`（321）→ `set_refresh_cookie` + 新 access token（324～330）。瀏覽器平常同時做 `-b` 和 `-c`，自動的 |
| 3 | 舊值已不在 cookie 存放處裡，用字串帶：`curl.exe -s -i -b "refresh_token=<步驟 1 的 43 字>" -X POST localhost:8000/api/auth/refresh` | `401`，`Refresh token reused` | 票**還在**表裡，`revoked = true` 又被送來 → 當成被偷 → `revoke_refresh_token_family` 把**這次登入**換出來的 refresh token（同一個 `family_id`，剛發的新票也在內）**刪掉**（85 行是 `delete`，不是標記）。別的瀏覽器、別台裝置是別次登入，不受影響（2026-12 以前是刪這個人全部的票）。先讓他猜：cookie 存放處裡的新票還能用嗎 |
| 4 | `curl.exe -s -i -b jar.txt -X POST localhost:8000/api/auth/refresh` | `401`，`Invalid refresh token` | 票**不在**表裡（285～289 行）。兩句 401：`reused` = 還在但蓋章，`Invalid` = 查不到。輪替是標記（留證據），重用偵測是刪除（那次登入整組清掉） |
| 5 | Neon SQL Editor **先確認選的是 `DATABASE_URL` 那個資料庫**（關卡 18 用的是 `TEST_DATABASE_URL`，Editor 會停在那裡；在 `backend` 跑 `uv run python -c "from sqlalchemy.engine import make_url; from config import settings; print(make_url(settings.database_url).database)"` 看資料庫名，只印名字。**不要叫他印 `.env` 那一行**，連線字串裡有密碼，貼出來就進了對話）。跑 `SELECT count(*) FROM refreshtoken WHERE user_id = <他的 id>;` | `0`；瀏覽器也登入著的話會剩那邊的票 | 和步驟 4 對上。剩下的票是別次登入：`SELECT family_id, revoked FROM refreshtoken WHERE user_id = <id>;` 看得到 `family_id` 不一樣，重用偵測只刪被重用的那組。資料庫不對會查到「都沒有」 |
| 6 | 重新登入（步驟 1），再查 `SELECT token_hash, revoked, created_at FROM refreshtoken WHERE user_id = <id>;`，然後在 `backend` 跑 `uv run python -c "from security import hash_token; print(hash_token('<cookie 存放處裡的 43 字>'))"` | 一筆 `revoked = f`，`token_hash` 64 字；自己算出來的跟資料庫**一模一樣** | 資料庫只有 SHA-256 亂碼，沒有原值。後端收到 cookie 就是這樣找到那筆：原值 → SHA-256 → `WHERE token_hash =`。`hashlib.sha256(token.encode()).hexdigest()`：文字變 byte → 雜湊 32 byte → 印成 64 個 16 進位字 |
| 7 | **前端 single-flight**。不要等 token 過期（TanStack 的自動重抓會搶先換票）：瀏覽器登入，DevTools Network 清空，Console 第一次貼要先打 `allow pasting` Enter，再貼 `const s = await import("/src/auth/authStore.ts"); const m = await import("/src/api/auth.ts"); s.useAuthStore.getState().setAccessToken("bad"); await Promise.all([m.getMe(), m.getMe(), m.getMe()]);` | Network 照順序：`me 401, me 401, me 401, refresh 200, me 200, me 200, me 200` | `client.ts:81` 的 `refreshPromise`：第一個 401 發 refresh 並把「進行中的 Promise」存進變數；第二、三個看到不空就不發，一起等；`finally` 清空。用時間軸表（t0～t5）講 A/B/C 三個請求。再講第二層（2026-12 加的）：`refreshPromise` 每個分頁各一份，管不到別的分頁，所以 `client.ts:89` 送出前先拿 `navigator.locks` 的鎖（同一個網站所有分頁共用），後面的分頁拿到鎖時，前一個的新票已經存進 cookie。只把 84 行改成 `if (true)` 會變 3 個 refresh，但鎖讓它們排隊、三個都 200、不會登出；鎖也拿掉（drill 05）才會後兩個 `reused`、那次登入整組刪掉、`clearSession` 登出 |
| 8 | **access token 怎麼生、怎麼驗**（在 `backend`）：`uv run python -c "from security import create_access_token, decode_access_token; t = create_access_token(9, 0); print(t); print(decode_access_token(t))"`，再跑 `... decode_access_token(t[:-1] + ('A' if t[-1] != 'A' else 'Q'))"` | 第一個印 `eyJ...` 和 `{'sub': '9', 'iat': ..., 'exp': ..., 'iss': 'jwt-auth-demo', 'aud': 'jwt-auth-demo-api', 'ver': 0}`；第二個最後一行 `InvalidSignatureError` | `jwt.encode`：標頭、payload 各 base64，兩段 + `JWT_SECRET` 算 HMAC-SHA256 當第三段。`jwt.decode`：用同一個祕密重算簽章比對、看 `exp`、`iss`、`aud`，`require` 六個欄位都要有。`decode` 本身不查資料庫，所以快。2026-12 起第二個參數是 `token_version`（`ver`）：`get_current_user`（`dependencies.py`）查出這個人時順便比對，登出所有裝置、改密碼後舊 token 立刻失效（關卡 3 第 4 步）。**竄改要換成 `A`／`Q`，不要換成 `x`**：簽章 32 bytes 編成 43 個字，最後一個字的後兩個 bit 一定是 0，`x` 不是，PyJWT 回的是 `DecodeError: Invalid crypto padding`（格式錯），看不到簽章錯（2026-12 實測） |
| 9 | **bcrypt 鹽每次不同**：`uv run python -c "from security import _hash_password_sync as h; print(h('Passw0rd!x')); print(h('Passw0rd!x'))"` | 兩行都 `$2b$12$` 開頭 60 字，後面完全不同 | 同一個密碼兩次結果不同 = 鹽每次重擲 = 不能拿來查表 = 所以密碼是「email 找人再比對」，票是「雜湊當 key 查表」。`$2b$12$` 的 12 是成本 |

**收尾一句話**：兩張票分工，短的常換、長的能作廢；換票舊票蓋章，舊票再現那次登入整組刪掉，前端保證同時只換一次（同分頁 single-flight、跨分頁 `navigator.locks`）。密碼猜得到所以要慢要鹽；票猜不到所以要快要固定；access token 不存所以用簽章。
**收尾要講到**：refresh token 的一生（登入發、換票蓋章發新、舊的再現那次登入整組刪、本人查不到重登）/ 兩句 401 的差別 / 兩張票對照表（活多久、放哪、怎麼送、資料庫有沒有、怎麼驗、被偷怎樣）/ 三樣東西三種工具 / 偷到 bcrypt 雜湊不能直接登入，只能離線猜，外洩時全部重設是慣例。
**他誤解過的地方（2026-10-21）**：「做 SHA-256 查表的是 access token」（是 refresh token；access token 不存資料庫）；「`Path=/` 會每個請求都換票」（只是每個請求都帶，`/api/me` 不讀它，行為不變、曝光變多）；「舊票被標記所以查不到」（重用偵測是刪除不是標記）；「鹽是扣掉密碼算出來的」（鹽直接寫在那串前面）；「加密」vs「簽章」；三個 refresh 裡「都拿舊票」（第一個成功，後兩個才是舊票）。
**複習版：密碼、加鹽、雜湊（2026-11-02 學習者主動要求，約 40 分鐘，不用起後端）**。先分清楚三個詞：加密 = 保險箱，有鑰匙就打開；雜湊 = 絞肉機，沒有倒轉鍵；鹽 = 絞之前撒的隨機調味料。存密碼用雜湊不用加密（「密碼加密」是不精確的說法），再用 `security.py:11～20` 的三列表講三樣東西三種工具。全部在 `backend` 跑；`uv` 找不到看 `DEBUGGING.md` 第一列（他在 VS Code 開多個終端機每次都撞到，2026-11-02 起 `.vscode/settings.json` 處理了）。

| 步 | 指令 | 預期（實際） | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | `uv run python -c "import hashlib; print(hashlib.sha256(b'Passw0rd!x').hexdigest()); print(hashlib.sha256(b'Passw0rd!y').hexdigest())"` | `52c1e469...dcbb8`、`04315a31...06cdf`（和帶的人算的一字不差） | 特性一：同樣輸入永遠同樣輸出，在誰的電腦都一樣（公開的食譜，沒有隨機、沒有鑰匙）；特性二：差一個字整串翻掉（雪崩）；64 字 × 4 位元 = 256。接著講直接用 SHA-256 存密碼的兩個問題：同密碼同結果（彩虹表）、太快 |
| 2 | `uv run python -c "import hashlib,time; t=time.time(); [hashlib.sha256(b'Passw0rd!%d' % i).hexdigest() for i in range(1000000)]; print(round(time.time()-t,2))"` | 一個數字（實際 `2.28`） | 100 萬個 2 秒多，一個約 0.000002 秒；破解工具用顯示卡每秒幾十億個 |
| 3 | `uv run python -c "import bcrypt,time; t=time.time(); bcrypt.hashpw(b'Passw0rd!x', bcrypt.gensalt()); print(round(time.time()-t,2))"` | 一個數字（實際 `0.33`） | 慢約 14 萬倍；使用者登入一次感覺不到，小偷猜 100 萬次一顆 CPU 將近 4 天、還只破一個人。成本 12 = 2¹² = 4096 輪，加 1 翻倍。順帶關卡 13 的 `to_thread` |
| 4 | `uv run python -c "import bcrypt; print(bcrypt.hashpw(b'Passw0rd!x', bcrypt.gensalt()).decode()); print(bcrypt.hashpw(b'Passw0rd!x', bcrypt.gensalt()).decode())"` | 兩行各 60 字、都 `$2b$12$` 開頭、後面完全不同 | 拆一行成四段表：`$2b$` 版本、`12$` 成本、22 字鹽、31 字結果 |
| 5 | `uv run python -c "import bcrypt; h=bcrypt.hashpw(b'Passw0rd!x', bcrypt.gensalt()); print(h.decode()); print(bcrypt.hashpw(b'Passw0rd!x', h).decode()); print(bcrypt.checkpw(b'Passw0rd!y', h))"` | 第 1、2 行一模一樣，第 3 行 `False` | 這就是 `security.py:42` 的 `checkpw`：從字串讀出鹽和成本、用同一把鹽重絞、比後 31 字；網站從頭到尾不知道原始密碼。對回 `routes/auth.py:217～222`（先用 email 找人再比對） |

最後不跑指令，講 refresh token 為什麼用 SHA-256：電腦隨機產生、2²⁵⁶ 種猜不完，慢沒有意義；手上只有票，只能拿雜湊直接查表（關卡 18 的 `ix_refreshtoken_token_hash`），bcrypt 每次不同就查不到。仍要雜湊是為了資料庫被偷時拿不到可用的票。

**他問的（2026-11-02）**：
- 「bcrypt 是先加鹽再雜湊嗎？」→ 觀念上對：`gensalt()` 擲鹽、`hashpw` 把密碼和鹽一起絞 4096 輪。嚴格說不是把鹽黏在密碼前面絞一次，是每一輪都攪進去，結論一樣。鹽不是祕密，寫在結果裡。
- 「鹽記在哪？」→ 就在那 60 字的第 8～29 字，`user.hashed_password` 一欄存整串，沒有別的地方。
- 「4096 次的結果就是最終字串？」→ 絞出來的只有最後 31 字；存的是版本 + 成本 + 鹽 + 31 字。
- 「成本是 2 的 12 次方？」→ 對，也寫在字串裡，所以之後調高成本舊帳號照樣能比對。
- 「這串被偷了會被破譯嗎？」→ 解不開（沒有倒轉），只能用字串裡的鹽一個一個猜：鹽讓彩虹表沒用、每人要分開猜；慢讓每猜一次 0.33 秒。弱密碼在常見清單前幾千個，幾十分鐘就中；長的隨機密碼實際上猜不到。外洩了還是要通知改密碼。
- 「每次不同是因為加鹽嗎？」→ 完全是。同密碼 + 同鹽 + 同成本結果一定一樣（第 5 步）；refresh token 固定一把鹽就等於沒鹽，只剩白白慢。

**收尾一句話**：存密碼用雜湊不用加密；bcrypt = 每人一把隨機鹽（彩虹表沒用）+ 故意慢；refresh token 隨機猜不到又要查表，所以用快而固定的 SHA-256。
**題目**（他都答對）：(1) 小明小美同密碼，`hashed_password` 一樣嗎、只用 SHA-256 呢 → bcrypt 不同（各自 `gensalt()`）、SHA-256 一樣；(2) 登入時怎麼知道用哪把鹽、幾輪 → 從字串讀，`$2b$12$` 後 22 字是鹽、12 是成本；(3) refresh token 改 bcrypt，`/api/auth/refresh` 會怎樣 → 每次結果不同，`:280～282` 查不到，`:285～289` 回 `401 "Invalid refresh token"`，access token 一過期就被登出；用 `checkpw` 也不行，不知道要比哪一列，一張張比 20 萬張要 18 小時以上。

**動手玩**：`LEARNING.md` 關卡 1 的 1、3（用關卡 16 的 `npm test` 也看得到）。

### 關卡 2：設定管理

**搭配看的程式**：`backend/config.py` 的 `Settings`（20～184，每個欄位一個設定；25 行 `env_file`、26 行 `extra="ignore"`、141 行 `cors_origin_list`、150 行 `_check_production`（2026-12 加的：`ENVIRONMENT` 沒設當成正式環境，正式環境漏設或設錯就拒絕啟動）、190 行 `settings = Settings()`）；`backend/.env.example`；`backend/routes/auth.py:42`（`max_age` 用設定算）；`backend/security.py:94`（`refresh_token_expiry` 用同一個設定）；`backend/main.py` 的 `CORSMiddleware`；`frontend/vite.config.ts:49` 的 `proxy`

**前置**：後端能跑。**每一步改完 `.env` 都要 `Ctrl+C` 手動重啟**，`--reload` 只監看 `.py`，不看 `.env`（曾經改了 `.env` 以為沒效果，其實沒重啟）。

**先講名詞**：設定（會因機器而不同的值）、環境變數（作業系統給程式的「名字 = 值」）、`.env`（環境變數寫成檔案，永遠不進 git，Render 上沒有這個檔改用平台的環境變數頁）、fail fast（缺了啟動就死，不等人登入才 500）。

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | `backend\.env` 的 `JWT_SECRET=` 那行**行首**加 `#`，存檔，`Ctrl+C`，`uv run uvicorn main:app --reload --port 8000` | 起不來，最後幾行是 `ValidationError: 1 validation error for Settings` / `jwt_secret` / `Field required [type=missing]`（再下面一行是 `For further information visit https://errors.pydantic.dev/...` 的網址） | fail fast：錯在 import 那一刻（traceback 裡 `main.py` 的 `from config import settings` → `config.py:190`），伺服器沒開始聽 8000。**`#` 加在 `=` 後面不算註解**，會變成密鑰的一部分照樣合法（學習者撞過）。順便教 traceback：從最後一行往上，只看「專案路徑且沒有 `.venv`」的那幾組，`.venv\Lib\site-packages\` 是裝在專案裡的套件、`AppData\...\python` 是 Python 本身、`<frozen importlib>` 是 import 機制，全部跳過；啟動錯誤的 traceback 特別長（疊了 uvicorn 子程序和 import 鏈），平常請求出錯大約 10 行。2026-12 起錯誤訊息不附 `input_value={...}`（`config.py:29` 的 `hide_input_in_errors`；以前會把其他設定一起印出來，密鑰就跟著進了 Render 的 Logs），還看得到 `input_value` 就是沒 pull 到新版 |
| 2 | 拿掉 `#`，加 `DB_ECHO=true`，重啟，另一個視窗 curl 登入一次 | uvicorn 視窗：啟動時三句 `select pg_catalog.version()`、`current_schema()`、`show standard_conforming_strings`（SQLAlchemy 第一次連線問版本，跳過）；登入那下 `BEGIN` → `SELECT "user"... WHERE email = $1` → `SELECT "user".token_version ... FOR UPDATE` → `UPDATE "user" SET last_login_at` → `DELETE FROM refreshtoken WHERE ... expires_at <` → `INSERT INTO refreshtoken (token_hash, ...)` → `COMMIT` | 一句 SQL 對一行 `login`：第一個 SELECT = 217 行找人；bcrypt 沒有 SQL（Python 裡做）；`FOR UPDATE` 那句 = 237 行 `lock_user` 鎖住這個人（同一個人的登入、換票、登出、改密碼排隊，關卡 18 會看到鎖）；簽章沒有 SQL；UPDATE = 248 行改屬性 ORM 自動變 UPDATE；DELETE = 251 行清過期；INSERT = 254 行存雜湊；COMMIT = 255 行才真的寫。INSERT 參數裡印出 64 字 token 雜湊 → 這就是 `DB_ECHO` 只能本機開的理由（另一個理由：正式環境每個請求幾行 SQL 會灌爆 log）。`$1::VARCHAR` 是參數化，SQL injection 擋在這。第一次登入 `duration_ms` 幾千是 Neon 冷啟動，再打一次會掉到 100 多 |
| 3 | 加 `REFRESH_TOKEN_EXPIRE_DAYS=1`，重啟，`curl.exe -s -i` 登入 | `set-cookie` 的 `Max-Age=86400`（原本 604800） | 數字走的路：`.env` 字串 `"1"` → `config.py:54` 轉 int 蓋掉預設 7 → `routes/auth.py:42` 算 `max_age` → 同一個設定 `security.py:94` 算資料庫 `expires_at`。一個設定、一處定義、兩處用 |
| 4 | 不重啟，在 `backend`：`uv run python -c "from config import settings; print(settings.refresh_token_expire_days, type(settings.refresh_token_expire_days)); print(settings.db_echo, type(settings.db_echo)); print(settings.cors_origin_list)"` | `1 <class 'int'>` / `True <class 'bool'>` / `['http://localhost:5173']` | `.env` 全是字串，欄位的型別標註決定轉成什麼；`cors_origin_list` 是 141 行的 property 把 `"a,b"` 切成 list。**這個指令是「改了設定沒生效」的萬用檢查**：印的是 `Settings` 真的讀到的值，沒重啟、改錯檔、名字打錯（26 行 `extra="ignore"` 會安靜忽略）、系統環境變數蓋掉（優先於 `.env`、最陰因為不在任何檔案裡）四種原因都抓得到 |
| 5 | 刪掉 `REFRESH_TOKEN_EXPIRE_DAYS=1` 和 `DB_ECHO=true`，重啟 | `.env` 回原狀 | |
| 6 | 整個 `.env` 改名（`Rename-Item .env .env.bak`），重啟，看完改回來 | `2 validation errors`：`database_url`、`jwt_secret` | 必填的一次全列出來（不同欄位各報一個，和關卡 0 的規則一樣）。可以當題目讓他先猜幾個 |

**收尾一句話**：會因機器而不同的值集中在 `config.py` 一個 class，從 `.env` 或系統環境變數讀，自動轉型別，缺了就起不來。
**收尾要講到**：一個設定值走的路（`.env` → `Settings` 欄位 → `settings` 物件 → 用的地方）/ 關卡 2 之前 `os.getenv` 找不到回 `None` 不報錯，後端照常起來，第一個人登入 `jwt.encode(payload, None)` 才 500，這關把錯誤提前到啟動 / `.env` 的 `#` 只有行首才是註解 / `--reload` 不看 `.env` / 正式環境沒有 `.env`，Render 環境變數填同樣名字程式不改 / traceback 讀法。
**出題注意**：只問他打得開的程式。「`os.getenv` 的舊寫法會怎樣」這種題他沒地方看，要問就先給 `git show <關卡 2 的 commit>~1:backend/security.py` 讓他看到再問。
**他誤解過的地方**：「舊寫法 `.env` 沒填後端起不來」（反了，起得來，登入才 500）；「改了 `AUTH_RATE_LIMIT` 沒 429 是標頭的問題」（是沒重啟 / 沒讀到，先跑萬用檢查）。
**動手玩**：`LEARNING.md` 關卡 2 的 3（自己加一個設定，很短）。

### 關卡 3：登出所有裝置、改密碼

**搭配看的程式**：`backend/routes/auth.py` 的 `delete_expired_refresh_tokens`（88）、`logout`（334）、`logout_all`（366）、`change_password`（388）；`backend/schemas.py` 的 `ChangePasswordRequest`；`frontend/src/api/client.ts` 的 response 攔截器（121～146，第 3 題要用）；`frontend/src/pages/SettingsPage.tsx`

**前置**：後端跑起來（先 `curl.exe -s -i localhost:8000/api/ping` 確認，曾經後端沒開、cookie 存放處是空的還往下做）、帳號 `t@test.com` / `Passw0rd!x`。用兩個 cookie 存放處（`a.txt`、`b.txt`）模擬兩台裝置：A 電腦、B 手機。**一次只給一步、只收一步的輸出**（曾經一次丟三步，其中一步貼錯 token 就繞了很久）。access token 要他整串複製，指令裡直接把他貼過的 token 填好，不要留 `<佔位符>`（曾經原樣送出 `<A的token>`、也曾只貼 `eyJhbGci` 八個字，都回 `401 Invalid or expired token`：那是 `get_current_user` 驗簽章失敗，進不到函式）。

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | 登入兩次：`curl.exe -s -c a.txt localhost:8000/api/auth/login -H "Content-Type: application/json" -d '{\"email\":\"t@test.com\",\"password\":\"Passw0rd!x\"}'`，再一次 `-c b.txt`，然後 `type a.txt`、`type b.txt` | 兩個 JSON 各一個 `access_token`；兩個 cookie 存放處的 `refresh_token` 值不同 | 同一個帳號兩台裝置，各一張會員卡。把 A、B 的 access token 都留著（B 的第 4 步用） |
| 2 | Neon（`neondb`）：`SELECT count(*), count(*) FILTER (WHERE revoked) AS revoked FROM refreshtoken WHERE user_id = <id>;` | 不只 2（他之前每次登入、每次換票都各 INSERT 一列，蓋章的舊卡不刪） | 表會慢慢長大是正常的：蓋章的卡留著當證據，登入時的 DELETE 只清**過期**的。這關的兩個動作會讓它一次歸零 |
| 3 | 用 A 改密碼：`curl.exe -s -i localhost:8000/api/auth/change-password -b a.txt -c a.txt -H "Authorization: Bearer <A 的 token 整串>" -H "Content-Type: application/json" -d '{\"current_password\":\"Passw0rd!x\",\"new_password\":\"Passw0rd!y\"}'`；再查一次步驟 2 的 SQL（先讓他猜 count） | `200`，新 `access_token`、新 `set-cookie`；count `1`、revoked `0` | `change_password` 五步：bcrypt 驗目前密碼（錯回 **400** 不是 401）→ 新舊相同 400 → 新密碼 bcrypt 存 → `revoke_all_refresh_tokens` 整排刪 → `issue_refresh_token` 立刻補發一張給自己。少了補發，改密碼的人也會被登出 |
| 4 | B 換票：`curl.exe -s -i -b b.txt -X POST localhost:8000/api/auth/refresh`（先猜關卡 1 的哪句 401）；再用 B 的 access token：`curl.exe -s -i localhost:8000/api/me -H "Authorization: Bearer <B 的 token 整串>"`（先猜 200 還是 401） | `401 Invalid refresh token`；`/api/me` 也 `401 Invalid or expired token` | B 的卡被整排刪掉，查不到。B 手上的 access token 也立刻失效（2026-12 起；以前要等到 30 分鐘過期）：`user` 表多一欄 `token_version`，改密碼、登出所有裝置把它加一；token 裡的 `ver` 是簽發當下的值，`get_current_user` 查出這個人時比一下，對不上就 401。每個請求本來就要用 `sub` 查這個人，多比一個數字不用多一次查詢，所以不用黑名單表。**單一裝置登出不加一**：那只是丟掉這台的票，加一的話其他裝置的 access token 全部 401、各多換一次票，沒必要 |
| 5 | 舊密碼登入 `-s -i`（`Passw0rd!x`）；新密碼登入 `-s -c b.txt`（`Passw0rd!y`） | `401 Incorrect email or password`；`200` | B 用新密碼重新登入，又多一列 |
| 6 | 用 B 的新 token，目前密碼故意打 `wrong`，`new_password` 填 `Passw0rd!x` | `400`，`目前密碼錯誤` | 為什麼不能 401：先給攔截器四條規則（不是 401 或已 `_retry` → 丟出；401 第一次 → 標記、換票；換票失敗 → `clearSession`；成功 → 原請求重送一次），讓他推：改成 401 會變 `change-password 401 → refresh 200 → change-password 401`，多一次沒必要的換票與輪替、同樣的密碼多送一趟、等兩倍時間還是錯。狀態碼選錯程式不會壞，只會做多餘的事 |
| 7 | 把密碼改回 `Passw0rd!x`（`current_password` 填 `Passw0rd!y`） | `200`，新 token | 留著下一步用 |
| 8 | 登出所有裝置：`curl.exe -s -i -X POST localhost:8000/api/auth/logout-all -H "Authorization: Bearer <步驟 7 回的 token>"`，然後 B 再換票一次，再查 count | `204 No Content`，標頭 `set-cookie: refresh_token=""; Max-Age=0; Path=/api/auth`；B `401`；count `0` | 204 = 成功沒內容。刪 cookie 沒有指令，是「設一張同名、同 Path、立刻過期的」蓋掉；Path 不同瀏覽器當成另一張，舊的留著刪不掉，而且兩張都符合 `/api/auth` 時瀏覽器兩張都帶，`Cookie()` 取第一個可能取到舊的 → 重新登入後還是 401（故障演練第 6 條） |

**收尾一句話**：改密碼 = 整排刪 + 版本號加一 + 補發一張給自己；登出所有裝置 = 整排刪 + 版本號加一 + 清自己的 cookie；其他裝置下一個請求就 401，換票也換不到，被登出。
**收尾要講到**：脈絡表（兩台裝置的一天 × 資料庫列數）/ 改密碼三個寫入在同一個交易（UPDATE user、DELETE refreshtoken、INSERT refreshtoken、COMMIT），一起成功或一起失敗 / `logout` 只刪這次登入那一組（cookie 那張票同一個 `family_id` 換出來的，`auth.py:353`）、不用 access token（cookie 本身證明是你的，沒 cookie 也 204）；`logout_all` 要 user_id 所以要 access token 的 `sub` / 204 與 400（不是 401）兩個狀態碼補進關卡 0 的表。
**題目**（一題一題問，答完一題對一題）：改密碼後自己為什麼不用重登、哪一行 / 手機什麼時候發現被登出（下一個請求：access token 的 `ver` 對不上 401、換票也 401；伺服器不會主動通知它，所以不是「當下」）/ 目前密碼錯改成 401 會怎樣（先給攔截器規則再讓他一步步推）/ `Path=/` 刪 cookie 會變幾張、後果 / `logout` 與 `logout_all` 的差別、為什麼一個不用 access token / 改密碼成功時資料庫的寫入順序。
**動手玩**：`LEARNING.md` 關卡 3 的用兩個瀏覽器（一般 + 無痕）在畫面上再做一次。

### 關卡 4：自動化測試（pytest）

**搭配看的程式**：`backend/tests/test_auth.py`（121 行 `test_舊的refresh_token再被使用會撤銷那次登入的所有token`、333 行 `test_改密碼成功`）、`tests/helpers.py`（`register`、`login`、固定帳號 `test@example.com`）、`tests/conftest.py`（只講三件事，見步驟 7）；`backend/pytest.ini`（pytest 設定）

**前置**：`backend\.env` 有 `TEST_DATABASE_URL`，而且是 `jwt-auth-demo` 專案的 `jwtdemo_test`（不是 `neondb`，更不是 `jwt-auth-demo-prod`）。本機要是最新版：`git pull`，然後**在 `backend`** `uv sync`、`uv run alembic upgrade head`（曾經在 repo 根目錄跑這兩個，`No pyproject.toml found`）。`uv` 找不到：這個視窗是裝 uv 之前開的，`$env:Path = "$env:USERPROFILE\.local\bin;$env:Path"`，或整個 Windows Terminal 關掉重開（新分頁不會重讀 PATH）。

**先講名詞**：測試（跟 curl 做的事一樣，由程式自己打、自己對）、pytest（找 `test_` 開頭的函式一個一個跑）、assert（「我斷言這個對」，不對就紅）、測試資料庫（每個測試前清空，所以絕對不能是正式或開發用的那個）。

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | `uv run pytest -q`（在 `backend`） | 一排點，最後 `N passed in ...s`（數字以輸出為準，2026-12-08 是 `190 passed`） | 慢是因為測試資料庫在 Neon，每個測試前一次 TRUNCATE 都跨海；CI 用本機 Postgres 約 1 分鐘。這些測試就是關卡 0～3 用 curl 做過的事 |
| 2 | `uv run pytest --collect-only -q \| Select-Object -First 30`（**`-q` 只能一個**，兩個會變成只印每個檔案幾個） | 一行一個 `tests/test_auth.py::test_...`，中文會印成 `註冊`（PowerShell 輸出編碼） | 名稱就是規格。幫他解開對照：註冊成功 / 重複註冊 400 / 中文密碼 422 / 密碼錯 401 / 登入密碼太短也 401 = 關卡 0；登入拿兩張票 / refresh 換發 / 舊的再用撤銷全部 / DB 只存雜湊 = 關卡 1；登出所有裝置 / 改密碼 / 目前密碼錯 400 = 關卡 3；登入時清過期 = 關卡 2 的 DELETE |
| 3 | `uv run pytest -v -k refresh_token` | `6 passed`，六個名稱用中文印出來（`test_auth.py` 五個：refresh 換發、舊的再被使用撤銷那次登入、部署換版、DB 只存雜湊、登入時清過期；`test_tokens.py` 一個：過期的回 401 而且被刪掉） | `-k` 挑名字裡有這串的。**`-k` 後面打中文會變 `????`**（指令列輸入編碼，和關卡 0 的 `python -c` 同一個坑），用名稱裡的英文片段，或先 `chcp 65001` |
| 4 | 打開 `tests/test_auth.py` 第 121 行，把函式貼給他，一行對一步 | `register` / `login` / 記 `old_cookie` / `refresh` = 關卡 1 第 1～2 步；`thief = make_client(cookies=...)` + `refresh` = 第 3 步；三個 `assert`（401、那句、`count == 0`）= 第 3、5 步；本人 `refresh` 401 = 第 4 步 | `client` = 帶 `-b -c` 的 curl、`make_client` = 第二個 cookie 存放處、`helpers.py` 的 `register`/`login` 帳號固定。測試的三段：**準備、動作、斷言**，讀任何測試都找這三段 |
| 5 | `routes\auth.py` 第 320 行 `rt.revoked = True` 前面加 `#`，**存檔**（曾經沒存到，還是全部 passed：先 `Select-String -Path routes\auth.py -Pattern "rt.revoked = True"` 看有沒有 `#`，它會印出行號），`uv run pytest -q -x -k refresh_token` | `FAILED ...撤銷那次登入的所有token - assert 200 == 401`、`1 failed, 1 passed` | 讀法：`assert 實際 == 預期`，左邊程式真的回的、右邊測試要的。拆三個小問題問：200 是誰 / 紅的是小偷那個 (a) 還是本人那個 (b)（第一個失敗就停）/ 拿掉蓋章後舊票 `revoked` 永遠 false，297 行 `if rt.revoked` 不走，小偷換成功 200。重點：登入、換票、`/me` 全部正常，**沒有任何錯誤訊息，只有測試抓得到** |
| 6 | `git checkout -- routes/auth.py`，再跑一次 | `6 passed` | |
| 7 | `conftest.py` 不出題，用白話講三件事：(1) 30～37 行：沒設 `TEST_DATABASE_URL` 或跟 `DATABASE_URL` 一樣就拒跑，因為下一件會清表；(2) 47～63 行 `clean_database` 標 `autouse=True`，每個測試前自動跑，第一次砍掉重建、之後 TRUNCATE，所以每個測試從空庫開始、`register` 永遠不撞；`yield` 上面是測試前、下面是測試後；(3) 77 行起 `client`：測試參數寫 `client` 就拿到一個「帶 cookie 存放處的 curl」，打記憶體裡的 app，`get_session` 被換成測試庫的版本。25 行 `limiter.enabled = False` 是因為測試從同一個 IP 打幾十次登入 | | 一句話：用錯庫就不跑、每個測試前清空、給你一個 client。讀測試時只要知道 `client` 從這來 |

**conftest.py 可以略過，而且要明講**（學習者問「一定要讀懂嗎」「什麼時候要知道、不會寫也要能抄」）：現在只要上面那張「測試裡寫什麼 → 拿到什麼」的表。要回來的時機是練習專案環 5 請 AI 寫第一個測試時，用三件事驗收：有拒用正式庫的保險絲、每個測試前清空或隔離、`client` 打的是真後端接的是測試庫。怎麼抄：`CHAIN.md` 附錄 A 的 `conftest.py` 那列（整個複製、改 TRUNCATE 的表名、關掉自己專案的外部服務）。每個專案的準備檔內容不同（rollback 代替 TRUNCATE、Docker Postgres 代替 Neon、TestClient 代替 AsyncClient），但「準備資料庫、接到測試庫、給一個 client」三件事都在；前端的 `src/test/setup.ts` + `server.ts` 是同一個東西。
**學習者的程度（2026-10-27）**：讀得懂測試程式本身（三段式、`assert`、一行對一步），讀不懂 conftest 這種「準備用的」程式，這是正常的，不要逼。

**收尾一句話**：把三關的 curl 寫成程式，一個指令 30 秒驗完；紅了讀最後一行 `assert 實際 == 預期`；改壞了沒有錯誤訊息的 bug 只有測試抓得到。
**題目只出有觀念的**（曾經問「`-k` 中文為什麼失敗」「測試庫為什麼要不同」被嫌沒意義）：(1) `assert 200 == 401` 拆三個小問題（上面步驟 5）；(2) **用準備、動作、斷言三段，用中文寫「電腦改密碼後手機被登出」要測什麼**。他答「兩台登入 / A 改密碼 / B 換票 401」就對了，再補一句「A 自己換票要 200」（補發那一半），然後貼 333 行 `test_改密碼成功` 給他對：多了舊密碼登入 401、新密碼登入 200 兩個斷言。
**動手玩**：`LEARNING.md` 關卡 4 的「自己寫一個」（照 333 行的樣子寫 `test_登出所有裝置後兩台都401`）。

### 關卡 5：資料庫遷移（Alembic）

**搭配看的程式**：`backend/models.py`（櫃子長什麼樣）；`backend/migrations/versions/0001～0009`（九張施工單，一檔一張；0002 最短最好讀）；`backend/Dockerfile:69` 的 CMD（啟動時先 `alembic upgrade head`）；`.github/workflows/ci.yml` 的「遷移檢查」那步

**前置**：後端能連到本機那個 `neondb`；`uv` 找不到就先 `$env:Path = "$env:USERPROFILE\.local\bin;$env:Path"`。這關不動 Neon 的資料，只看和產生檔案；真的 downgrade 留到關卡 11。

**先講名詞**：資料表結構（櫃子）vs 資料（放進去的東西）、遷移 = 改櫃子的施工單（有「做」upgrade 和「拆」downgrade 兩個方向）、Alembic = 管施工單的工具、`alembic_version` = 資料庫裡記「做到第幾張」的一筆。關卡 5 之前用 `create_all` 只能「沒有就建」不能改，加欄位要砍表、資料全丟。

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | `uv run alembic current` | `0009 (head)` | 資料庫站在第九階，`head` = 最高階 |
| 2 | `uv run alembic history` | 九行由新到舊，`0003 add user nickname`、`0004 remove user nickname` | 問他 0003 + 0004 合起來做了什麼（什麼都沒做）→ 為什麼不能刪：正式環境照順序做過、`alembic_version` 記 0009、0005 的 `down_revision` 指著 0004，刪了鏈就斷。施工單是歷史，做錯再開一張改回來 |
| 3 | `uv run alembic check` | 一堆 INFO，最後 `No new upgrade operations detected.` | 程式的櫃子和資料庫的櫃子一致 |
| 4 | `models.py` 的 `User` 在 `last_login_at` 下面加 `nickname: str \| None = None`（4 格縮排），存檔，再 `check` | `Detected added column 'user.nickname'`、`FAILED: New upgrade operations detected` | CI 的「遷移檢查」就是它。問：這時 `pytest` 會過嗎？會，測試庫用 `create_all` 直接照 `models.py` 建，永遠一致；只有走施工單的庫（本機 `neondb`、正式）才對不上。這是關卡 20 第 3 題「本機綠、CI 紅」的來源 |
| 5 | `uv run alembic revision --autogenerate --rev-id 0010 -m "add user nickname"`，打開產生的檔案貼 `upgrade()`、`downgrade()` 兩段 | `op.add_column('user', Column('nickname', AutoString(), nullable=True))` / `op.drop_column('user', 'nickname')` | **upgrade 不是「新增」、downgrade 不是「移除」**（學習者這樣以為）：upgrade = 做這張單的事，downgrade = 還原。0004 的 upgrade 就是刪欄位。樓梯比喻：`upgrade head` 往上爬每階跑 `upgrade()`（Dockerfile 每次部署跑）、`downgrade -1` 退一階跑 `downgrade()`（關卡 11 退版），所以 downgrade 必須剛好是 upgrade 的相反。`nullable=True` 是因為表裡已有使用者，`False` 會 `contains null values` 整張 rollback |
| 6 | 收拾：`Remove-Item migrations\versions\0010_add_user_nickname.py`、`git checkout -- models.py`、`uv run alembic check`、`git status` | `No new upgrade operations`、`working tree clean` | 沒套用過直接刪檔；套用過要先 `downgrade -1` 再刪 |

**自動產生會問的**（學習者問「都是自動的嗎」「一次改很多表呢」）：對，`--autogenerate` 比對 `models.py` 和資料庫，差異寫成 upgrade、反過來寫成 downgrade；多張表的差異在同一張單裡，downgrade 反序（0001 兩張表、外鍵順序）。抓得到：加刪表、加刪欄位、索引、unique、外鍵；大多抓到：改型別；**抓不到**：改名（變成 drop + add，資料全丟，要改成 `alter_column(new_column_name=)`）、搬資料（要自己寫 SQL）。所以流程是改 models → autogenerate → **打開看** → upgrade → 連檔 commit，看那一眼是他的工作，AI 改的也要看。一張單只做一件事。
**實務補救**（學習者問「實際上一定會出例外，怎麼補救、怎麼避免」）：三層保護（單在 git 裡刪了 `git checkout` 回來；CI 從空庫 `upgrade head` 鏈斷就紅；規矩「套用過的單不改不刪只加新的」）。補救表：檔案被刪 → `git checkout <commit> -- 路徑` 或照實際結構重寫同編號；兩人同時開單 `Multiple heads` → `alembic merge` 或改 `down_revision`；`alembic_version` 和檔案對不上 → `alembic stamp <版本>`（確定結構真的在那階才用）；有人手動改表 → 開一張單補進歷史；跑到一半失敗 → Postgres DDL 有交易會整張 rollback，修好重跑。**expand / contract**：加欄位先 nullable、部署、寫入、再開單改 NOT NULL；刪欄位先讓程式不讀（部署一版）再刪；改名用 alter_column。請 AI 改表時盯第一張單有沒有 `drop_column` 或 `nullable=False`。

**收尾一句話**：資料庫結構用施工單管，改 models 一定開單、看一眼、套用、一起 commit；每張單能做也能拆；程式換版用 git、資料庫換版用 Alembic。
**題目只問他做過的**（曾經問「套用了 0007 之後要還原的順序」被嗆「我又沒做過」）：(1) 加了 `nickname` 後 `check` 紅、`pytest` 綠，為什麼；(2) 0003/0004 為什麼不能刪；(3) 第 5 步產生的那張（0010）如果是 `nullable=False`，`upgrade head` 會怎樣、為什麼。
**動手玩**：`LEARNING.md` 關卡 5 的 1（downgrade 再 upgrade，會動到 Neon，留到關卡 11 一起做）。

### 關卡 6：前端整理（api / auth / components）— 快速走

**搭配看的程式**：`frontend/src/api/auth.ts`（一個端點一個函式）、`api/client.ts:23`（`baseURL = "/api"`）、`frontend/vite.config.ts:49`（`proxy`）

**前置**：前端開著就好，不改程式、不跑後端指令。讀 `PLAIN.md` 關卡 6 那三句開場。

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | `Get-ChildItem frontend\src -Recurse -Name \| Select-String -NotMatch "test"`，讓他從名字猜 `api/`、`auth/`、`pages/` 放什麼 | 六個資料夾 | 他會說 `auth/` 是「驗證」，修正成「**登入狀態**」（驗證在後端）。給六個資料夾的表：`api/` 跟後端講話、`auth/` 登入狀態與守門員、`app/` 骨架（路由、導覽列）、`pages/` 一頁一檔、`components/` 零件、`schemas/` 表單規則 |
| 2 | 打開 `api/auth.ts`，只看六個 `export async function` 和裡面的 `api.post/get` 那行；問 `login` 打的路徑、為什麼不用寫 `localhost:8000` | `/auth/login`；六個函式各對一個後端端點，裡面沒有任何 token 的事 | 他會說「本機才用 localhost:8000」，修正：**本機也不打**。`baseURL` 是 `/api` 接在前面，相對路徑打「自己現在的網域」，本機 Vite `proxy` 轉給 8000、正式 Vercel 的 `routes` 轉給 Render；前端從頭到尾不知道後端在哪，這就是同站 |

**收尾（不出題）**：`api/` + `auth/` 是登入功能的全部，搬新專案複製這兩個資料夾（`CHAIN.md` 搬家清單）；前端只打相對路徑 `/api`，誰轉發是各環境的事。等他說下一關。

### 關卡 7：多頁面與守門員（React Router）— 快速走

**搭配看的程式**：`frontend/src/auth/RequireAuth.tsx`（三個 `if`）、`app/router.tsx:35～55`（樹狀結構，守門員在外層）、`auth/GuestOnly.tsx`

**前置**：前後端開著，瀏覽器 `localhost:5173`。全部在網址列做，預期值是「網址變成什麼」。讀 `PLAIN.md` 關卡 7。

| 步 | 操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | 登出，網址列輸入 `localhost:5173/settings`；然後在這個登入頁登入 | 變成 `/login`；登入後變回 `/settings` 不是首頁 | `RequireAuth` 三個 `if`：`loading` 顯示載入中 / `unreachable` → `<ServerUnreachable />`（連不上伺服器和重試，2026-12 B1）/ `unauthenticated` → `<Navigate to="/login" replace state={{from}} />`；都不是才 `<Outlet />`。`state.from` 記住本來要去哪，`replace` 讓上一頁不會回到進不去的頁。`router.tsx` 把 `/` 和 `/settings` 放在 `RequireAuth` 的 `children`，新頁面放進去自動被守；`GuestOnly` 反過來包 `/login`、`/register` |
| 2 | 登入狀態，DevTools Network 開著點「設定」「首頁」切換幾次；然後問「把 `RequireAuth` 三個 `if` 刪掉直接開 `/settings`，看得到別人的資料嗎」 | Network **什麼都沒有**（連 `/api/me` 都沒有，關卡 12 的快取 30 秒內不重抓）；看得到畫面殼、看不到資料 | 單頁應用換頁不重載；資料靠 `/api/me`，後端要 Bearer token，沒登入就 401。**前端的守門員、CORS、表單驗證都是體驗，安全永遠在後端做一次** |

**收尾（不出題）**：守門員包在 `router.tsx` 外層，新頁面放進 `children` 自動被守；`Navigate` 帶 `state.from`；前端擋的都繞得過，後端才是真的。等他說下一關。

### 關卡 8：Zustand + axios

**搭配看的程式**：`frontend/src/auth/authStore.ts:25～54`（盒子：四個資料、五個方法）、`auth/authService.ts:30～69`（登入登出動作，每個都是「打 API、改盒子」兩行；`initializeAuth` 啟動時拿 cookie 換票）、`auth/useAuth.ts:15～25`（元件怎麼看盒子）、`api/client.ts:106～146`（兩個攔截器）

**前置**：前後端開著、登入狀態、Console 已 `allow pasting`。

**先講名詞**：store = 全站共用狀態的**盒子**（登入了沒、token 是什麼，整個前端一份），Zustand 做盒子的套件，特點是 React 外面也能讀寫，所以攔截器拿得到 token；攔截器 = axios 在每個請求送出前、回應回來後插的一段程式。

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | Console：`const { useAuthStore } = await import("/src/auth/authStore.ts"); useAuthStore.getState();` | 九樣：`accessToken`、`initialized: true`、`initFailed: false`、`notice`、五個 `ƒ` | 他會問 `create<AuthState>()((set) => ({...}))` 的 `set` 是什麼、為什麼能塞這麼多層。講法：三層看（`create<AuthState>()` 回傳工廠 → 工廠收你的「說明書」函式並把 `set` 塞給它 → 說明書回傳盒子的初始內容和方法）；`set` 是**唯一合法的改盒子工具**，做兩件事：蓋欄位（沒給的不動）、通知看盒子的元件重畫；`set({ accessToken })` 是同名縮寫；`()()` 是 Zustand 給 TS 的固定寫法照抄；Java 對照是 class 四欄位五方法、改欄位要經過 `set` |
| 2 | Console：`useAuthStore.getState().setNotice("我從 Console 改的");` | 頁面上方提示立刻變 | 問「為什麼畫面會變」→ `set` 的第二件事。誰在看盒子：`useAuth.ts:18` 的 `useAuthStore(...)`；誰在改：`authService.ts` 每個動作「先打 API 再改盒子」。資料流一條線：畫面 → `authService` → API → 改盒子 → 元件重畫。`initializeAuth` 是「重新整理還在登入」的來源，換到票或確定沒登入（401）才 `setInitialized()` 讓守門員離開載入中；連不上（網路、5xx、逾時）改標 `initFailed`，守門員顯示「連不上伺服器」和重試（2026-12 B1，原本寫在 `finally`，連不上也當成沒登入） |
| 3 | Console：`const m = await import("/src/api/auth.ts"); useAuthStore.getState().setAccessToken("bad"); await m.getMe();` | Network `me 401 → refresh 200 → me 200`，Console **沒紅字**，印出使用者物件 | 他會問「為什麼 refresh 後重打 me，是登入本來就會打嗎」→ 不是，第二個 `me` 是攔截器 `return api(original)` 重送的（`client.ts:144`），呼叫端只拿到最後的 200，`client.test.ts:41` 的測試名就是「呼叫端完全沒感覺」。登入本身不打 `/me`，那是關卡 12 的 `useMe` |

**收尾一句話**：登入狀態放在一個全站共用的盒子，只能用 `set` 改、改了畫面自動重畫；兩個攔截器讓貼 token 和 401 換票重送對呼叫端透明。
**收尾要講到**：資料流那條線（畫面 → authService → API → 改盒子 → 重畫；每個請求攔截器貼 token；401 換票重送；重新整理 `initializeAuth` 換票回盒子）/ 盒子裡有沒有 token 是前端認定登入的唯一依據。
**題目**（三題，都是「刪一行會怎樣」）：(1) `authService.login` 刪掉 `setAccessToken` → 畫面仍未登入，`/api/me` **不會被打**（`useMe` 看盒子沒 token 不抓，守門員留在登入頁）；延伸：手動 `getMe()` 會 401 → refresh 200 → me 200 而且人就登入了，因為 cookie 已有 refresh token、攔截器會寫回盒子；(2) `initializeAuth` 拿什麼換票、刪掉 `setInitialized()` 卡哪 → cookie 的 refresh token；卡「載入中」，`selectStatus` 看 `initialized` false 就回 `loading`，`RequireAuth` 走不到後面；連不上時不標 `initialized`、改標 `initFailed`（守門員顯示重試，2026-12 B1；原本寫在 `finally`，連不上也當成沒登入）；(3) 為什麼換底層畫面不用改 → 畫面只碰 `useAuth()` 和 `authService.*` 兩個介面，關卡 6 定的，關卡 8 換的是介面底下。
**動手玩**：`LEARNING.md` 關卡 16 的 1、2 用測試看同一件事。

### 關卡 9：Docker 與 CI — 快速走

**搭配看的程式**：`backend/Dockerfile`（17～69：兩個階段，套件清單先、程式碼後、非 root、CMD 先遷移再起 uvicorn）、`.github/workflows/ci.yml`（`name:` 就是 Actions 頁的步驟名）

**前置**：本機沒 Docker，全部看 GitHub Actions 的 log。讀 `PLAIN.md` 關卡 9。**先講名詞**：image（整台機器的快照：OS、Python、套件、程式）、容器（image 跑起來的一個實例，Render 上就是一個）、CI（每次推程式自動跑一串檢查，就是 PR 上那兩個綠勾）。

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | 在 `backend`：`uv run ruff check .`、`uv run ruff format --check .` | `All checks passed!`、`N files already formatted`（數字以輸出為準，2026-12-08 是 37） | CI 的 Lint、Format check 兩步，推之前本機跑就不會紅 |
| 2 | Actions → 最新一列 → `backend` job → 展開 **Docker build** 和 **Smoke test** | Docker build：`[builder 1/5] FROM python:3.13-slim` … `[builder 4/5] COPY pyproject.toml uv.lock` → `[builder 5/5] RUN uv sync` → `[stage-1 ...]`；**不會有 `CACHED`**（Actions 每次是全新機器，沒有上次的層；`CACHED` 只在同一台機器第二次 build 或特別設了快取才出現，曾經寫「找 CACHED」是錯的）。Smoke test：前幾行 `curl: (7) Failed to connect` 不是錯（容器先跑 `alembic upgrade head` 再起 uvicorn，迴圈每秒試一次最多 30 次），然後 `{"message":"pong"}`、`✅`、`/api/health` 的 `db: ok`、`migration` 是最新遷移的編號（2026-12-08 是 `0009`）、`version: null`（CI 沒有 Render 的 `RENDER_GIT_COMMIT`） | 一層一個指令；套件清單先 COPY、`uv sync` 完才 `COPY . .`，有快取的機器（Render、本機 Docker）改程式碼不用重裝套件。兩個階段：builder 裝套件，stage-1 只複製 `.venv`、用 `app` 使用者跑，image 裡沒有 uv 和編譯工具。CI 從空機器跑一遍，本機綠不代表 CI 綠 |

**收尾（不出題）**：Dockerfile 套件清單先、程式碼後是為了快取；CI 從空機器 build → 跑起來 → 打 `/api/ping`、`/api/health`，Render 部署做同一套；smoke test 是「跑起來打一下」。等他說下一關。
**動手玩**：`LEARNING.md` 關卡 9 的 1、4（要 push，開練習分支）。

### 關卡 10：部署（Render + Vercel + Neon，同站）— 快速走

**搭配看的程式**：`frontend/vercel.json`（`routes` 一條：`/api/*` 轉 Render，順便加上 `x-origin-secret` 標頭；`rewrites` 一條：其他回 `index.html`）、`render.yaml`、`backend/config.py` 的 `cookie_secure`、`cors_origins`

**前置**：線上網址：後端 `https://jwt-auth-demo-backend.onrender.com`，前端 `https://jwt-auth-demo-zeta.vercel.app`（學習者的）。**不改任何平台設定，只看**。讀 `PLAIN.md` 關卡 10。**先講名詞**：Render（跑後端容器）、Vercel（放前端靜態檔）、轉發（`routes` 做的事：Vercel 自己去打 Render 再把回應給瀏覽器，瀏覽器只看到 Vercel；**不是轉址**，轉址是叫瀏覽器換網址就跨站了）。

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | `curl.exe -s -i https://<前端網址>/api/health` | `200`；`Server: Vercel`、`X-Render-Origin-Server: uvicorn`、`Rndr-Id`、`Cf-Ray: ...-HKG`、`X-Vercel-Id: hkg1::...`、`X-Request-Id`、`Cache-Control: no-store`、`X-Vercel-Cache: MISS`、`Strict-Transport-Security`、`Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`、`Referrer-Policy: no-referrer`、`X-Content-Type-Options: nosniff`、`X-Frame-Options: DENY`；JSON `db: ok`、`migration` = 最新遷移的編號（2026-12-08 是 `0009`）、`version` = main 最新 commit | 用標頭表講整條鏈：瀏覽器看到的是 Vercel；Vercel 背後真的打了 Render（uvicorn）；Render 前面還有 Cloudflare（`Cf-Ray`，是 Render 的前門，算在 Render 那一側；關卡 17 的 `TRUSTED_PROXY_HOPS=2` 數的是 `X-Forwarded-For` 裡被接上去的段數，不是經過幾家公司）；`X-Request-Id` 與 `no-store` 是自己的 `main.py` 加的，`Content-Security-Policy` 那四個是後端 `security_headers.py` 給 `/api` 回應加的（2026-12），都真的到了線上；`X-Vercel-Cache: MISS` 是 `no-store` 的效果；HSTS 是 Vercel 加的。`version` 對上 `git log` 的 commit = 合併後 Render 自動部署成功；`migration` 是最新那張 = 正式庫（`jwt-auth-demo-prod`）也升到最新 |
| 2 | 瀏覽器開前端網址，F12 Network，用線上帳號登入，點 `login` → Response Headers 的 `set-cookie`；看 Network 裡 `/api/` 請求的網址 | `...; Path=/api/auth; SameSite=lax; Secure`（本機沒有 `Secure`）；全部 `vercel.app`，沒有 `onrender.com` | `COOKIE_SECURE` 在 Render 設 true、本機預設 false。瀏覽器從頭到尾不知道 Render 存在，cookie 的同站條件成立；前端直接打 `onrender.com` 的話 cookie 屬於另一個網域、refresh 不帶、重新整理就掉（`DEBUGGING.md` 第一批坑）。順便：`retry-after`、`x-ratelimit-*` 線上也在；`content-encoding: br` 是 Vercel 壓縮的 |

**收尾（不出題）**：瀏覽器只看到一個網域，Vercel 轉給 Render，Render 前面還有 Cloudflare；`version` 對上 commit 就是部署成功的證明；線上 cookie 多 `Secure`。等他說下一關。
**動手玩**：`LEARNING.md` 關卡 10 的 2（故意跨站，要改 Vercel 設定，先說）。

### 關卡 11：維護 — 快速走 + 備份還原演練

**搭配看的程式**：`backend/main.py` 的 request log middleware（`request_id`、`duration_ms`）、`/api/health`；`docs/RUNBOOK.md` 第 0 節（上線後檢查清單）、第 6 節（備份還原演練）

**前置**：Render 後台、Neon 後台能開。演練在**正式**的 Neon 專案 `jwt-auth-demo-prod` 做，只動一個演練帳號；用的是免費方案內的功能（6 小時還原窗、開分支），**不會跳付費頁**，先講。讀 `PLAIN.md` 關卡 11。

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | 拿關卡 10 用 curl 打線上 `/api/health` 時回應的 `X-Request-Id`，Render → 服務 → Logs → 搜那串 | 一行 JSON：`"request_id"` 同一個、`"time"` 和回應的 `Date` 一樣、`"path": "/api/health"`、`"status": 200`、`"duration_ms": 16.1` | 使用者回報問題時請他給 `X-Request-Id`，直接搜。欄位表：`status`（搜 500、一堆 401）、`duration_ms`（登入 100 上下正常、1 是沒比對、幾千是冷啟動）、`path`（同 IP 連打 login）、`level: ERROR`（沒接住的例外附 traceback）。本機文字、線上 JSON（`render.yaml` 的 `LOG_JSON=true`），欄位一樣 |
| 2 | 備份還原演練，照 `RUNBOOK.md` 6.1 的 9 步一步一步給：註冊 `drill@example.com` 登出 → `jwt-auth-demo-prod` 的 SQL Editor 查到它、記時間 → `SELECT now();` 再 `DELETE` → 線上登入失敗 → Branches → main → Restore from history，時間選「建立之後、刪除之前」留一分鐘緩衝（Neon 選單是台灣時間就 +8）→ 線上登入成功 → `/api/health` 一樣 → 刪 `production_old_<時間>` 分支 → 清演練帳號 | 還原幾秒完成；多一個 `production_old_2026-...Z` 分支；登入回來；`db: ok`、`migration` 不變；Render 什麼都沒動 | **清演練帳號會撞外鍵**（`refreshtoken_user_id_fkey`，`models.py:28`）：登入後表裡有 refresh token 指著他，而且只要換過一次票就有蓋章的舊列留著，網站的「登出」只刪這次登入的票（2026-12 起連同這次登入換過的舊列一起刪），別次登入（別的瀏覽器、沒按登出就關掉的）留下的還在，不夠。**先按「登出所有裝置」**（`revoke_all_refresh_tokens` 整排刪），再 `DELETE FROM "user"`。曾經叫他「登出再刪」是錯的，學習者自己試出「登出所有裝置」才對。正式專案有刪帳號功能時用 `ON DELETE CASCADE` 或先呼叫 `revoke_all`；這裡沒有，保留預設的「擋」是保護 |
| 3 | **Render 退版**（`RUNBOOK.md` 第 2 節；5 分鐘，按按鈕不改設定）：先 `curl.exe -s https://<前端網址>/api/health` 記下 `version` → Render → 服務 → Events → 上一個 **Deploy live** → 「…」→ **Rollback to this deploy** → 等 Live → 再打 `/api/health` → 然後 **Manual Deploy → Deploy latest commit** 回最新 → 再打一次 → **Settings → Build & Deploy → Auto-Deploy 改回 After CI Checks Pass**（2026-12 補的，一定要做） | 退版後 `version` 變成上一個 commit、`db: ok`、`migration` 不變；回最新後 `version` 回到 main 的 commit；Auto-Deploy 那欄是 After CI Checks Pass | 退版只換線上的 image，main 上壞的程式還在，Auto-Deploy 改回來或手動部署又會部署壞的，所以退完要修 main。**在 Dashboard 退版，Render 會自動把 Auto-Deploy 關掉**（免得下次 push 又把壞的部署上去）：2026-10-28 帶這步時沒改回來，之後五週合併的後端都沒上線，12-07 驗證 `/api/health` 才發現（`migration` 還是 0006、`version` 停在 10-28）。讓他自己去 Settings 看那一欄。退版**不退資料庫**：壞的那版若跑了「刪欄位、改型別」的遷移，舊版程式可能壞，這就是關卡 5 的 expand / contract。Render 免費方案保留舊 image 可以退，k8s 版是 `rollout undo`（關卡 23） |
| 4 | **本機 alembic 退版**（`RUNBOOK.md` 第 3 節情境 C；只在本機 `neondb`，**不碰正式**）：在 `backend`：`uv run alembic current` → `uv run alembic downgrade -4` → `uv run alembic current` → Neon（`jwt-auth-demo` 的 `neondb`）Tables 看表 → `uv run alembic upgrade head` → `current` | `0009 (head)` → `Running downgrade 0009 -> 0008`、`0008 -> 0007`、`0007 -> 0006`、`0006 -> 0005` → `0005` → `processedevent` 表不見了（0006 的 `downgrade()` 是 `drop_table`），`refreshtoken` 少了 `family_id` 欄（0008 的 `drop_column`）、`user` 少了 `token_version` 欄（0009 的 `drop_column`） → `Running upgrade 0005 -> 0006`、`0006 -> 0007`、`0007 -> 0008`、`0008 -> 0009` → `0009 (head)`（0007 是 email 轉小寫的資料遷移，`downgrade()` 不做事；0008 是 refresh token 的 `family_id`、0009 是 `user.token_version`，都只加欄位。所以要退四階才看得到表消失；順便講「資料遷移常常退不回去」，以及升回去時舊票的 `family_id` 是 0008 自己補的值、每個人的 `token_version` 從 0 開始（0009 的 `server_default`），退版前的版本號就丟了） | 這是關卡 5 看過的 `downgrade()` 真的跑一次：退一階跑那張單的 downgrade、升回去跑 upgrade，`alembic_version` 跟著變。**正式環境不手動 downgrade**，原則是 roll forward：再開一張單修正（RUNBOOK 第 3 節情境 B）；因為 downgrade 會刪資料（這裡 `processedevent` 整張表沒了），而且 Render 上跑的程式還是新版，會找不到表。本機練是為了知道那張單的兩個方向都對 |

**跳過的兩樣，要明講**：Sentry（`/api/_boom` 要改 Render 的 `ENABLE_DEBUG_ENDPOINTS`，看一封 email 學習量少；關卡 20 動手玩 5 用本機 `/api/_boom` 看 ERROR log 就夠）；換 `JWT_SECRET`（`RUNBOOK.md` 第 4 節讀過知道結論就好：換了不會把大家登出，因為 refresh token 跟密鑰無關，只有手上的 access token 失效、下次換票自動拿新的）。

**收尾用這張表**（三種「退」各退不同的東西、彼此獨立，壞掉先判斷壞的是哪一層）：Render Rollback 退線上程式（驗 `version`；不退資料庫；退完修 main、Auto-Deploy 改回來）/ `alembic downgrade -1` 退資料庫結構（只在本機；正式 roll forward）/ Neon Restore 還原資料（整庫回到那一刻；6 小時窗）/ `request_id` 不是退是找。2026-10-28 學習者四個演練都親手做過。
**收尾（不出題）**：`request_id` 串前後端；`/api/health` 一個網址答三件事（活著、資料庫通、哪一版，`version` 對 main 的 commit）；還原是整個資料庫回到那一刻不是只有一筆，先用 Time Travel 看回到哪一刻損失最小，還原窗 6 小時所以發現得早最重要；沒有還原過的備份不算備份（6.2 的 `pg_dump` 週末 Mac 做）；程式退版按一下但不退資料庫、退完修 main、Auto-Deploy 改回來（Render 會自動關掉它）；資料庫正式不退、roll forward。等他說下一關。
**動手玩**：`LEARNING.md` 關卡 11 的 1（`/api/_boom` 看 Sentry，要改 Render 環境變數，先說）。

### 關卡 12：TanStack Query

**搭配看的程式**：`frontend/src/auth/useMe.ts`（十行宣告：key `["me"]`、`queryFn: getMe`、`enabled` 沒登入不抓）、`api/queryClient.ts`（`staleTime: 30_000`、`retry: 1`、最下面 `subscribe` 看 token 消失就 `clear()`）、`components/UserPanel.tsx:20`（`isFetching`、`refetch`、`dataUpdatedAt`）、`app/AppLayout.tsx:22`、`pages/HomePage.tsx:8`（另外兩個 `useMe()`）

**前置**：前後端跑起來。讀 `PLAIN.md` 關卡 12。**先講名詞**：快取（抓回來存一份在記憶體）、query key（快取裡每份資料的名字，一樣就共用）、fresh / stale（30 秒內新鮮不重抓、過了算過期下次有人要就重抓）。

| 步 | 操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | 登出、Network 清空、過濾 `me`、登入 | **一個** `/api/me` | 三個元件都顯示 email，但 key 都是 `["me"]`，只抓一次 |
| 2 | 頁面角落 TanStack Query Devtools 圖示 → 找 `["me"]` | 剛登入綠色 fresh，30 秒後 stale；**Observers: 3** | 他會問「Observers 3 是三個地方在用？在哪三個？」→ `Get-ChildItem frontend\src -Recurse -Include *.tsx \| Select-String -SimpleMatch "= useMe()"`（`-SimpleMatch` 讓括號照字面比對，不加的話 `()` 是正規表示式的空群組，連 `import { useMe }` 都列出來；`= ` 是只留真的呼叫的那三行，不列註解裡的 `useMe()`）：`AppLayout.tsx:22`（導覽列）、`HomePage.tsx:8`（首頁標題）、`UserPanel.tsx:20`（面板）。每呼叫一次 `useMe()` 一個 observer；切到登入頁 observers 變 0 但快取還在 |
| 3 | 首頁按「重新取得我的資料」 | 按鈕「更新中...」、「上次更新」時間變、Network 多一個 `/api/me`、Devtools 回 fresh；Devtools 的 Last Updated 和畫面的「上次更新」**一樣** | 畫面那個時間就是 `useMe()` 回的 `dataUpdatedAt`，套件記的，不用自己存 |
| 4 | 等超過 30 秒（stale），切到別的瀏覽器分頁再切回來 | Network 自動多一個 `/api/me`，沒按任何東西 | `refetchOnWindowFocus` 預設：過期了趁你回來更新。關卡 7 切頁 Network 空的是因為還在 30 秒內 |
| 5 | Network 清空，登出 | **沒有** `/api/me`（更沒有 401）；Devtools 的 `["me"]` 消失 | `enabled: status === "authenticated"` 沒登入不啟動；`queryClient.ts` 的 `subscribe` 盯「token 從有變沒有」就 `clear()`，因為 key 不含使用者 id，A 登出 B 登入不清會閃 A 的 email |

**收尾一句話**：前端狀態分兩種，櫃台自己的（token、提示）留 Zustand，後端資料的副本交給 Query，它管抓、存、新鮮過期、載入中、錯誤、重抓。判斷只用一條：**後端有沒有正本**。
**收尾要講到**：分工表（`accessToken`/`initialized`/`notice` → Zustand；`me`、之後練習專案的資料 → Query）/ 關卡 8 之前要自己寫的六件事現在是十行宣告 / Query 的快取也在記憶體，和 Zustand 的差別不是存哪而是有沒有正本可抓（學習者答題時說「Zustand 刷新就不見」，要修正）。
**題目**（三題）：(1) `staleTime` 改 0 / `Infinity`，第 4 步怎麼變 → 每次切回都重抓 / 永遠不自動重抓只剩 `refetch` 和登出清；(2) 拿掉 `enabled`，登出後 Network 會出現什麼 → `me 401 → refresh 401 → clearSession`，已經登出還會再看到一次「登入已過期」；(3) 之後練習專案裡「某個月的資料列表」放哪、key 怎麼取 → Query，後端有正本；`["items", "2026-10"]`，從大到小排、月份進 key 各月一份快取、新增後 `invalidateQueries({ queryKey: ["items"] })` 一次全過期。
**動手玩**：`LEARNING.md` 關卡 12 的 4（拿掉登出清快取，看 B 閃 A 的 email）。

### 關卡 13：工程品質基線 — 快速走

**搭配看的程式**：`backend/routes/auth.py:229～231`（`assert user.id is not None` 的註解）、`backend/models.py:10`（`id: int | None` 的理由）、`backend/security.py:56`（`DUMMY_PASSWORD_HASH`）、`backend/pyproject.toml`（ruff、pyright 設定）、`.github/dependabot.yml`

**前置**：前後端套件裝好、後端開著。讀 `PLAIN.md` 關卡 13。**先講名詞**：lint（掃寫法：沒用的 import、到不了的程式）、formatter（只管排版，全自動改，沒有爭論）、型別檢查（不跑程式，看型別對不對，最常抓「這個值有時候是 None」）。關卡 9 跑過 ruff 兩個、關卡 4 跑過 pytest，這關補 pyright 和前端。

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | 在 `backend`：`uv run pyright` | `0 errors, 0 warnings, 0 informations` | CI 的 Type check 那步 |
| 2 | `routes\auth.py:231` 的 `assert user.id is not None` 整行刪掉，存檔，再 `uv run pyright`；然後 `git checkout -- routes/auth.py` | `4 errors`，指向後面用 `user_id` 的四行（`lock_user`、`create_access_token`、`delete_expired_refresh_tokens`、`issue_refresh_token`），訊息有 `int \| None` | `models.py:10` 的 `id: int \| None`：剛 `User(...)` 還沒存進資料庫時真的是 None。那四個函式要 `int`。`assert` 做兩件事：對型別檢查器說「從這行起是 int」、執行時真的 None 就立刻炸。沒有它程式照跑、pytest 照綠（查出來的 user 永遠有 id），哪天傳進一個沒 commit 的物件才 500；pyright 把「哪天」提前到存檔當下 |
| 3 | 在 `frontend`：`npm run format:check`、`npm run lint`、`npm run typecheck` | 三個都綠；eslint 和 tsc **沒輸出就是過** | 前端的三樣，`npm test` 留到關卡 16 |
| 4 | 後端視窗開著，curl 登入兩次：不存在的 email `nobody@example.com`、存在的 email 打錯密碼；各跑兩三次，看 request log 的 `duration_ms` | **同一個範圍、差距沒有固定方向**（本機約 900～1100，第一次幾千是 Neon 冷啟動） | 兩條路都做「查一次資料庫 + 比對一次 bcrypt」：帳號不存在那條用 `DUMMY_PASSWORD_HASH` 對假雜湊照樣比一次。沒有它，不存在會少 100 毫秒、穩定地比較快，量幾十次就能列出哪些 email 有註冊。本機 Neon 來回的抖動比 100 毫秒大所以看不太出來；正式環境資料庫同機房（來回 1 毫秒）就很明顯。**不要預期「兩個都接近 100 毫秒」**（曾經這樣寫，本機看到的是 900 多） |

**收尾（不出題）**：四種檢查各抓一種錯，推之前八個指令全跑，CI 跑一樣的；型別檢查把「哪天會炸」提前到存檔當下，`assert` 是對它說「我保證」；安全細節照正式專案做（timing、`IntegrityError` 接住、`to_thread`、JWT `require exp`）。Dependabot 看 GitHub → Insights → Dependency graph 就好，另一個對話已加 CodeQL 與 audit。等他說下一關。
**動手玩**：`LEARNING.md` 關卡 13 的 2（前端 strict）、5（註冊競態）。

### 關卡 14：Zod + React Hook Form — 快速走

**搭配看的程式**：`frontend/src/schemas/auth.ts:16～20`（`passwordSchema` 三條規則，對 `backend/schemas.py:13～29`）、`:33～41`（`refine` 跨欄位）、`components/RegisterForm.tsx:20～22`（`useForm` + `zodResolver` + `mode: "onTouched"`；2026-12 前是 `onChange`，改的理由在 `LoginForm.tsx` 開頭）、`api/client.ts` 的 `getErrorMessage`（422 陣列用「；」串）

**前置**：前端跑起來。讀 `PLAIN.md` 關卡 14。**先講名詞**：schema（欄位與規則的宣告，前端版的 `UserCreate`）、Zod（寫 schema 的套件，一份同時出驗證和型別 `z.infer`）、React Hook Form（管欄位的值、碰過沒、錯誤、能不能送）。

**他有表單經驗，會說「這關可以快速過」**：照規則抽一題確認：「把 `RegisterForm.tsx:21` 的 `resolver` 拿掉，空白表單送出會怎樣？回幾號、訊息顯示在哪、靠哪邊的規則？」答對（422、前端按鈕下方、後端規則）就只講收尾；答錯（曾經答「400、顯示在後端」）就實際做下面第 2 步。

| 步 | 操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | 對照兩邊的三條密碼規則；`/register` 密碼打 `short`、中文、`Passw0rd!x` | 中文：前端提示和後端 422 的 `msg` 同一句（後端前面多了 Pydantic 加的 `Value error, `）；`short`：規則一樣、字不同，前端 `密碼至少 8 個字元`、後端是 Pydantic 的英文 `String should have at least 8 characters`；正則 `[\x20-\x7E]` 和 `PRINTABLE_ASCII` 同一個區間 | 規則兩邊各一份、要一樣。2026-12 起 `mode: "onTouched"`：離開欄位（Tab）才第一次驗、之後邊打邊更新；按鈕不再灰掉（灰掉的按鈕鍵盤跳不到、螢幕閱讀器只念「無法使用」），按下去才把錯的欄位標紅、游標跳到第一個錯的欄位。以前是 `onChange` + 按鈕灰 |
| 2 | `RegisterForm.tsx:21` 的 `resolver:` 那行前面加 `//`，存檔，`/register` 空白送出；看完 `git checkout -- frontend/src/components/RegisterForm.tsx` | 按下去按鈕下方「註冊失敗：value is not a valid email address...；String should have at least 8 characters」 | 這行就是 422 的證據：兩個欄位各一個 `msg`，`getErrorMessage` 用「；」串（關卡 0 第 10 步的陣列）。後端沒「顯示」東西，只回 JSON，顯示是前端做的。前端拿掉後端照樣擋，只是慢一趟、一次只報每欄第一條。（2026-12 前按鈕會灰到填對為止，這步會先看到「按鈕變可按」；現在按鈕本來就能按） |

**收尾（不出題）**：規則一份在 `schemas/auth.ts`，驗證和型別都從它來；前端規則是體驗、後端是安全，兩份要一樣；`z.infer` 不用手寫 type。等他說下一關。
**動手玩**：`LEARNING.md` 關卡 14 的 4（前後端規則不一致會怎樣）。

### 關卡 15：Tailwind CSS — 快速走

**搭配看的程式**：`frontend/src/components/ui.tsx`（`TextInput`、`Button` 的 `buttonVariants` 與 `variant?: keyof typeof buttonVariants`、`Hint`、`Alert`，每個顏色都有 `dark:` 版）、`src/index.css`（一行 `@import "tailwindcss"`）

**前置**：前端跑起來。讀 `PLAIN.md` 關卡 15。他有前端經驗，抽一題確認後只做深色模式。

| 步 | 操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | 抽題：「`buttonVariants` 加一個 `ghost`，`<Button variant="ghost">` 型別會不會過？為什麼不用改 `ButtonProps`？」 | 會過，因為 `variant?: keyof typeof buttonVariants` 從物件的 key 推 | **出題前先看現在的程式**：2026-10-28 之前 `ButtonProps` 是手寫 union，文件卻寫 `keyof typeof`，題目前提錯了；當場讓學習者選，他選改程式（PR #94）。原則同 `z.infer`：型別從定義推，不手抄 |
| 2 | DevTools → ⋮ → More tools → Rendering → `Emulate CSS media feature prefers-color-scheme` 選 `dark` | 底變深、字變淺、輸入框變深色，沒有白底白字 | `ui.tsx` 每個顏色後面那串 `dark:`。漏一個就會有白底白字（`LEARNING.md` 動手玩 2） |

**收尾（不出題）**：class 即樣式、Vite 熱更新；深色每個顏色都要想；共用元件在 `ui.tsx`，加一種按鈕只改物件。等他說下一關。
**動手玩**：`LEARNING.md` 關卡 15 的 2、3。

### 關卡 16：Vitest + MSW（前端測試）— 快速走

**搭配看的程式**：`frontend/src/api/client.test.ts`（五個 `it`；`acceptOnly` 用 `server.use(...)` 臨時換掉 `/api/me` 與 `/api/auth/refresh`，並數呼叫次數）、`src/test/server.ts`（預設的假端點）、`src/test/setup.ts`（`afterEach` 還原）

**前置**：`frontend` 套件裝好。讀 `PLAIN.md` 關卡 16。**先講名詞**：Vitest（前端的 pytest，找 `*.test.ts(x)`）、MSW（前端的測試資料庫：程式照常 `axios.post`，MSW 在網路層接住、回寫好的假回應，不開後端、不連資料庫）。

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | 在 `frontend`：`npm test` | `Test Files N passed`、`Tests N passed`（數字以輸出為準，2026-12-08 是 13 個檔、62 個）；VM 上 `Duration` 可能三十幾秒，括號裡 `environment` 佔大半、`tests` 只有 1%，是 jsdom 啟動慢不是測試慢 | 五個 `client.test.ts` 的名字對回他親手看過的：帶 token（關卡 8 請求攔截器）、401 → refresh → 重送（**關卡 8 第 3 步**）、single-flight（**關卡 1 第 7 步**）、refresh 也失敗 → 清登入（關卡 3 第 3 題）、`_retry`（關卡 3 第 6 步給的攔截器規則）。他沒貼名字就直接列給他對 |
| 2 | `src/api/client.ts:84` 的 `if (!refreshPromise) {` 改成 `if (true) {`，存檔，`npm test`；看完 `git checkout -- frontend/src/api/client.ts` 再 `npm test` | `1 failed`：`× single-flight：同時三個請求 401，只送一次 refresh`、`AssertionError: expected 3 to be 1`、`- Expected 1 / + Received 3`、`❯ src/api/client.test.ts:57:27` 指著 `expect(calls.refresh).toBe(1)`，合計 `1 failed \| 61 passed (62)`；改回來全部 passed（2026-12-08 是 `62 passed`） | 讀法跟 pytest 一樣：Expected 是測試要的、Received 是實際的、箭頭是哪一行。`calls.refresh` 從 `acceptOnly` 來：MSW 的假 refresh 端點每被打一次就 +1，所以能數「前端送了幾次」，用真後端反而難數。跟他在 Network 數到的「3 個 401、1 個 refresh、3 個 200」同一件事，現在機器數、CI 每次數。2026-12 起還有跨分頁的鎖：鎖只讓 3 個排隊，不會變成 1 個，所以這個測試照樣紅；鎖本身在 `refresh.test.ts`（假的鎖）和 e2e 的「兩個分頁同時換票」（真瀏覽器）測 |

**收尾（不出題）**：Vitest 是前端的 pytest、MSW 是前端的測試資料庫，程式一行不改只是網路另一端換成假的；Network 看過的五件事各有一個測試在守；紅字一樣看 Expected / Received 和箭頭那行。等他說下一關。
**動手玩**：`LEARNING.md` 關卡 16 的 2（拿掉 `_retry`；2026-12-08 實跑不會出現 5 秒的 timeout，Vitest 整個卡住，先跟他說 20 秒沒結果就 Ctrl+C，「卡住」就是無限 refresh 的證據，見該題的註記）、5（自己寫 `RegisterForm.test.tsx`）。

### 關卡 17：登入頻率限制（slowapi）

**搭配看的程式**：`backend/routes/auth.py:144`、`:199`（register、login 上的 `@limiter.limit`）、`:208～214`（login 一開頭的每個帳號限制，步驟 8）、`backend/rate_limit.py`（`get_client_ip`，含 uvicorn 那段 ⚠️；下半是每個帳號的失敗次數）、`backend/main.py:97～128`（自己寫的 429 回應與標頭，`detail` 形狀和其他錯誤一致）、`main.py` 的 `/api/_ip`、`backend/Dockerfile:69` 與 `infra/k8s/base/deployment.yaml` 的 `--no-proxy-headers`、`render.yaml` 的 `TRUSTED_PROXY_HOPS=2`

**前置**：後端跑起來。讀 `PLAIN.md` 關卡 17。**先講名詞**：頻率限制（rate limit，超過回 429）、slowapi（端點上一行 `@limiter.limit("10/minute")`，計數存記憶體）、key（誰算同一個人，這裡用 IP）、代理（中間轉手的人，每轉一手在 `X-Forwarded-For` 尾巴接上「我看到的來源」）。每次改 `.env` 都要 `Ctrl+C` 重啟；一分鐘窗口內打過登入的話先等一分鐘。**開始前 `.env` 先加 `LOGIN_FAILURE_LIMIT=1000/minute`**：2026-12 起同一個 email 15 分鐘錯 10 次也會 429，步驟 1～7 只看 IP 這層，不調鬆的話步驟 3、7 會先被帳號那層擋、全部 `429`（實測過）。步驟 8 再拿掉。

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | `1..11 \| ForEach-Object { curl.exe -s -o NUL -w "%{http_code}`n" localhost:8000/api/auth/login -H "Content-Type: application/json" -d '{\"email\":\"a@b.com\",\"password\":\"wrongpass\"}' }` | 10 個 `401`、第 11 個 `429` | `@limiter.limit` 在函式外，第 11 次不進 `login`、不跑 bcrypt（題目 1） |
| 2 | 馬上同一行加 `-i` 打一次 | `429`、`x-ratelimit-limit: 10`、`x-ratelimit-remaining: 0`、`x-ratelimit-reset: <Unix 秒>`、`retry-after: 22`、`{"detail":"請求太頻繁，請稍後再試（上限 10 per 1 minute）"}` | `retry-after` 是 429 的標準標頭；`detail` 是 `main.py:107` 自己寫的，slowapi 預設回 `{"error":...}` 前端讀不到。然後講「這個人是誰」：線上請求經過 Vercel → Render 前門，程式看到的連線來源是 Render 內部、所有人一樣，所以要讀 `X-Forwarded-For`；最左邊客人能填，從右數 hops 段 |
| 3 | 等窗口過，迴圈帶 `-H "X-Forwarded-For: 1.2.3.4"` 打 11 次，再單獨帶 `5.6.7.8` 打一次；先讓他猜 | **實際是 `429`、`401`**（不是文件原本預期的 `429`、`429`） | 預期錯了要直說，然後找根本原因，不要繞 |
| 4 | `.env` 加 `ENABLE_DEBUG_ENDPOINTS=true`，重啟，`curl.exe -s localhost:8000/api/_ip -H "X-Forwarded-For: 1.2.3.4"` | `{"x_forwarded_for":"1.2.3.4","client_host":"1.2.3.4","trusted_proxy_hops":0,"rate_limit_key":"1.2.3.4"}` | **uvicorn 自己也讀這個標頭**：預設相信連線來源是 `127.0.0.1,::1` 的 `X-Forwarded-For`（`FORWARDED_ALLOW_IPS`），在程式拿到請求前把 `client_host` 改掉。本機 curl 從 127.0.0.1 連，被信了。線上 Render 連進容器的來源不是 127.0.0.1，不受影響 |
| 5 | `Ctrl+C`，`uv run uvicorn main:app --reload --port 8000 --no-proxy-headers`，再打步驟 4 | `x_forwarded_for` 還是 `1.2.3.4`，`client_host`、`rate_limit_key` 變回 `127.0.0.1` | 兩層都讀會打架，只留一層：IP 只由 `rate_limit.py` 決定。這次之後 Dockerfile 與 k8s 都明寫了這個參數 |
| 6 | 同一個後端（帶 `--no-proxy-headers`），重做步驟 3 | `429`、`429` | 這才是 `hops=0` 該有的樣子：換假 IP 沒用，全算在 127.0.0.1 |
| 7 | `.env` 加 `TRUSTED_PROXY_HOPS=1`，重啟（帶 `--no-proxy-headers`），等窗口過，重做步驟 3；先讓他猜 | `429`、`401` | 本機沒代理卻設 1，最右邊那段是客人自己填的，換假 IP 就是新的人。hops 必須剛好等於實際段數：太多拿到客人可控的、太少拿到代理的（大家共用）。本機 0、線上 2 |
| 8 | **每個帳號的限制**（2026-12 加的）：`.env` 刪 `LOGIN_FAILURE_LIMIT`、`TRUSTED_PROXY_HOPS=1` 留著，重啟（帶 `--no-proxy-headers`）。每次換一個假 IP 猜同一個帳號：`1..10 \| ForEach-Object { curl.exe -s -o NUL -w "%{http_code}`n" localhost:8000/api/auth/login -H "X-Forwarded-For: 9.9.9.$_" -H "Content-Type: application/json" -d '{\"email\":\"a@b.com\",\"password\":\"wrongpass\"}' }`，再換 `9.9.9.11`、加 `-i` 打一次；先讓他猜 | 10 個 `401`；第 11 次 `429`、`retry-after: 898` 左右、`{"detail":"這個帳號登入失敗次數太多，請稍後再試"}` | 步驟 7 證明了信錯一段的話，換假 IP 就是新的人，IP 的限制永遠到不了。線上 hops=2 的前提是請求經過 Vercel；跳過 Vercel 直接打 Render 網址、自己填標頭，效果一樣。線上現在有 C5 擋這種請求（`origin_secret.py`：沒帶 Vercel 加的 `x-origin-secret` 就 403），但沒設 `ORIGIN_SECRET` 的環境（本機、搬到別的專案還沒設的）還是繞得過，秘密外洩也會回到沒有這層的狀態。所以 `rate_limit.py` 下半另外按 **email** 數失敗次數：15 分鐘 10 次（OWASP 建議 5～10），不管從哪個 IP 來。檢查在比對密碼**之前**：被擋的期間密碼對也進不去（不然攻擊者看「這次不是 429」就知道猜中了），不存在的 email 也照樣數（不洩漏誰有註冊）；成功登入清零。而且是**先記一次、再比對密碼**（`reserve_login_attempt`）：如果是比完才記，比對要等 bcrypt，同時送 30 個猜測會 30 個都通過檢查（`test_rate_limit.py` 有一個同時送的測試）。代價：別人能故意把你的帳號擋 15 分鐘，所以是時間到自己解開，不是鎖死。還擋不住的：一組常見密碼輪流試很多帳號（password spraying），見 `HANDOFF.md` 第 9 節 |
| 收拾 | `.env` 刪 `TRUSTED_PROXY_HOPS=1` 和 `ENABLE_DEBUG_ENDPOINTS=true`，平常的指令重啟 | | |

**他會問的（2026-10-30 實際問了）**：
- 「請求先從 Vercel 再透過 vite config 的 proxy 轉到 Render？中間又經過 Cloudflare？」→ **線上沒有 Vite**：本機轉發是 Vite `proxy`、線上是 Vercel 的 `routes`，同一件事。Cloudflare 是 Render 的前門，算在 Render 那一側；hops 數的是**標頭裡被接上去的段數**，不是經過幾家公司（關卡 10 曾說「hops 在數 Vercel、Cloudflare、Render 這些層」，不準）。
- 「扣掉幾層剩下的就是真 IP？」→ 不是扣掉，是**從右數第 hops 段**（`ips[-hops]`）；攻擊者填在左邊的直接無視。
- 「不同使用者的 IP 一不一樣？」→ 三個位置答案不同：`client.host` 大家一樣、倒數第 1 段（Vercel 出口）很多人共用、倒數第 2 段每人自己的公網 IP。
- 「用兩個使用者的情境逐站講」→ 用 `LEARNING.md` 關卡 17 觀念 2 後面的「三個人同時登入」補充（小明、小美、阿壞的逐站表 + 四種取法對照），那是給他之後回頭看的。
- 「hops 常用嗎、一定要知道嗎、叫什麼」→ 問題本身非常常見（後端在代理後面就要回答），名字各家不同（Express `trust proxy` 直接填層數、uvicorn `--forwarded-allow-ips`、nginx `set_real_ip_from`、Rails `trusted_proxies`），很少自己寫、部署時設一次；要知道到「會設、會用印 IP 的端點驗證」。技術名稱：rate limiting（slowapi 預設 fixed window）、HTTP 429 + `Retry-After`、trusted proxies。

**收尾一句話**：同一個 IP 每分鐘最多 10 次，超過回 429；最左邊客人能填，從右數已知的代理段數取下一個；IP 只能由一個地方決定；IP 可能被繞過，所以同一個 email 15 分鐘錯 10 次也擋。
**題目**（三題）：(1) 第 11 次有沒有跑 bcrypt → 沒有，限制在函式外，順便保護 CPU；(2) 本機 hops=0 帶 `5.6.7.8` 為什麼沒被擋、線上為什麼不會 → uvicorn 預設信任 `127.0.0.1,::1` 的 `X-Forwarded-For`，線上連線來源是 Render 內部；(3) 小明小美在同一個咖啡廳 Wi-Fi，小明錯 10 次小美第一次會怎樣 → 429，同一個公網 IP 共用額度，補法是再加每個帳號的限制或驗證碼。
**動手玩**：`LEARNING.md` 關卡 17 的 2（改上限）、4（拿掉 conftest 的 `limiter.enabled = False`）。

### 關卡 18：SQL 與資料庫

**搭配看的程式**：`backend/models.py:11`、`:27`、`:28`、`:40`（`index=True`、`unique=True`；40 是 2026-12 加的 `family_id`）、`backend/routes/auth.py:152`、`:217`（用 email 找人）、`:281`、`:345`（用雜湊找 refresh token；281 那行後半是 `with_for_update()`）、`:74`、`:92～97`（用 user_id 刪）、`:85`（用 family_id 刪）、`:118`（`lock_user` 用主鍵鎖使用者那一列，2026-12 加的）、`:297`（重複使用偵測）、`backend/dependencies.py:34`（主鍵）、`docs/labs/18-sql.sql`

**前置**：Neon SQL Editor 能開，`docs/labs/18-sql.sql` 開著，不用起後端。讀 `PLAIN.md` 關卡 18。**名詞到那一步再講**（索引、系統表、`EXPLAIN ANALYZE`、N+1、交易、鎖、`FOR UPDATE`），開頭只講「一個 Neon 專案裡有好幾個資料庫」，附三列對照表（`-prod/neondb` 線上、`jwt-auth-demo/neondb` 本機、`jwt-auth-demo/jwtdemo_test` pytest）。這關只能在 `jwtdemo_test` 做；2026-10-20 第一次帶時在錯的資料庫查到「都沒有」，所以**第一步用 SQL 確認，不靠看畫面**。

**量時間的規矩（2026-11-02 實測得來）**：同一句第一次常慢幾十倍（冷快取），**每句跑兩次、貼第二次**；他貼 Neon 上方的 `Execution time` / `Planning` 兩行時，請他改貼文字版計畫，看最後的 `Execution Time` 和 `Buffers`。

| 步 | 操作（lab 的段落） | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | `SELECT current_database();`，對了再跑第 7 段最後那句 count | `jwtdemo_test`；`users 0`、`tokens 0` | 選錯庫會灌 5 萬筆到別的地方；用一句 SQL 確認，比看畫面可靠。他第一次只貼了上方兩行時間，要再請他貼值。**下面的數字都是從空庫起算、id 從 1 開始**：完整跑過 `uv run pytest -q` 之後測試庫通常是空的（每個測試開始前 `TRUNCATE ... RESTART IDENTITY`，2026-12-08 最後一個測試不寫資料）。不是 0（上次 lab 沒清完、pytest 中途停掉）：請他在 `backend` 再跑一次 `uv run pytest -q`，跑完就是空的、id 也從 1 開始；不要叫他手打清表的 SQL（打錯庫就清掉別的資料），也不要用 DELETE（id 不會從 1 重算） |
| 2 | 第 1 段 `pg_indexes` 那句（貼 `tablename`、`indexname`） | 6 列：`ix_refreshtoken_family_id`、`ix_refreshtoken_token_hash`、`ix_refreshtoken_user_id`、`refreshtoken_pkey`、`ix_user_email`、`user_pkey`（`family_id` 是 2026-12 加的；之前 5 列） | 先講索引（書後面的索引頁）、系統表（樓層介紹牌）、`_pkey`（主鍵，Postgres 自動建）。逐個對回 `models.py` 哪一行、程式哪裡用它找；`UNIQUE` 和索引是兩件事（`user_id` 不唯一，一人多張；`family_id` 也不唯一，一次登入換出好幾張）；`btree` 知道名字就好；`"user"` 加引號因為 `user` 是保留字 |
| 3 | 第 2 段兩句 INSERT + count | `users 50000`、`tokens 200000` | 先講 `generate_series`、`\|\|`。第二句 INSERT 每列都用 email 找人，20 萬次幾秒跑完，靠的就是 `ix_user_email` |
| 4 | 第 3 段第一句（email），先講 `EXPLAIN ANALYZE`、`Index Scan`、`Seq Scan` | `Index Scan ... using ix_user_email`；**實際第一次 `34.6ms`**（預期是 <1 ms） | 預期錯了直說，提出猜測：Neon 運算和儲存分開，剛灌的資料不在記憶體 → 下一步驗證 |
| 5 | 同一句再跑 | `0.075ms` | 冷快取 / 熱快取；比快慢要比熱的；Neon 閒置會關機，線上第一個請求也會這樣 |
| 6 | 第 3 段第二句（`lower(email)`），跑兩次 | `Seq Scan on "user"`、`Rows Removed by Filter: 49999`、`Buffers: shared hit=468`、約 `6.7 ms`（約 90 倍） | 逐行讀文字版。索引照 email 原文排，`lower()` 的值不在目錄裡；要就建運算式索引。這個專案沒用 `lower()` |
| 7 | 第 3 段 token_hash 那句，跑兩次 | `Index Scan using ix_refreshtoken_token_hash`；第一次 `read=4`、`2.5 ms`，第二次 `hit=4`、`0.089 ms` | **`Buffers` 的 `read` / `hit` 直接證明第 4、5 步的猜測**；20 萬筆只讀 4 頁；`Index Cond` 和 `Filter` 的差別；`dirtied` 忽略 |
| 8 | `DROP INDEX ix_refreshtoken_token_hash;` 跑一次，查詢跑兩次 | `Seq Scan`、`Rows Removed by Filter: 199999`、`hit=2273`、**約 `11 ms`**（約 120 倍；原本預期「幾十 ms、幾百倍」偏高，因為全在記憶體） | 4 頁 vs 2273 頁的對照表；11 ms 也嚴重：每次換票都讀 18 MB、同時 100 人就 100 倍、表大 10 倍就慢 10 倍 |
| 9 | `CREATE UNIQUE INDEX ...` 建回來，查一次 | 又是 `Index Scan`，`hit=1 read=3`（新索引是冷的） | 索引收一句：資料再多也只翻幾頁 |
| 10 | 先講 N+1（跑倉庫 21 趟 vs 帶名單跑 1 趟），`EXPLAIN ANALYZE SELECT count(*) FROM refreshtoken WHERE user_id = 1;` 跑兩次 | `Aggregate` 包 `Index Only Scan using ix_refreshtoken_user_id`、`rows=4`、約 `0.09 ms` | 兩層由內往外讀；`Index Only`、`Aggregate`；id 1 是 `u1@lab.test`（空庫起算，第 1 步）；`Heap Fetches` 不用管。**一趟很快，慢在趟數 × 網路來回**：Render 與 Neon 同在新加坡（`render.yaml:15`）一趟一兩 ms，本機連過去幾十 ms（常見範圍，不是實測） |
| 11 | 先講 `JOIN`、`LEFT JOIN`、`GROUP BY`、`FILTER`、`LIMIT`，第 4 段 JOIN 那句**不加 EXPLAIN** 先看結果 | 20 列；第一列 `1 u1@lab.test 4 4`；`u1`、`u11` 是 `4 4`，其他 `4 0` | 他會看到 u1、u11 全撤銷、其他都沒撤銷：`u1` 拿第 50000、100000、150000、200000 張，`u11` 拿第 10、50010、100010、150010 張，剛好都被 10 整除。總數仍是一成，分布不平均 |
| 12 | 同一句加 `EXPLAIN ANALYZE`，跑兩次 | `Limit` → `GroupAggregate` → `Merge Left Join` → 兩個 `Index Scan`（`user_pkey`、`ix_refreshtoken_user_id`）；`rows=21`、`rows=81`、`hit` 八十幾（以輸出為準）、約 `0.15 ms`；`Planning Time` 約 3.8 ms 比執行久 | 兩疊照順序排好的卡片一起往下翻；`Limit` 讓它提早停（21 = 20 人 + 多看 1 個才知道換組，81 = 20×4 + 1）；JOIN 要比較多種做法所以想得久。N+1 對照表收一句；ORM 對應 eager loading（`selectinload`），這個專案沒有這種查詢 |
| 13 | 先講情境（同一張 refresh token 同時兩個換票請求，`routes/auth.py` 三個動作）與名詞（交易、鎖、`FOR UPDATE`），`SELECT revoked FROM refreshtoken WHERE token_hash = md5('lab-777');` | `false` | 改之前的值，等一下對照 |
| 14 | 開分頁 B（先 `SELECT current_database();`），A 貼 `DO $$` 那段、B 貼三欄那句，A 按 Run 後馬上 B 按 Run | B：`finished - started` 約 **38.7 秒**、`revoked` 是 `t` | 對回 `routes/auth.py:281`（`with_for_update()`）→ `:320`（蓋章）→ `:297`（重複使用偵測）：只有一個請求換票成功，另一個被當成重複使用。程式裡第二個請求其實更早就在等：`:277` 的 `lock_token_owner` 先鎖住這張票的主人（`:118` `lock_user`，鎖 `user` 那一列），同一個人的換票、登出、改密碼都排隊；lab 只示範票那一列的鎖，道理一樣。**補：B 不加 `FOR UPDATE` 就不會等，會馬上讀到舊值 `false`**（只讀的人不等改的人），所以鎖要加在「讀、檢查、再改」的那一句 |
| 15 | 第 6 段 `EXPLAIN ANALYZE DELETE ... WHERE expires_at < now();` **只跑一次** | `Seq Scan`、`rows=114287`、`Rows Removed by Filter: 85713`、下層 `read=2271`、約 `260 ms` | 先警告 `EXPLAIN ANALYZE` 真的會執行。**不是「一半」**：`g % 14 = 7` 那份到期時間就是灌資料那刻，也過期了，14 份裡 8 份 = 114287。`Delete` 層 `rows=0` 是因為它不回傳資料。程式的 `delete_expired_refresh_tokens` 多了 `user_id` 條件，走索引；全站清理要排程分批 |
| 16 | 第 7 段三句，Run | `users 0`、`tokens 0` | 先刪 refresh token 再刪使用者（外鍵，關卡 11 撞過的）。下次 pytest 也會 TRUNCATE |

**他會問的（2026-11-02 實際問了）**：
- 「RUN 旁邊的 `EXPLAIN` 跟 `EXPLAIN ANALYZE` 按鈕差別？」→ `EXPLAIN` 不執行、只有估計值；`EXPLAIN ANALYZE` 真的跑一次、多了實際值，按鈕版輸出是 JSON（多了 Neon 自己的 `Prefetch`、`File Cache` 欄位）。**對 `DELETE` / `UPDATE` 按它資料會真的動**。他當時先按 Run 清完、再按 `EXPLAIN ANALYZE`，所以看到 `Actual Rows: 0`、`Rows Removed by Filter: 1`；順便講表只剩 1 列卻還讀 468 頁：刪除只是標記，要等 VACUUM 收空間，和「只讀的人看得到舊版本」是同一個設計。

**收尾一句話**：索引是另外維護的目錄，看 `Buffers` 分冷熱；N+1 慢在趟數；同一列要讀、檢查、再改，讀的時候就鎖住。
**題目**（三題）：(1) 拿掉 `models.py:28` 的 `index=True`，`routes/auth.py` 哪些動作會變成一列一列看 → 不只答「user_id」，要答動作：`revoke_all_refresh_tokens`（`:74`；登出所有裝置 `:379`、改密碼 `:433`）與 `delete_expired_refresh_tokens`（`:92～97`；每次登入 `:251`）。換票時的重複使用偵測 2026-12 起改用 `family_id` 刪（`:85`），走的是 `models.py:40` 那個索引，不受影響；(2) 第十四步 B 拿掉 `FOR UPDATE` 會怎樣 → 不等、讀到 A 提交前的 `false`，換成程式就是兩個換票請求都成功，重複使用偵測失效（補：程式裡還有 `lock_user` 先鎖人，只拿掉 `:281` 的 `with_for_update()` 其實不會壞，兩道都拿掉才會；lab 只示範一道）；(3) 怎麼判斷是冷熱不是查詢變快 → `Buffers` 那行，`read` 是去儲存層拿、`hit` 是記憶體裡就有，頁數一樣只是來源不同。
**動手玩**：`LEARNING.md` 關卡 18 的 3（`DB_ECHO=true` 對照 SQL 和程式）。要起後端，先跑 `scripts\setup.ps1` 把套件更新到最新的 main。

### 關卡 19：HTTP 與瀏覽器規則

**搭配看的程式**：`backend/routes/auth.py:34～44`（`set_refresh_cookie`）、`backend/dependencies.py:10`（`HTTPBearer`，沒帶標頭回 `"Not authenticated"`）、`:24～30`（token 錯或過期都回同一句 `"Invalid or expired token"`）、`:42～46`（`ver` 對不上也回同一句，2026-12 加的）、`backend/security.py:62～69`（`sub`、`iat`、`exp`；2026-12 加了 `iss`、`aud`、`ver`）、`:79`（`jwt.decode` 限定演算法，也驗 `iss`、`aud`）、`backend/main.py:153～159`（`CORSMiddleware`）、`:202`（`X-Request-ID`）、`:206`（`no-store`）、`:207～211` 與 `backend/security_headers.py`（API 回應的四個安全標頭，2026-12 加的）、`backend/config.py:57`（`cors_origins`）、`:61`（`cookie_secure`）、`render.yaml:34`（`COOKIE_SECURE`）、`:59`（線上不用設 CORS 的理由）、`frontend/vercel.json`、`frontend/vite.config.ts:49`（`proxy`）

**前置**：後端跑起來（不用 `--no-proxy-headers`）、帳號 `t@test.com` 存在。讀 `PLAIN.md` 關卡 19。**先講名詞**：請求 / 回應的四個部分（請求行或狀態行、標頭、空行、內容，用寄信比喻），`-v` 的 `>`、`<`、`*`。CORS 的名詞（來源、同源政策、CORS、預檢）留到第 8 步再講。

| 步 | 指令或操作 | 預期（2026-11-03 實際） | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | `curl.exe -v localhost:8000/api/auth/login -H "Content-Type: application/json" -d '{\"email\":\"t@test.com\",\"password\":\"Passw0rd!x\"}'` | `*` 先試 `::1` 再連 `127.0.0.1`；`> POST /api/auth/login HTTP/1.1`、`Content-Length: 46`；`< HTTP/1.1 200 OK`、`set-cookie`、`x-ratelimit-*`、`vary: Origin`、`x-request-id`、`cache-control: no-store`、`x-content-type-options: nosniff`、`x-frame-options: DENY`、`content-security-policy: default-src 'none'; frame-ancestors 'none'`、`referrer-policy: no-referrer`；最後 JSON | 逐行對表：`-d` 讓 curl 自動用 POST；46 = JSON 的字數；`-v` 不印內容只說送出了。回應每一行標頭是哪一關加的（17、11、19、CORS；最後四個是 `security_headers.py`，2026-12 加的：JSON 不准被猜成別的型別、不准被嵌進別人的網頁、不載入任何東西、不帶 Referer）。`no-store` 為什麼：含 token 的回應被瀏覽器或代理存起來，下一個人會拿到。原本的第 3 步（三個標頭）在這步一起看完 |
| 2 | 看 `set-cookie` 那行，**讓他自己**把 `routes/auth.py:36～44` 五個參數對到五段，再問 `604800` 幾天、`Secure` 為什麼沒出現 | `HttpOnly; Max-Age=604800; Path=/api/auth; SameSite=lax`，本機沒有 `Secure` | 他答對方向，要補精確：`HttpOnly` 瀏覽器照存照送、只是 JS 讀不到；`SameSite` 是「同站」不是「同網域」，`lax` 擋跨站 POST、點連結（GET 導覽）仍帶；`Max-Age` 是**瀏覽器**保留多久，後端 `expires_at` 是另一個時鐘；`Path` 是「網址開頭是 `/api/auth` 才帶」（他只答「api 端點」） |
| — | 原本的第 4 步（關卡 1 換票四步）跳過：關卡 1 重帶時做過 | | |
| 3 | `curl.exe -s -c jar.txt` 登入，再 `curl.exe -v -b jar.txt localhost:8000/api/me` | `>` 沒有 `Cookie:`；`401`、`www-authenticate: Bearer`、`{"detail":"Not authenticated"}`；沒有 `x-ratelimit-*` | `"Not authenticated"` 是 `HTTPBearer` 找不到標頭擋下的，`get_current_user` 沒跑（和 `"Invalid or expired token"` 不同）。**但沒有 `Cookie:` 也可能是 jar 沒存到**（他換了資料夾跑），要做對照組 |
| 4 | 同資料夾 `curl.exe -v -b jar.txt -X POST localhost:8000/api/auth/refresh` | `> Cookie: refresh_token=...`；`200`、新的 `set-cookie`、`* Replaced cookie` | 對照組成立：帶不帶完全由 `Path` 決定。**提醒**：沒加 `-c jar.txt`，新票只換在 curl 記憶體，jar 裡是已撤銷的舊票，再拿去換就是重複使用（全刪）；關卡 1 用 `-b jar.txt -c jar.txt` 就是為此。換票也沒有頻率限制 |
| 5 | 重新登入（`-c jar.txt` 順便換掉舊 jar），`curl.exe -s -i localhost:8000/api/me -H "Authorization: Bearer <access_token>"` | `200`，`{"id":9,"email":"t@test.com","created_at":...,"last_login_at":<剛剛>}` | 兩張票對照表（怎麼送、送到哪、活多久、JS 讀不讀得到、資料庫有沒有存）；最後一列帶出「沒存資料庫，後端怎麼知道是 9」 |
| 6 | `$t = "<整個 token>"; $p = $t.Split(".")[1].Replace('-','+').Replace('_','/'); $p += '=' * ((4 - $p.Length % 4) % 4); [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($p))` | `{"sub":"9","iat":...,"exp":...,"iss":"jwt-auth-demo","aud":"jwt-auth-demo-api","ver":0}`（`ver` 是這個帳號目前的 `token_version`：2026-12 之後改過密碼或登出所有裝置就不是 0，照關卡 3 做完一輪是 3），`exp` 和 `iat` 差 `1800` | 先講三段與 Base64（不是加密）。**不要叫他手動剪中間那段**：他貼了整個 token，`FromBase64String` 報 non-base 64 character（點、`-`、`_`）；用 `Split(".")[1]`。JWT 用的是網址版 Base64：結尾的 `=` 拿掉、`+/` 換成 `-_`，.NET 只吃標準版，所以指令第二、三句換回來、補 `=`（2026-12 起 payload 多了三個欄位，長度不再剛好是 3 的倍數，不補會報長度錯）。對表 `sub`、`iat`（= 剛剛的 `last_login_at`）、`exp`、`iss`、`aud`、`ver` 到 `security.py:62～69`；`ver` 是關卡 3 登出所有裝置用的版本號 |
| 7 | 登入直接存變數：`$t = (curl.exe -s ...login... \| ConvertFrom-Json).access_token`；再一行：解第二段、`Replace('"sub":"9"','"sub":"1"')`、重包成 `$f`、`foreach ($x in $t, $f) { curl.exe -s -o NUL -w "%{http_code}`n" localhost:8000/api/me -H "Authorization: Bearer $x" }` | 印出 payload，`200`、`401` | **第一次做時 token 已過期**（回應時間晚於 `exp`），401 分不出是簽章還是過期，因為兩者故意回同一句（`dependencies.py:24～25`）→ 預期錯了直說，改做對照組。兩張只差 `sub`、都沒過期、結果不同 = 簽章。`JWT_SECRET` 外洩 = 任何人能假冒任何人 |
| 8 | 先講來源、同源政策、CORS；`curl.exe -s -i localhost:8000/api/health -H "Origin: http://localhost:5173"` 和 `-H "Origin: http://evil.com"`，先讓他猜 | 都 `200`、內容一樣（`{"status":"ok","db":"ok","migration":"0009",...}`，`migration` 是最新遷移的編號，2026-12-08 是 0009）；只有第一個有 `access-control-allow-origin`；兩個都有 `access-control-allow-credentials: true` | 後端沒擋，只是沒給許可，擋的是瀏覽器；curl 不理。CORS 保護用瀏覽器的使用者，不保護 API（保護 API 的是 token）。補：GET 會送到後端，POST + JSON 會先送 `OPTIONS` 預檢，沒許可連正式請求都不送。線上同源（Vercel 代理，`render.yaml:59`），根本不會發生 CORS |

**他追問「用 `JWT_SECRET` 對第一段 + 改過的第二段重算簽章、跟第三段對不上」要詳細講（2026-11-03）**：
- 簽的流程（`security.py:71` `jwt.encode`）：兩段 JSON 各轉 Base64 → 用點接成「要簽的內容」→ HMAC-SHA256(`JWT_SECRET`, 內容) → 轉 Base64 = 第三段。驗的流程（`:79` `jwt.decode`）：切三段 → 拿收到的「第一段.第二段」用自己的祕密重算 → 和第三段比，一樣才看 `exp`、`iss`、`aud`。後端不用記發過哪些 token，所以 access token 不用存資料庫（2026-12 起 `get_current_user` 會再比 `ver` 和資料庫裡這個人的 `token_version`，但這個人本來就要查，一樣不用存 token）。
- HMAC 用剛複習過的 SHA-256 講：公開食譜加一味祕方，繼承「同輸入同輸出、差一字整串翻、倒推不回」，多了「沒祕方算不出」。反問：簽章若只用 SHA-256 沒祕方，攻擊者改完自己算一次填進去就好。
- **動手**（在 `backend`，同一個終端機要有第 7 步的 `$t`、`$f`；換終端機變數就沒了，他第一次就撞到 `IndexError: list index out of range`）：`uv run python -c "import sys,hmac,hashlib,base64; from config import settings; sign=lambda h,p: base64.urlsafe_b64encode(hmac.new(settings.jwt_secret.encode(), (h+'.'+p).encode(), hashlib.sha256).digest()).rstrip(b'=').decode(); t=sys.argv[1].split('.'); f=sys.argv[2].split('.'); print(t[2]); print(sign(t[0],t[1])); print(sign(f[0],f[1]))" $t $f` → 三行 43 字，**第 1、2 行一模一樣**（親手重算 = 後端當初簽的），**第 3 行整串不同**（`$f` 要過關第三段就得填這串，算它需要 `JWT_SECRET`）。程式只讀祕密不印出來。

**他接著問的（2026-11-03，收尾題答完之後）**：
- 「refresh token 用什麼方法做出來、怎麼比對？」→ 先對表（access：內容 + HMAC、重算簽章、不用資料庫、不能中途作廢；refresh：32 個隨機 byte、SHA-256 查資料庫、能作廢），再講產生（`secrets.token_urlsafe(32)` 是密碼學等級亂數，`random` 不行）與換票的四種結果。**動手三步**：(1) `$r = ((Get-Content C:\Users\sandbox\jar.txt | Select-String refresh_token).Line -split "\t")[-1]; $r; $r.Length` → 43 字、`43`；(2) 在 `backend` `uv run python -c "import sys; from security import hash_token; print(hash_token(sys.argv[1]))" $r` → 64 字（帶的人先算好給他對，一字不差）；(3) Neon `jwt-auth-demo` → **`neondb`**（先 `SELECT current_database();`），`SELECT id, user_id, revoked, expires_at, created_at FROM refreshtoken WHERE token_hash = '<64 字>';` → 1 列、`user_id 9`、`revoked f`、`created_at` 和 `/api/me` 的 `last_login_at` 同一秒、`expires_at` 加 7 天。收一句：沒有內容的隨機鑰匙，主人、過期、作廢都記在資料庫。
- 「把註冊、登入、換票、登出的流程跟密碼和比對方式再過一次」→ 先給三樣東西 × 怎麼做、存什麼、放哪、怎麼比對的表，再四個流程各一張「順序 / 做什麼 / 失敗回什麼」表（註冊：422 → 429（`@limiter.limit` 包在函式外，FastAPI 先驗格式才進到它）→ 400 → 503（`MAX_USERS` 額滿，關卡 24-C）→ bcrypt → unique 索引 → 201 不發票；登入：`UserLogin` 不套規則、`DUMMY_PASSWORD_HASH`、同一句 401、簽 access、清過期、發 refresh；打 API：攔截器加標頭、`HTTPBearer`、重算簽章不查資料庫；換票：觸發時機、`FOR UPDATE`、四種結果、舊票標記不刪是留證據；登出 / 登出所有裝置 / 改密碼）。
- **他自己總結後要修的地方**：refresh token「43 字的隨機 byte」→ 是 32 byte 轉成 43 字；「**登入時**比對 refresh token」→ 登入是發，比對在換票和登出，而且是拿雜湊直接查資料庫，不是找到人再比；access token「跑 `JWT_SECRET`」→ `JWT_SECRET` 是 HMAC-SHA256 的鑰匙不是演算法；漏了「簽章對了還要看 `exp`」「內容誰都看得到」。
- 「後端收到的有三段嗎？正確的第三段沒放在後端，怎麼知道長什麼樣？後端有原始的第一、二段嗎？」→ 收到完整三段；**後端什麼都沒存**，拿收到的前兩段當場算「這份內容應該配的第三段」再和收到的比。它只檢查「這個第三段是不是這份內容配的」，不需要知道原始內容。比喻：身分證檢查碼，但公式裡有只有後端知道的祕密。指回他親手重算的第 2 行（沒查任何存起來的東西就和第 1 行一樣）。他最後用自己的話說對了。

**收尾一句話**：請求回應四部分；cookie 五個屬性各擋一件事；兩張票送法、去處、存不存都不同；access token 看得到改不了；CORS 只管瀏覽器讀不讀得到。收尾後問「哪一步要再講一次」。
**題目**（他都答對）：(1) 前端打 `/api/me` 瀏覽器會帶 refresh token cookie 嗎、後端靠什麼認人 → 不會，`Path=/api/auth`；靠 `Authorization` 標頭的 access token（補：標頭是 axios 攔截器自己加的，cookie 是瀏覽器自動帶）；(2) 改 `sub` 冒充別人會怎樣、什麼時候會成功 → 401，除非拿到 `JWT_SECRET`（補：沒限定演算法的系統會被 `"alg":"none"` 騙，`security.py` 有 `algorithms=[...]`）；(3) `evil.com` 的 JS 對 `/api/health` 發 GET，有沒有送到、讀不讀得到 → 有送到、讀不到。
**動手玩**：`LEARNING.md` 關卡 19 的 1（400 改 401 看攔截器做錯事）。

### 關卡 20：讀 log 與除錯（故障演練）

**搭配看的程式**：`backend/main.py:162～225`（request log middleware；`:200` 沒接住的例外記成 `request failed`）、`:310～319`（`/api/_boom`）、`backend/logging_config.py`（文字 / JSON 兩種格式）、`render.yaml:37`（線上 `LOG_JSON=true`）、`docs/DEBUGGING.md`、`docs/drills/README.md`、`LEARNING.md` 關卡 20 觀念 1（流程）、觀念 3（哪個工具抓哪種錯）

**前置**：讀 `PLAIN.md` 關卡 20。**先講名詞**：patch（`git apply` 套上，**不要先打開看**）、基準線（弄壞前先確認本來是好的）；再列除錯流程六步。基準線三步，一次一步：`git pull` + `git status` 乾淨 → 在 `backend` `uv run pytest -q`（約 4 分半，全部 passed，數字以輸出為準，2026-12-08 是 `190 passed`）→ 在 `frontend` `npm test`（全部 passed，2026-12-08 是 13 個檔、`62 passed`）。

**每題的流程**（2026-11-04～05 實際帶法）：`git apply docs/drills/0N.patch` + `git status`（**只看檔名**，請他猜這個檔案管什麼）→ 重現（瀏覽器 + 終端機 A 先按幾下 Enter 空行，貼空行後的 log）→ **用 log 分段**（哪個請求、幾號、`duration_ms`）→ 他說根本原因、先猜哪個工具抓得到 → 跑那個工具 → `git diff` 對答案（**按 `q` 離開 pager**，他第一次以為 `:` 是錯誤）→ `git checkout -- backend frontend` + `git status` 乾淨。每題收「先看了哪裡 / 第幾步定位 / 哪個工具抓到」。

| 題 | 檔案 | 實際症狀與 log（2026-11-04～05） | 定位 | 誰抓到 |
| --- | --- | --- | --- | --- |
| 1 | `routes/auth.py` | 重新整理掉登入；log `refresh 401`、**7 ms**（沒碰資料庫 → 查表前就回）；Response `No refresh token`、Request Headers 沒有 `Cookie:`；**Application → Cookies 列表看不到 `refresh_token`**；登入回應 `set-cookie ... Path=/auth` | 他猜「沒送」→ log 證明有送、被拒 → 沒帶 cookie → `Path` 不符 | **pytest 紅 15 個**（2026-12-08；其餘全過，總數以輸出為準，那天是 `15 failed, 175 passed`）。2026-11-04 帶的時候紅 5 個（當時文件寫 1 個）：換票、重複使用（`200 == 401`，小偷的 cookie 不受 Path 限制）、登出（`1 == 0`）、登出只影響自己、改密碼 |
| 2 | `security.py` | 畫面一切正常；log 反覆 `me 401 → refresh 200 → me 200`，401 都 2～10 ms。他說「手動按了不準」要求乾淨重測：登入後等滿 1 分鐘按一次「重新取得我的資料」→ 一樣三行 | 解開 token（第二段的解法同關卡 19 第 6 步：換回標準 Base64、補 `=`）：`$t = (curl.exe ...login... \| ConvertFrom-Json).access_token; $p = $t.Split(".")[1].Replace('-','+').Replace('_','/'); $p += '=' * ((4 - $p.Length % 4) % 4); $j = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($p)) \| ConvertFrom-Json; $j; $j.exp - $j.iat` → **`30`**；他推出「單位被改成秒」 | **沒有工具**，pytest 全綠（2026-12-08 是 `190 passed`） |
| 3 | `models.py` | **本機登入就 500**（本機 `neondb` 是遷移建的，文件寫「程式正常」不成立）；traceback 最後一行 `column user.nickname does not exist`，`[SQL: ...]` 多了 `"user".nickname` | 最後一行就是答案；他答出「要產生遷移檔」「測試用 `create_all` 所以抓不到」 | **`alembic check`**：`New upgrade operations detected: [('add_column', None, 'user', Column('nickname', ...))]`；pytest 全綠 |
| 4 | `security.py` | 畫面顯示 **`Invalid or expired token`**，**沒有被登出**（文件寫「登入已過期」不成立：那句只在換票失敗時出現，`client.ts:138`；這題換票成功，重送 `/me` 再 401 被 `_retry` 擋下，錯誤丟給畫面）；log `login 200 → me 401 → refresh 200 → me 401`，`retry: 1` 再一輪 | 分段：簽 ✅ 驗 ❌，剛簽好的也被拒、2 ms → 驗簽章那步 | **pytest 紅 18 個**（2026-12-08；2026-11-04 帶的時候 8 個），全部需要驗 access token；`test_tokens.py`「換了演算法」那組反過來了（伺服器只收 HS512、回 200）；`KeyError: 'last_login_at'` 是同一原因的另一種長相；`test_rules.py` 的 `InvalidAlgorithmError: The specified alg value is not allowed` 最直接。他打開檔案看到了 `HS512`：不算錯，但指出錯誤訊息本身就指到那裡 |
| 5 | `frontend/src/api/client.ts` | **不用等過期**：登入 → Network 清空 → Console 貼關卡 1 第 7 步那行（`setAccessToken("bad")` + 三個 `getMe()`）。被登出；3 個 `refresh`：`200`（680 ms）、`401 Refresh token reused`（991 ms）、`401 Invalid refresh token`（1031 ms） | 兩個 401 慢是在等 `FOR UPDATE` 的鎖（關卡 18）；第二個刪了那次登入的全部票，第三個查不到所以是 `Invalid`（2026-12 實測一樣）。「只有一個分頁卻 reused」→ 前端自己送了三次。2026-12 起這個 patch 改兩處：single-flight 永遠 true，加上 `"locks" in navigator` 打錯成 `"lock"`（跨分頁的鎖失效）；只改第一處的話三個 refresh 會排隊、都 200，看不到症狀 | **npm test**：`expected 3 to be 1`，`client.test.ts:57`（2026-12 起另外紅 `refresh.test.ts` 三個：`expected null not to be null`、`expected [] to deeply equal [ 'auth-refresh' ]`、`expected 'resolved' to be 'pending'`，合計 `4 failed \| 58 passed (62)`；e2e 的「兩個分頁同時換票」也紅）；`npm run lint` 也紅（`no-constant-condition`，原本的 patch 就會）；pytest 抓不到。他說「要跑 CI 才知道」→ CI 跑的就是本機同一個指令 |

**碰到的坑**：
- `allow pasting` 只在 Chrome 跳警告時打；沒警告時打會 `SyntaxError: Unexpected identifier 'pasting'`，無害。
- 在 repo 根目錄跑 `uv run pytest -q` → `ModuleNotFoundError: No module named 'models'`、`ERROR collecting`、`1 error in 1.99s`（一個測試都沒跑）→ 要在 `backend`。
- 第 1 題「Application 看不到 cookie」：帶的人用 Playwright 實驗確認瀏覽器**有存** `path=/auth`，但按網址查（`/`）是空的；Application 列表列的是「這頁載入過的網址用得到的」cookie。讓他自己看到：Network → `refresh` → **Cookies** 分頁勾「show filtered out request cookies」（他用這個看到了），或 Console `await fetch("/auth/x")` 再回 Application。教訓：列表空的不代表沒存，看 `set-cookie` 和 Request Headers。

**兩個小實驗**：
- `backend\.env` 加 `LOG_JSON=true`、`ENABLE_DEBUG_ENDPOINTS=true`，**重啟**，`curl.exe -s -i localhost:8000/api/_boom` → `500`。**2026-11-05 帶的時候**是純文字 `Internal Server Error`、沒有 `x-request-id`（例外穿過加標頭的 middleware），學習者遇到 500 時手上沒有 id 可以回報；**同日修掉**（`main.py` 的 `unhandled_error`）：現在是 `{"detail":"Internal Server Error"}` 加 `x-request-id`、`cache-control: no-store`，例外照樣往外丟給 uvicorn 和 Sentry。log 一行 JSON：`"level": "ERROR"`、`"message": "request failed"`、`request_id`、`path`、`duration_ms`、**沒有 `status`**；`exception` 從最後讀：`RuntimeError: 演練：這是故意丟出來的錯誤`，往前是 `raise` 那行與 `main.py` 行號。
- `curl.exe -s -i localhost:8000/api/health` 的 `x-request-id`，在終端機 `Ctrl+F` 搜同一個值 → 一行 `status 200`；`duration_ms 2251` 是 Neon 閒置後醒來（觀念 2 的表「幾秒 = 資料庫或冷啟動」）。
- 收拾：刪兩行、重啟。他問「`LOG_JSON` 為什麼不用留」→ 線上由 `render.yaml:37` 設，本機預設 `False` 給人看；`ENABLE_DEBUG_ENDPOINTS` 才是一定要關的（`_boom` 灌爆 Sentry、`_ip` 洩漏標頭），`render.yaml` 故意沒設。

**他問的**：「log 只看 path 次數，怎麼知道是同一個人在換票？」→ 看比例（換票 vs 登入、vs 在線人數）；`refreshtoken` 每次換票新增一列，`SELECT user_id, count(*) ... WHERE created_at > now() - interval '1 hour' GROUP BY user_id`；程式 bug 對每個人一樣，抽一張 token 就夠；根本解是 log 帶 `user_id`（同日做了：登入、換票、登出、帶 access token 的請求，request log 都多一個 `user_id=` 欄位，`main.py` 的 `_add_user_id`）。「為什麼 `minutes` 改 `seconds` 不會被發現？」→ pyright（型別對）、ruff（語法對）、pytest（拿到就用）、使用者（攔截器自動換票）都放過；只有 code review 看得出 `seconds=settings.jwt_expire_minutes` 單位對不上；防法：檢查數值的測試、名稱帶單位、上線看數字。

**收尾一句話**：先分段再問原因；錯誤從最後一行往上讀；每種工具只抓一類錯，CI 全綠只代表測過的沒壞。
**題目**（他都答對）：(1) AI 說 CI 全綠能直接信嗎 → 不能，第 2 題；補：親自確認改的行為 + 叫它補一個測試；(2) 使用者說一直被登出，第一步 → 看 log 哪個請求 401；補：還要看 `detail`（`No refresh token` / `me 401` 在 `refresh 200` 後 / `reused`，對應第 1、4、5 題）、拿 `x-request-id` 搜；(3) `models.py` 加欄位 pytest 全綠，為什麼線上 500、推之前做什麼 → 測試用 `create_all`、要產生遷移檔；補：`--autogenerate --rev-id 0010（0007 是 email 小寫、0008 是 refresh token 的 family_id、0009 是 user 的 token_version）`、檢查內容、`upgrade head`、`alembic check` 過、和 `models.py` 一起 commit。
**動手玩**：`LEARNING.md` 關卡 20 的 4（讓測試抓第 2 題）。

### 關卡 21：docker compose 與 Playwright E2E

**搭配看的程式**：`infra/compose.yaml`（整個檔案，註解就是講義）；`frontend/e2e/auth.spec.ts`；`frontend/playwright.config.ts` 的 `webServer`；`.github/workflows/infra.yml` 的 `compose`、`e2e` 兩個 job

**前置**：關卡 21 起有兩條路線，預期值一樣。**Mac 路線**要先 `bash scripts/setup.sh --skip-tests` 和 `bash scripts/doctor.sh`，doctor 要印出「關卡 21、22、24…：可以，走 Mac 路線」；沒有就先裝 Docker（Docker Desktop 個人免費、OrbStack 個人免費、`brew install colima docker` 三選一）。**VM 路線**只要能開 GitHub 的 Actions 分頁。指令都在 repo 根目錄下。

**Mac 路線**

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | `docker compose -f infra/compose.yaml up -d --build --wait` | 第一次約 1～2 分鐘；最後兩行 `Container jwt-auth-demo-postgres-1  Healthy`、`Container jwt-auth-demo-backend-1  Healthy`（前面打勾） | `--build` 照 `backend/Dockerfile` 做 image（關卡 9 那份，一個字沒改）；`--wait` 等到**兩個都 healthy** 才回來，不是「起來了」就回來。healthy 的定義在 compose.yaml 的 `healthcheck` |
| 2 | `docker compose -f infra/compose.yaml ps` | 兩列，STATUS 都是 `Up … (healthy)` | 名字是「專案名-服務名-編號」，專案名來自檔案開頭的 `name:` |
| 3 | `curl -s localhost:8000/api/health` | `{"status":"ok","db":"ok","migration":"0009","version":null}`（`migration` 是最新遷移的編號，2026-12-08 是 0009） | 和 Render 上一樣的回答。`version` 是 null 因為 compose 沒給 APP_VERSION；`db: ok` 代表容器裡的後端連到了另一個容器的 Postgres |
| 4 | `docker compose -f infra/compose.yaml logs backend` 找 `Running upgrade` | `-> 0001` 一路到 `-> 0009`，然後 `Application startup complete` | 容器啟動指令先跑遷移再起 uvicorn（Dockerfile 的 CMD）。倉庫是全新的，所以九張施工單全部跑一遍 |
| 5 | `docker compose -f infra/compose.yaml exec postgres psql -U postgres -d jwtdemo -c "\dt"` | 五張表：`alembic_version`、`outboxevent`、`processedevent`、`refreshtoken`、`user` | `exec` 是「進到那個容器裡下指令」。倉庫在容器裡，資料放在具名 volume `pgdata`，`down` 不加 `-v` 資料會留著 |
| 6 | `grep -n "postgres:5432" infra/compose.yaml` | 三行，都是 `DATABASE_URL: postgresql+asyncpg://postgres:postgres@postgres:5432/jwtdemo`（`backend`，和關卡 24 才會起的 `worker`、`consumer`） | 主機名稱是**服務名** `postgres`，不是 localhost：compose 幫兩個容器建了一個內部網路，用名字互相找。localhost 在容器裡是它自己 |
| 7 | `cd frontend && npm ci && npx playwright install chromium`（第一次；下載約 150 MB） | 最後沒有紅字 | Playwright 的瀏覽器不在 npm 套件裡，要另外下載。CI 的 `e2e` job 每次都做這步 |
| 8 | `npm run test:e2e` | 四行 `✓  1 [chromium] › e2e/auth.spec.ts:…`、一行 `✓  5 [production-build] › e2e/security-headers.spec.ts:…`，最後 `5 passed (14.0s)`（秒數會不同；2026-12 加了「兩個分頁同時換票」，批次 3 加了安全標頭那條，原本三行） | 它自己起了兩個伺服器（`playwright.config.ts` 的 `webServer`）：Vite 開發伺服器（`localhost:5173`）跑 `[chromium]` 那四條，`npm run build && npm run preview`（`localhost:4173`，套上 `vercel.json` 的安全標頭）跑 `[production-build]` 那條，所以會先 build 一次、多等十幾秒。兩邊的 `/api` 都代理到步驟 1 的後端。路線：註冊→登入、重整還在、登出被擋、兩個分頁同時換票、正式 build 沒有違反 CSP |
| 9 | `npx playwright test --ui`，點第二個測試 | 視窗左邊列出四個測試名；右邊一步一步重播，每一步旁邊有當時的網址 | 看「重新整理」那一步：網址沒變、標題還在。這就是 refresh cookie 在真瀏覽器裡真的被帶上了（關卡 16 的 MSW 假後端測不到這段） |
| 10 | `cd .. && docker compose -f infra/compose.yaml down -v` | `Removed` 幾行 | `-v` 連 volume 一起刪，下次 up 是全新的倉庫；不加就保留 |

**VM 路線**

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | GitHub → Actions → 左邊 **Infra** → 最新的一個 run | 五個 job：`compose`、`e2e`、`observability`、`k8s`、`messaging`，全綠 | 這個 workflow 只在 PR 和手動觸發跑（`infra.yml` 的 `on`），不想等的話右上 **Run workflow** 自己跑一次，公開 repo 不計分鐘 |
| 2 | 點 `compose` job，展開「compose up」 | `Container jwt-auth-demo-postgres-1  Healthy`、`Container jwt-auth-demo-backend-1  Healthy` | 和 Mac 路線步驟 1 一模一樣的輸出，只是在 GitHub 的機器上 |
| 3 | 展開「Smoke test」 | `"migration":"0009"`（最新遷移的編號，2026-12-08）、`✅ compose 整套跑起來了` | 同 Mac 步驟 3；多檢查「遷移是不是最新的」，用 `ls migrations/versions` 算出來的 |
| 4 | 展開「compose logs」 | `backend-1   \| INFO  [alembic.runtime.migration] Running upgrade 0008 -> 0009`、`Application startup complete` | 同 Mac 步驟 4 |
| 5 | 回上一頁點 `e2e` job，展開「E2E（Playwright）」 | 五行 `✓`，最後 `5 passed`（批次 3 起；之前四行） | 同 Mac 步驟 8；再往上看「安裝 Chromium」那步，就是 Mac 步驟 7 |
| 6 | run 頁面最下面 **Artifacts** → `playwright-report`，下載解壓開 `index.html` | 五個測試各一列，點進去每一步有時間 | 這就是 Mac 步驟 9 的 UI 模式，CI 把它留成檔案 |

**收尾**（你看到的 → 對應的觀念）：`--wait` 等 healthy → 「起來了」和「能服務了」不一樣，和關卡 11 的 ping / health 同一件事 / 服務名當主機名 → compose 的內部網路 / `down -v` → 資料在 volume 不在容器 / `5 passed` → 真瀏覽器驗的是 cookie 真的帶上，元件測試驗的是畫面對不對 / artifact → CI 把證據留下來。收尾後問「哪一步要再講一次」。
**動手玩**：`LEARNING.md` 關卡 21 的 1（把 service_healthy 改成 service_started）、3（改錯一個預期值看報告）。

### 關卡 22：指標（Prometheus + Grafana）與追蹤（OpenTelemetry）

**搭配看的程式**：`backend/metrics.py`、`backend/tracing.py`（兩個檔案開頭的註解就是講義）；`backend/main.py` 第 219～222 行（log 帶 trace_id）、239～242 行（掛上兩者）；`infra/prometheus/prometheus.yml`；`infra/grafana/provisioning/` 兩個檔、`infra/grafana/dashboards/backend.json`（只看每個 panel 的 `title` 和 `expr`）；`infra/otel/collector.yaml`；`infra/compose.yaml` 的 observability profile 三個服務；`.github/workflows/infra.yml` 的 `observability` job

**前置**：同關卡 21（Docker、`doctor.sh` 說關卡 22 可以）；關卡 21 的 compose 跑過一次（image 已經 build）。指令都在 repo 根目錄下。

**Mac 路線**

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | `OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-collector:4318 docker compose -f infra/compose.yaml --profile observability up -d --build --wait` | 五行 `Healthy`：postgres、backend、prometheus、otel-collector、grafana | `--profile` 才多起後面三個，平常 `up` 不會（關卡 21 看到的只有兩個）。指令最前面那個環境變數只給這一條指令用，compose 把它轉給 backend；沒給就不追蹤，開關預設關，和線上一樣 |
| 2 | `for i in $(seq 1 10); do curl -s localhost:8000/api/ping > /dev/null; done; curl -s localhost:8000/metrics \| grep '^http_requests_total'` | `http_requests_total{method="GET",route="/api/ping",status="200"} 1X.0`（X 不固定） | 這就是 Prometheus 每 5 秒抓的東西：純文字、一行一個數字、大括號裡是 label。比 10 大是因為 backend 的 healthcheck 每 5 秒也打一次 ping。`/metrics` 不在 `/api` 底下，所以線上就算打開 Vercel 也轉發不到 |
| 3 | `curl -s -o /dev/null localhost:8000/no-such-path; curl -s localhost:8000/metrics \| grep 'route="unmatched"' \| head -1` | `http_requests_total{method="GET",route="unmatched",status="404"} 1.0` | 亂打的路徑不會變成新的 label 值，一律記 `unmatched`。問他：如果 route 用實際路徑，`/todos/1`、`/todos/2`…會發生什麼？（每個 id 一條時間序列，撐爆 Prometheus：cardinality 爆炸） |
| 4 | 瀏覽器開 `http://localhost:9090/targets` | 一列 `backend`，Endpoint `http://backend:8000/metrics`，State **UP** | Prometheus 是「拉」的：它去抓，程式不知道它在哪。目標寫的是 compose 的服務名，和 `DATABASE_URL` 裡的 `postgres` 同一個道理 |
| 5 | 同頁上方 Query，輸入 `sum by (route) (rate(http_requests_total[1m]))`，Execute、看 Table | 一列 `{route="/api/ping"}`，值大約 0.2～0.5 | `rate` 把「只增不減的總數」變成「每秒幾筆」；Grafana 第一張圖就是這一句。數字小是因為最近一分鐘只有 healthcheck 在打 |
| 6 | 瀏覽器開 `http://localhost:3000` → Dashboards → **JWT Auth Demo backend** | 五個面板：每秒請求數（依路由）、p95 耗時、5xx 比例（5 分鐘）、請求總數（依狀態碼）、目前版本 `dev` | 不用登入是 compose 設的匿名管理員，正式環境絕對不這樣。儀表板不是點出來的，是 `infra/grafana/dashboards/backend.json` 被 provisioning 載入的：進 git、有 diff、別的專案直接複製；畫面上改了存不回去（`allowUiUpdates: false`） |
| 7 | `curl -s -D - -o /dev/null localhost:8000/api/health \| grep -i x-request-id` | `x-request-id: ` 後面 12 個十六進位字（每次不同） | 關卡 11 的 request id。記下來，等一下在 trace 裡找它 |
| 8 | `sleep 8; docker compose -f infra/compose.yaml --profile observability logs --no-color otel-collector > /tmp/collector.log; grep 'Name  ' /tmp/collector.log \| sort \| uniq -c` | 幾行：`Name : GET /api/health`、`GET /api/health http receive`、`GET /api/health http send`、`SELECT` 至少 2 筆 | 等 8 秒是因為 span 先攢著、每 5 秒一批送（BatchSpanProcessor）。一個請求一棵樹：HTTP 的 span 在最外層，`SELECT` 是它的子 span（health 查了 `SELECT 1` 和 `alembic_version` 兩句）；`http receive`／`http send` 是 ASGI 層收送的細節。`/api/ping` 和 `/metrics` 刻意不追蹤（`excluded_urls`），不然每 5 秒一棵樹全是噪音 |
| 9 | `grep -B 30 'x_request_id' /tmp/collector.log \| grep -E 'Trace ID\|Name\|Kind\|http.route\|x_request_id'` | `Trace ID : <32 個十六進位字>`、`Name : GET /api/health`、`Kind : Server`、`http.route: Str(/api/health)`、`http.response.header.x_request_id: Slice(["<步驟 7 的 id>"])` | span 帶著回應的 X-Request-ID：使用者回報「我的 request id 是 ○○」，就能在追蹤系統裡搜到那棵樹。Trace ID 記下來 |
| 10 | `docker compose -f infra/compose.yaml --profile observability logs --no-color backend \| grep 'path=/api/health' \| tail -1` | `request_id=<步驟 7 的 id> method=GET path=/api/health status=200 duration_ms=… trace_id=<步驟 9 的 Trace ID>` | 同一個 id 兩邊都有：從 log 的一行找到 trace，從 trace 找回 log。這就是「三種訊號要能互相找」 |
| 11 | `docker compose -f infra/compose.yaml --profile observability down -v` | `Removed` 幾行 | 關的時候也要帶 `--profile`，不然那三個不會被關掉 |

**VM 路線**

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | GitHub → Actions → **Infra** → 最新的 run → `observability` job | 五步全綠 | 這個 job 的 `env` 給了 `OTEL_EXPORTER_OTLP_ENDPOINT`，所以它同時驗指標和追蹤 |
| 2 | 展開「製造流量，看 /metrics」 | `http_requests_total{method="GET",route="/api/ping",status="200"} 13.0`、`...route="unmatched",status="404"} 1.0` | 同 Mac 步驟 2、3。13 = 10 次 curl + healthcheck 打的 3 次 |
| 3 | 展開「Prometheus 抓到了嗎」 | `✅ Prometheus：sum(http_requests_total{route="/api/ping"}) = 3` | 比上一步的 13 小是正常的：Prometheus 每 5 秒抓一次，上一次抓的時候 10 次 curl 還沒打。這就是「指標是取樣，不是逐筆」 |
| 4 | 展開「Grafana 的儀表板與資料來源」 | `"database": "ok"`、`儀表板：JWT Auth Demo backend`、`✅ Grafana → Prometheus：sum(http_requests_total) = 3` | 三件事：Grafana 活著、儀表板從 json 載入了、透過 Grafana 查 Prometheus 查得到（資料來源接對了）。同 Mac 步驟 4～6 |
| 5 | 展開「追蹤：collector 收到 span、log 帶 trace_id」 | `x-request-id: …`、`✅ collector 收到 HTTP 的 span：` + `Name : GET /api/health…`、`✅ 底下有 SQL 的子 span：` + 兩行 `Name : SELECT`、`✅ span 帶 request id：` + `x_request_id: Slice([…])`、最後一行 backend 的 log 有 `trace_id=` | 同 Mac 步驟 7～10，一步做完 |

**收尾**（你看到的 → 對應的觀念）：`/metrics` 的文字 → 指標是程式自己累計、Prometheus 來拉 / `unmatched` → label 的值要有限（cardinality） / `rate` → 計數器要除以時間才有意義 / 儀表板從 json 來 → 設定進 git，和 render.yaml、k8s 清單同一個概念 / 一棵樹 → 追蹤回答「時間花在哪」 / 同一個 trace_id 在 log 和 span → 三種訊號互相找。收尾後問「哪一步要再講一次」。
**動手玩**：`LEARNING.md` 關卡 22 的 1（label 爆炸）、4（collector 掛了請求還好嗎）。選配的 Grafana Cloud（關卡 22「⚠️ 開始前」第二段）學習者自己做，AI 不替他開帳號。

### 關卡 23：Kubernetes（kind、Deployment、滾動更新、退版）

**搭配看的程式**：`infra/k8s/base/` 七個檔案（每個檔案開頭的註解就是講義，順序：namespace → configmap → secret.example → migrate-job → deployment → service → kustomization）；`infra/k8s/overlays/ci/kustomization.yaml`；`infra/k8s/ci/postgres.yaml`（只給學習與 CI）；`.github/workflows/infra.yml` 的 `k8s` job

**前置**：Mac 路線要 Docker 在跑，加 `brew install kind kubectl`（都免費）；`bash scripts/doctor.sh` 要說「關卡 23（Kubernetes）：可以」。第一次 `kind create cluster` 會拉約 1 GB 的 node image。指令都在 repo 根目錄下；`-n jwt-auth-demo` 是命名空間，每個 kubectl 都要帶。VM 路線只要能開 Actions。

**Mac 路線**

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | `docker build -t jwt-backend:ci ./backend` | 最後 `naming to docker.io/library/jwt-backend:ci` | 同一個 Dockerfile，和 Render、compose、ci.yml 用的一樣，一個字沒改 |
| 2 | `kind create cluster --name jwt` | 一串 `✓`，最後 `Set kubectl context to "kind-jwt"`（第一次 1～2 分鐘） | kind = Kubernetes in Docker：整個叢集是一個 container（`docker ps` 看得到 `jwt-control-plane`）。kubectl 是遙控器，context 指到這個叢集 |
| 3 | `kind load docker-image jwt-backend:ci --name jwt` | `... not yet present on node "jwt-control-plane", loading...` | 節點看不到你 Mac 的 docker image，要搬進去。正式環境是 push 到 registry（GHCR、ECR），節點自己拉；這就是 `imagePullPolicy: IfNotPresent` 的原因 |
| 4 | `kubectl apply -f infra/k8s/base/namespace.yaml && kubectl -n jwt-auth-demo apply -f infra/k8s/ci/postgres.yaml && kubectl -n jwt-auth-demo rollout status deployment/postgres` | `namespace/jwt-auth-demo created`、`deployment.apps/postgres created`、`service/postgres created`、`deployment "postgres" successfully rolled out` | 命名空間是叢集裡的資料夾。這個 Postgres 只給學習和 CI（`emptyDir`，pod 一死資料就沒）；正式環境資料庫在叢集外（Neon、RDS），這就是為什麼它不在 `base/` 裡 |
| 5 | `kubectl -n jwt-auth-demo create secret generic backend-secret --from-literal=DATABASE_URL=postgresql+asyncpg://postgres:postgres@postgres:5432/jwtdemo --from-literal=JWT_SECRET=$(python3 -c 'import secrets; print(secrets.token_urlsafe(32))')` | `secret/backend-secret created` | `base/secret.example.yaml` 只是範本、沒列進 kustomization，真值永遠不進 git。主機名稱 `postgres` 是上一步的 Service 名字，和 compose 的服務名同一個道理 |
| 6 | `kubectl apply -k infra/k8s/overlays/ci && kubectl -n jwt-auth-demo wait --for=condition=complete job/backend-migrate --timeout=120s && kubectl -n jwt-auth-demo logs job/backend-migrate` | `configmap/backend-config created`、`service/backend created`、`deployment.apps/backend created`、`job.batch/backend-migrate created`、`job.batch/backend-migrate condition met`、九行 `Running upgrade … -> 0009` | `-k` = kustomize：base 加上 overlay（image tag 換成 ci）。遷移是一個 Job：跑一次、跑完就結束。問他：為什麼不像 Render 一樣放在啟動指令裡？（2 個副本同時跑遷移會打架） |
| 7 | `kubectl -n jwt-auth-demo rollout status deployment/backend && kubectl -n jwt-auth-demo get pods` | `deployment "backend" successfully rolled out`；表格：`backend-<hash>-<id> 1/1 Running` 兩列、`backend-migrate-<id> 0/1 Completed`、`postgres-… 1/1 Running` | pod 名字 = Deployment 名 + ReplicaSet 的 hash + 亂碼。`1/1` 是「1 個容器裡 1 個 Ready」，Ready 的定義是 readinessProbe（`/api/health`）。`Completed` 是 Job 跑完 |
| 8 | 另開一個視窗：`kubectl -n jwt-auth-demo port-forward service/backend 8080:80`；回原視窗 `curl -s localhost:8080/api/health` | `{"status":"ok","db":"ok","migration":"0009","version":"k8s"}` | Service 的 80 轉到 pod 的 8000；`version` 是 Deployment 給的環境變數 `APP_VERSION=k8s`（Render 那邊是 git commit）。這條 port-forward 黏在一個 pod 上，等一下換版它會斷，這就是為什麼 CI 量零停機不用它 |
| 9 | `docker tag jwt-backend:ci jwt-backend:v2 && kind load docker-image jwt-backend:v2 --name jwt && kubectl -n jwt-auth-demo run probe --image=curlimages/curl:8.12.1 --restart=Never -- sh -c 'for i in $(seq 1 80); do curl -s -o /dev/null -w "%{http_code}\n" --max-time 2 http://backend/api/ping; sleep 0.5; done'` | `pod/probe created` | 同一個 image 打上 v2 當「新版」。probe 是叢集裡的一個 curl，每 0.5 秒打一次 Service，打 80 次，把狀態碼印出來 |
| 10 | `kubectl -n jwt-auth-demo set image deployment/backend backend=jwt-backend:v2 && kubectl -n jwt-auth-demo rollout status deployment/backend` | `Waiting for deployment "backend" rollout to finish: 1 out of 2 new replicas have been updated...`、`1 old replicas are pending termination...`、`successfully rolled out`（約 15 秒） | 順序：多起 1 個新的（maxSurge 1）→ 等它 Ready → 關 1 個舊的 → 再來一輪。`pending termination` 那幾秒是 preStop 在睡 5 秒，等 Service 的名單更新完才真的關。全程至少 2 個在服務（maxUnavailable 0） |
| 11 | `kubectl -n jwt-auth-demo wait --for=jsonpath='{.status.phase}'=Succeeded pod/probe --timeout=120s && kubectl -n jwt-auth-demo logs probe \| sort \| uniq -c && kubectl -n jwt-auth-demo delete pod probe` | `80 200`（80 次全部 200） | 零停機不是口號，是數出來的。拿掉 preStop 或把 maxUnavailable 改 1，這個數字可能就不是 80 了（動手玩 6） |
| 12 | `kubectl -n jwt-auth-demo rollout history deployment/backend` | `REVISION` 兩列：`1`、`2` | 每次換版一個 revision，k8s 幫你留著舊的 ReplicaSet（`get rs` 看得到 0/0 的那個） |
| 13 | `kubectl -n jwt-auth-demo rollout undo deployment/backend && kubectl -n jwt-auth-demo rollout status deployment/backend && kubectl -n jwt-auth-demo get deployment/backend -o jsonpath='{.spec.template.spec.containers[0].image}'` | `deployment.apps/backend rolled back`、`successfully rolled out`、`jwt-backend:ci` | 退版一個指令，對照 `RUNBOOK.md` 第 2 節 Render 的 Rollback 按鈕。undo 本身也是一次滾動更新，一樣零停機；再看 history 會是 `2`、`3` |
| 14 | `kubectl -n jwt-auth-demo set image deployment/backend backend=jwt-backend:does-not-exist; sleep 20; kubectl -n jwt-auth-demo get pods` | 一個 `0/1 ErrImagePull`（或 `ImagePullBackOff`）、兩個 `1/1 Running` | 壞版本：新 pod 起不來，就永遠不會 Ready；maxUnavailable 0 代表舊的不能關。所以兩個舊的還在。問他：現在打 Service 會怎樣？ |
| 15 | `kubectl -n jwt-auth-demo run probe2 --image=curlimages/curl:8.12.1 --restart=Never --rm -i -- curl -s -o /dev/null -w "%{http_code}\n" http://backend/api/ping` | `200` | 流量只會到 Ready 的 pod，壞的那個根本不在名單裡。使用者什麼都沒感覺到。**什麼都沒印**就再跑一次：curl 太快結束時 `--rm -i` 偶爾來不及接上輸出（CI 2026-11-05 因此偶發紅過，CI 改成跑完再 `kubectl logs probe2`） |
| 16 | `kubectl -n jwt-auth-demo rollout undo deployment/backend && kubectl -n jwt-auth-demo rollout status deployment/backend && kubectl -n jwt-auth-demo describe deployment/backend \| tail -n 8` | `rolled back`、`successfully rolled out`；Events 幾行 `Scaled up replica set backend-… from 0 to 1`、`Scaled down …` | 壞掉先看 `describe` 的 Events 和 pod 的 `logs`，這是 k8s 的「讀 log」（關卡 20） |
| 17 | 關掉步驟 8 那個視窗的 port-forward（Ctrl-C），`kind delete cluster --name jwt` | `Deleted nodes: ["jwt-control-plane"]` | 整個叢集刪掉，一個 container 而已；image 還在 docker 裡，下次 create + load 幾十秒 |

**VM 路線**

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | GitHub → Actions → **Infra** → 最新的 run → `k8s` job | 十一步全綠，約 3 分鐘 | 這個 job 從開叢集到刪叢集，就是 Mac 路線的 17 步 |
| 2 | 展開「開一個 kind 叢集」 | `✓ Starting control-plane`、`Set kubectl context to "kind-jwt"` | 同 Mac 步驟 2 |
| 3 | 展開「kubectl apply -k，等遷移 Job 與 Deployment」 | `job.batch/backend-migrate condition met`、九行 `Running upgrade`、`deployment "backend" successfully rolled out`、pods 表格兩個 `Running` 一個 `Completed` | 同 Mac 步驟 6～7 |
| 4 | 展開「Smoke test（port-forward → Service → pod）」 | `{"status":"ok","db":"ok","migration":"0009","version":"k8s"}`、`✅ 兩個 pod 在服務，遷移是 0009` | 同 Mac 步驟 8 |
| 5 | 展開「滾動更新到 v2」 | `Waiting … 1 out of 2 new replicas have been updated...`、`1 old replicas are pending termination...`、`REVISION 1 2`、`換版期間打了 80 次，不是 200 的有 0 次`、`✅ 零停機` | 同 Mac 步驟 9～12 |
| 6 | 展開「退版（rollout undo）」 | `deployment.apps/backend rolled back`、`退版後的 image：jwt-backend:ci`、`REVISION 2 3` | 同 Mac 步驟 13 |
| 7 | 展開「壞版本被擋住」 | `error: timed out waiting for the condition`、`rollout 逾時，這是預期的`、pods 表格一個 `ErrImagePull` 兩個 `Running`、`✅ 兩個舊 pod 仍 Ready（2）`、`200`、`✅ 壞版本期間 Service 照常回 200`、`✅ undo 之後恢復，image：jwt-backend:ci` | 同 Mac 步驟 14～16。`timed out` 是故意的：壞版本永遠不會 rollout 完成 |
| 8 | 展開「kubectl get / describe / logs」 | `get all` 的清單（pod、service、deployment、replicaset 三個其中兩個 0/0、job）、Events 的 `Scaled up / Scaled down` | 同 Mac 步驟 16。三個 ReplicaSet 就是三個 revision |

**收尾**（你看到的 → 對應的觀念）：`1/1 Running` 兩個 → Deployment 保證 N 個副本 / Job `Completed` → 遷移跑一次不放啟動指令 / `80 200` → maxUnavailable 0 + readiness + preStop = 零停機 / `rolled back` → 退版是換回上一個 ReplicaSet / `ErrImagePull` 但 Service 回 200 → 流量只到 Ready 的 pod / Secret 用指令建 → 密鑰不進 git / `kind delete` → 叢集是可拋棄的，清單在 git。收尾後問「哪一步要再講一次」。
**動手玩**：`LEARNING.md` 關卡 23 的 1（刪一個 pod）、3（殺掉程式）、5（唯讀檔案系統）。

### 關卡 24：非同步訊息（transactional outbox → Kafka、冪等）

**搭配看的程式**：`backend/outbox.py`（開頭的註解就是講義；順序：`enqueue` → `publish_pending` → `run_worker` → `handle_event` → `run_consumer`）；`backend/routes/auth.py` 第 160～193 行（上限檢查、`flush` → `enqueue` → `commit` → `wake_worker`）；`backend/models.py` 的 `OutboxEvent`、`ProcessedEvent`；`backend/main.py` 的 `lifespan`（inline 模式）；`backend/worker.py`、`consumer.py`；`infra/compose.yaml` 的 messaging profile 四個服務；`.github/workflows/infra.yml` 的 `messaging` job；`render.yaml` 的三個新變數

**前置**：三條路線，預期值一樣。**Mac 路線**同關卡 21（Docker）。**本機路線（不用 Docker，Windows 也行）**：關卡 0 的本機後端跑得起來就夠，看的是「沒有 Kafka 時事件印到 log」那一段，Redpanda 的部分看 CI。**VM 路線**看 Actions。指令都在 repo 根目錄下。

**Mac 路線**

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | `docker compose -f infra/compose.yaml --profile messaging up -d --build --wait` | `Container jwt-auth-demo-redpanda-init-1  Exited`、其餘五個 `Healthy`（postgres、redpanda、backend、worker、consumer） | 多起四個：Redpanda（Kafka 相容的 broker，一個 binary）、redpanda-init（建 topic 後就結束，所以是 Exited 不是 Healthy）、worker、consumer。worker 和 consumer 用的是**同一個 backend image**，只是 command 換成 `python worker.py`／`python consumer.py` |
| 2 | `docker compose -f infra/compose.yaml --profile messaging logs --no-color worker consumer \| grep -E "Kafka\|開始讀"` | `worker-1 … outbox worker：送到 Kafka  brokers=redpanda:9092`、`consumer-1 … outbox consumer：開始讀  topics=['user.registered']` | 兩邊都是靠 `KAFKA_BOOTSTRAP_SERVERS` 知道 broker 在哪；沒設這個變數 worker 就只印 log（本機路線會看到） |
| 3 | `email="m24-$(date +%s)@example.com"; curl -s -X POST localhost:8000/api/auth/register -H 'Content-Type: application/json' -d "{\"email\":\"$email\",\"password\":\"Passw0rd!x\"}"` | `{"id":1,"email":"m24-…@example.com","created_at":"…","last_login_at":null}` | 註冊和以前一樣快、一樣的回應。寄信那類的事不在這個請求裡，請求只多做一件事：在同一個交易裡多 INSERT 一筆 outbox |
| 4 | `docker compose -f infra/compose.yaml exec -T postgres psql -U postgres -d jwtdemo -c "SELECT id, topic, published_at IS NOT NULL AS published FROM outboxevent;"` | 一列：uuid、`user.registered`、`t`（最多 5 秒內從 `f` 變 `t`；太快查可能看到 `f`） | 這就是 outbox 表。`published_at` 是 worker 送完才填的；worker 每 5 秒撿一次 `published_at IS NULL` 的 |
| 5 | `docker compose -f infra/compose.yaml --profile messaging logs --no-color worker \| grep published` | `published  event_id=<uuid> topic=user.registered transport=kafka` | uuid 和步驟 4 的 id 一樣。`transport=kafka` 代表真的送進 Redpanda 了（`acks="all"`：所有副本寫到才算成功） |
| 6 | `docker compose -f infra/compose.yaml --profile messaging logs --no-color consumer \| grep consumed` | `consumed  event_id=<同一個 uuid> topic=user.registered email=<步驟 3 的 email>` | consumer 從 topic 讀到、交給 `handle_event`：先 INSERT `processedevent`（主鍵 = 事件 id）、做事（這裡只記 log）、commit、才 commit offset |
| 7 | `docker compose -f infra/compose.yaml exec -T postgres psql -U postgres -d jwtdemo -c "SELECT id, topic FROM processedevent;"` | 一列，同一個 uuid | 「處理過」的證據在資料庫，不在記憶體：consumer 重啟也記得 |
| 8 | `docker compose -f infra/compose.yaml --profile messaging exec -T redpanda sh -c "rpk topic consume user.registered -n 1 -o start -f '%v\n' --brokers redpanda:9092 \| rpk topic produce user.registered --brokers redpanda:9092"` | `Produced to partition 0 at offset 1 with timestamp …` | 把 topic 裡那一筆原封不動再送一次：模擬「送出去了、標記前當掉、重啟再送」的 at-least-once |
| 9 | `sleep 3; docker compose -f infra/compose.yaml --profile messaging logs --no-color consumer \| grep duplicate; docker compose -f infra/compose.yaml exec -T postgres psql -U postgres -d jwtdemo -tAc "SELECT count(*) FROM processedevent;"` | `duplicate  event_id=<同一個 uuid> topic=user.registered`、`1` | 第二次 INSERT 撞主鍵 → 回滾 → 記 `duplicate` → 不做事。這就是冪等：同一筆來幾次都只做一次。和註冊的 email unique 索引是同一招（關卡 13） |
| 10 | `docker compose -f infra/compose.yaml --profile messaging stop consumer; curl -s -X POST localhost:8000/api/auth/register -H 'Content-Type: application/json' -d "{\"email\":\"m24b-$(date +%s)@example.com\",\"password\":\"Passw0rd!x\"}" > /dev/null; sleep 6; docker compose -f infra/compose.yaml --profile messaging logs --no-color worker \| grep -c published` | `2` | consumer 掛了，註冊照常成功、worker 照常送到 Kafka。訊息在 topic 裡等著，不會丟 |
| 11 | `docker compose -f infra/compose.yaml --profile messaging start consumer; sleep 5; docker compose -f infra/compose.yaml --profile messaging logs --no-color consumer \| grep -c consumed` | `2` | consumer 回來從上次 commit 的 offset 繼續讀，把剛才那筆補上。「寫的人不用等讀的人、讀的人掛了訊息還在」就是這個 |
| 12 | `docker compose -f infra/compose.yaml --profile messaging down -v` | `Removed` 幾行 | 關的時候也要帶 `--profile` |

**本機路線（不用 Docker；Mac、Windows 都行）**

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | `backend/.env` 加一行 `OUTBOX_WORKER=inline`；在 `backend/` 跑 `uv run uvicorn main:app --reload --port 8000` | 啟動 log 多兩行：`outbox worker 在 web 程序裡當背景 task 跑`、`outbox worker：沒設 KAFKA_BOOTSTRAP_SERVERS，事件只印到 log` | 這就是線上 Render 的模式（`render.yaml`）：免費方案開不了第二個服務，worker 在 web 程序裡當背景 task；沒有 Kafka，事件印到 log |
| 2 | 另一個終端機註冊一個新 email（關卡 0 的 curl 或前端畫面） | 回 201；後端的終端機 1 秒內多一行 `published  event_id=<uuid> topic=user.registered transport=log` | 不用等 5 秒：註冊 commit 之後按了鈴（`wake_worker`），worker 立刻醒。`transport=log` 是 LogPublisher，換成 Kafka 只差一個環境變數 |
| 3 | Neon SQL Editor（`DATABASE_URL` 那個資料庫）：`SELECT id, topic, published_at FROM outboxevent ORDER BY created_at DESC LIMIT 3;` | 最新一列的 `published_at` 有時間 | outbox 在線上資料庫裡也有這張表（遷移 0005）；`processedevent`（0006）線上是空的，因為線上沒有 consumer |
| 4 | Render → Logs 搜 `published` | 線上每一次註冊一行 `published`（JSON 格式，`transport: log`） | 同一支程式、同一個模式，線上也看得到整條路的前半段。後半段（Kafka、consumer）看 CI |
| 5 | 把 `.env` 的那行拿掉 | — | 本機平常不用開 |

**VM 路線**

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | GitHub → Actions → **Infra** → 最新的 run → `messaging` job | 三步全綠，約 1 分鐘 | 五個 job 裡最快的一個：Redpanda 幾秒就起來 |
| 2 | 展開「compose up」 | `redpanda-init-1  Exited`、五個 `Healthy` | 同 Mac 步驟 1 |
| 3 | 展開「註冊 → worker published → consumer consumed」 | 註冊的 JSON；`worker-1 … published  event_id=… transport=kafka`；`consumer-1 … consumed  event_id=… email=ci-…@example.com`；`✅ 事件走完：outbox → Kafka → consumer`；兩張表各一列、`published` 是 `t` | 同 Mac 步驟 3～7。三個 uuid 都一樣：outbox 的 id = Kafka 訊息的 key = processedevent 的主鍵 |
| 4 | 展開「同一筆再送一次 → duplicate」 | `Produced to partition 0 at offset 1`、`consumer-1 … duplicate  event_id=…`、`processedevent 筆數：1`、`✅ 冪等：同一筆事件只處理一次` | 同 Mac 步驟 8～9 |

**收尾**（你看到的 → 對應的觀念）：註冊回應沒變慢 → 慢的事不在請求裡 / outbox 表一列、`published` 從 f 變 t → 事件和使用者同一個交易，送出是另一件事 / 三個一樣的 uuid → 事件 id 貫穿整條路 / `duplicate` 且筆數還是 1 → at-least-once + 冪等 / consumer 停了再回來補上 → 訊息在 broker 裡等，讀寫解耦 / `transport=log` → 沒有 Kafka 也走得通，差一個環境變數。收尾後問「哪一步要再講一次」。
**動手玩**：`LEARNING.md` 關卡 24 的 1（把 enqueue 搬到 commit 之後）、3（worker 開兩個）。

### 關卡 25：地圖與交接（ARCHITECTURE、CHAIN v2、部署追蹤）

**搭配看的程式**：`docs/ARCHITECTURE.md`（整份）；`docs/CHAIN.md` 環 8～11；`README.md` 開頭；`.github/workflows/deploy.yml`（只在做選配的 25-D 時）

**前置**：關卡 21～24 都帶過。這關不用 Docker，瀏覽器和一個全新的 AI 對話就夠。

| 步 | 指令或操作 | 預期 | 看到之後講什麼 |
| --- | --- | --- | --- |
| 1 | 開 `docs/ARCHITECTURE.md` 第 1 節，四張圖各看兩分鐘，合上檔案 | 能用自己的話說四條路徑各經過哪些東西 | 請求：瀏覽器 → Vercel → Render → Neon；部署：push → CI → main → Render/Vercel；事件：register → outbox → worker → Kafka/log → consumer；觀測：log、指標、追蹤互相找。說不出哪條就回去看那張圖 |
| 2 | 第 2 節的表，挑三塊問「怎麼證明它會動」 | 每塊都答得出「哪個 CI job 的哪一行」或「線上哪個網址」 | 這張表的用途：面試官問「你怎麼知道它真的能跑」，答案永遠是一個 job 或一個網址，不是「我測過」 |
| 3 | 第 6 節的表，先填「outbox 與 Kafka（24）」那格，三句：解決什麼、怎麼證明、下一步 | 三句話，不看筆記講得順 | 範例在表下面，不要照抄。講完請他隔天再講一次 |
| 4 | 填完其餘七格（可以分幾天） | 每格三句 | 這就是面試的腳本。commit 進 repo（`docs：ARCHITECTURE 第 6 節 60 秒說法`） |
| 5 | **交接演練**：開一個全新的 AI 對話，只貼 `ARCHITECTURE.md` 全文，問它「這個專案的四條路徑各經過哪些東西？每一塊怎麼證明會動？」 | 它答得出來，而且和你第 1 步說的一樣 | 答不出來的那塊，就是地圖寫得不夠清楚的地方，改地圖不是改記憶 |
| 6 | 開 `docs/CHAIN.md` 環 8，把「給 AI 的任務」整段讀一遍 | 能指出這一段對應範例專案的哪些檔案 | 練習專案做到環 8 時就是把這段貼給 AI；跟技術棧無關，所以換語言也能用 |
| 7 | （選配，25-D）照 `LEARNING.md` 關卡 25「⚠️ 開始前」做：Render 關 Auto-Deploy、複製 Deploy Hook、GitHub 加 secret `RENDER_DEPLOY_HOOK` | 下一次合併到 main 後，Actions 多一個 **Deploy** workflow 綠的；repo 的 **Environments** 分頁出現 `production`，列出這次部署和 commit | 部署從「Render 自己做」變成「GitHub 上看得到的一步」：CI 綠 → 叫 Render → 等 `/api/health` 的 `version` 對上。沒做這步也完全不影響 |
| 8 | （選配）展開 Deploy 的「等線上 /api/health 的 version 變成這次的 commit」 | 幾行 `第 N 次：線上 version=舊的，等 <7 碼>…`，最後 `✅ 線上版本已經是 <7 碼>` | RUNBOOK 第 0 節的三件事（db、migration、version）這裡自動檢查了 |

**收尾**（你看到的 → 對應的觀念）：四張圖 → 整條鏈用「路徑」不用「關卡」講 / 每塊一個 job 或網址 → 證明不是形容詞 / 60 秒說法 → 面試就是交接 / 新 AI 只讀地圖就能說 → 文件寫給沒有記憶的人 / Deploy workflow 綠 → 部署也是可以驗證的一步。收尾後問「哪一步要再講一次」。
**動手玩**：`LEARNING.md` 關卡 25 的 1（60 秒說法）、2（交接演練）。
