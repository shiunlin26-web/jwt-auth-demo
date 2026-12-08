# PLAN-FULLSTACK.md：轉全端的最小路線、差距清單、和 AI 合作的循環

> 狀態：v2.2（2026-11-05）。**2026-12-07 練習專案重開**：改用學法 C（骨架搬、核心自己寫）、切成區塊一塊一塊帶，舊的 `ledger` 已在 12-08 刪除；現在的進度與做法看 `HANDOFF.md` 第 2 節「2026-12 重新開始」。下面第 1 節第 2 步「搬模板」、第 5 節的 `ledger` 進度是那之前的計畫與紀錄。接在 `PLAN.md`（關卡 0～20）、`PLAN-INFRA.md`（關卡 21～25）之後的第三份計畫。
> v1 把 26 項差距全部列出來，學習者看了覺得太多太雜。v2 的改法：**第 1 節先講只有哪幾步是必須先走的（含時間估計）**，第 2 節的清單只是目錄，每一列標「先走／可晚／選配」；「必須但可以晚走」的東西不另開關卡，直接當練習專案的功能做。
> 讀法：第 1 節五分鐘；第 2 節是目錄，查用；第 3 節是帶每一項的規矩；第 4 節是和 AI 合作的固定循環（學習者的最終目標）；第 5 節是進度；第 6 節是題目與功能 1～3 的使用者故事草稿。
> 這份文件不取代 `HANDOFF.md`：學習者是誰、帶法、已經定的事都在那裡。這裡只管「接下來做什麼、為什麼、照什麼順序、要多久」。

## 0. 排法的前提

- 學習者是誰、兩台機器、每天 4 小時、全部免費、帶法：在 `HANDOFF.md` 第 1 節和 `COACHING.md` 第 1 節，這裡不重抄。影響排法的只有三件：需要 Docker 的只排晚上或週末，而且是選配；會跳付費頁的先講（⚠️ 標記）；練的是第 4 節那六步，不是把工具清單走完。
- **技術棧（2026-10-27 決定）**：練習專案**和本 repo 一樣用 Python + React**，直接搬模板。不換 Node、不上 Next.js：深比廣值錢，換棧會把注意力吃掉；本 repo 的觀念全部能搬。Node 後端、Next.js 列在「選配」，練習專案做完、目標職缺明寫的時候再開第二個小專案。
- **題目（2026-10-27 決定）**：記帳本。為什麼選它、功能 1～3 的使用者故事草稿在第 6 節。

## 1. 最小路線（必須、先走；約 7～8 週）

| 步 | 內容 | 估（每天 4 小時） | 累計 |
| --- | --- | --- | --- |
| 1 | **重帶剩下的關卡**（計畫寫時走到 8，剩 9～20；進度看 `HANDOFF.md` 第 2 節。照 `COACHING.md` 第 2 節：仔細走 12、17、18、19、20，快速走其餘；走到 11 時順手做一次備份還原演練，半小時，`RUNBOOK.md` 第 6 節） | 4～6 天 | 1.5 週 |
| 2 | **練習專案 v1，環 1～6**：搬模板（`CHAIN.md` 附錄 A）、重新開 Neon／Render／Vercel／GitHub、CI 綠、上線、RUNBOOK | 3～5 天 | 2.5 週 |
| 3 | **練習專案 v1，環 7 的三個核心功能**：每個都走第 4 節的六步循環。功能 1 資料表與關聯 + 授權；功能 2 分頁與篩選；功能 3 交易或批次。第一個 3～4 天，之後各 2～3 天。第二個功能起 AI 當 reviewer、刻意製造一次衝突 | 8～10 天 | 4.5 週 |
| 4 | **練習專案 v2，必須但可以晚的功能，當功能 4～8 做**（順序固定，每個 1～3 天）：角色權限 → 忘記密碼（⚠️ 寄信服務，本機先用 log 印連結）→ OAuth 社群登入 → 檔案上傳與物件儲存（⚠️ 可能要卡，本機用 MinIO：裝在自己電腦上的 S3 相容物件儲存）→ Redis 限流與快取（⚠️ 線上用 Upstash：免費方案的雲端 Redis，不用卡）。安全標頭半小時，夾在任一功能裡 | 10～15 天 | 7.5 週 |
| 5 | **關卡 21～24 走 VM 路線**：看 CI job 的 log，懂每一塊在證明什麼（`COACHING.md` 關卡 21～24 的 VM 路線，每關一小時） | 半天，任何時候 | 7.5 週 |

**走完第 5 步就可以說「我是全端」**：練習專案上線、有 8 個真功能、每個都有授權和測試、CI 綠才部署、RUNBOOK 和 ARCHITECTURE 自己寫、能用 60 秒講每一塊、面試被問 Docker／k8s／Kafka 能說出它解決什麼和怎麼證明。

**之後、看需要（每項獨立、1～5 天，不用一次排）**：一朵真的雲（練習專案再部署到 GCP 或 AWS 一次，⚠️ 要信用卡）；線上真的看到指標與追蹤（關卡 22-C，免費）；關卡 21～24 的 Mac 動手（有興趣的週末）。

**選配、職缺明寫才學**：Node 後端、Next.js、Terraform、k6、WebSocket、GraphQL、Monorepo、i18n／無障礙。不做不影響「是不是全端」。

