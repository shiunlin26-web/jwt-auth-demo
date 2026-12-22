# COURSE.md：新練習專案的課表

> 狀態：v19（2026-12-22）。**課表、每課流程、怎麼參考本 repo，以這份為準**（`HANDOFF.md` 第 2 節「上課方式」只放為什麼和決定，不重抄）。學習者說：先照這份走，過程中隨時可能調整；調整時直接改這份，最後的「版本紀錄」記一行原因。
> 走到哪記在 `HANDOFF.md` 第 2 節的「走到哪」，不記在這裡。
> 時間都用「天」算，一天 = 4 小時；週數以一週上 5 天換算。

## 0. 開始前的規矩

1. **課表可以隨時調整，但不停課**：改的時候在這份改、記版本紀錄，改完當天照常上課。jwt-auth-demo 只修「會擋住上課」的 bug，不回頭大修範本（2026-12-07～09 三天、一百多個 commit 都在修範本和排課，第 1 課還沒開始）。
2. **最低日**：狀況差的日子，只做 10 分鐘回想題＋一個指令，也算有上課。
3. **第 1 課開頭先聊 11 月為什麼停**，找出會讓這次再停的原因，先處理。
4. **複習清單放在練習 repo 的 `QUESTIONS.md`**（VM 每次開機會清空，放 repo 才留得住）。第 1 課時還沒有練習 repo：沒過的題目先記在 `HANDOFF.md` 第 2 節「走到哪」那句後面，第 2 課開 repo 時放進去。
5. **「改壞再修」怎麼做**：家教在對話裡給一段 patch（帶的人只讀、不推，`HANDOFF.md` 第 5 節第 14 條）。學習者在練習 repo 開 `drill/課號` 分支，不先看內容直接 `git apply`，只靠錯誤訊息、log、測試找原因、修好，最後刪掉分支。
6. **上課前先試做**（學習者 2026-12-09 要求）：家教在每課開始前，把**下一課**在自己的環境照這份實際做一次（搬檔、指令、測試、會看到的輸出），跑不通就先改這份，不要上課時才發現（v17 起只試做下一課；原本是這課和後面 2～3 課，準備的時間比上課還多）。**已經試做過、之後沒有異動的課不用重做**（學習者 2026-12-09 補充）：只做還沒試過的課，和上次試做之後「課表裡那一課的內容」或「那一課要搬、要參考的本 repo 檔案」有改過的課。判斷方法：`git log <上次試做時的 main>..origin/main -- docs/COURSE.md <那幾課用到的檔案>`，沒有輸出就不用重做。**最近一次試做：第 2～5 課，對照 main 的 `ac954c6`；2026-12-14 確認到 `6bca97c` 程式和要搬的檔案都沒有異動，只重試了 v13 改的第 5 課前端測試**（每次試做完改這句；結果在第 3 節「第 5 課前端測試」）。**2026-12-22 對照 `e3e9b1c` 試做第 2 課剩下的步驟（同站、部署的設定、走一次 PR），結果在第 3 節標 v19 的那條**；`ac954c6` 之後要搬的檔案只有 `f0b5337` 動過，改的是註解和一個測試的名稱，程式沒變。2026-12-11 換對話前確認到 `8456be5` 為止程式和要搬的檔案都沒有異動，不用重做；第 2 課的範例、前端、CI 那一組在新容器又跑過一次，結果記在第 3 節「第 2 課（上課時發現）」。v10、v11 只改帶法（怎麼講、給不給範例），沒改步驟和要搬的檔案，不算異動。第 1～5 課的結果在第 3 節表格下面和附錄 A；試做的方法見附錄 A 最後一段。

## 1. 每一課的流程

1. **開頭回想**：上一課的 3 題＋這課的 2 題預先測（答得出來就跳過那段）
2. **問題**：一句白話說這課解決什麼
3. **先自己想 5～10 分鐘**：只用在觀念課（第 1、6、7、8、9、11 課），工具課不用
4. **業界做法最多 2 種**＋我們選哪個、為什麼（第 1 課是總覽，例外）
5. **動手做**：
   - 有前後端的課一起做（垂直切片），做完能在自己的網址上看到
   - 核心自己寫；「先猜再跑」只用在有觀念的輸出（狀態碼、SQL 結果、log 順序）
   - **自己寫的部分，每種新寫法走四步**（學習者 2026-12-10 定：他很少手寫 Python，只給目標寫不出來）。「寫法」是一種程式的樣子，例如 API 測試、路由函式、資料表定義、遷移
     1. **看範例**：家教給一份完整、跑得起來的範例，寫法一樣、對象不同（不是這課的答案），**逐行用白話講**這行做什麼、為什麼；第一次出現的 Python 語法在這裡講。學習者貼上、跑、看到綠
     2. **改範例**：先猜再改一個值得弄壞的地方（例如預期的狀態碼），看紅的輸出、學怎麼讀，再改回來
     3. **寫自己的**：照範例寫這課的目標，可以複製範例來改，改哪裡、改成什麼由學習者決定。測試綠了家教驗收，再和本 repo 比對（只比核心 20 行）
     4. **同一種寫法的第二次起**：只給目標，學習者自己寫過的那份就是範本；卡住隨時可以要提示，先給留空格的骨架、再給範例
   - 範例從哪來：測試、簡單路由這類小東西，家教在對話裡寫「同寫法、不同對象」的；登入的核心（第 5～7 課）拿本 repo 的對應程式當範例逐段講，pilipala 的版本有刻意不同的地方（Argon2id、錯誤碼），不能整段照抄
   - 為什麼：新手先看完整的解法，比自己摸索學得快、學得穩（範例學習）；熟了之後要拿掉範例，不然反而變慢（專業反轉效應）。所以只在第一次給完整範例
   - **講解不用別的語言對照**（例如「對照 Vitest」「對照 JS」）：學習者 2026-12-10 說會混亂。直接用白話和這個專案裡看得到的例子講；他問或要求時才對照
   - **搬骨架時**（學習者 2026-12-09 第 2 課要求）：原樣搬的檔案每組合成一個指令、說明一行；要刪減的直接給內容貼上，只講拿掉什麼、什麼時候加回來；省下的時間留給這課真正要學的地方。該細講的地方要講仔細，或明說「這裡停下來」「第 N 課細講」，不要讓他只是一直貼上、驗證
   - **搬之前先分三種**（2026-12-22 定）：**要學的**（少了它網站會少功能，或 CI 會少擋一種錯）細講；**會用就好的**（`setup.*`、`check.*`、lint 和格式化的設定檔）講一句它做什麼、什麼時候跑；**管 AI 工具的**（`.claude/`）照搬、講一句它在擋什麼，內容不用讀。學習者看到一大批檔案時，先說哪些不用讀
6. **確認懂了**：改壞再修（第 0 節第 5 條）＋1～2 題（第 1 課沒有程式，只問答）。沒過就補講、重考**一次**；還沒過就記進 `QUESTIONS.md`，照樣往下
7. **延伸：系統設計**（10 分鐘內，可跳；**第一段先不做，功能 1 起才做**，v17：還沒寫過關聯和交易時講這個留不住）：固定一題，這課的做法在「1 台變 10 台、資料量變 100 倍」時會怎樣？換到什麼、付出什麼？（學習者 2026-12-09 要求偏重後端與系統設計）
8. **寫三句話**（5 分鐘，學習者 2026-12-22 同意）：這課解決什麼問題、怎麼做、為什麼這樣選。學習者自己寫，放練習 repo 的 `NOTES.md`；家教只指出哪裡不精確，不代寫。用途是確認自己說得出來，之後面試講專案也用得到

課外：**每天開頭 15 分鐘純 Python 小題**（v17 加）：不碰框架、不給範例，從空白寫一個小函式和它的測試（字串、list、dict、迴圈、例外、class 輪著出），家教出題、只在卡住時給提示。四步法練的是看懂和改寫範例，「從空白寫出來」要另外練。

課外：**每三課一次 20 分鐘混合複習**，題目混前面所有課。回想點共三處：開頭、第 6 步、每三課複習。

講法照 `HANDOFF.md` 第 1 節的「程度校準」：白話、名詞第一次出現先解釋、給看得到的證據；一次一個指令，他貼輸出，從輸出講（`COACHING.md` 第 1 節）。

## 2. 家教的協助怎麼減少（看寫法是第幾次，不看課號）

後端每種新寫法第一次走完第 1 節第 5 步的四步，第二次起只給目標（2026-12-10 起，取代原本「第 2～7 課家教帶、第 8 課起只給目標」）。例如：

| 寫法 | 第一次（四步） | 第二次起（只給目標） |
|---|---|---|
| API 測試 | 第 2 課 `test_ping.py` | 第 3 課 `test_health.py` 起 |
| 資料表＋遷移 | 第 4 課 `User` | 第 6.5 課筆記表起 |
| 路由函式 | 第 5 課註冊 | 第 6 課登入起 |
| 前端的測試 | 每一種測試寫法第一次，見下面「前端的測試」 | 同一種測試寫法第二次起 |

指令、設定、部署這類不是「寫法」的，照舊一次一個指令帶。

**前端的測試**（學習者 2026-12-14 要求：前端測試不熟，只大概知道單元測試和 Playwright，測試的部分要多帶他寫）：前端的元件照下表「搬＋讀懂」，但**測試由學習者自己寫**，不是搬過來讀。每一種測試寫法第一次走第 1 節第 5 步的四步（範例是同寫法、不同對象，家教先在容器試過），第二次起只給目標。講的時候先說「這種測試在確認什麼、用什麼假裝掉什麼」，再講寫法。複習資料是 `docs/FRONTEND-TESTING.md`（學習者 2026-12-16 整理、家教實測修正）：每學完一種寫法，看那份對應的那一節，不用從頭讀；第 14 節是本專案寫法不一樣的地方。