**這條路線為什麼夠**：「能自己規劃並與 AI 合作做完一個新專案」這個能力只在第 3、4 步的六步循環裡練得到，八個功能走完就有了；工具清單再長也不會再增加這個能力。找工作的角度：第 5 步走完是「交付能力很強的初階全端」，比一般作品集強在測試、CI、runbook、每一塊都能證明；「之後、看需要」那三項讓中階面試官信服，可以邊找工作邊補。

## 2. 差距清單（目錄，查用；每列標「先走／可晚／選配」）

需要程度：★★★ 必要／★★ 很常見／★ 加分。現況：✅ 有／🔶 部分／❌ 沒有。費用：免費／⚠️ 可能跳付費頁（先講）。

### A. 應用的廣度

| # | 項目 | 需要 | 現況 | 排在 | 費用 | 開始前要先懂的名詞 |
| --- | --- | --- | --- | --- | --- | --- |
| A1 | 業務資料表與關聯（一對多、多對多、外鍵） | ★★★ | ❌ 只有 user、refreshtoken | **先走**：第 3 步功能 1 | 免費 | 外鍵、關聯、ORM 的 relationship、N+1 |
| A2 | 授權：誰能看／改哪一筆 | ★★★ | ❌ | **先走**：第 3 步功能 1 起每個功能 | 免費 | 認證 vs 授權、404 vs 403、`WHERE user_id =` |
| A3 | 分頁、篩選、排序 | ★★★ | 🔶 關卡 18 有索引 | **先走**：第 3 步功能 2 | 免費 | offset vs cursor、索引對到排序欄位 |
| A4 | 交易：多張表一起成功或一起失敗 | ★★ | 🔶 關卡 24 的 outbox | **先走**：第 3 步功能 3 | 免費 | 交易、rollback、`flush` vs `commit` |
| A5 | 前端列表、表單、載入與錯誤狀態、樂觀更新 | ★★★ | 🔶 只有登入表單 | **先走**：第 3 步每個功能的前端 | 免費 | 伺服器狀態 vs UI 狀態、快取過期 |
| A6 | API 規範：錯誤格式、分頁格式、命名、從 OpenAPI 產前端型別 | ★★ | 🔶 `docs/API.md` 有本模板的慣例、列表格式建議、新端點檢查表；產型別還沒做 | **先走**：第 3 步開始前把 `docs/API.md` 複製成自己的，全部功能照它 | 免費 | REST 慣例、狀態碼表 |
| A7 | 需求拆解與規劃 | ★★★ | 🔶 CHAIN 任務書是現成的 | **先走**：第 3 步每個功能，他自己寫（第 4 節） | 免費 | 使用者故事、驗收標準 |
| A8 | Code review、解衝突、rebase | ★★★ | 🔶 | **先走**：第 3 步功能 2 起，AI 當 reviewer、製造一次衝突 | 免費 | 三方合併、衝突標記 |
| A9 | Next.js | ★★ | ❌ | 選配 | 免費 | SSR vs SPA |
| A10 | Node/TS 後端 | ★★ | ❌ | 選配 | 免費 | ORM 與遷移工具對應 |

### B. 常見元件與登入的洞（練習專案 v2 的功能 4～8）

| # | 項目 | 需要 | 現況 | 排在 | 費用 | 開始前要先懂的名詞 |
| --- | --- | --- | --- | --- | --- | --- |
| B1 | 角色與權限（admin／user） | ★★ | ❌ | **可晚**：第 4 步功能 4 | 免費 | role vs permission、放 JWT 還是查表 |
| B2 | 忘記密碼／email 驗證 | ★★ | ❌ | **可晚**：功能 5 | ⚠️ 寄信服務（Resend 免費 3000 封／月、確認不用卡）；本機用 log 印連結 | 一次性 token、只存雜湊、過期、不洩漏帳號存不存在 |
| B3 | OAuth 社群登入（Google 或 GitHub） | ★★ | ❌ | **可晚**：功能 6 | 免費 | OAuth 四個角色、redirect、state |
| B4 | 檔案上傳與物件儲存 | ★★ | ❌ | **可晚**：功能 7 | ⚠️ R2 免費 10 GB 但開帳號可能要卡；本機 MinIO | multipart、presigned URL |
| B5 | Redis：限流、快取 | ★★ | ❌ 限流在記憶體 | **可晚**：功能 8 | ⚠️ 線上 Upstash 免費方案（不用卡）；本機 compose（週末） | TTL、為什麼多副本要共用 |
| B6 | 安全標頭（CSP、HSTS 等）；SAST | ★★ | ✅ CodeQL、audit；前端頁面的標頭在 `vercel.json`、API 的在 `security_headers.py`（2026-12） | **可晚**：夾在任一功能，半小時 | 免費 | HTTP 標頭、同源 |
| B7 | 備份與還原演練 | ★★ | ✅ 2026-10-28 做過一次（`RUNBOOK.md` 第 6 節） | 之後每次危險操作前把 6.1 的 1～2 步當備份；6.2 的 `pg_dump` 週末 Mac 做 | 免費 | 快照 vs PITR、Neon branch |
| B8 | 背景工作與排程 | ★ | 🔶 outbox worker | 之後、看需要 | 免費 | 關卡 24 |
| B9 | WebSocket／即時更新 | ★ | ❌ | 選配：只有聊天、即時通知那種功能才需要。**單向推播先考慮 SSE**（Server-Sent Events，一條普通的 HTTP 回應一直送，比 WebSocket 簡單，AI 產品的串流回覆也用它） | 免費 | 長連線、SSE vs WebSocket |
| B10 | 負載測試（k6） | ★ | ❌ | 選配：有 Grafana 才看得出瓶頸 | 免費 | p95、RPS |

### C. 雲與規模

| # | 項目 | 需要 | 現況 | 排在 | 費用 | 開始前要先懂的名詞 |
| --- | --- | --- | --- | --- | --- | --- |
| C1 | 一朵真的雲：IAM、託管資料庫、物件儲存、CDN | ★★ | ❌ PaaS | 之後、看需要：練習專案第二次部署 | ⚠️ GCP／AWS 免費額度都要信用卡，要設預算警示 | 帳號／專案、IAM 角色、區域、VPC |
| C2 | IaC（Terraform）：把 C1 寫成檔案，`apply` 就建好，同 `render.yaml`、k8s 清單的概念但管雲端帳號 | ★ | ❌ | 選配：C1 之後 | 免費 | 宣告式、state、plan/apply |
| C3 | 線上真的看到指標與追蹤 | ★ | 🔶 只在 compose | 之後、看需要：關卡 22-C | 免費、不用卡 | 關卡 22 |
| C4 | 關卡 21～24 的 Mac 動手 | ★ | ✅ 腳本都有 | 之後、看需要：有興趣的週末，一關一個週末 | 免費 | 關卡 21～24 |
| C5 | Monorepo 工具鏈、i18n | ★ | ❌ | 選配（2026-11-05 拿掉 GraphQL：REST + OpenAPI 產型別已是主流，GraphQL 採用在退；tRPC 只在 A10 的 Node 後端有意義；無障礙移到 D5 變必做） | 免費 | |

### D. 2026-11-05 補的八項（檢視範圍後加的，都夾進既有功能，各半天以內，不另開關卡）

檢視的結論：範圍夠、沒有過時到要砍的；缺的是「測試全綠也擋不住」的那類錯誤（和關卡 20 同一個主題）。前三項最值得。

| # | 項目 | 需要 | 現況 | 排在 | 費用 | 開始前要先懂的名詞 |
| --- | --- | --- | --- | --- | --- | --- |
| D1 | 冪等鍵：同一個轉帳請求重送兩次，只產生一筆 | ★★ | 🔶 關卡 24 只做 consumer 端的冪等 | **先走**：功能 3 多一條驗收（前端送 `Idempotency-Key` 標頭，後端存過的 key 直接回原結果） | 免費 | 冪等、重試、`Idempotency-Key` |
| D2 | 有資料的遷移：加非空欄位分三步（先可空 → 回填 → 改非空），線上有資料也不會壞 | ★★ | ❌ 關卡 5 的遷移都是空表 | **先走**：功能 3 加 `transfer_id` 或功能 4 加角色欄位時，刻意先塞資料再遷移 | 免費 | expand / contract、回填（backfill）、`server_default` |
| D3 | 時區：資料庫存 UTC，畫面顯示本地；「本月」的邊界用使用者的時區算 | ★★ | ❌ | **先走**：功能 2 的「本月」多一條驗收（月初 00:30 記的一筆要落在正確的月份） | 免費 | UTC、`timestamptz`、瀏覽器的時區 |
| D4 | 從 OpenAPI 產前端型別 | ★★ | 🔶 `API.md` 第 7 節有指令，原本「可加」 | **先走**：功能 1 做完就做（一行指令），之後後端改欄位前端 `tsc` 會紅 | 免費 | OpenAPI、`openapi-typescript` |
| D5 | 基本無障礙：表單有 label、鍵盤能操作、`eslint-plugin-jsx-a11y` | ★★ | 🔶 表單的 label、錯誤訊息接到欄位、按鈕不灰掉（2026-12 批次 3）；沒有 `eslint-plugin-jsx-a11y` | **先走**：功能 1 的前端，半小時；之後每頁照做 | 免費 | label 對 input、focus 順序、語意化標籤 |
| D6 | 修 bug 先補一個會紅的測試，再修 | ★★ | 🔶 關卡 20 第 2 題的教訓 | **先走**：寫進練習專案的 `AGENTS.md` 規則（`CHAIN.md` 附錄 B 範本第 5 條之後加第 6 條） | 免費 | 關卡 20 |
| D7 | 每個 PR 一個預覽環境：前端 Vercel 自動有，後端資料庫用 Neon branch | ★ | 🔶 Vercel preview 已有 | 可晚：環 5 之後、看需要；小團隊用預覽環境取代 staging | 免費（Neon 免費方案 10 個分支） | Neon branch、preview deployment、staging |
| D8 | Passkeys（WebAuthn）登入 | ★ | ❌ | 選配：功能 6 OAuth 之後；登入模板要跟上 2024 年後的趨勢 | 免費 | 公開金鑰、authenticator、passkey vs 密碼 |