| 測試寫法 | 第一次（四步） | 本 repo 的對應測試（第 3 步寫完後比對） |
|---|---|---|
| 畫面有沒有出現（`render`＋`getByRole`） | 第 2 課 `HomePage.test.tsx`（已做完，範例 `ui.test.tsx`） | `components/ui.test.tsx` |
| 使用者操作（`userEvent` 打字、按按鈕、看錯誤訊息） | 第 5 課註冊表單的檢查 | `components/RegisterForm.test.tsx` |
| 打 API 的元件（MSW 假後端回成功、回錯誤） | 第 6 課登入表單 | `components/LoginForm.test.tsx` |
| 守門員與路由（沒登入被導走、導回原本的頁） | **不自己寫**（v18）：第 6 課連元件一起搬、讀懂 | `auth/RequireAuth.test.tsx`、`auth/GuestOnly.test.tsx` |
| 不是元件的程式（store、攔截器：401 → 換證 → 重送） | **不自己寫**（v18）：第 7 課搬、讀懂 | `api/refresh.test.ts`、`auth/authService.test.ts` |
| 端對端（Playwright：真的瀏覽器把前後端走一遍） | **第 10 課，只讀懂**（v17）：讀 `auth.spec.ts`、看 `infra.yml` 的 e2e job log，不自己寫；自己的 App 之後需要再學 | `frontend/e2e/auth.spec.ts`（本 repo 在 `infra.yml` 跑） |

| 領域 | 家教帶（一次一個指令） | 只給目標和驗收，學習者先自己試 |
|---|---|---|
| 後端（Python、FastAPI、資料庫） | 每種新寫法第一次（四步） | 同一種寫法第二次起 |
| 前端（學習者的強項；2026-12-09 起偏重後端，前端要求「看得懂、改得動」） | 第 2 課；前端的**測試**照上面「前端的測試」 | 第 5 課起：表單、`authStore`、`useMe`、守門員從本 repo 搬過來、讀懂、接上自己的 API（測試自己寫） |
| 第 7 課的攔截器（全課最難之一） | 不放手 | — |
| 功能階段的後端 | 每種新寫法第一次：走四步（家教給範例），學習者寫 | 同類的第二次起：AI 做、學習者 review；家教給一段 patch 套在 AI 的改動上，埋 bug 讓他找 |
| 功能階段的前端 | 新的一種測試寫法第一次：學習者寫（四步） | 其他一律 AI 做，學習者 review 和驗收（第 4 節的完成條件照樣要達到） |

**AI 護欄**：上課期間核心程式學習者自己寫；AI（包括家教）不替學習者寫這課的答案：第一次給的範例是同寫法、不同對象，之後只給骨架和提示；觀念和「為什麼」隨時可以問。根據：用 AI 把程式整個交出去的人，事後測驗最低、差最多的是除錯（Anthropic 2026 的隨機試驗）；沒有護欄的 AI 拿掉後考試變差，有護欄的家教版不會（Bastani 等，PNAS 2025）。

## 3. 第一段：登入與上線（約 13.5 天；v18 加了資料表設計、網站安全、監控共 1.5 天。四步與前端測試自己寫三種估計再多 1.5～2 天，第 3、5 課上完對照實際再調）

| 課 | 內容 | 怎麼參考 jwt-auth-demo | 天 |
|---|---|---|---|
| 1 | **網站怎麼記得你是誰**（觀念總覽，不寫程式）：session＋cookie、token／JWT、第三方登入、無密碼；我們選「短效通行證＋cookie 裡的換證票」 | `docs/PLAIN.md` 開頭的比喻（會員制的店）、`docs/ARCHITECTURE.md` 1.1 的請求路徑圖。這兩份只講我們選的做法；session＋cookie、第三方登入、無密碼在 repo 裡沒有教材，家教在對話裡用白話講 | 0.5 |
| 2 | **骨架上線**：開新 repo、建 Neon 資料庫、打通 Render＋Vercel，這課結束就有自己的網址。後端只有 `/api/ping`、`/api/health`（會確認資料庫連得上），前端一頁。講「為什麼前後端要看起來像同一個網站」。CI 紅了怎麼看 Actions 的 log 修。部署後把 `main` 鎖起來，改成開 PR、檢查綠了才合併（見表格下面） | **搬**：附錄 A（每個檔案留什麼、拿掉什麼；不是 `CHAIN.md` 附錄 A，那份是整套搬）。**自己寫**：一個空的初始遷移、後端一個測試（`/api/ping` 回 200）、前端一個測試（首頁有標題）。沒有測試的話，`pytest` 和 `vitest` 會失敗、CI 會紅，Render 就不會部署。**部署**：照 `docs/LEARNING.md` 關卡 10「開始前（一次性）：把它部署上去」第 1～5 步，不同的地方在附錄 A 最後；同站的道理是同一關的觀念 1 | 2 |
| 3 | **Python 基礎＋FastAPI 的請求怎麼走**：Python 基礎在讀、寫的程式裡直接講，不對照別的語言（2026-12-10）；在新專案用 `uvicorn` 跑起來、`curl` 打，看 `Depends` 和 `yield` 的執行順序（在 `get_session` 的 `yield` 前後、middleware 進出各印一行 log）；`pytest --setup-show` 看測試的準備順序；**VS Code 的中斷點**（v17 加）：停在 `/api/health` 的函式裡，看 `session`、`settings` 這些變數的值，之後卡住先下中斷點。測試時 `get_session` 會被換成測試用的版本，所以看 `Depends` 要用 `uvicorn`＋`curl`，不是 pytest | `docs/LEARNING.md` 最後面的「Python 速查」是用 JS/TS 對照寫的，學習者要求才用；**自己寫**（API 測試的第二次，只給目標）：`tests/test_health.py`（打 `/api/health`，`db` 是 `ok`。`/api/ping` 沒用到 `get_session`，只有它看不出 `dependency_overrides`）；**讀懂**：`backend/database.py`、`backend/main.py` 的 middleware、`backend/tests/conftest.py` 的 `dependency_overrides` | 1 |
| 4 | **把資料存起來**：資料表、Alembic 遷移；在 Neon 的 SQL 編輯器塞幾筆資料、手寫 `SELECT`、`WHERE`。`EXPLAIN` 在功能 2（要先灌大量資料才看得到索引）。**跑過的遷移檔不能改，要改就再寫一個**（見表格下面） | **自己寫**：`models.py` 的 `User`、遷移；conftest 加回 TRUNCATE（要寫 `"user"`，見表格下面）；**參考寫法**：`docs/labs/18-sql.sql`（它用的是本 repo 的表，只看語法） | 1 |
| 5 | **註冊（前後端一起）**：密碼雜湊（新專案直接用 Argon2id，和本 repo 的 bcrypt 比較；`HANDOFF.md` 第 2 節的 C2）、輸入檢查、固定格式的錯誤碼（C3 的一半）；前端註冊表單（搬過來接上） | **自己寫**：register 端點、雜湊、`schemas.py`、後端測試；**參考**：`backend/routes/auth.py` 的 register、`backend/security.py`；**搬＋讀懂、接上自己的 API**：`RegisterForm.tsx`、`schemas/auth.ts`、`schemas/zodConfig.ts`；**自己寫**（第一次的測試寫法，四步）：註冊表單的測試；`api/client.ts` 只搬幾段、`api/auth.ts` 只寫 `register`（見表格下面） | 1 |
| 6 | **登入與受保護頁面（前後端一起）**：確認密碼、發短效通行證（JWT）、`/api/me`；前端存通行證、用 TanStack Query 拿 `/me`、守門員（前端搬過來讀懂）。**先只用短效通行證：重新整理就會被登出，這是預期的，第 7 課解決** | **自己寫**：login、`create_access_token`、`dependencies.py` 的 `get_current_user`、`routes/users.py`、後端測試；**搬＋讀懂**：`authStore.ts`、`useMe.ts`、`LoginForm.tsx`、`RequireAuth.tsx`；**自己寫**（第一次的測試寫法，四步）：登入表單（MSW）的測試；**搬＋讀懂**（v18）：守門員的測試 `RequireAuth.test.tsx`、`GuestOnly.test.tsx` | 1 |
| 6.5 | **第一個自己的功能：筆記的增刪查改**（v17 加；原本是第二段的「前測」，在本 repo 做，改成在新專案做）：一張有外鍵的表（`note.user_id` 指到 `user.id`）、新增／列表／改／刪四個端點、**別人的筆記回 404**（每筆資料的授權）；在 Neon 手寫 `JOIN`、`GROUP BY`（每個人有幾筆）。**資料表怎麼設計**（v18 加，半天）：一件事只存一個地方（正規化）、什麼時候拆成兩張表、外鍵和刪除時怎麼辦；**N+1 查詢**：列表每一筆再各查一次主人，開 `DB_ECHO=true` 數 SQL 有幾句，再改成一句 `JOIN`。為什麼排這裡：登入的基本版（註冊、登入、`/api/me`）已經會動，全端日常工作大部分是這種功能，先做一次，第 7 課的換證票表就是第三張表 | 本 repo 沒有業務功能可以對照：路由、測試的寫法看自己第 5、6 課寫的；**自己寫**：`Note` 表與遷移、四個端點、後端測試（含「別人的拿不到」）、conftest 的 TRUNCATE 加新表；**AI 做、學習者 review**：前端一頁列表加新增（這是 AI 第一次在新專案寫程式，先寫新專案的 `AGENTS.md`，第 4 節「開始前」那段提前到這裡） | 2 |
| 7 | **通行證過期自動換**：換證票的資料表與遷移、HttpOnly cookie、`/refresh`、前端攔截器（401 → 換證 → 重送）、App 啟動時用 cookie 換通行證（重新整理就不會登出了）、後端冷啟動時的畫面；範圍只做單一分頁 | **自己寫**：`refreshtoken` 表、`/refresh` 基本版、`client.ts` 基本攔截器、`authService.ts` 的 `initializeAuth`；**搬**：`ServerUnreachable.tsx`；**讀懂**：single-flight 和跨分頁的 `navigator.locks`（`frontend/src/api/client.ts` 第 40～100 行）、`refresh.test.ts`；**搬＋讀懂**（v18，原本自己寫）：store 與攔截器的測試 `authService.test.ts`、`client.test.ts` | 2.5 |
| 8 | **登出與進階防護（搬進來＋跑測試）**（v17 改輕：原本要求每一塊讀懂、改壞、修好，1.5 天）：登出（清 cookie、清 Query 快取）自己寫；登出所有裝置（`token_version`）、換證票輪換與重用偵測、限制登入次數、跨分頁鎖、`origin_secret.py` **連同測試搬進新專案**，每一塊只講一句「它在擋什麼」，挑**重用偵測**一個改壞再修。跨分頁鎖一定要搬，不然兩個分頁同時換證會讓整次登入作廢。實務上這一層多半是公司現成的模板或外面的服務，要會的是看得懂它在擋什麼、壞了知道往哪查 | **自己寫**：logout；**搬＋跑測試**：`routes/auth.py` 的 refresh／logout-all、`rate_limit.py`、`client.ts` 的跨分頁鎖、`origin_secret.py`。**不重構**：原本要順手抽成 `auth/service.py`（C4），v17 拿掉，還沒全懂的程式邊搬邊改容易壞 | 0.75 |
| 8.5 | **網站安全基本盤**（v18 加；對照 roadmap.sh 的 Backend 路線圖）：SQL injection（為什麼用 ORM 和參數、不自己把字串接成 SQL）、XSS（為什麼通行證不放 `localStorage`、CSP 在擋什麼）、CSRF（`SameSite` 在擋什麼）、OWASP 常見風險看一遍，每一項指到自己專案裡擋它的那一行。目的：讀 AI 寫的程式時看得出危險的寫法 | **讀懂**：`frontend/vercel.json` 的 `headers`、`backend/security_headers.py`、`docs/ARCHITECTURE.md` 第 7 節；動手：在本機寫一個故意把字串接成 SQL 的查詢，用 `' OR 1=1 --` 打一次，再改成參數 | 0.5 |
| 9（選做） | **移到第二段的選做**（v17；原本 2 天必上）。內容不變：**用 GitHub 或 Google 帳號登入（OAuth，用套件）**：redirect、`state`、callback；加一個遷移讓密碼可以是空的；**只用已驗證的 email 連結既有帳號**（不然別人可以接管）；callback 要走 Vercel 的網址（直接打 Render 會被 `origin_secret` 擋成 403）；callback 發 cookie，前端靠第 7 課的 `initializeAuth` 換通行證 | 本 repo 沒有，照套件文件**自己寫**；測試裡假裝第三方的那段（準備型程式）由家教給，學習者搬 | 2（不計入第一段） |
| 10 | **Docker 讀懂**：`Dockerfile` 每一層在做什麼、為什麼 CI 要真的 build 和跑一次。VM 沒有 Docker，所以看 CI 的 log；想動手就週末在 Mac 跑。**Playwright 也在這課讀懂**（v17）：`frontend/e2e/auth.spec.ts` 和 `infra.yml` 的 e2e job log，不自己寫。**監控**（v18 加，半天）：線上壞掉時去哪看：Render 的 Logs 用 request id 找到那一筆、接上 Sentry（免費方案）故意丟一個錯看它收到 | **讀懂**：`backend/Dockerfile`、`ci.yml` 的 Docker 那段；**搬**：`main.py` 的 Sentry 那段、`/_boom`（`logging_config.py` 第 2 課已經搬了）；步驟照 `docs/LEARNING.md` 關卡 11 | 1 |
| 11（功能 3 之後） | **系統設計基礎**（2026-12-09 加；v17 移到第二段功能 3 之後上，天數算在第二段）：伺服器為什麼要「不記狀態」（接第 1 課延伸的 session 與 JWT）、資料庫為什麼常是瓶頸（索引、連線池、讀寫分離）、快取、佇列、限流。最後一題設計練習（例如縮網址服務或通知系統）：學習者先畫方塊和箭頭、說每個選擇換到什麼付出什麼，家教再對照 | **讀懂**：`docs/ARCHITECTURE.md` 第 1 節（四條路徑）、第 7 節（被大量請求打時的六層防護）；設計題本 repo 沒有，家教在對話裡出 | 1 |
| 結業 | **登入的獨立檢查**：在自己的新專案加「改密碼」（後端＋前端＋測試），3 小時內。可以查文件、問 AI 名詞；不能叫 AI 寫程式、不能看本 repo 的 change-password。**及格**：舊密碼錯回 400；成功後舊的通行證失效；測試全綠；表單有錯誤訊息 | — | 0.5 |