## 3. 帶每一項的規矩（給帶的人）

1. **帶法照 `COACHING.md` 第 1 節，那裡是唯一的一份**（名詞先講、一次一步他貼輸出、準備型程式可略過並明講何時回來、付費門檻先講、收尾三段、他說下一關才開）。這裡只補練習專案階段多出來的四條。第 2 節每列的「先懂的名詞」是該項最低限度的名詞表；新項目第一次做走仔細關、之後走快速關。
2. **每項結束要有證明**：一個 CI job、一個網址、或一個指令的輸出。
3. **每項結束他寫三句**：解決什麼、怎麼證明、下一步。寫進練習專案的 ARCHITECTURE。
4. **不要替他做 A7 和 A8**：需求他寫、計畫他看懂才動工、review 他做。
5. **本 repo 保持凍結**：所有新功能在練習專案做。想把做好的登入功能（OAuth、忘記密碼）搬回這個模板是選配，之後再說。

## 4. 和 AI 合作做一個功能的固定循環（學習者的最終目標，練習專案每個功能都走一遍）

| 步 | 誰做 | 做什麼 | 產出 |
| --- | --- | --- | --- |
| 1 需求 | **他** | 用自己的話寫：使用者故事三句（誰、想做什麼、為了什麼）、驗收標準三條（打開什麼、看到什麼、不能發生什麼） | 一段文字，貼給 AI |
| 2 計畫 | AI | 回一份計畫：改哪些檔、資料表怎麼改、API 長什麼樣、前端哪一頁、要哪些測試、風險與取捨。**不動手** | 計畫 |
| 3 看懂 | **他** | 讀計畫，不懂的名詞先問到懂；不同意的取捨提出來。**計畫沒看懂不准動工** | 修過的計畫 |
| 4 拆任務 | 他和 AI | 拆成 PR 大小（一個 PR 一件事：遷移一個、API 一個、前端一個、E2E 一個） | 任務清單 |
| 5 做與驗收 | AI 做，**他**驗 | AI 開分支改好、本機檢查全綠，**不 commit**；他 review diff（至少讀懂關鍵的二十行，看不懂的問）、自己寫 commit 訊息、commit、推上去、開 PR（`CHAIN.md`「怎麼用」第 3 條）；CI 綠了照第 1 步的驗收標準親手驗 | 一個合併的 PR |
| 6 收尾 | **他** | 更新 RUNBOOK／DEBUGGING（踩到的坑）、ARCHITECTURE（新的一塊）；用三句話講這個功能 | 文件 + 三句話 |

**對話範本（複製貼上）**

> 規劃：「先讀練習專案的 `AGENTS.md` 和 `ARCHITECTURE.md`。我要做的功能：＿＿＿（使用者故事三句、驗收標準三條）。先給我計畫：改哪些檔、資料表、API、前端頁、測試、風險。不要動手。計畫裡每個我可能不懂的名詞用一句白話解釋。」
>
> 做一個任務：「照上面計畫的第 N 個任務做，只做這一個。開分支、改好、跑本機檢查，**不要 commit**。做完告訴我：改了哪些檔、diff 裡哪二十行是關鍵、為什麼這樣寫、commit 訊息建議怎麼寫、我要怎麼親手驗收（指令和預期輸出）。另外列出你注意到但沒做的事。」（然後他自己 commit、推上去、開 PR）
>
> Review：「我看了 diff，第 ＿ 行為什麼要＿＿？如果改成＿＿會怎樣？」（他問，AI 答；答案裡有新名詞就再問）
>
> 卡住：用 `HANDOFF.md` 第 8 節「壞掉了」那則（先查 `DEBUGGING.md`、分段確認、先講根本原因再修、修好加進 `DEBUGGING.md`），不另寫一份。

**他一定要自己做、不能交給 AI 的事**：寫需求、看懂計畫、review、寫 commit 訊息並 commit、驗收、決定取捨、決定付費、按下合併。這八件事就是「能自己規劃並與 AI 合作完成新專案」的定義。

## 5. 進度（每做完一步就改）

| 步 | 狀態 | 日期 | 備註 |
| --- | --- | --- | --- |
| 1 重帶剩下的關卡 | **已做**（2026-11-05） | | 關卡 0～20 帶完；21～24 留到第 5 步 |
| 1' 備份還原演練 | **已做**（2026-10-28） | | 照 `RUNBOOK.md` 第 6 節做完九步：還原成功、Render 沒動；清演練帳號要先「登出所有裝置」（第 9 步已補） |
| 2 練習專案 v1 環 1～6 | **重開**（2026-11-05 開始；2026-12-07 決定重開，舊 repo 12-08 刪除） | | 新的進度看 `HANDOFF.md` 第 2 節「2026-12 重新開始」。下面是舊 repo `shiunlin26-web/ledger`（已刪除）的紀錄：環 1 和環 2 合併成「一塊一塊搬模板」，八塊的表和走到哪在下面 5.1 |
| 3 練習專案 v1 功能 1～3 | 待做 | | 功能 2 起 AI 當 reviewer |
| 4 練習專案 v2 功能 4～8 | 待做 | | 角色 → 忘記密碼 → OAuth → 上傳 → Redis；⚠️ 的先講 |
| 5 關卡 21～24 VM 路線 | 待做 | | 半天 |
| 之後：雲、22-C、Mac 動手 | 待做 | | 看需要 |

### 5.1 搬模板的八塊（環 1 + 環 2，2026-11-05 學習者決定的帶法）

> 這一節是已刪除的 `ledger` 的紀錄，留作歷史（踩過的坑仍然有用）。2026-12 起的新練習專案照 `HANDOFF.md` 第 2 節的學法 C 和區塊做，不照這張表。

學習者的要求：**新專案是獨立的，模板一塊一塊搬，每塊搬完跑一個指令證明它會動、講那塊是什麼，再搬下一塊**；不是 AI 一次倒六十個檔案。每塊一個 commit，**commit 訊息由帶的人給完整指令，學習者自己 commit 和 push**（他 2026-11-05 明說「你幫我想訊息，不要給我想」，這條蓋過第 4 節「他寫 commit 訊息」）。複製用 PowerShell 的 `Copy-Item`，來源是 VM 上的 `C:\Users\sandbox\Desktop\jwt-auth-demo`，`ledger` 在 `C:\Users\sandbox\Desktop\ledger`。**jwt-auth-demo 只在搬家這幾天需要在 VM 上**，第 7 塊搬完之後每次開機只 clone `ledger`。`scripts/` 2026-11-06 從第 7 塊提前到第 5 塊之後（5'）：`setup.ps1` 第 1 步讀 `frontend/.nvmrc`、第 5 步 `npm ci`，前端搬完才跑得動。在 5' 之前，新 VM 由帶的人給一段手動指令（沒有 uv 才裝、git 身分、`uv sync`、建 `.env`：只問 `DATABASE_URL`，`TEST_DATABASE_URL` 由它把資料庫名換成 `ledger_test`；印 `.env` 時遮密碼，最後 `uv run alembic current` 要是 `0001 (head)`）。**提醒他不要貼 `Read-Host` 那一行**，那行會顯示原始網址含密碼。搬的內容照 `CHAIN.md` 附錄 A，一個檔案都不改（要改的只有附錄 A 標出來的那幾處）。帶做時每塊先說檔案是什麼、搬過來改什麼，複製完先講再往下，學習者要求「看完再往下」。