**第 1～5 課試做時發現、家教要先知道的事**（2026-12-09 在雲端容器照這份做過三次：上第 1 課前兩次（第 1～4 課）、上第 2 課前一次（第 2～5 課），第 2～4 課三次結果相同；FastAPI 0.166、SQLModel 0.0.50、pytest-asyncio 1.5、pwdlib 0.4.2、Postgres 16；React 19.3、zod 4.6、axios 1.21）
- 第 1 課（上課時發現）：不要在對話裡給學習者長的 token、密鑰叫他複製：聊天畫面可能把它遮成 `•••`（U+2022），貼進 Console 變成一串圓點。要他從自己的瀏覽器複製；DevTools 的 Response 裡連點兩下選 token 會在第一個 `.` 斷開（只選到 header），用請求列的右鍵 → Copy → Copy response。看 cookie 的屬性用 Application → Cookies；`document.cookie` 印空字串有 HttpOnly 和 Path 兩個原因，真正擋 XSS 的是 HttpOnly。
- 第 2 課（上課時發現，2026-12-09）：
  - 學習者 VM 上 jwt-auth-demo 在**桌面**（`$HOME\Desktop\jwt-auth-demo`），pilipala 也放桌面；搬檔指令用 `$J`、`$P` 兩個變數，每段開頭重設（換視窗就會不見）。學習者沒有 USB，setup 每次問 Neon 的連線字串
  - 從對話框貼進 VS Code 的檔案，最後一行後面沒有換行：`ruff format --check` 說 would be reformatted、`ruff check` 報 `W292`。先跑 `uv run ruff format .`（前端 `npm run format`）再檢查；正好講「本機用 format 修、CI 用 `--check` 只檢查」
  - `backend/tests/`、`migrations/versions/` 搬的時候是空資料夾，git 不記錄空資料夾：push 之後換一台 VM 重新 clone，這兩個資料夾就不見了，要先建回來（或 VS Code 新增檔案時直接打 `tests/conftest.py`）。換 VM 接著上課前先想到這件事。前端的 `src/pages/` 也一樣（2026-12-11 換 VM 後不見，VS Code 新增檔案時直接打 `src/pages/HomePage.tsx` 就會建）
  - 學習者 `cd ..` 回根目錄跑 `uv run python -c "from config import settings"`，結果 `No module named 'config'`，也沒有建 `.venv`（根目錄沒有 `pyproject.toml`）：每個後端指令都要寫明「在 `backend\` 裡跑」
  - `config.py` 沒有 `.env` 時的先猜再跑：`ValidationError` … `database_url` `Field required [type=missing]`，不印輸入值（`hide_input_in_errors`）。順便教讀 traceback：Python 錯誤在最下面（和瀏覽器 Console 相反），往上找最後一個自己的檔案
  - `uv lock` 是 `Resolved 42 packages`，Windows 上 `uv sync` 裝 40 個（42 含專案本身與只在某些系統裝的套件，例如 `uvloop`）。學習者 VM 的 Node 是 26（CI 是 22，`setup.ps1` 只在比 22 舊時重裝）
  - 給的 `config.py`、`main.py`、`models.py` 保留了 jwt-auth-demo 說「為什麼」的註解（刪減版在家教的對話裡，照附錄 A 刪），`ruff`、`pyright`、`pytest`、`alembic check` 都過
  - （2026-12-10）`test_ping.py` 是第一個手寫的 Python，照第 1 節第 5 步走四步。第 1 步的範例用 `tests/test_not_found.py`（打不存在的 `/api/nope`，預期 404 和 `{"detail": "Not Found"}`；FastAPI 對沒有的路徑自己回這個），留在專案裡當一個正常的測試。要講的語法：`from ... import`、`async def`、參數名字 `client` 就是向 conftest 要那個 fixture、`await`、`assert`、`==`、型別標註 `client: AsyncClient` 和 `-> None`。第 2 步把 `404` 改成 `200`，紅的輸出是 `assert 404 == 200`、`where 404 = <Response [404 Not Found]>.status_code`，下面的 `Captured stdout call` 有那次請求的 log（`path=/api/nope status=404`），`FAILED tests/test_not_found.py::...` 那行說哪個檔、哪個函式。在容器試過：範例、改壞、`pyright` 都如上
  - （2026-12-11）第 3 步寫 `test_ping.py` 前，學習者不知道預期值從哪來（「ping 會回什麼、狀態碼多少」）。第 1 步講範例時順便教怎麼讀路由函式：`main.py` 的 `api = APIRouter(prefix="/api")`、`@api.get("/ping")` 是 decorator、`return {"message": "pong"}` 會變成 JSON 本文、沒寫狀態碼就是 200。學習者寫出的 `test_ping_return_pong_200` 和本 repo `test_health.py` 的 ping 測試核心一樣
  - （2026-12-11）`-> None` 第一次講（「拿到 response 不等於回傳」）他沒懂。改用兩個小函式講函式的「進」和「出」：`add(a, b) -> int` 有 `return`，`show_sum(a, b) -> None` 拿到 3、印出來、沒有 `return`；再對回測試，問「`y = show_sum(1, 2)` 的 `y` 是什麼」就過了。測試最後多寫 `return response` 的話，pytest 照樣綠（pytest-asyncio 不警告），`pyright` 報 `Type "Response" is not assignable to return type "None"`
  - （2026-12-11）確認學習者推上去的東西：先 `git ls-remote` 看遠端的 commit（剛推完時 `git fetch` 拿到過舊的），再看 `git show --stat` 的檔案清單，再跑 `ruff format --check`／`prettier --check`。家教曾經把 `cat -A` 的最後一行看錯，說「有換行」其實沒有；學習者跑 `ruff format` 修好的 `test_not_found.py`，第一次 commit 沒被帶上，第二次才推上去。學習者自己寫過一次 commit 訊息「改名字」，commit 訊息照樣由家教給
  - （2026-12-11）前端：`vite.config.ts` 一載入就讀 `vercel.json` 的 `headers`，所以 `vercel.json`、`vercel.test.ts` 要和前端骨架一起搬，不然 dev、測試、build 都起不來。先原樣搬（原樣的 `vercel.test.ts` 8 個測試都過），講同站、建好 Render 之後再照附錄 A 改。`main.tsx`、`router.tsx`、`test/setup.ts` 刪減版直接給內容，各自寫明哪一課加回什麼。`npm ci` 裝 369 個套件（學習者 VM 約 2 分鐘）
  - （2026-12-11）前端元件測試學習者也要範例，照四步走。第 1 步範例是 `src/components/ui.test.tsx`：測已經搬來的 `Button`（`render(<Button>送出</Button>)`、`getByRole("button", { name: "送出" })`），留在專案裡；元件本身給一段只看不存的 `AboutPage`（一個 `<h1>`）。第 2 步改名稱，紅的輸出有 `Here are the accessible roles:`，列出畫面上**實際有的**角色和名稱，這是要教的重點：拿「要找什麼」和「實際有什麼」對照，`node_modules` 開頭的行跳過。第 3 步學習者寫成 `getByRole("h1", ...)`，自己從那段輸出看出角色是 `heading`。另外他多包了一層 `<>...</>`、`describe("h1")`，指出後他自己改成 `render(<HomePage />)`、`describe("HomePage")`。他問為什麼不能 `export default`：`router.tsx` 寫 `{ HomePage }`，改 default 會得到 `TS2614 ... has no exported member 'HomePage'. Did you mean to use 'import HomePage from ...'`；專案統一具名 export（名字固定、好搜尋；一個檔多個 export 時寫法一致；`vite.config.ts` 這類是工具規定要 default）。做完是 3 個測試檔、10 個測試
  - （2026-12-11）新 VM：git（2.56）、Node（26）已經有，uv 沒有。改成把 `scripts/setup.ps1`、`setup.sh` 提早搬進 pilipala，用 pilipala 自己的 setup 建置：只問 pilipala 的兩個連線字串、自動轉成 asyncpg 格式；它寫進 `.env` 的 `JWT_SECRET` 現在用不到，`config.py` 有 `extra="ignore"` 不會報錯。`setup.ps1` 開頭第 8、9 行的網址和資料夾改成 `$HOME\Desktop\pilipala`。跑完要用 VS Code 開 pilipala 並信任，新開的終端機才找得到 uv。學習者有一次在 cmd（提示字元前面沒有 `PS`）貼 PowerShell 指令，看到就提醒
  - （2026-12-11）CI 這一組在容器試過。學習者 VM 上的搬法（VS Code 的終端機，最後一行直接跑本機檢查）：

    ```powershell
    $J = "$HOME\Desktop\jwt-auth-demo"; $P = "$HOME\Desktop\pilipala"
    git -C $J pull
    Copy-Item -Recurse "$J\.claude" "$P\"
    New-Item -ItemType Directory -Force "$P\.github\workflows" | Out-Null
    Copy-Item "$J\.github\workflows\ci.yml" "$P\.github\workflows\"
    Copy-Item "$J\scripts\check.ps1", "$J\scripts\check.sh" "$P\scripts\"
    powershell -ExecutionPolicy Bypass -File "$P\scripts\check.ps1"
    ```

    `guard-files.test.mjs` **先不改**的話，hook 的測試有一項紅：`not ok 7 - 遷移：這個 repo 真的遷移檔也擋`、`assert.ok(fs.existsSync(file))`（第 111 行），因為第 110 行寫死 `0001_create_user_and_refreshtoken_tables.py`。讓學習者在 `check.ps1` 的表看到「沒過」、自己讀輸出找到第 110 行，改成 `0001_initial.py`（讀紅字的方法他前端、後端都練過。【2026-12-22 上課時發現這不夠：Node 測試的輸出他沒看過，要先講怎麼讀，見下面 2026-12-22 那條】）。改完 46 個全過、`check.sh` 十項全過；空的資料庫上 `alembic upgrade head` 加 `alembic check` 是 `No new upgrade operations detected.`。容器沒有 Docker，CI 的 Docker 那段沒試（Dockerfile 和本 repo 一字不差）
  - （2026-12-22）搬 CI 這一組，`check.ps1` 九項 `OK`、hook 的測試 `沒過`，和試做一樣。家教叫學習者「找開頭是 `not ok` 的那一行」，他回「我根本看不懂，你什麼時候教我看過了」：**Windows 的終端機上 `node --test` 印的是 `✔`／`✖` 開頭的格式**，最後有一段 `✖ failing tests:` 把沒過的整理一次；`ok`／`not ok`（TAP 格式）是容器裡沒有終端機時才印的，他的畫面上沒有這個字。家教照容器的輸出講、沒確認他看到的是什麼。而且 Node 的測試輸出他沒看過（練過的是 pytest、Vitest），「讀紅字練過」不等於會讀新工具的輸出。改成從他貼的輸出一段一段講才通：最下面的 `ℹ tests`／`pass`／`fail` → `✖ failing tests:` 那段的 `test at 檔案:108:1`（冒號後是第幾行、第幾個字）、測試名稱、`assert.ok(fs.existsSync(file))`（`existsSync` 問檔案在不在，`assert.ok` 是不對就失敗）、`actual: false`、`at ...:111:10` → 第 108～112 行每行一句白話 → 請他 `Ctrl`＋點 `guard-files.test.mjs:108:1` 開檔、看第 110 行的檔名、和自己的 `migrations\versions\` 比。他自己改成 `0001_initial.py`，只重跑 `node --test ".claude/hooks/tests/*.test.mjs"`（`check.ps1` 最後一項就是這行）46 個全過。順便講了「搬範本時，寫死舊專案名字的地方會壞；其他 45 個測試用臨時產生的檔案，所以只壞這一個」
  - （2026-12-22）`check.ps1` 跑完，VS Code 的 Python 擴充套件會在終端機自動跑 `(Set-ExecutionPolicy ...) ; (& ...\backend\.venv\Scripts\Activate.ps1)`，是啟用虛擬環境，不影響（都用 `uv run`）；學習者看到會疑惑，先講一句
  - （2026-12-22）推上去後（pilipala `190fb7c`）家教用唯讀 clone 確認：15 個檔，和本 repo 比只有第 110 行不同。看 Actions：用 web-fetch 子代理讀 `github.com/<帳號>/<repo>/actions/runs/<id>`，同一個網址 15 分鐘內拿到的是快取（第一次讀是 In progress），加 `?check_suite_focus=true` 換個網址才讀到 `Status Success`、`3 jobs completed`（畫面上是 backend 48 秒、frontend 19 秒，hooks 收在 `Matrix: hooks` 裡）；`api.github.com` 的 check-runs 對 WebFetch 回 403，`badge.svg` 一直是 `no status`，兩個都不能用。macOS 的 hooks 有一則排隊的 notice（`Due to capacity constraints ... longer queue times`），不是錯誤
  - （2026-12-22，v16）推上去的 1,629 行裡有 1,303 行是 `.claude/`，學習者問「這對我學這個專案有幫助嗎」。答案是：**內容不用學，檔案要留著**。它只在 pilipala 用 Claude Code 時起作用：不讓 AI 讀放密鑰的 env 檔（裡面有 Neon 的連線字串；`.gitignore` 只擋推上 GitHub，擋不住讀進對話）、不讓 AI 改跑過的遷移檔（CI 抓不到，見第 4 課）、不讓 AI 強推 `main` 或跳過檢查、要求用中文回。學習者自己的操作不受影響，網站程式也沒用到它。家教當時沒讀腳本，只看說明文件就叫他刪，被他質疑後讀完、實測才改口：**叫學習者刪東西之前，先讀完要刪的內容**
  - （2026-12-22，v16）**部署之後，把 `main` 鎖起來、走一次 PR**（約半小時；原本單獨排的「故意讓 CI 紅一次自己修」併進來）。學習者到第 2 課為止都是直接推 `main`，這步之後改成開分支：
    1. GitHub 設 ruleset：照 `docs/LEARNING.md` 關卡 11「開始前」第 3 點（Require a pull request，approvals 0；Require status checks 加 `backend`、`frontend`）
    2. 開分支，把 `test_ping.py` 預期的狀態碼改錯、推上去、開 PR：先猜再看「Merge 按鈕能不能按」「Render 有沒有部署」
    3. 看 Actions 的 log 找到紅的那步，在**同一個分支**改回來再推，變綠才合併，看 Render 這時才部署
    4. 講兩句：`--no-verify` 是跳過本機檢查、force push 是改寫別人已經拿到的歷史，兩個都是在繞過這道門
  - （2026-12-22，v19）**剩下的步驟在容器試做的結果**（pilipala `190fb7c` 的複本；Render、Vercel、GitHub 的畫面試不到，那幾步照附錄 A 和關卡 10、11）。順序：先做同站實驗 → `render.yaml` 推上去 → Neon 正式專案 → Render → 拿到網址才改 `vercel.json`、`vercel.test.ts` → Vercel → 驗收 → 鎖 `main`：
    1. **同站，先在本機做給他看**：後端 `uvicorn`（8000）和前端 `npm run dev`（5173）都開著，在 `http://localhost:5173` 的 Console 先猜再跑。`fetch("/api/ping").then(r => r.json()).then(console.log)` 印 `{message: 'pong'}`（Vite 轉給 8000）；`fetch("http://localhost:8000/api/ping")` 是 `blocked by CORS policy` 加 `TypeError: Failed to fetch`。**後端的 log 兩次都是 `status=200`**：請求有到、後端有回，是瀏覽器不把回應交給 JS。講的時候分清楚兩件事：擋讀回應的是「來源」（origin，連埠號都算），cookie 帶不帶看的是「站」（site，不看埠號）；`localhost:5173` 和 `localhost:8000` 不同來源但同站，`vercel.app` 和 `onrender.com` 兩個都不同
    2. 只改 `vercel.json`、不改 `vercel.test.ts`：8 個測試紅 2 個（`/api 的轉發在 routes 裡`、`用 set 加 x-origin-secret`），可以當讀紅字的練習。照附錄 A 改完是 3 個測試檔、9 個測試，lint、typecheck、prettier 都過。`routes` 沒有 `transforms` 時和 `rewrites`、`headers` 並存，用 Vercel 的 `@vercel/routing-utils` 6.6.6 檢查沒有錯誤
    3. 正式環境的設定（`ENVIRONMENT=production`、`LOG_JSON=true`、給 `PORT`）跑啟動指令：log 有 `Running upgrade  -> 0001, initial`、`Uvicorn running on`；`/api/health` 的 `version` 是 `RENDER_GIT_COMMIT` 的值，`/docs` 是 404
    4. 連線字串忘了改格式時 Render 的 log 會看到：整段沒改是 `No module named 'psycopg'`；只改了開頭是 `connect() got an unexpected keyword argument 'sslmode'`。用下面這行轉剪貼簿裡的字串，**不會把密碼印出來**，只印 `True`／`False`（複製成 `psql '...'` 那種整行指令、或剪貼簿是空的會是 `False`）。規則和 `setup.ps1` 一樣，在 PowerShell 7 用假的剪貼簿試過五種輸入：

       ```powershell
       $u = "$(Get-Clipboard)".Trim() -replace "^postgres(ql)?://", "postgresql+asyncpg://" -replace "sslmode=", "ssl=" -replace "[&?]channel_binding=require", "" -replace "^([^?&]*)&", '$1?'; Set-Clipboard $u; $u -match '^postgresql\+asyncpg://[^&\s]+\?ssl=require$'
       ```

    5. 走 PR 那步把 `200` 改成 `201`：ruff、format、pyright、遷移檢查都過，紅在「測試（pytest）」，`assert 200 == 201`，後面 Docker 的步驟不會跑。`ci.yml` 在 `push` 和 `pull_request` 都會跑，所以 PR 上 `backend`、`frontend` 各出現兩次。「Render 有沒有部署」的答案是沒有，而且有兩層原因：`render.yaml` 只看 `main`，加上 CI 沒綠
    6. 線上看到一次：jwt-auth-demo 的 Render 休眠時，經過 Vercel 打 `/api/ping` 回 **429**，回應標頭有 `x-render-routing: hibernate-rate-limited`；直接打 Render 的網址叫醒它之後，經過 Vercel 就是 200。只碰到一次，Render 文件查不到這個標頭，原因沒確認。驗收時看到 429 先直接開一次 Render 的 `/api/ping`，再試 Vercel 的