| 塊 | 搬什麼 | 證明它會動 | 狀態 |
| --- | --- | --- | --- |
| 0 | Neon 專案 `ledger`（Singapore、pooler 連線字串）+ SQL Editor `CREATE DATABASE ledger_test` | 拿到連線字串 | ✅ 2026-11-05 |
| 1 | `backend/pyproject.toml`（`name` 改 `ledger-backend`、`description` 改）、`uv.lock`、`.python-version`、根目錄 `.gitignore` | `uv sync` → `Installed 71 packages` | ✅ commit 9e39d36 |
| 2 | 後端程式本體 16 個檔：`config.py`、`database.py`、`logging_config.py`、`.env.example`、`models.py`、`schemas.py`、`security.py`、`dependencies.py`、`rate_limit.py`、`main.py`、`metrics.py`、`tracing.py`、`outbox.py`、`routes/` 三個；`backend/.env` 填 `DATABASE_URL`、`JWT_SECRET`、`TEST_DATABASE_URL`（`ledger_test`） | `uv run uvicorn main:app --reload --port 8000`；`curl.exe` 打 `/api/ping` 回 `{"message":"pong"}`、`/api/health` 回 `db: ok`、`migration: unknown`；`git status` 看不到 `.env` | ✅ commit 281fde6；修正 commit afc6986（VM 上的 jwt-auth-demo 比 main 舊、少 PR #115，`schemas.py`、`dependencies.py`、`main.py`、`routes/auth.py` 四個 `git pull` 後重抄） |
| 3 | `alembic.ini`、`migrations/env.py`、`migrations/script.py.mako`（**不搬** `versions/`） | `uv run alembic revision --autogenerate --rev-id 0001 -m "init"`（Detected added table 四次、added index 五次，`versions/` 由 Alembic 自己建）→ `upgrade head` → `alembic check`（前面多兩行 `Detected sequence ... assuming SERIAL and omitting` 不是錯，最後一行 `No new upgrade operations detected.`）→ `/api/health` 的 `migration` 變 `0001` | ✅ commit 7ba2ab3（訊息開頭標 `環 2：`，遷移是環 2 的驗收） |
| 4 | `tests/` 整個資料夾、`pytest.ini` | `uv run pytest -q` → `70 passed`（PR #115 加了 3 個；連 Neon 約 5 分鐘） | ✅ commit cfffacd（2026-11-06 第一次跑出 70 passed 但沒 commit 就換 VM、檔案遺失；11-09 重抄，11 個檔與模板逐字相同，沒重跑測試） |
| 5 | `frontend/`：`package.json`（`name` 改）、lock、`.nvmrc`、設定檔、`index.html`（`<title>`）、`src/` 全部、`public/`、`vercel.json`（`destination` 改成 `ledger-backend.onrender.com`，第 7 塊 `render.yaml` 的 `name` 要對上） | `npm ci`（`added 371 packages`；`10 moderate` 全在 eslint 工具鏈，`npm audit --omit=dev` 是 0，**不要** `audit fix --force`）；`npm run dev`；瀏覽器開 `localhost:5173/api/health` 看到 `"migration":"0001"`（模板沒有打 health 的按鈕）；畫面註冊、登入，Network 依序 `refresh 401`（還沒登入，正常）、`register 201`、`login 200`、`me 200`，`login` 的 Request Headers 有 `host: localhost:5173`、`sec-fetch-site: same-origin` | ✅ commit 0d9fae9（39 個檔；另把 `src/app/AppLayout.tsx` 第 38 行導覽列標題改成 `Ledger`，學習者要求，附錄 A 沒列、沒有測試依賴這段字） |
| 5' | `scripts/`（`setup.ps1` 第 8～9 行 clone 網址與資料夾名改 `ledger`）、`.gitattributes`（讓 `*.ps1`、`*.sh` 存成 LF）、`.vscode/settings.json`（VS Code 新終端機的 PATH，2026-11-09 補：附錄 A 原本漏列）。2026-11-06 從第 7 塊提前。改 `setup.ps1` 要保留 UTF-8 BOM（`WriteAllText` 第三個參數 `New-Object System.Text.UTF8Encoding $true`），不然 PowerShell 5.1 讀中文會亂碼 | 新 VM：clone `ledger` → `powershell -ExecutionPolicy Bypass -File ...\ledger\scripts\setup.ps1 -SkipTests` 跑到印出「完成」 | ✅ commit b186261。第一次跑在 PATH 太舊的視窗（系統 PATH 有 `Program Files\Git\cmd`、視窗沒有），`setup.ps1` 找不到 git 就下載 MinGit 到 `.local\git`，接著 `git pull` 回 1；git 自己的錯誤訊息沒留下，之後兩份 git 都重現不出（`git pull` 在 fetch 失敗時回 1，推測是那次下載沒成功）。把終端機程式整個關掉重開後跑到「完成」。**跑 `setup.ps1` 前先確認 `(Get-Command git).Source` 有東西** |
| 6 | `src/test/`、三個 `*.test.ts(x)` | `npm test` → `11 passed`（MSW 假後端、不連網路，VM 約 10 秒，`environment 60%` 是在建 jsdom） | ✅ commit 2dcb2eb。**commit 訊息被弄髒**：git 收到的訊息後面多了 `"; git push } else { "STOP: ...` 這段指令原文（push 本身有跑）。ledger 前面 281fde6、afc6986、cfffacd 也有多出 `"` 的情形，7ba2ab3、0d9fae9、b186261 正常，原因沒查到；之後給 commit 指令改成先 `$m = '訊息'`（單引號、自己一行）再 `git commit -m $m`，讓訊息只當一個變數傳進去 |
| 7 | `.github/workflows/ci.yml`、`dependabot.yml`、`codeql.yml`、`audit.yml`、`.editorconfig`、`backend/Dockerfile`、`.dockerignore`、`render.yaml`（`name` 改 `ledger-backend`）、`docs/DEBUGGING.md`、`docs/RUNBOOK.md`、`README.md`（自己寫，含「每次開機」兩行） | push 後 Actions 的 CI 綠 | ✅ 分兩半：**7a** 設定檔 commit 6754383（另把 `ci.yml` 的 `jwtdemo_test`、`jwt-backend` 改成 `ledger_test`、`ledger-backend`，學習者要 ledger 像獨立專案），CI #14 起 backend、frontend 綠；**7b** `DEBUGGING.md`、`RUNBOOK.md` 由帶的人精簡成 ledger 版（拿掉關卡欄、jwt-auth-demo 網址、基礎設施、教學演練表，加上 ledger 踩到的坑），學習者看過貼上，commit e6decac。README 提前在 11-10 做（6085901、32d391c），同樣由帶的人起草、精簡、以獨立專案角度寫。`deploy.yml`、`infra.yml` 沒搬。dependabot.yml 一推上去 Dependabot 就開了 6 個 PR（#1～#6，#6 TypeScript 7 的 frontend 紅），**刻意先不合**，排在驗收之後另外處理 |
| 驗收 | 環 1 的四條 + 環 2 的五條（`CHAIN.md`）一起驗。注意：模板的 `/api/ping` 不查資料庫，查的是 `/api/health`，環 1 第 1 條看 `health`；環 1 第 4 條「連線字串改錯啟動就失敗」在模板只對**缺** `DATABASE_URL` 成立（pydantic 驗必填），密碼錯要到 `/api/health` 才看得到 `db: error` | 當場驗：環 1-1（`5173/api/health` 的 `db: ok`）、環 1-2（`host: localhost:5173`、`same-origin`）、環 1-3（`git check-ignore`）、環 2-4（`70 passed`、`alembic check`、CI 綠）| ✅ 2026-11-10。環 1-4、環 2-1、2-2、2-3、2-5 學習者選擇跳過：程式與模板逐字相同、jwt-auth-demo 關卡 1、2、7、8、19 練過、各有自動測試（`test_auth.py`、`RequireAuth.test.tsx`、`client.test.ts`）；環 1-4 帶的人用 ledger 的程式模擬過（`database_url  Field required`）。（`ledger` 停在這裡，2026-12-08 刪除） |

**5' 之前，新 VM 的手動建置**（2026-11-09 定稿；**5' 已完成，之後新 VM 改用 ledger 的 `scripts\setup.ps1`，這段留作紀錄**；學習者要「直接給指令」，不用一步一步帶）。前提：桌面已經 clone 好 `ledger` 和 `jwt-auth-demo`。整段一次貼進 PowerShell；程式碼全英文，因為 PowerShell 指令列的中文會變 `?`。會問 git 身分（沒設才問）和一次 Neon 網址（原始格式即可）：

```powershell
$env:Path = "$env:USERPROFILE\.local\bin;$env:Path"
if (-not (Get-Command uv -ErrorAction SilentlyContinue)) {
    powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
}
if (-not (git config user.email)) {
    git config --global user.name (Read-Host "git user.name")
    git config --global user.email (Read-Host "git user.email (same as GitHub)")
}
Set-Location C:\Users\sandbox\Desktop\ledger\backend
uv sync
if (-not (Test-Path .env)) {
    $db = (Read-Host "Paste ledger DATABASE_URL from Neon").Trim() -replace '^postgres(ql)?://', 'postgresql+asyncpg://' -replace 'sslmode=require', 'ssl=require' -replace '[&?]channel_binding=require', ''
    $test = $db -replace '/[^/?]+\?', '/ledger_test?'
    if ($test -eq $db) { throw "TEST_DATABASE_URL must differ from DATABASE_URL" }
    $secret = uv run python -c "import secrets; print(secrets.token_urlsafe(32))"
    Set-Content .env -Encoding ascii -Value "DATABASE_URL=$db", "JWT_SECRET=$secret", "TEST_DATABASE_URL=$test"
}
Get-Content .env | ForEach-Object { $_ -replace ':[^:@/]+@', ':***@' -replace '^JWT_SECRET=.*', 'JWT_SECRET=(hidden)' }
uv run alembic current
```

- 預期：三行 `.env`（密碼與 `JWT_SECRET` 遮掉，`TEST_DATABASE_URL` 的資料庫名是 `ledger_test`），最後一行 `0001 (head)`（之後的塊加了遷移就是最新那號）
- 叫他**從 `DATABASE_URL=` 那行開始貼**，`Read-Host` 那行會顯示含密碼的原始網址
- 第一行只修這個視窗的 PATH；換視窗跑 `uv` 出現 `not recognized` 就再貼第一行（`DEBUGGING.md` 第 18 行）
- 第 5 塊起還要 Node：VM 可能預裝 Node（2026-11-09 那台是 v26，`engines` 是 `>=22.22`，可以用）；沒有或太舊就照 `setup.ps1` 的 `Install-Node` 從 nodejs.org 下載 22 的 zip 解到 `$HOME\.local\node`。npm 在 Windows 是 `.ps1`，新視窗先 `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force`；PATH 要加 `$env:USERPROFILE\.local\node`
- **每塊證明會動就馬上 commit + push 再做別的**：2026-11-06 第 4 塊跑出 `70 passed` 還沒 commit 就換 VM，`tests/` 跟著舊 VM 消失，要重抄

八塊都綠之後，環 3～6（容器、上線、CI、維護）照 `CHAIN.md` 原本的分法走，外部步驟照附錄 A「搬家後第一次要做的外部步驟」。

## 6. 練習專案：記帳本，功能 1～3 的使用者故事（草稿，他要用自己的話重寫）

> 第 3 節第 4 條說需求要他自己寫。這一節是**格式範例和範圍邊界**：結構可以照抄，但第 4 節第 1 步開始前，每一句要換成他自己的話，驗收標準可以加、可以改數字，不能少於三條。帶的人不要替他貼這一節給 AI。

**為什麼是記帳本**：資料表三張剛好；轉帳是教科書級的交易例子（兩筆一起成功或一起失敗）；金額會逼人學 Decimal；按月份看會逼人學索引對到日期欄；之後的家庭共享（功能 4 角色）、收據照片（功能 7 上傳）、月統計快取（功能 8 Redis）都有自然的理由。三個候選（記帳本、讀書筆記、小店庫存）是 AI 列的，他選了記帳本（2026-10-27）；比較在那天的對話紀錄。

**三個功能共用的邊界**（功能 1 定好，後面不改）：
- 幣別先只做一種（TWD），`currency` 欄位留著但不做換算。
- 金額用 `Decimal(12, 2)`，資料庫 `NUMERIC(12,2)`，前端送字串不送浮點數。
- 每張表都有 `owner_id`，`transaction` 也有（雖然能從 `account` 推出來，冗餘一欄換來授權查詢一律 `WHERE owner_id = ...`，見 `API.md` 第 2 條）。功能 4 的共享是另外加一張成員表，不是改這裡。
- 帳戶餘額不存欄位，用「初始餘額 + 收入 − 支出」算出來；功能 8 才考慮快取。

### 功能 1：帳戶與交易（資料表與關聯 + 授權）

**使用者故事**：我是記帳的人。我想建立幾個帳戶（現金、銀行、信用卡），在每個帳戶底下記每一筆收入與支出。為了隨時知道每個帳戶現在有多少錢。