- 第 2 課：照附錄 A 搬完、寫完兩個測試，`scripts/check.sh` 十項全過；用正式環境的設定跑啟動指令，`/api/health` 回 `{"status":"ok","db":"ok","migration":"0001",...}`，`/docs` 回 404。原本那份清單照搬會起不來（少了 `models.py`、`package-lock.json`、`index.html`、`vitest.config.ts`、`pytest.ini`，`main.tsx` 和 `setup.ts` 會 import 還沒有的登入程式），也沒有 `.gitignore`（`.env` 會被推上去），已經改成附錄 A。
- 第 3 課：在 `get_session` 的 `yield` 前後、middleware 進出、`/api/health` 函式開頭各加一行 log，用 `uvicorn` 跑、`curl /api/health`，順序是：middleware 進 → `yield` 之前 → 路由函式 → middleware 出 → request 那行 log → **`yield` 之後**。`yield` 之後的收尾在回應送出後才跑（FastAPI 的 `Depends` 預設 `scope="request"`；要在回應前收尾用 `Depends(scope="function")`）。這是「先猜再跑」的好題目，多數人會猜在 middleware 出之前。
- 第 3 課：`pytest --setup-show` 要加 `-s` 才看得到 log 夾在中間；會多出 `event_loop_policy`、`_asyncio_loop_factory`、`_function_scoped_runner` 這些 pytest-asyncio 自己的 fixture，先說可以略過，看 `clean_database`、`client` 就好。跑 `test_health.py`：看得到路由函式那行，卻看不到 `get_session` 的兩行 log，因為被換成 `get_test_session` 了，正好證明 `dependency_overrides`。只跑 `test_ping.py` 的話本來就不會經過 `get_session`，證明不了（第二次試做發現，所以第 3 課加了 `test_health.py`）。測試裡 `/api/health` 的 `migration` 是 `"unknown"`（測試資料庫用 `create_all` 建表，沒有 `alembic_version`），可以當「先猜再跑」。
- 第 4 課：`user` 是 Postgres 的保留字，兩個地方會出事、一個不用擔心：
  - conftest 寫 `TRUNCATE TABLE user ...` 是語法錯誤，要寫 `TRUNCATE TABLE "user" ...`（conftest 也要 `from sqlalchemy import text`）。字串裡有雙引號，寫成 `"TRUNCATE TABLE \"user\" ..."` 的話 `ruff format` 會自己改成單引號包住（`'TRUNCATE TABLE "user" ...'`），CI 的格式檢查看的是改完的樣子
  - 在 SQL 編輯器打 `SELECT * FROM user;` **不會報錯**，回的是目前登入資料庫的帳號名（Neon 上是 `neondb_owner` 這類），不是資料表；要寫 `"user"`。適合當「先猜再跑」
  - `alembic revision --autogenerate` 會自己加引號，遷移檔沒問題