**驗收標準**：
1. 登入後打開「帳戶」頁，能新增帳戶（名稱、初始餘額），列表看到每個帳戶和目前餘額；沒登入會被導回登入頁。
2. 點進一個帳戶，能新增一筆交易（金額、收入或支出、類別、日期、備註），送出後餘額立刻更新；金額 `0.1 + 0.2` 會顯示 `0.30`，不會出現 `0.30000000000000004`。
3. 用網址直接打開別人的帳戶或交易，回 404，不能看也不能改；自己的帳戶刪掉時底下的交易一起刪。

**範圍邊界**：不做編輯帳戶名稱以外的欄位、不做幣別換算、不做共享。資料表 `account`（id、owner_id、name、currency、initial_balance、created_at）、`transaction`（id、owner_id、account_id、amount、kind、category、occurred_on、note、created_at）。

**開始前要先懂的名詞**：外鍵、一對多、`relationship`、N+1（列帳戶時順便算餘額會不會每個帳戶查一次）、Decimal、404 vs 403。

**測試至少**：建帳戶 201；別人的帳戶 404；沒登入 401；金額不是數字 422；刪帳戶後交易數為 0。

### 功能 2：按月份看（分頁與篩選）

**使用者故事**：我是記帳的人。我想按月份看某個帳戶或全部帳戶的交易，能依類別和收支篩選、依日期或金額排序、一頁一頁翻。為了知道這個月的錢花到哪裡。

**驗收標準**：
1. 交易頁預設顯示本月，能切到上一個月、下一個月；每頁 20 筆，超過有下一頁；網址帶著月份、篩選、排序、頁碼，重新整理不會掉。
2. 能依類別、收入或支出篩選，依日期或金額正序倒序排；排序只接受這兩個欄位，傳別的回 422。
3. 頁首顯示本月收入、支出、淨額三個數字，和列表加總一致；塞 1000 筆假資料後列表仍在 300 ms 內（本機；拿列表回應的 `X-Request-ID` 去 log 找那一行的 `duration_ms`）。

**範圍邊界**：不做自訂日期區間（只有整月）、不做匯出、不做圖表。

**開始前要先懂的名詞**：offset 分頁、`total` 怎麼算、查詢字串、索引對到排序欄位（`(account_id, occurred_on)`）、`EXPLAIN`。

**測試至少**：月份切換只回那個月的；篩選加排序的組合；`page_size` 超過 100 被壓到 100；排序欄位不在白名單回 422；1000 筆資料的查詢有用到索引（`EXPLAIN` 出現 Index Scan）；月初 00:30（本地時間）記的一筆落在正確的月份（第 2 節 D3）。

### 功能 3：轉帳（交易）

**使用者故事**：我是記帳的人。我想把錢從一個帳戶轉到另一個帳戶（提款、繳信用卡）。為了兩邊的餘額同時正確，而且不用手動記兩筆。

**驗收標準**：
1. 轉帳頁選來源帳戶、目標帳戶、金額、日期，送出後兩個帳戶各多一筆交易（來源一筆支出、目標一筆收入），兩邊餘額同時更新。
2. 任何一邊不能做（目標帳戶不是我的、來源和目標相同、金額不是正數），兩邊都不會留下任何紀錄；測試裡故意讓第二筆寫入失敗，證明第一筆被 rollback。
3. 兩筆交易都指向同一筆 `transfer`（`transfer_id` 外鍵），列表上標示「轉帳」，刪掉這筆轉帳時兩筆交易一起刪。

**範圍邊界**：不做排程轉帳、不做跨幣別、不擋餘額不足（記帳本允許負餘額，這是和銀行不一樣的地方，要講）。第三張表 `transfer`（id、owner_id、from_account_id、to_account_id、amount、occurred_on、created_at）；`transaction` 加 `transfer_id` 外鍵指向它。

**開始前要先懂的名詞**：交易（transaction，和記帳的「交易」撞名，要先分清楚）、rollback、`flush` vs `commit`、`session.begin()`。

**測試至少**：成功後兩筆都在且 `transfer_id` 相同；目標不是我的 404 且零筆寫入；第二筆失敗時第一筆不存在；刪掉轉帳後兩筆交易都消失；同一個 `Idempotency-Key` 送兩次只有一筆轉帳（第 2 節 D1）。

### 怎麼開始

1. 環 1～6 先把登入模板搬過去、上線（`CHAIN.md` 附錄 A；本文件第 1 節第 2 步）。
2. 功能 1 開始前，他把上面三個功能用自己的話重寫一次（可以只寫功能 1，2 和 3 到時再寫），貼給帶的人看過，再進第 4 節的循環。
3. 功能 1 預計 3～4 天，功能 2、3 各 2～3 天；功能 2 起 AI 當 reviewer、刻意製造一次衝突（`A8`）。
4. 每個功能做完，他寫三句話進練習專案的 `ARCHITECTURE.md`，第 5 節的進度表勾掉。

版本：v1（2026-10-27）26 項目錄；v2（2026-10-27）改成最小路線五步、技術棧定 Python + React、「可晚」的併進練習專案 v2。v2.1（2026-10-27）題目定記帳本，加第 6 節。v2.2（2026-11-05）檢視範圍是否符合實務：加第 2 節 D 的八項、B9 補 SSE、C5 拿掉 GraphQL。