- 第 4 課（2026-12-22 加，在容器試過）：**跑過的遷移檔不能改**，用做的讓他看到為什麼。`0002` 已經 `alembic upgrade head` 之後，在 `models.py` 和 `0002` 都手動加一個 `nickname`，先猜再跑：
  - `alembic upgrade head`：沒有 `Running upgrade` 那行，什麼都沒做。資料庫的 `alembic_version` 記著 `0002` 跑過了，不會再跑
  - `alembic check`：`Detected added column 'user.nickname'`、`New upgrade operations detected`，資料庫裡沒有那一欄
  - **全新的資料庫**跑同一份 `0002`，欄位有建、`alembic check` 是 `No new upgrade operations detected.`。CI 每次都是全新的資料庫，所以 **CI 會綠、線上會壞**，這是要記得這條規則的原因
  - 正確做法：把 `0002` 改回來，`alembic revision --autogenerate --rev-id 0003 -m "add user nickname"` 再 `upgrade head`。只是示範的話，做完 `alembic downgrade 0002`、刪掉 `0003`、`models.py` 改回來
- 第 4 課：手寫的 `INSERT` 失敗（例如上面的 not-null，或 email 重複）也會用掉一個 id：接著成功的那筆 id 是 2 不是 1。可以順勢講「id 不保證連續，不要拿它算筆數」。
- 第 4 課：email 重複的錯誤訊息是 `duplicate key value violates unique constraint "ix_user_email"`。這個名字是 `Field(unique=True, index=True)` 讓 SQLAlchemy 照「`ix_` + 表名 + 欄位」取的，遷移檔的 `op.f('ix_user_email')`、`\d "user"` 的 Indexes 都看得到（學習者以前卡過「索引名字從哪來」，`HANDOFF.md` 第 1 節）。
- 第 4 課：`created_at` 用 `default_factory` 的話，預設值只在 Python 這邊產生，資料庫沒有預設值。在 SQL 編輯器手寫 `INSERT` 不給 `created_at` 會失敗（not-null）：要嘛自己給 `now()`，要嘛順勢講「程式端預設」和「資料庫端預設（`server_default`）」的差別。`docs/labs/18-sql.sql` 的 `INSERT` 有給，可以當語法參考。
- 第 5 課：`pwdlib[argon2]` 在 Windows、Mac 都有現成的安裝檔，裝得起來，雜湊與驗證正常。要一起 `uv add "pwdlib[argon2]" email-validator`：`EmailStr` 要 `email-validator`，沒裝的話載入 `schemas.py` 就報錯。
- 第 5 課：`PasswordHash.recommended()` 是 Argon2id，參數 `m=65536,t=3,p=4`（存下來的字串開頭寫著），每次雜湊用 64 MiB 記憶體，雲端容器 4 核約 50 毫秒。Render 免費方案 512 MB、CPU 很少，同時幾個人註冊或登入記憶體就吃緊：適合當這課的系統設計延伸（OWASP 的最低建議是 19 MiB、`t=2`、`p=1`；參數改了之後，舊的雜湊在登入成功時用 pwdlib 的 `verify_and_update` 換成新參數，就是 C2 的「重新雜湊」）。和 bcrypt 一樣要 `asyncio.to_thread`，不然卡住 event loop。
- 第 5 課錯誤格式：讓 `detail` 保持字串、另外加 `code`（例如 `{"detail": "這個 Email 已經註冊過", "code": "EMAIL_TAKEN"}`，一個自訂例外加一個 exception handler），前端的 `getErrorMessage` 不用改。`detail` 改成物件的話表單只會顯示「發生未知錯誤」（`formatDetail` 只認字串和陣列），可以當「先猜再跑」。業界另一種是 RFC 9457 的 problem details（`type`、`title`、`status`、`detail`），講一句就好。
- 第 5 課前端：`RegisterForm.tsx` import 了 `api/auth` 和 `api/client`，整個搬會帶進 `authStore` 和攔截器（第 7 課自己寫）。所以 `api/client.ts` 只搬 `API_URL`、`publicApi`、`getErrorMessage`、`formatDetail`，逾時直接寫 `AUTH_REQUEST_TIMEOUT_MS = 130_000`（為什麼是 130 秒，看本 repo `client.ts` 那段註解）；`api/auth.ts` 只寫 `User` 型別（照自己的 `UserRead`）和 `register`。`schemas/zodConfig.ts` 搬回來、放 `main.tsx` 第一行 import（第 2 課拿掉的；沒有它，正式環境的 CSP 會讓 Console 出現紅字）。本 repo 的 `RegisterPage.tsx` 成功後導到 `/login`，這時還沒有登入頁，先改成顯示「註冊成功」；router 加 `/register`。`RegisterForm.test.tsx` 只測表單檢查、不打 API，不用 MSW。照這樣做完 lint、typecheck、build 和 11 個測試都過；用瀏覽器（Vite 代理到本機後端）註冊同一個 email 兩次，第一次成功、第二次顯示「註冊失敗：這個 Email 已經註冊過」。
- 第 5 課測試：要在測試裡看資料庫那一列（例如確認存的是 `$argon2id$` 開頭），把本 repo conftest 的 `db` fixture 搬回來（附錄 A 拿掉的）。
- 第 5 課前端測試（2026-12-14 試做；v13 起學習者自己寫，第一次的「使用者操作」寫法走四步）：第 1 步的範例測 pilipala 已經有的 `TextField`（`ui.tsx`），加在學習者第 2 課的 `ui.test.tsx` 裡、另開一個 `describe("TextField")`，留在專案。三個測試：打完字按 Tab 離開，字還在、游標移走了（`userEvent.setup()`、`await user.type(...)`、`await user.tab()`、`toHaveValue`、`not.toHaveFocus`）；沒有錯誤時念得到提示、沒有 `aria-invalid`（`toHaveAccessibleDescription`、`not.toHaveAttribute`）；有錯誤時錯誤取代提示、標成 invalid。第 2 步拿掉 `user.type` 前面的 `await`，先猜格子裡會是什麼：`Expected the element to have value: 皮皮`、`Received: 皮`（打到一半 Tab 就先跑了，連跑六次都是「皮」）；`npm run lint` 不會抓（`eslint.config.js` 用的 `tseslint.configs.recommended` 不檢查型別，沒有 `no-floating-promises`），所以要自己記得 `await`。第 3 步照範例寫 `RegisterForm.test.tsx`：Email 打 `abc` 還沒離開不標錯、按 Tab 才標；密碼太短；什麼都沒填就按「註冊」兩格都標錯。照表格上面那條只搬幾段接好，4 個測試檔、16 個測試都過，lint、typecheck、build 都過。寫完再和本 repo 的 `RegisterForm.test.tsx` 比對（它多測了「密碼欄位的說明是密碼規則」）

## 4. 第二段：練習專案的功能（核心約 15～18 天；v17 重排前是全做 24～30 天）

**開始前**：選好題目（第 7 節），寫好**最小範圍**：最多 3 種角色、1 條金流或 1 個 webhook、1 個排程工作，並列出明確不做的。AI 在練習專案裡寫程式之前要先有練習專案自己的 `AGENTS.md`（v17：第 6.5 課的前端就是第一次，提前到那裡寫；這裡確認它還合用）（第 2 課搬的 hook 擋下時會引用它），順便用 10 分鐘看 hook 實際擋一次。

**參考程式從哪來**：本 repo 只有登入，所以功能階段參考的是官方文件（FastAPI、SQLModel、TanStack Query）、AI 給的計畫（`PLAN-FULLSTACK.md` 第 4 節的循環），以及家教在對話裡給的「同一個寫法、不同的東西」的小例子。功能 1 做完之後，自己的功能 1 就是後面功能的參考。

**每個功能都要達到的完成條件（不單獨算一項，時間已算在各功能的天數裡）**：表單檢查；載入中、出錯、沒資料三種畫面；手機版面；無障礙（label、鍵盤可操作）；測試；先估時，做完記下實際花了多久。前端的部分 AI 做、學習者 review 和驗收（第 2 節）。

**必做與選做**（v17）：功能 1～4 必做，做完就是「能自己加功能的入門全端」；功能 5～10 和 OAuth（第 3 節第 9 課）是**選做**，功能 4 做完後看自己的 App 需要什麼挑 1～2 個。

**選做的建議順序**（v18；學習者 2026-12-22 說他的 App 已經串 Gemini 當 AI 教練，預計要做檔案上傳、即時更新、推播、第三方登入，沒有金流。這是家教的建議，**功能 4 做完時由學習者確認或調整**）：(1) 串 AI 模型：後端呼叫模型的 API、把回覆一段一段串流給前端、金鑰只放後端、逾時與重試、每人用量上限（⚠️ 模型的 API 可能要付費，動手前先查當時的免費額度）；(2) 第三方登入（第 9 課）；(3) 檔案上傳（功能 8）；(4) 即時更新（SSE）；(5) 推播：後端存裝置的 token、呼叫推播服務；(6) 寄信（功能 5）、排程（功能 7）、Redis（功能 10）、報表（功能 9）看需要；(7) webhook 與金流（功能 6）排最後，App 沒有金流。

**系統設計**：每個功能的延伸照第 1 節第 7 步；功能 3 之後上第 3 節的第 11 課（1 天）；功能 2、3、7、10 另外各配一段讀物，寫在下表「一起練到」。

| # | 功能 | 一起練到 | 天 |
|---|---|---|---|
| 前測 | **v17 拿掉**：改成第 3 節的第 6.5 課，在新專案做 | — | 0 |
| 1 | 資料表與關聯＋每筆資料的授權（只有主人能看能改）。第 6.5 課做過一張表的版本，這裡是題目自己的幾張表、一對多和多對多 | 從 OpenAPI 產前端型別、固定錯誤碼（C3） | 3～4 |
| 2 | 列表：分頁、篩選、排序、關鍵字搜尋 | 灌 1000 筆資料後手寫 SQL、`EXPLAIN`、加索引；時區（日期篩選）；**Git 協作：刻意製造一次衝突、自己解**；系統設計：讀的請求很多時怎麼辦（快取、讀寫分離） | 3～4 |
| 3 | 交易＋併發＋冪等：題目裡「兩人搶同一筆」的那個動作 | 有資料的遷移（先可空 → 回填 → 改非空）；系統設計：多台伺服器時的鎖與冪等（重複送出不會重複執行） | 4 |
| 4 | 角色與權限 | 停用帳號（C1） | 2 |
| 5（選做） | 忘記密碼＋Email 驗證（C1） | 一次性 token；寄信用 Resend 的 HTTP API（Render 免費方案擋掉寄信用的 SMTP 連接埠）；沒有自己的網域時 Resend 只能寄給自己的信箱，所以線上只能示範給自己看；本機先用 log 印連結 | 2.5 |
| 6（選做） | 串第三方服務＋接 webhook | 題目 A、B、D 用綠界的測試環境（沒回 `1\|OK` 會隔幾分鐘重送，正好練冪等）；題目 C 用 GitHub webhook。本機用通道工具接收；Render 冷啟動讓 webhook 逾時重送 | 3～4 |
| 7（選做） | 背景工作與排程（提醒信、逾時取消） | Render 免費方案沒有背景工作和排程服務。兩種做法都練：「讀取時判斷」（逾時取消最穩），和 GitHub Actions 排程打 Vercel 網址的受保護端點（每天一次就好：Render 免費的 750 小時是整個帳號共用，叫醒它也算；GitHub 排程可能延遲）。服務程式裡定時跑（本 repo 的 `token_cleanup.py`），只在沒休眠時有效；系統設計：佇列與 transactional outbox（讀本 repo 的 `backend/outbox.py`、`docs/LEARNING.md` 關卡 24） | 2 |
| 8（選做） | 檔案上傳（輕量） | presigned URL；`vercel.json` 的 CSP 要加 `connect-src`、`img-src`，`vercel.test.ts` 跟著改；免費的物件儲存要不要綁卡，做到那課前再查 | 2 |
| 9（選做） | 統計報表與匯出 CSV（輕量） | `GROUP BY` | 1.5 |
| 10（選做） | Redis（輕量） | 限流改存 Redis（第 8 課已搬進來）＋快取一個列表；線上用 Upstash（免費、不用卡）；VM 沒有 Redis，本機也連 Upstash 的開發用資料庫，測試用 fakeredis；講為什麼多台伺服器要共用；系統設計：讀 `docs/ARCHITECTURE.md` 第 7 節（六層防護） | 1 |

功能 3 之後留 1～2 天緩衝；選做的功能碰到外部服務（OAuth、金流、寄信的帳號與 callback 網址）時各自多抓 1 天。
必做合計（v17）：功能 1～4 共 12～14 天＋系統設計基礎 1 天＋緩衝 1～2 天 ＝ 約 **15～18 天**（照原本各功能的天數加減，前端交給 AI 省下的還沒扣；功能 1 做完對照實際再調）。選做每個 1～4 天，另計。

**選配**（範圍外，看需要）：Passkeys；Linux 與指令列基礎（v18：要在 Mac 動手跑 Docker 時再學，學了馬上用得到）；AWS（學習者 2026-12-22：現階段不用，之後可能要，不急；到時要綁卡，先講費用）；Node 後端先不管（學習者 2026-12-22 決定）。

## 5. 總時程

- 登入與上線：約 13.5 天
- 功能（必做）：約 15～18 天；選做另計
- 合計約 **28.5～31.5 天**，一週上 5 天約 **6 週**（v17 重排前是 38.5～44.5 天）。實際多久主要看一週上幾天：2026-12-09～22 兩週只上了約 5 次
- 求職線每週約 4 小時，**算在每天 4 小時之外**；如果要擠進每天的 4 小時裡，課程會慢約 20%
- 這是估計；每三課的複習時對照實際進度，差太多就改這份

## 6. 求職線（順便，可拿掉）

學習者 2026-12-22：主要目標是看懂、能改自己的 App，求職是這條路上順便的事。下面都不是必做，不擋上課。

- **想做時**：收集 30 則想投的台灣初階全端職缺，統計技術棧和產業，選題目時可以參考。104、Cake、Yourator 不在雲端環境的允許清單；家教要讀職缺原文時，用 `update_environment` 提出加網址，學習者按同意就能讀
- **約第 7 週起**：作品集 README（架構圖、每一塊怎麼證明）、履歷、SQL 與 JS 基礎題、初階系統設計題（例如縮網址、通知系統、限流器）、面試準備、開始投

## 7. 題目候選（登入那段上完後選；家教不代選，也可以自己提）

題目要能自然做出第 4 節的功能，尤其是：有關聯的資料表、要分頁和搜尋的列表、「兩人搶同一筆」的動作、一個排程工作、一個 webhook。

| 題目 | 優點 | 容易失控的地方 |
|---|---|---|
| A 線上小店（顧客下單＋店家後台） | 最好懂；超賣、付款冪等、逾時取消、報表都自然 | 購物車、優惠券、商品規格、退款；兩套前端 |
| B 預約系統（美髮、健身課） | 併發（同一時段）、時區、提醒排程最自然；貼近台灣中小店家 | 重複規則、假日、行事曆畫面 |
| C 團隊任務看板 | 授權最深（多個團隊共用一套系統）；最接近企業用的 SaaS | 拖曳排序、即時同步；用不到金流（功能 6 改用 GitHub webhook） |
| D 活動報名與售票 | 範圍和涵蓋項目的比例最好；名單匯出、候補遞補自然 | 座位圖；搶票容易誘發過度設計 |

## 8. 參考 jwt-auth-demo 的規則

**第 2 課的骨架**：附錄 A。
- 從本 repo 搬檔案前先 `git pull`（`HANDOFF.md` 第 5 節第 14 條）

**各課的搬、自己寫、讀懂**：寫在第 3 節每一課的「怎麼參考」欄。原則：
- **自己寫**（第一次照第 1 節第 5 步看範例，範例不是這課的答案）：資料表、遷移、路由、密碼雜湊與通行證、schema、基本攔截器、`initializeAuth`、後端測試
- **搬＋讀懂、接上自己的 API**（2026-12-09 起偏重後端）：前端的表單、`authStore`、`useMe`、守門員；表單的測試學習者自己寫，守門員、store、攔截器的測試搬過來讀懂（v18，第 2 節「前端的測試」）
- **搬進新專案＋跑測試**（第 8 課；v17 起不要求每一塊讀懂）：輪換與重用偵測、限制登入次數、跨分頁鎖、`origin_secret.py`。這樣功能 10 才有限流可以改
- **不搬**：`infra/`、`outbox.py`／`worker.py`／`consumer.py`、`metrics.py`、`tracing.py`（關卡 21～24 那條，之後看需要）
- **什麼時候看參考**：自己寫完、測試綠了以後，只比這課的核心 20 行；例外是登入的核心（第 5～7 課），本 repo 的對應程式就是第 1 步的範例

## 附錄 A：第 2 課的骨架（搬，搬的時候講它是什麼）

2026-12-09 照這份做過三次：本機跑完 `scripts/check.sh` 十項全過、hook 的測試 46 個全過、正式環境的設定起得來。jwt-auth-demo 之後改了這些檔案，上第 2 課前再試做一次（第 0 節第 6 條）。路徑都是相對於 jwt-auth-demo 的根目錄；新 repo 用一樣的資料夾結構。

**後端（`backend/`）**
- 原樣搬：`alembic.ini`、`migrations/env.py`、`migrations/script.py.mako`、`database.py`、`logging_config.py`、`security_headers.py`、`Dockerfile`、`.dockerignore`、`.python-version`、`pytest.ini`
- `pyproject.toml`：`name` 改掉；`dependencies` 只留 `fastapi`、`uvicorn[standard]`、`sqlmodel`、`sqlalchemy[asyncio]`、`asyncpg`、`pydantic-settings`、`alembic`；`dev` 只留 `pytest`、`pytest-asyncio`、`httpx`、`ruff`、`pyright`；`[tool.ruff]`、`[tool.pyright]` 照搬。`uv.lock` 不搬，改完跑 `uv lock` 重新產生。其他套件到用到的那課再 `uv add`
- `config.py`：只留 `database_url`、`environment`、`test_database_url`、`db_echo`、`log_level`、`log_json`、`app_version`（連同 `RENDER_GIT_COMMIT` 那個別名，`/api/health` 才看得到線上跑的是哪個 commit）和 `is_production`；`_check_production` 整段先拿掉（它檢查的 cookie 和代理層數是第 7、8 課的東西）。JWT、cookie、限流、`origin_secret` 的設定到那一課再加
- `main.py`：留 `setup_logging`、`lifespan`（只留 `engine.dispose()`）、正式環境關掉 `/docs`、`unhandled_error`、`log_requests`（拿掉 `trace_id` 和 `user_id` 兩段）、`/api/ping`、`/api/health`。拿掉 Sentry、CORS（同站用不到，正好是這課要講的）、限流與 429、metrics、tracing、`/_boom`、`/_ip`、auth 與 users 的路由、`OriginSecretMiddleware`
- `models.py`：新開，先只有一行說明。`migrations/env.py` 和 conftest 都會 `import models`，沒有這個檔會起不來
- `tests/conftest.py`：留「不能拿正式資料庫跑」的檢查、`test_engine`、`clean_database`（`drop_all`／`create_all` 那段；**`TRUNCATE` 那行先拿掉**，沒有表時是語法錯誤，第 4 課再加）、`get_test_session` 和 `dependency_overrides`、`client`。拿掉 `limiter`、`refresh_token_cleanup`、`make_client`、`db`
- `.env.example`：只留 `DATABASE_URL`、`ENVIRONMENT=development`、`TEST_DATABASE_URL`
- 自己寫：空的初始遷移（`uv run alembic revision --rev-id 0001 -m "initial"`，產生 `migrations/versions/0001_initial.py`；`-m` 用英文，檔名照它取，jwt-auth-demo 的遷移檔名也都是英文）、`tests/test_ping.py`

**前端（`frontend/`）**
- 原樣搬：`package.json`（`name` 改掉）、`package-lock.json`（`npm ci` 要它）、`vite.config.ts`、`vitest.config.ts`、`tsconfig.json`、`tsconfig.app.json`、`tsconfig.node.json`、`eslint.config.js`、`.prettierrc`、`.prettierignore`、`.nvmrc`、`index.html`（`<title>` 改掉）、`public/favicon.svg`、`src/index.css`、`src/components/ui.tsx`
- `src/main.tsx`：只留 `StrictMode`、`RouterProvider`、`import "./index.css"`。拿掉 `zodConfig`、`QueryClientProvider`、devtools、`initializeAuth`（第 5～7 課）
- `src/app/router.tsx`：只有 `{ path: "/", element: <HomePage /> }`
- `src/test/setup.ts`：只留 jest-dom 和 `afterEach(cleanup)`。MSW、`queryClient`、`authStore` 到用到的那課再加
- `vercel.json`：`vite.config.ts` 會讀它，要和前端一起搬；可以先原樣搬，講同站、建好 Render 後再改（2026-12-11）。`routes` 的 `dest` 換成自己的 Render 網址（結尾保留 `/api/$1`）；`transforms`（`x-origin-secret`）先拿掉，第 8 課搬 `origin_secret.py` 時加回。`rewrites`、`headers` 照搬
- `vercel.test.ts`：網址的正規表示式換成自己的；「用 set 加 x-origin-secret」那個測試、只有它用到的 `Transform` 型別（和 `routes` 型別裡的 `transforms?`）先拿掉，那段的說明和 `describe` 的名稱改成只講轉發，第 8 課加回
- 自己寫：`src/pages/HomePage.tsx`（一個標題）、`src/pages/HomePage.test.tsx`；元件測試的範例 `src/components/ui.test.tsx`（測 `Button`，家教給，留在專案）

**根目錄**
- 原樣搬：`.gitignore`（**沒搬就會把 `.env`、`node_modules` 推上去**）、`.gitattributes`、`.editorconfig`、`.vscode/settings.json`、`.claude/`、`scripts/setup.*`、`scripts/check.*`、`.github/workflows/ci.yml`
- `.claude/hooks/tests/guard-files.test.mjs`：「這個 repo 真的遷移檔也擋」寫死了 `0001_create_user_and_refreshtoken_tables.py`，改成 `0001_initial.py`，不然 CI 的 hooks job 會紅
- `scripts/setup.ps1`：開頭註解裡的 clone 網址和資料夾 `$HOME\jwt-auth-demo` 換成新 repo 的（指令本身不用改；學習者的 repo 在桌面，寫 `$HOME\Desktop\pilipala`）。換 VM 時可以先搬 `setup.*`，用它建置新專案（2026-12-11 這樣做）。`setup.sh` 沒有寫死 repo，不用改
- `render.yaml`：`name` 改掉；`envVars` 只留 `DATABASE_URL`（`sync: false`）、`ENVIRONMENT=production`、`LOG_JSON=true`
- 不搬：`dependabot.yml`（一推就開一批 PR）、`codeql.yml`、`audit.yml`、`infra.yml`、`live-version.yml`、`deploy.yml`、`docs/`、`infra/`

**部署：和 `LEARNING.md` 關卡 10「開始前（一次性）」不一樣的地方**
- Neon：開一個新專案給練習用（免費方案 100 個專案）。開發用預設的資料庫，測試另建一個（SQL 編輯器 `CREATE DATABASE practice_test;`，同 `LEARNING.md` 關卡 4）；正式用另一個專案，和關卡 10 第 1 步一樣
- 不用 `JWT_SECRET`（第 6 課才加）
- Render 建好後，到 Settings → Build & Deploy 把 Auto-Deploy 改成 **After CI Checks Pass**（新服務預設是 On Commit，CI 紅了也會部署；`HANDOFF.md` 第 5 節第 6 條）
- 新專案的 `backend/.env` 不要和 jwt-auth-demo 的混用。學習者沒有 USB、也沒有存好的 env 檔（2026-12-09 確認），每次開機新專案的 `setup.ps1` 會問兩個連線字串（開發用、測試用）；要不要另外存一份、用 `-EnvFile` 省掉這步，到那一步再由學習者決定
- Render 免費的 750 小時是整個 workspace 共用，兩個服務閒置都會休眠，夠用
- **費用要先說**：Render 的對外流量超過免費額度，有綁付款方式就會收費，學習者的帳號當成有綁（`HANDOFF.md` 第 5 節第 11 條）。第 8 課以前新後端沒有 `origin_secret`，別人可以跳過 Vercel 直接打它。第 2 課部署前先跟學習者講這件事，要不要提早把 `origin_secret.py` 搬過來由他決定。**家教的建議是第 2 課先不搬**（2026-12-22 實測）：它對 `/api/ping`、`/api/health` 免檢查，而第 2～4 課只有這兩個端點，搬了等於沒擋；第 5 課有了註冊（Argon2id 每次 64 MiB）才有東西可擋，那課上線前再問一次。擋不住的那部分靠看用量：Render 的 Billing 頁看得到本月流量，異常時手動把服務停掉。**不要建議他移除付款方式**：Render 文件寫沒綁的話超量是停到月底、不收費，但學習者 2026-12-22 說他移除過，沒綁就不給用免費方案，所以決定保留。Docker build 用的 build 分鐘數也有每月額度，一樣是有綁付款方式才會多收，剩多少看 Render 的 Billing 頁
- 驗收：開 `自己的.vercel.app/api/health`，看到 `"db":"ok"`、`"migration":"0001"`，`version` 是剛推的 commit

**怎麼試做（給家教）**：在暫存區開一個空資料夾，照上面搬、改、寫，`git init` 後跑 `scripts/check.sh`（後端測試要一個本機 Postgres 和兩個資料庫，用環境變數給 `DATABASE_URL`、`TEST_DATABASE_URL`、`ENVIRONMENT=development`，不碰 `.env`）。雲端容器抓不到 `ghcr.io`，`docker build` 會在第一行失敗：Dockerfile 和 jwt-auth-demo 一字不差、它的 CI 每次都 build 得過，所以改成在本機用正式環境的設定跑 Dockerfile 最後那行的啟動指令，打 `/api/ping`、`/api/health`、`/docs`。

## 版本紀錄

- v1（2026-12-09）：15 課、每課六步（寫在 `HANDOFF.md`）。
- v2（2026-12-09）：查了學習科學的研究，加先猜再跑、先自己想、三階提示、過關才往下、間隔與混合複習、AI 護欄。
- v3（2026-12-09）：兩個獨立的子代理審查（學習成效、業界需求），兩位都同意的 6 點照改：登入縮短、加「在別人寫的程式上加功能」、範圍收斂、時程放寬、凍結範本、新觀念第一次自己寫；改成垂直切片、第 2 課就上線；每課精簡。學習者決定：不排 Node；Redis、OAuth 保留為輕量必會。
- v4（2026-12-09）：第三個子代理檢查 v3，必改 5 條（第 2 課的骨架與 CI、讀懂的程式要搬進新專案、第 6／7／9 課接不上、改壞的做法和「只讀不推」衝突、時間加總）和建議 8 條都改了；寫進 repo。學習者：先照這份走，隨時可能調整。
- v5（2026-12-09）：學習者要求上課前先確認這課和後面 2～3 課跑得通。家教照這份把第 1～4 課實際做了一次：原本的骨架清單照搬會起不來，改成附錄 A（每個檔案留什麼、拿掉什麼）；第 3、4 課會看到的結果和 `"user"` 保留字的坑寫在第 3 節表格下面；第 0 節加第 6 條「上課前先試做」。
- v6（2026-12-09）：上第 1 課前在新的容器把第 1～4 課再做一次，結果和 v5 相同。補了三處：第 3 課自己多寫 `test_health.py`（只有 `test_ping.py` 證明不了 `dependency_overrides`）；第 1 課還沒有練習 repo，沒過的題目先記在 `HANDOFF.md`；附錄 A 改成只有 `setup.ps1` 的註解要換（連資料夾名；`setup.sh` 沒寫死 repo）。第 4 課多記一個先猜再跑的題目（失敗的 `INSERT` 也用掉 id）。
- v7（2026-12-09）：第 1 課上完，學習者要求這個課程偏重後端與系統設計（前端是強項，自己的 App 用 React Native＋Python，不在這裡管）。前端改成「看得懂、改得動」：第 5、6 課的表單、`authStore`、`useMe`、守門員改成搬過來讀懂（各省 0.5 天），第 7 課的攔截器和 `initializeAuth` 照樣自己寫；功能階段的前端一律 AI 做、學習者 review。系統設計：每課延伸固定一題、新增第 11 課「系統設計基礎」（1 天）、功能 2、3、7、10 各配讀物、求職線加初階系統設計題。登入那段持平（14.5 天），功能那段約省 4～5 天。另外記下第 1 課發現的兩個複製陷阱。
- v8（2026-12-09）：上第 2 課前在新的容器把第 2～5 課做一次，第 2～4 課結果和 v6 相同。第 5 課照原本的寫法搬不起來：`RegisterForm.tsx` 要 `api/auth`、`api/client`，整個搬會帶進第 7 課才寫的攔截器，改成寫明只搬哪幾段、`zodConfig.ts` 搬回來、`RegisterPage` 先不導到登入頁。另外記下 Argon2id 的預設參數吃 64 MiB（第 5 課的系統設計延伸）、錯誤格式讓 `detail` 保持字串、`email-validator` 要一起裝、索引名字從哪來、`ruff format` 會把 `\"user\"` 改成單引號。
- v9（2026-12-09）：學習者補充第 0 節第 6 條：試做過、課表內容和要搬的檔案都沒改的課，下一課開始前不用再做一次。第 0 節第 6 條加了怎麼判斷和「最近一次試做」那句。
- v10（2026-12-09）：第 2 課上到一半，學習者說一直在貼上、驗證。第 1 節第 5 步加一條搬骨架的帶法：原樣搬的每組一個指令、刪減的直接給內容，時間留給要學的地方，該細講的要明說在哪裡講；第 3 節記下上課時發現的坑（貼上的檔案少最後的換行、在錯的資料夾跑 `uv`、檔案位置）。
- v11（2026-12-10）：第 2 課寫第一個測試前，學習者說很少手寫 Python、只給目標寫不出來，也不要用 Vitest 這類對照講解。第 1 節第 5 步把「三階提示、卡 15 分鐘才給」換成每種新寫法第一次走四步（看範例、改範例、寫自己的、第二次起只給目標）；第 2 節的協助改成看寫法第幾次；第 3 課改名、不用 JS/TS 對照；登入那段估計多 1～2 天。
- v12（2026-12-11）：第 2 課上到一半換對話。換新 VM 時把 `setup.*` 提早搬進新專案、用它建置（只填新專案的兩個連線字串）；前端元件測試學習者也要範例，第 2 節表格加一列；`vercel.json` 要和前端一起搬（`vite.config.ts` 會讀它）；第 3 節記下讀路由函式、`-> None` 的講法、確認推上去的檔案要看檔案清單，和 CI 那一組在容器試做的結果（本機會有一項 hook 測試紅，當讀紅字的練習）。
- v13（2026-12-14）：學習者說前端測試不熟（只大概知道單元測試和 Playwright），測試要多帶他寫。第 2 節加「前端的測試」：前端元件照樣搬＋讀懂，測試改成自己寫，每種測試寫法第一次走四步（第 5 課使用者操作、第 6 課 MSW 和守門員、第 7 課 store 與攔截器）；Playwright 待排，家教在第 7 課前提方案。第 5～7 課估計各多 0.5 天左右，上完第 5 課對照實際再調。
- v14（2026-12-16）：第 5 課的前端測試在容器試做（範例測 `TextField`，拿掉 `await` 格子裡只剩「皮」、lint 抓不到），記在第 3 節。學習者整理了一份前端測試文件，家教照原樣跑過、修正後加成 `docs/FRONTEND-TESTING.md`（MSW 3 的 `onUnhandledRequest` 改名成 `onUnhandledFrame`，舊名字會被忽略、請求真的送出去；`tsc --noEmit` 在 Vite 專案什麼都沒檢查；E2E 漏設網址也會綠；`toLocaleString()` 跟著機器語系），第 2 節「前端的測試」指向它當複習資料。
- v15（2026-12-22）：第 2 課搬 CI 這一組。家教照容器的格式叫學習者找 `not ok`，Windows 終端機上 `node --test` 印的是 `✔`／`✖`，他也沒讀過 Node 的測試輸出，卡住；改成從他貼的輸出一段一段講才通，記在第 3 節「第 2 課（上課時發現）」，以後換一種工具的輸出，第一次先講怎麼讀。也記下看練習專案 Actions 結果的方法（換網址避開快取）。
- v16（2026-12-22）：學習者先問「第 2 課搬的 CI 那組看起來都是 Claude 相關的腳本，對學這個專案有幫助嗎」，再確認學習目標：**看懂並能自己改自己的 App（Python＋React Native）是主要，求職是順便，Node.js 先不管**。改了：(1) `.claude/` 照搬、內容不用讀（家教一度要改成不搬、叫他刪掉，學習者質疑後讀完腳本才發現該留，維持 2026-12-08 的決定）；第 1 節第 5 步加「搬之前先分三種」；練習專案的 `AGENTS.md` 在功能階段開始前寫。(2) 補兩條課表原本沒排到的規則：第 2 課部署後鎖 `main`、走 PR；第 4 課「跑過的遷移檔不能改」（試做過：改了 CI 照樣綠，抓不到）。(3) 每課最後寫三句話（第 1 節第 8 步）。第 3 課以後的順序不動。
- v17（2026-12-22）：學習者請另一個對話把兩個專案整個看過。發現：兩週裡學習者在新專案自己寫的程式約 25 行，時間花在搬骨架和維護文件；本 repo 只有登入，沒有一般功能（關聯、增刪查改、每筆資料的授權）可以對照。學習者同意重排：(1) 加第 6.5 課「筆記的增刪查改」（原本第二段的前測，改在新專案做）；(2) 第 8 課改成搬進來＋跑測試，不重構；(3) OAuth 移到選做、系統設計基礎移到功能 3 之後、每課的系統設計延伸第一段先停；(4) 功能 1～4 必做、5～10 選做；(5) 第 3 課加 VS Code 中斷點、每天 15 分鐘純 Python 小題、Playwright 放第 10 課只讀懂；(6) 上課前只試做下一課。課號不重編（別的文件用課號互相指）。估計從 38.5～44.5 天變成約 27～30 天。
- v18（2026-12-22）：對照 roadmap.sh 的 Full Stack、Backend Beginner、Backend 三張路線圖（GitHub 上 2026-12-21 的資料）找課表缺的，學習者逐題決定：(1) 第 6.5 課維持在第 6 課之後；(2) 加資料表設計與 N+1（併進 6.5，半天）、網站安全基本盤（新的第 8.5 課，半天）、監控（併進第 10 課，半天），Linux 基礎延到要在 Mac 跑 Docker 時；(3) 選做照他的 App 排順序：串 AI 模型最前、金流最後，功能 4 做完時再確認；(4) 維持只用免費方案，AWS 之後可能要、不急；(5) 前端測試自己寫的從五種縮成三種（畫面、使用者操作、MSW），守門員和攔截器的測試改成搬＋讀懂。第一段從約 12 天變成約 13.5 天。
- v19（2026-12-22）：第 2 課剩下的步驟（同站、部署的設定、走一次 PR）在容器試做，沒有跑不通的。補了：同站的本機實驗（同一頁打 `/api` 和直接打 8000）、`vercel.test.ts` 要一起拿掉的型別、轉連線字串又不印出密碼的指令、故意紅會停在哪一步、休眠時經過 Vercel 可能是 429。附錄 A 更正：`origin_secret.py` 在第 2 課提早搬擋不到東西（只有兩個免檢查的端點），改成建議第 5 課上線前再決定。課的順序和天數不動。
