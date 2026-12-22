# HANDOFF.md：給下一個 AI（或下一個教練）的交接手冊

> 這份是給**接手帶學習者的人或 AI** 看的。`AGENTS.md` 講怎麼在這個 repo 寫程式，這份講**怎麼帶人**：
> 學習者是誰、走到哪、下一步是什麼、一關要長什麼樣子、哪些決定已經定了不要再問。
> 任何 AI 工具都適用，沒有 Claude 專屬的東西。

## 0. 接手的第一個小時

照順序讀，大約一小時：

0. 要在本機跑東西：Windows 用 `scripts\setup.ps1 -SkipTests`、Mac 用 `bash scripts/setup.sh --skip-tests`（`README.md`「每次開機怎麼把專案跑起來」）；先跑 `scripts\doctor.ps1` 或 `bash scripts/doctor.sh`，它會印出這台能做哪幾關。學習者的電腦每次開機都是乾淨的（連 repo 都會消失），他每次都是 clone + 跑這支；帶他做任何需要本機的步驟前先確認他跑過
1. `AGENTS.md`：這個 repo 的規矩（5 分鐘）
2. 這份文件全部（15 分鐘）
2.5. `docs/COACHING.md` 第 1 節（5 分鐘）：**帶做的方法**。學習者 2026-10-20 明確說這種方式理解最快，所有關卡預設這樣帶；第 2 節是走整個專案的排法，要帶哪一關就讀第 3 節對應的腳本
3. `docs/LEARNING.md` 開頭到「路線圖」（10 分鐘），然後**跳著看**關卡 12、13、17 的結構，知道一關長什麼樣（17 最貼近第 3 節的固定格式）
3.5. `docs/ARCHITECTURE.md` 第 1 節（10 分鐘）：四條路徑的圖（請求、部署、事件、觀測），整條鏈一頁看完；第 2 節每一塊「怎麼證明它會動」是哪個 CI job 或網址。交接演練（2026-10-27）證明只讀這一頁就能說出整條鏈
4. `docs/TOUR.md` 第 0 站、第 7 站、第 12 站、第 13 站（20 分鐘）
5. `docs/CHAIN.md`（10 分鐘）：練習專案要走的七環（環 8～11 是選做的基礎設施，練習專案環 7 做過幾個功能再看）

然後做一件事確認你真的懂了：**不看文件，用三句話說出 access token 和 refresh token 各放在哪、為什麼前後端要同站。** 說不出來就回去讀 TOUR.md 第 0 站和 LEARNING.md 關卡 10。

## 1. 學習者是誰

- **背景**：JS/TS 出身，碰過一點 Java，Python 新手（`LEARNING.md` 末尾的「Python 速查」就是為此而寫）。**程度校準（2026-10-20）**：讀 `routes/auth.py` 的 `login` 能正確說出每一步、知道 `await` 在等 I/O、知道 `raise` 之後不執行，所以**程式邏輯看得懂，不用逐行講**；卡住的是後端世界的名詞和看不見的東西（系統表、索引名字從哪來、Neon 的畫面對應程式哪一行、請求在網路上長什麼樣）。帶新內容時先講「這個名詞是什麼、在哪個畫面看得到」，再講邏輯。**2026-12-10 補充**：很少手寫 Python，只給目標寫不出來：每種新寫法第一次要給完整範例（`COURSE.md` 第 1 節第 5 步的四步）；**2026-12-11 補充**：前端的元件測試（Testing Library）他也主動要了範例，前端第一次的寫法照樣走四步。**2026-12-14 學習者說**：前端測試不熟，只大概知道單元測試和 Playwright，之後測試的部分要多帶他寫：前端的測試由他自己寫（不是搬過來讀；2026-12-22 v18 縮成三種：畫面、使用者操作、MSW，守門員和攔截器的測試搬過來讀懂），每一種測試寫法第一次走四步，哪一課學哪一種在 `COURSE.md` 第 2 節「前端的測試」；Playwright 排在第 10 課只讀懂、不自己寫（`COURSE.md` v17）。講解**不要用 JS／Vitest 對照**，他說會混亂，直接用白話和專案裡看得到的例子講，他要求才對照。**2026-10-27 補充**：讀得懂「劇本型」的程式（測試函式、路由函式、一行對一步），讀不懂「準備型」的程式（`conftest.py`、middleware、fixture 這種框架機制），後者明講可以略過、什麼時候回來、怎麼抄。不要自創名詞（曾經用「罐子」講 cookie jar 被問是不是自創），用原文加一句白話。平日的本機是 **Windows VM**（文件裡的 PowerShell 指令、`$env:Path` 都是為此），**沒有 Docker**（VM 裝不了，已確認）；**另有一台 Mac**（晚上與週末用），有 Docker，關卡 21 起需要 Docker 的動手都排在 Mac，Mac 的建置是 `scripts/setup.sh`，`scripts/doctor.*` 會印出這台能做哪幾關。**預設都是 Windows VM，用 Mac 時學習者會特別說，不用每次問在哪台**（2026-12-09 學習者說）；但每次開機後要確認 setup 跑過。**電腦每次開機都是乾淨系統**：每次都要重裝工具、重拉 repo、重填 `.env`，所以有 `scripts/setup.ps1` 一鍵建置；帶他做任何需要本機的事之前，先確認他跑過這個腳本。
- **目標**：全端。之後要能自己開新專案把前端、後端、登入、部署整條鏈串起來，再擴充功能；概念貫通後換技術棧也能移植。**2026-12-09 起這個課程偏重後端與系統設計**（前端是強項，要求「看得懂、改得動」；課表 `COURSE.md` v7）。**2026-12-22 學習者確認**：主要目標是**看懂並能自己改自己的 App（Python＋React Native）**，所以技術棧選 Python＋React；求職是這條路上順便的事，Node.js 先不管。課表有取捨時，以「他看得懂、改得動」優先。
- **時間**：每天約 4 小時。
- **學習模式**（這是最重要的一條）：**帶著做：一次一個指令，他貼輸出，你從他的輸出講**（方法與每關腳本在 `docs/COACHING.md`）。學習者回饋這種方式理解最快（2026-10-20 定案）。原本的「讀懂 → 跑起來 → 動手改一點」仍然是每關的結構（`LEARNING.md` 的觀念、驗證方式、動手玩、想一想），但**帶的方式**是一步一步帶，不是丟整關給他自己讀。**練的是指揮與驗收，不是打字**（2026-12 起的新練習專案改用學法 C，核心自己寫，見第 2 節）；但「讀得懂 log 和關鍵的二十行程式」不能省。
- **語言**：全部中文。程式註解中文，說「為什麼」不說「做什麼」。
- **不要做的事**：不要替學習者做驗收（他要自己照驗收標準檢查）；不要一次丟太多新東西（一關一個主題）；不要用「這很簡單」帶過，要給能親眼看到的證據（Network 分頁、log、測試輸出）。

## 2. 現在走到哪

**進度看三個地方，各管一件事**：哪些關卡做完了看 `docs/LEARNING.md` 的「路線圖」表格；重帶走到哪看下面「重帶的進度與接下來的順序」那條；練習專案走到哪看下面「2026-12 重新開始」那條的「走到哪」。不要在別處另外記。狀態（每條有自己的日期，新的蓋舊的）：

- 關卡 0～20 全部完成並合併到 `main`，正式環境在線上（Render + Vercel + Neon）。關卡 0～8 是直接 commit 到 main，關卡 9 在 PR #1 裡，關卡 10 起一關一個 PR（`git log --oneline --merges` 看得到）。關卡 18～20 是觀念關（SQL、HTTP、除錯），程式只有關卡 19 加了 `Cache-Control: no-store`，其餘是 `docs/labs/`、`docs/drills/`。
- 還在分支上、尚未合併的工作：看 `git log --oneline origin/main..origin/<分支>`。慣例是一關一個 PR，CI 綠了就合併。
- **範例專案（本 repo）已凍結**：不加業務功能（待辦、分類那種），只改文件、修 bug、合 Dependabot 的 PR。「教學用的延伸關卡」（例如分頁同步登出）**可以**做在本 repo，編號接在路線圖最後一關之後，照第 3 節的格式；業務功能一律在練習專案。它的用途是被複製到其他專案當登入模板。
- 路線圖已無待做項目；`LEARNING.md` 末尾「之後還可以自己摸的」是不排關卡的延伸清單。`docs/drills/` 是故障演練的 patch，可以照 README 的格式再出新題。
- **重帶的進度與接下來的順序**（2026-10-20 決定重帶，排法在 `docs/COACHING.md` 第 2 節；2026-10-27 決定順序；2026-11-05 把原本分開的三條合成這條）：之前的關卡是 AI 做、他驗收，沒有一步一步帶過，所以從關卡 0 重新帶，仔細關 1～2 小時、快速關 20～30 分鐘。**目前走到：關卡 0～20 已帶完（2026-11-05），重帶結束；2026-12-07 學習者決定從頭再學一次，現在的進度看下面「2026-12 重新開始」那條**（進度變時改這句）。接下來照 `PLAN-FULLSTACK.md` 第 1 節的五步走，順序是：
  1. 【2026-12-07 起被下面「2026-12 重新開始」那條取代：改用學法 C、一課一課帶，不是整套搬模板】**先開練習專案**（第 1 節第 2 步）：學習者自己開一個新 repo，題目動工前再決定（`PLAN-FULLSTACK.md` 第 6 節），照 `docs/CHAIN.md` 的七環再走一次；技術棧和本 repo 一樣（Python + React，搬模板）；時間與功能順序在第 1 節；環 8～11（基礎設施）選做。
  2. **關卡 21～24 排在練習專案之後**（第 1 節第 5 步）：只走 VM 路線看 CI 的 job log，每關一小時、合計半天，任何時候都能做；Mac 動手是選配，有興趣的週末再做。這條路線（關卡 21～25：compose + E2E、指標與追蹤、Kubernetes、訊息佇列、架構地圖）2026-10-22 決定並同日做完：程式、CI job、`COACHING.md` 關卡 21～24 的腳本（Mac / VM 兩條路線）、`PLAIN.md`、`LEARNING.md` 關卡 21～24、`CHAIN.md` 環 8～11、`ARCHITECTURE.md` 都已合併到 main（PR #39～#57）；25-D 的 `deploy.yml` 也已合併（#63），要用時學習者自己到 Render 啟用（選配，步驟在 `deploy.yml` 開頭）。小塊清單、進度表、免費方案查證在 `docs/PLAN-INFRA.md`，**那條路線的進度只記在那裡**。
- **觀念關的帶做進度**（2026-10-20）：關卡 18（Neon SQL 實驗、含第 5 段鎖的示範）和關卡 19（curl 看請求回應、cookie 存放處換票、舊票重用 401、Path 不帶 cookie、Bearer 打 `/api/me`、CORS 的 `Origin` 實驗）已帶學習者在本機親手跑過一遍；關卡 20 的 `docs/drills/` 演練當時沒做；重帶時已照 patch 帶完（2026-11-04～05，`COACHING.md` 關卡 20）。帶法照 `docs/COACHING.md`（一次一個指令，讓他貼輸出再解釋），程度校準見第 1 節。

- **2026-12 重新開始**（2026-12-07 學習者決定；這條蓋過上面那條裡練習專案的進度）：
  - 學習者停了約四週，要從頭再來、理解得更深。AI 當家教，本 repo 當範本。學法選 **C：骨架用搬的、核心自己寫**。搬的：CI、lint 設定、Dockerfile、Vite／tsconfig、UI 元件、測試設定，搬的時候講它是什麼。自己寫的：資料表、遷移、登入、前端攔截器與守門員、測試，之後是練習專案自己的功能（題目動工前再決定）。每一課搬什麼、自己寫什麼，在 `docs/COURSE.md`。
  - 練習專案由學習者自己開一個**新的公開 repo**，名字沒有限制。
  - 順序：先把本 repo 修到業界水準 → 一課一課帶新專案（原本寫「切成區塊」，2026-12-09 改成下面的「上課方式」）。修的方式：每個修正先寫會紅的測試、在舊程式上確認紅了才修，修完請另一個 AI 只看程式獨立審查，上線後學習者用 Mozilla HTTP Observatory 掃。批次 1（PR #136）、批次 2（#137）、#138、批次 3（#139）、批次 4（#141，2026-12-08）已合併。C5 已做完並在線上啟用（PR #148～#150，見「批次 4」的 C5）。2026-12-08 學習者決定：**先把本 repo 的文件和程式內容全部對過、改對，不要在學的時候參考到錯的教材，再開始帶**。那次總檢查（8 份文件分頭審查、每條對過程式再改）見下面「文件與程式內容的總檢查」，PR #153 已合併。**下一步看下面「上課方式」的「走到哪」**。
  - **上課方式**（2026-12-09 學習者定，取代原本的「區塊」）：**課表、每課流程、家教的協助怎麼減少、怎麼參考本 repo，都在 `docs/COURSE.md`，那裡是唯一的一份**，這裡只記為什麼和決定。
    - 為什麼這樣上：12-08 給的區塊清單是照程式檔切的，用了 `family_id`、`lock_user`、single-flight 這些他還沒學到的詞，他看不懂。他要的是**家教從 0 開始帶**：先講這件事業界通常有哪些做法、我們挑哪個、怎麼做、為什麼，再講延伸。目標：**用最少時間學完，成為能獨立工作的基本全端**。列大綱、講新東西都用白話，名詞第一次出現先解釋（第 1 節「程度校準」）。
    - 怎麼定出來的（2026-12-09，同一天）：先排 15 課 → 查學習科學的研究加了幾項做法 → 兩個獨立的子代理分別從學習成效、業界需求審查，兩位都同意的照改（登入縮短、垂直切片第 2 課就上線、加「在別人寫的程式上加功能」、範圍收斂、新觀念第一次自己寫）→ 第三個子代理檢查重排的版本，必改的 5 條都改了。經過寫在 `COURSE.md` 的版本紀錄。
    - 學習者 2026-12-09 的決定：**先照 `COURSE.md` 走，過程中隨時可能調整**（調整就改那份、記版本紀錄）；不排 Node 後端，等目標職缺明寫再學；Redis、OAuth 保留為輕量必會（2026-12-22 v17 改成選做）；題目在登入那段上完後再選（`COURSE.md` 第 7 節；原本寫要先看職缺調查，2026-12-22 改成不必）。**上課前家教要先確認這課和後面 2～3 課實際跑得通**（`COURSE.md` 第 0 節第 6 條；2026-12-22 v17 改成只試做下一課；同日補充：試做過、之後沒有異動的課不用重做；同日家教照課表把第 1～4 課做過一次，原本的骨架清單照搬會起不來，改寫成 `COURSE.md` 附錄 A）。同日 Render 的 Auto-Deploy 從 On Commit 改成 After CI Checks Pass，合併 #156 時驗證過 Render 會等 CI 跑完才部署。
    - **在哪裡開對話**（2026-12-10 學習者問）：家教的對話一律在 **jwt-auth-demo** 開：課表、交接文件、參考答案都在這裡，改了要開 PR；練習專案用 `add_repo`（`access: "read"`）唯讀看（第 5 節第 14 條）。要在**練習專案**開對話（VM 的 VS Code 擴充套件，Manual 模式），是 AI 要在那邊寫程式的時候：功能階段「同類的第二次起 AI 做」和前端一律 AI 做（`COURSE.md` 第 2 節）。**對話太長時家教主動說**，原則上在課與課之間換新對話（上完一課、PR 合併後，用第 8 節的開場提示）；一課中間非換不可時（2026-12-10 第 2 課手寫前、2026-12-11 搬 CI 前各換過一次），先把文件的改動合併到 main、「走到哪」寫清楚下一步，新對話只讀得到 main。**開新對話時環境只選 jwt-auth-demo**，pilipala 不用選：家教自己用 `add_repo` 唯讀加進來，手上只有推不了的複本（2026-12-10 學習者問）
    - **走到哪**：第 1 課上完（2026-12-09），**下一課：第 2 課**。每上完一課改這句（換對話也只看這句）。**第 2 課上到一半**（2026-12-11 停，換新對話；2026-12-22 搬完 CI 這一組再停）。pilipala 的 `main` 最新是 `190fb7c`（2026-12-22），家教用唯讀 clone 確認過：CI 這一組（`.claude/`、`scripts/check.*`、`.github/workflows/ci.yml`）和 jwt-auth-demo 一字不差，只有 `guard-files.test.mjs` 第 110 行的遷移檔名改成 `0001_initial.py`（學習者自己讀紅字找到、改好）；本機 `check.ps1` 十項全過，GitHub Actions 第一次跑就是 Success（run `50965955758`）。在那之前的 `8c762e1` 有：後端骨架、空的初始遷移 `0001_initial.py`、範例測試 `tests/test_not_found.py`、學習者自己寫的 `tests/test_ping.py`；`scripts/setup.ps1`、`setup.sh`（2026-12-11 換新 VM 時提早搬，用它建置 pilipala）；前端骨架（附錄 A 原樣搬的 17 個檔，加上刪減過的 `src/main.tsx`、`src/app/router.tsx`、`src/test/setup.ts`）、範例測試 `src/components/ui.test.tsx`（測 `Button`）、學習者自己寫的 `src/pages/HomePage.tsx`、`HomePage.test.tsx`。後端、前端的檢查都過；「API 測試」和「前端元件測試」兩種寫法都走完四步的前三步。`frontend/vercel.json`、`vercel.test.ts` 還是 jwt-auth-demo 的原樣（`vite.config.ts` 會讀它，所以先原樣搬），講同站時再照附錄 A 改。Neon 專案 `pilipala`（新加坡）裡兩個資料庫：`neondb`（開發用）、`pilipala_test`（測試用），開發用的已經 `alembic upgrade head` 到 `0001`。學習者推上去之後，家教用唯讀 clone 確認過才算數（第 5 節第 14 條）。**每次開機**：桌面沒有兩個 repo 就 clone（`cd $HOME\Desktop; git clone https://github.com/shiunlin26-web/pilipala.git; git clone https://github.com/shiunlin26-web/jwt-auth-demo.git`）→ `powershell -ExecutionPolicy Bypass -File $HOME\Desktop\pilipala\scripts\setup.ps1 -SkipTests`（貼 Neon `pilipala` 專案的兩個連線字串，不要貼到對話裡）→ VS Code 開 pilipala 資料夾、選信任，在它的終端機工作（剛裝的 uv 只有新開的終端機找得到）。jwt-auth-demo 只 clone 來搬檔，不用跑它的 setup。家教注意到、學習者沒要求所以沒做的（第 4 節第 4 條只列不做，2026-12-11 記）：pilipala 的 `scripts/setup.ps1` 第 8 行前面多了 4 個空格（只是註解排版，不影響執行；之後改到這個檔再順手修，或學習者決定要修時再修）；`frontend/vercel.json` 的 `dest` 還指向 jwt-auth-demo 的 Render（上一句說的，講同站時改）。**下一步：`vercel.json` 與同站**（`.claude/` 留著、內容不用讀；家教曾經叫他刪，先確認他本機的還在，不在就 `git restore .claude`） → 部署（還沒講 Render 流量費用與要不要提早搬 `origin_secret.py`，附錄 A） → 把 `main` 鎖起來、走一次 PR（「故意讓 CI 紅一次」併在這裡，步驟在 `COURSE.md` 第 3 節表格下面「第 2 課（上課時發現）」標 v16 的那條） → `NOTES.md` 寫三句話。第 1 課沒有留下沒過的題目；確認題第 2 題（session 和 JWT 怎麼認出使用者）補講後重考才過，第 3 課後的混合複習再考一次。
    - **第 1 課開頭聊出來的**（2026-12-09，`COURSE.md` 第 0 節第 3 條）：11 月停下來，是去開發自己的 App（React Native＋Python 後端），做下去發現大部分程式是 AI 寫的，自己對全端不熟，掌握不了。學習者決定：**App 由學習者自己安排（用 Claude 整理文件和規格），家教不管 App、不用每課對照 App**；這個對話的目的是用最快的速度學會他要的，**偏重後端與系統設計**。家教提了調整方案、學習者同意，寫成 `COURSE.md` v7。
    - 家教注意到、還沒問學習者的（2026-12-22）：課程裡有些東西是網頁專屬，和 React Native 的 App 不一樣：同站與 HttpOnly cookie（App 通常把換證票放在系統的安全儲存區）、跨分頁的 `navigator.locks`。後端、換證票輪換、攔截器的觀念可以直接用。上面那條定了「不用每課對照 App」，所以**第 7 課開始前問他**要不要加 10 分鐘對照，不要自己加
    - 第 1 課上課的經過（給下一個家教參考）：預先測答出 access token 在記憶體、refresh token 在 cookie，答不出「為什麼要兩樣」；知道 session＋cookie、第三方登入的名字，沒用過 session。在線上網站親手做了：看 login 的回應、在 Console 不用密鑰解開 JWT、看 `refresh_token` cookie 的屬性、`document.cookie`、重新整理時 refresh → me 的順序。學習者會追問到細節（後端用哪把密鑰、私鑰簽公鑰驗、作廢 access token 實際是什麼、驗 token 查 user 表常不常見）；家教說「JWT 收不回」「只作廢 access token 等於沒作廢」這種簡化的話都被追問，改成精確的說法才過，所以一開始就講精確。
  - 留到新專案當功能自己設計，不在本 repo 修：C1 帳號生命週期（忘記密碼、Email 驗證、停用帳號；註冊會透露某個 email 有沒有註冊過）；C2 密碼雜湊改 Argon2id、檢查外洩密碼、調參數後登入時重新雜湊；C3 前端型別從 OpenAPI 產生、固定的錯誤碼；C4 換票與撤銷抽成 `auth/service.py`、資料庫 session 設 `expire_on_commit=False`。排在哪一課見 `COURSE.md`。
  - 2026-12-08 另外決定：Vercel 的 PR 留言在專案 Settings → Git 關掉了（每個 PR 都會寄信；預覽部署和檢查照常）；研究用的 `jwt-auth-demo-research` 環境先留著。
- **批次 4（2026-12-08 做完，PR #141；2026-12-07 學習者同意範圍）**：一個問題一個 commit，全部放一個 PR，CI 全綠由 AI 合併（第 5 節第 15 條）。每個修正先寫會紅的測試、在舊程式上確認紅了才修；改到既有測試的要在 PR 說明寫清楚是規格改了。編號是 2026-12-07 給學習者的清單上的編號，跟他講時照用：
  - **B1**：（1）網頁剛打開時，refresh 遇到網路錯誤或 5xx（例如 Render 冷啟動），`auth/authService.ts` 的 `initializeAuth` 一律當成沒登入、顯示登入頁，其實 cookie 還有效。改成顯示「連不上伺服器」加重試按鈕，不顯示登入頁；只有 refresh 回 401 才是沒登入（`api/client.ts` 的 `postRefresh` 已經這樣分，網路錯誤和 5xx 會往外丟）。（2）`client.ts` 跨分頁換票的 `navigator.locks` 沒有逾時，一個分頁的 refresh 卡住，其他分頁會一直等。refresh 請求加 timeout，等鎖加 `signal: AbortSignal.timeout(...)`。逾時不能太短：伺服器可能已經換了票、瀏覽器卻沒收到新 cookie，下次拿舊票會被當成重複使用，整次登入作廢；所以要比冷啟動（30～60 秒，`DEBUGGING.md`）長。Vercel 轉發到外部網址的上限是 120 秒，逾時回 502（Vercel 文件，12-08 查）。只加逾時、不做（1）的話，冷啟動時被當成登出的情況會更多，所以兩件一起做
  - **B3**：`.github/workflows/infra.yml` 的 `paths` 沒有 `frontend/src/**`，只改前端程式的 PR 不會跑 e2e。加進去（公開 repo 不計分鐘）
  - **C5（2026-12-08 學習者決定做，PR #148；程式合併後線上行為不變，要照 `RUNBOOK.md` 4.1 在 Vercel、Render 設 `ORIGIN_SECRET` 才啟用）**。**同日第一次啟用失敗**：經過 Vercel 的請求也全部 403，網站停了十幾分鐘，刪掉 Render 的 `ORIGIN_SECRET` 恢復；當時從外面看不出是 Vercel 沒代換環境變數還是值不一樣。之後（PR #150）加了擋下時記原因的 log 和只觀察模式（`ORIGIN_SECRET_ENFORCE=false`），RUNBOOK 4.1 改成先觀察再擋。**同日照新的順序重新啟用成功**：只觀察模式下經過 Vercel 的檢查結果是 `ok`、自己帶假秘密經過 Vercel 也是 `ok`（Vercel 的 `set` 確實會蓋掉）、直接打 Render 是 `missing`；切成真的擋後，直接打 Render（含登入）403、經過 Vercel 401、`/api/health` 200。第一次失敗最可能是 Vercel 的重新部署當時還沒生效。原本的查證記錄：有人跳過 Vercel、直接打 Render 的網址並自己填 `X-Forwarded-For`，每個 IP 的登入上限就繞得過；每個帳號的上限擋得住對單一帳號猜密碼，擋不住 password spraying（第 9 節）。解法是讓後端只收經過 Vercel 的請求：Vercel 轉發時帶一個秘密標頭，後端比對。12-08 初查：Vercel 文件說 `vercel.json` 的 `routes` 可以在轉發時用 `request.headers` 的 `set` 加請求標頭，而且會蓋掉訪客自己帶的同名標頭。還要確認四件事：免費方案能不能用；能不能和現有的 `rewrites` 並存；**秘密的值能不能從 Vercel 的環境變數來**（寫在 `vercel.json` 就進了公開 repo，等於公開）；`/api/health` 和 Render 自己的健康檢查要不要例外。查完向學習者報告，由他決定
  - **C6**：前端補三種測試：`GuestOnly`（已登入的人被導走、導回原本想去的頁）；`initializeAuth`（換得到票、401、連不上三種情況）；登出時清掉 query 快取（`api/queryClient.ts` 的訂閱。沒清的話，下一個登入的人可能先看到上一個人的資料）。和 B1 一起做
  - **C8**：`ci.yml`、`infra.yml` 沒有 `permissions:` 區塊（其他 workflow 都有）；actions 用版本標籤釘，改成用 commit SHA 釘，後面用註解寫版本號
  - **C9**：`backend/pyproject.toml` 裡 ruff 的 `target-version` 是 `py310`，專案要求 Python 3.13
  - **C10**：`X-Request-ID` 用戶端傳什麼就照單全收，很長的字串或換行都會直接寫進 log。改成驗證格式與長度，不合格就自己產生一個
  - **C11**：`backend/main.py` 用了 slowapi 的私有函式 `_inject_headers`，套件升級時可能壞掉
  - **C12**：過期的 refresh token 只在那個使用者再登入時才清，不登入就一直留在資料庫
  - **C13**：`frontend/src/app/router.tsx` 沒有 `errorElement`，頁面一出錯就是一片空白
  - **D4**：`RUNBOOK.md` 加一條：Dependabot 的 PR 被自己重新安裝套件取代時，要在 PR 說明寫「合併後請關掉 #N」。Dependabot 不會自己關（#136 合併後 #111 就沒被關掉）
  - 同一個 PR 也要更新本節最後「最近一次確認」那句
  - **做完的結果**（2026-12-08，PR #141，每個 commit 在舊程式上怎麼紅寫在 PR 說明）：B1 分兩個 commit（連不上顯示重試；refresh 130 秒、等鎖 160 秒逾時），C6 的 `initializeAuth`「連不上」那種放在 B1 的 commit；B3、C8、C9 的測試在新檔 `backend/tests/test_repo_config.py`；C8 的 SHA 取自本 repo 自己的 Actions log（沒去讀 action 的 repo），註解只寫到大版本（`# v7`）；C9 是拿掉 `target-version`，讓 ruff 自己讀 `requires-python`；C12 是新模組 `token_cleanup.py`（啟動時清一次、之後每 6 小時，設定 `REFRESH_TOKEN_CLEANUP`；獨立審查抓到它沒照「先鎖使用者」的順序，可能和登入、登出互相等，改成跳過別人鎖著的票，另一個 commit）；C13 實際上不是全白，是 React Router 內建的英文 `Unexpected Application Error!` 加整段 stack。C15 確認過、不用註明：`infra/k8s/base/deployment.yaml` 用 `command` 蓋掉 Dockerfile 的 CMD、只跑 uvicorn，遷移只在 `migrate-job.yaml` 的 Job 跑一次，兩個檔案的註解都寫了。B2 註明在第 9 節
  - **C5 的查證結果**（2026-12-08。這個容器連不到 vercel.com，來源是搜尋引擎摘錄的 Vercel 文件和 Vercel 在 GitHub 上的原始碼。【同日做完後已在真的部署上驗證：第 5、6 點的答案見上面 C5 那條；`routes` 在的時候 `/api` 的回應不再套 `vercel.json` 的 `headers`，PR #149 改由後端 `security_headers.py` 加，首頁的標頭照舊】）：
    1. 怎麼加：`vercel.json` 的 `routes` 加 `transforms`（`"type": "request.headers"`、`"op": "set"`）。新的 `rewrites` 只能改路徑、加不了請求標頭。另一條路是 Routing Middleware（專案根目錄的 `middleware.ts`，不是 Next.js 也能用，`@vercel/functions` 的 `rewrite(url, { request: { headers } })`）
    2. 免費方案：transforms 所有方案都能用，不跑程式、不計費；Middleware 所有方案都能用，但算 Fluid compute 的額度（Hobby 每月 100 萬次呼叫、4 小時 Active CPU）
    3. 和現有的 `rewrites`、`headers` 並存：Vercel 的 routing-utils 6.0.0 起允許；但 2025～2026 有人回報有 `routes` 時 `headers` 被忽略，那樣批次 3 的 CSP 等安全標頭會不見
    4. 秘密從環境變數來：可以。transform 的 `args` 寫 `$ORIGIN_SECRET`，同一條加 `"env": ["ORIGIN_SECRET"]`，Vercel 執行時代換；值放 Vercel 的 Environment Variables，不進 repo
    5. 要例外的：Render 的健康檢查（`render.yaml` 的 `healthCheckPath: /api/ping`）直接打 Render、不經過 Vercel；`live-version.yml` 也直接打 Render 的 `/api/health`（或改打 Vercel 的網址）
    6. 還不確定、做之前要用一次 preview 部署確認的：`set` 會不會蓋掉訪客自己帶的同名標頭（文件說會，原始碼的註解寫「沒有才設」，自己帶一個假的秘密標頭打過去、看後端收到什麼）；`routes` 在的時候回應的安全標頭還在不在
    7. 附帶確認：Vercel 等外部網址最多 120 秒、之後回 502（`ROUTER_EXTERNAL_TARGET_ERROR`），B1 的逾時照這個設
  - 決定不做：B2（k8s 跑兩個副本時，每個帳號的失敗上限實際是兩倍，因為次數存在各副本的記憶體；Render 只跑一台。在第 9 節註明一句即可）、B4（重複使用偵測不加寬限期，加了等於讓被偷的舊票那幾秒也能用）、C14（email 重複註冊回 400 不改成 409）、C15（已確認不用註明，見上面「做完的結果」；k8s 多副本同時跑遷移；`infra/k8s/base/migrate-job.yaml` 已經改用 Job，先確認再決定要不要註明）、D1（`deploy.yml` 維持選配）、D2（公開 repo 60 天沒活動排程會停，註解已寫怎麼重開）、D3（#136 的說明是歷史紀錄不改）、D5（actionlint 先不跑）
- **批次 4 之後注意到的**（2026-12-08 記；同日學習者決定做 1、2、3、7，已在 PR #146 修好；其餘不做）：
  1. `docs/DEBUGGING.md` 第 56 行寫冷啟動時「Vercel 回 504」；Vercel 等外部網址的上限是 120 秒、逾時回 **502**（上面 C5 查證結果第 7 點）
  2. `infra.yml` 的 `paths` 只有 `frontend/src/**`，沒有 `frontend/index.html`、`frontend/public/**`、`frontend/tsconfig*.json`：只改 `index.html` 的 PR（例如加一段 inline script，正式環境的 CSP 會擋）不會跑 e2e。ci.yml 沒有 CSP 檢查（批次 4 獨立審查也提到）
  3. 只有 refresh 有逾時（B1）；`api/auth.ts` 的註冊、登入、登出（`publicApi.post`）沒有，伺服器卡住時按鈕會一直停在「登入中...」
  4. 「連不上伺服器」畫面（`auth/ServerUnreachable.tsx`）不會自己重試，要使用者按
  5. refresh 端點如果因為 bug 一直回 500，使用者會一直停在重試畫面、到不了登入頁：這是 B1「只有 401 才算沒登入」的取捨（批次 4 獨立審查也提到；目前 `routes/auth.py` 的 refresh 沒有會一直回 4xx／5xx 的路徑）
  6. `refreshtoken.expires_at` 沒有索引：定期清理是整張表掃，表很大（幾百萬列）時再加（`token_cleanup.py` 的說明有寫）
  7. `LEARNING.md` 關卡 3 寫的是「登入時順便清過期的票」，沒有加註「2026-12 起也會定期清所有人的」（只寫在第 9 節）
  8. 最外層的錯誤頁（`AppLayout` 自己出錯時）沒有測試，`app/router.test.tsx` 只測了頁面那一層
  9. C8 的版本註解只寫到大版本（`# v7`），沒寫到 `v7.x.y`
  10. 沒有測試檢查 pyright 的 Python 版本、`.python-version`、Dockerfile 三者一致（批次 4 審查時確認都是 3.13）
  11. `backend/tests/test_token_cleanup.py` 結束時 `task.cancel()` 沒有 await 那個 task：目前沒有警告、也不會不穩定
  - 12-08 PR #146 獨立審查另外注意到、同日學習者決定修（PR #147）：`auth/authService.ts` 的 `logout()` 原本先打後端、成功才 `clearSession`；後端沒回應（逾時、斷線）時畫面還是登入狀態。現在不管後端成不成功都清掉這台的狀態，失敗時的訊息說明「重新整理後又是登入狀態就再登出一次」（refresh cookie 是 httpOnly，前端刪不掉）
  - 另外，「線上網站從雲端環境驗證不了」已經解決：雲端 session 選 `jwt-auth-demo` 環境就連得到（第 2 節最後）
- **和 AI 一起開發的工作方式**（2026-12-08，PR #144，合併 commit `01e6841`）：研究（Matt Pocock skills、社群和官方的 Claude Code 工作流程）、規則分類表、Claude Code hook 的說明都在 `docs/AI-WORKFLOW.md`。hook 已經加在 `.claude/`（繁體中文、`.env`、已合併的遷移檔、`--no-verify`／空 commit、force push main），只管得到 Claude Code。同日學習者照 AI 的建議決定：
  1. Matt Pocock 的 skills **先不裝**；練習專案開始寫功能時，在練習專案裝 `tdd`（複製資料夾、加 `disable-model-invocation: true`，`AI-WORKFLOW.md` 1.2），其他用過再說
  2. 練習專案搬模板時，**`.claude/` 一起搬**（遷移資料夾的路徑不一樣才要改 `guard-files.mjs` 的 `MIGRATIONS_DIR`）
  3. 壓縮前自動寫交接檔的 hook（`PreCompact`／`PostCompact`）**先不做**：1M token 的模型很少壓縮，壓縮後已經有中文提醒；常碰到再做
  4. Grep 的權限 deny 規則（防 `glob: "*"` 讀到 `.env`）**先不做**：沒驗證過有沒有效
  5. 做了（PR #145）：`scripts/check.ps1`／`check.sh`（推之前的檢查一次跑完）、`DEBUGGING.md` 的四個除錯做法；不做：中文版 `/我看不懂` skill（帶做規則本來就有）、擋用指令改遷移檔（寫法太多、會誤擋）
- **文件與程式內容的總檢查**（2026-12-08，學習者要求「先補齊再切區塊，不要在學的時候參考到錯的教材」）：8 個代理分頭只讀審查（TOUR；程式註解；README、AGENTS、CHAIN、API；COACHING、drills、labs；ARCHITECTURE、RUNBOOK、DEBUGGING、infra/README、PLAN-INFRA、QA、PLAIN；HANDOFF、PLAN-FULLSTACK、AI-WORKFLOW、PLAN；LEARNING 前半、後半），每一條都對過程式才改。最嚴重的幾個：照 `CHAIN.md` 附錄 A 搬，後端少了 `origin_secret.py` 等三個檔起不來、前端少了 `ServerUnreachable.tsx`、`ErrorPage.tsx` build 不過；故障演練 05.patch 套不上；好幾份文件還寫 `vercel.json` 的 `rewrites`（C5 起 `/api` 在 `routes`）、「重複使用偵測撤銷全部」（現在只撤銷那次登入）、「access token 不查資料庫」（會用 `sub` 查一列 user 對版本號）、練習用的遷移編號 `0009`（已被 `token_version` 用掉，改 `0010`）。`LEARNING.md` 已完成的關卡只加註記。防再漏：`backend/tests/test_docs.py` 檢查附錄 A 點名每個檔、README 列出每個後端模組、文件地圖列出每份文件、故障演練的 patch 對 HEAD 套得上、TOUR／COACHING／RUNBOOK 的遷移編號跟得上。順帶修了兩個程式行為：CI 的 `uv sync --frozen` 改 `--locked`（`--frozen` 不檢查 lock 是不是最新的，「改 pyproject 要 commit uv.lock」CI 其實沒擋）；`setup.ps1`／`setup.sh` 轉 Neon 連線字串的 regex（`channel_binding` 排第一個、參數三個以上會轉錯）。最後請另一個 AI 只看 diff 和程式審查，14 條不精確處都修了。PR #153。要學習者決定或確認、這次沒改的，列在 #153 說明的最後兩節

接手時先確認三件事：`git log --oneline -5` 的最新 commit 是哪一關、CI 是綠的（GitHub Actions 分頁）、線上 `/api/health` 的 `db` 是 `ok`、**`version` 是 main 最新的 commit、`migration` 是最新的遷移**（學習者的電腦要開瀏覽器看；雲端 session 選 **`jwt-auth-demo` 環境**就能自己用 `curl`、Playwright 確認，它只放行 `jwt-auth-demo-backend.onrender.com` 和 `jwt-auth-demo-zeta.vercel.app`，選 Default 環境連不到）。只看 `db` 不夠：2026-10-28～12-07 線上停在舊版，`db` 一直是 `ok`（第 9 節）。每天的 Live version workflow 也會比對，Actions 分頁看它是不是綠的。最近一次確認：2026-12-09，上第 1 課前（main 是 `91c32d7`）：AI 在 `jwt-auth-demo` 環境用 `curl` 打 Vercel 的 `/api/health`，`version` `91c32d7…`、`migration` `0009`、`db` `ok`；學習者在正式網站登入、重新整理，refresh 和 me 都正常。前一次：2026-12-08，文件總檢查時（main 是 `b5b962c`）：AI 在 `jwt-auth-demo` 環境用 `curl` 打 Render 的 `/api/health`，`version` `b5b962c`、`migration` `0009`、`db` `ok`；直接打 Render 的 `/api/me` 是 403（C5 在擋）；用 Playwright 開正式網站，首頁回應的安全標頭和 `vercel.json` 一致。**Mozilla HTTP Observatory 還沒重掃**：PR #148 改了 `vercel.json`（`routes`），上一次 A+ 是 PR #139 合併後，學習者有空時掃一次。Live version workflow 12-07 手動跑過一次，每天的排程到 12-08 還沒看到它跑，下次接手看 Actions 分頁。前一次確認（批次 4，PR #141 合併後）：`/api/health` 直接打 Render、經過 Vercel 都是 `version` `e6a098e`（#141 的合併 commit）、`migration` `0009`、`db` `ok`（學習者看過，AI 在 `jwt-auth-demo` 環境也用 `curl` 確認）；Render Logs 沒有 `refresh token cleanup failed`（學習者看）；AI 用 Playwright 在正式網站註冊測試帳號 `claude-check-20261208@example.com`，跑註冊、登入、重新整理（首頁和帳號設定頁）、登出，都正常，Console 只有沒登入時 refresh 回 401 的 `Failed to load resource`（正常），沒有 `Refused to ...`。那個測試帳號的密碼是隨機產生、沒留下來，沒有人登得進去；要刪就在 Neon 刪掉 `user` 表那一列（登出時 refresh token 已經刪了）。Mozilla HTTP Observatory 這次沒重掃：#141 沒改 `vercel.json`，上一次 A+ 是 PR #139 合併後。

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

1. **帶著做，不要丟整關給他讀**。開一關先用 `PLAIN.md` 兩三句講「這關解決什麼」，然後直接照 `docs/COACHING.md` 那關的腳本一步一步帶：一個指令、他貼輸出、從輸出講。`LEARNING.md` 的觀念段落是你的底稿和他的課後複習，不是開場白。收尾後問「哪一步要再講一次」再進下一關。
2. **回答問題時指到檔案和行數**，例如「`client.ts` 第 92 行的 `_retry`」。他會自己去看。
3. **驗收是他的事**。做完一關，列出驗證方式，等他回報結果。他說「過了」就問一個「想一想」確認。
4. **只做被要求的事**。做完列「我注意到但你沒要求、所以我沒做」的清單，只列不做（`AGENTS.md` 規則 1）。
5. **修 bug 先講根本原因**，再改。他要學的是找原因的方法，不是修好的結果。
6. **不確定就問**。尤其是會影響架構的決定（例如 cookie 的 SameSite、要不要加一張表）。
7. **弄壞是設計的一部分**。「動手玩」刻意讓東西壞掉。他回報「壞了」不是求救，先問他「你覺得為什麼」。
8. **每三天一次集中問答**。練習專案期間他會在**練習專案 repo 根目錄**的 `QUESTIONS.md` 累積疑問（`CHAIN.md`「怎麼用」第 5 條；本 repo 沒有這個檔）。
9. **不要替他寫練習專案**。【2026-12 起的新練習專案改用學法 C：骨架搬、核心（資料表、遷移、登入、攔截器與守門員、測試、練習專案自己的功能）他自己寫，AI 當家教，見第 2 節「2026-12 重新開始」；下面是之前的規則】練習專案的規則是：他下任務（可以直接貼 `CHAIN.md` 的任務描述），AI 做，他驗收。AI 在練習專案裡一樣只做被要求的事。
10. **要他做的事、要他決定的事，一次只給一件**（2026-12-08 學習者明說）。做完、他回覆了才給下一件。一次丟一長串（驗證步驟、待決定清單、注意到的事全部一起），中途卡住要來回好幾次，往下時又要重講還沒做的，很浪費時間。回報可以完整，但結尾只留**一個**要他做或決定的事；其他待辦記在本文件第 2 節，不要每次都重列。

## 5. 已經定了的事（不要再問）

來自 `PLAN.md`「學習者已做的決定」與後續對話：

1. 每天 4 小時。
2. 只用免費方案：Render、Vercel、Neon、Sentry、GitHub Actions。不買網域。
3. 技術棧固定：FastAPI + SQLModel + Alembic + pytest + uv + ruff + pyright + slowapi；React 19 + Vite + React Router + Zustand + axios + TanStack Query + React Hook Form + Zod + Tailwind + Vitest + MSW + Prettier。**練習專案用同一套**（2026-10-27 再次確認）；Node 後端、Next.js 列為選配，練習專案做完再說（`PLAN-FULLSTACK.md` 第 0 節）。
4. 正式環境**前後端同站**：Vercel 把 `/api/*` 轉到 Render（`vercel.json` 的 `routes`；`rewrites` 只負責其他路徑回 `index.html`），cookie 保持 `SameSite=Lax`。不用 `SameSite=None` 硬撐（理由見 `QA.md`）。
5. 遷移在容器啟動時跑（`alembic upgrade head && uvicorn ...`），不用付費的 Pre-Deploy。
6. CI 綠了才部署；main 有 branch protection，一律走 PR。「CI 綠了才部署」是用 Render Dashboard 的 Auto-Deploy: After CI Checks Pass（`ci.yml` 裡沒有 Deploy Hook，所以不是那條備案）。接手時到 Render → Settings → Build & Deploy 看一眼確認。**在 Dashboard 按 Rollback 或指定 commit 部署，Render 會自動把它關掉**，要自己改回來（`RUNBOOK.md` 第 2 節第 5 步）。
7. 刻意不碰：Terraform、前端 Dockerfile、自訂網域、線上的 Kubernetes 叢集與託管 Kafka。（slowapi 原本也在這裡，後來做成關卡 17；**Kubernetes 與 docker compose 原本也在這裡，2026-10-22 學習者決定改為做在 `infra/`、只在 CI 和 Mac 上跑、線上不碰**，見 `docs/PLAN-INFRA.md` 第 0 節。）GitHub Codespaces 評估過，學習者偏好本機腳本，不用；有 Mac 之後也不需要。
8. 範例專案凍結。練習專案題目由學習者決定，AI 不要代選（`PLAN.md` 原本寫「待辦含分類」，2026-10-15 改為另行決定，PLAN 本文保留歷史）；2026-12-09 學習者決定題目先不定，要動工前再決定（`PLAN-FULLSTACK.md` 第 6 節有挑題目的條件）。登入那段（`COURSE.md` 第 3 節）跟題目無關，可以先上。
9. 文件全中文；AI 指引放 `AGENTS.md`，`CLAUDE.md` 只指向它，避免綁定單一工具。
10. **架構與程式碼要是現代開發的專業水準**（2026-10-15 補充）。「這是教學模板」不是降低標準的理由：型別檢查、格式化、lint、測試、CI 全綠才合併，安全細節（例如 bcrypt 不能擋住 event loop、註冊的競態要處理）照正式專案的標準做。教學註解是加在專業程式碼上，不是用來解釋為什麼偷懶。
11. **會碰到付費門檻的事要提早說**（2026-10-15 補充）。部署平台的設定、第三方服務的方案，只要有可能跳出付費頁，動手前先告訴學習者「這一步可能要錢，免費替代方案是＿＿」，讓他決定。已知的邊界：Render 的「After CI Checks Pass」在免費方案不一定有（替代：Deploy Hook）、Render Pre-Deploy Command 要付費（已改用啟動時跑遷移）、Railway 沒有長期免費方案（已排除）、GitHub Actions 私有 repo 每月 2000 分鐘、Neon / Sentry / Vercel Hobby 的額度見 `PLAN-INFRA.md` 第 8 節的查證表。**被大量請求打時的費用**（2026-12-08 查官方）：Render 對外流量每月 5 GB，**有綁付款方式就超過收費（每 GB 0.15 美元），沒綁才是暫停**；學習者的 Render 有綁卡（卡已停用，但當成有綁；2026-12-22 學習者說移除過，沒綁就不給用免費方案，所以保留，不要再建議移除），所以流量要靠 C5 和 Vercel 的防護擋在外面（`ARCHITECTURE.md` 第 7 節）。Vercel Hobby、Neon Free 超量是暫停，不收費
12. **帶法是「帶著做」**（2026-10-20）：一次一個指令、他貼輸出、從輸出講，方法與每關腳本在 `docs/COACHING.md`。不要丟整關文件給他讀，不要描述畫面長相。全專案從關卡 0 重新帶一遍，仔細關與快速關的分法在 `COACHING.md` 第 2 節。
13. **GitHub Actions 的分鐘數**（2026-10-22）：repo 已公開，標準 runner 不計分鐘；私有 repo 的分鐘數是整個帳號一池，把這套搬到私有專案時要注意。基礎設施的 job 一律放 `.github/workflows/infra.yml`，只在 PR 與手動觸發、只有 `infra/`、`backend/`、前端程式（2026-12 批次 4 補的）或 E2E 有改動才跑，不放進 `ci.yml`。省分鐘的做法與公開前做過的檢查記在 `docs/PLAN-INFRA.md` 第 7 節。
14. **練習專案的工具與做法**（2026-11-05 定、2026-12-09 改寫；上課的方式以 `docs/COURSE.md` 為準）：AI 在 VM 的 **VS Code 擴充套件**裡做（桌面版裝不了），權限模式 **Manual**（每個改動先看 diff）；帶的人（可以是另一個雲端對話，手上有 jwt-auth-demo 當參考答案）只讀練習專案、不推。**commit 訊息由帶的人給**（學習者 2026-11-05 要求「你幫我想訊息，不要給我想」），學習者自己 commit、push。帶做時先講再往下，不要在一則訊息裡塞兩步；要貼進檔案的文字單獨放在程式碼框裡，框外是說明（曾經把「改成…」的指示整句被貼進 `AGENTS.md`）。**學習者用 VS Code 原始檔控制的按鈕 commit、Sync**（2026-11-10 確認）：commit 訊息只給純文字、單獨一個框，不要包在 `git commit -m` 裡（之前整行貼進訊息框，弄髒了五個 commit 的訊息，`DEBUGGING.md` 有這條）。**每一步證明會動就馬上 commit + push**：VM 每次開機都是乾淨的，2026-11-06 測試跑完還沒 commit 就換 VM，整個 `tests/` 要重抄。從本 repo 搬檔案前先 `git pull`（曾經從比 main 舊的複本搬，四個檔要重抄）。`dependabot.yml` 一推上去 Dependabot 就會開一批 PR，課程進行中先不合。**帶的人自己看練習專案的 CI 與 PR**：練習專案是公開 repo，用網頁讀取（WebFetch，或 web-fetch 子代理）開 `github.com/<帳號>/<repo>/actions`、`/pulls`、`/actions/runs/<id>` 看得到每次執行的成敗、哪個 job 失敗；**要看練習專案的檔案內容**（推上去的對不對、跑一次檢查），用 `add_repo` 帶 `access: "read"`：公開 repo 由雲端環境的 git 代理匿名讀取，照它的說明 clone 到 `/home/user/<帳號>/<repo>`（唯讀、推不了），2026-12-09 第 2 課用過。容器裡的 `curl` 會被代理擋（403）、`add_repo` 要推送權限會被拒，都不是這條路。學習者推完，**帶的人自己先檢查再往下走**（2026-12-09 學習者問「你不用幫我檢查推上去的對不對嗎」）。看不到的只有步驟 log（要登入），那時才請他貼。**不要叫他去看你自己看得到的東西**（2026-11-10 學習者明說）
15. **jwt-auth-demo 的 PR 由 AI 合併**（2026-11-06）：學習者授權，AI 在本 repo 開的 PR，CI 全綠就自己合併（先訂閱 PR 通知等 CI，不輪詢；紅了先查原因修好，不跳過檢查），合完回報合併 commit。只限本 repo；**練習專案的 push、看 CI、合併仍是學習者自己做**，那是他在練的東西。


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
| `docs/CHAIN.md` | 跟技術棧無關的任務書：七環主線 + 選做的環 8～11（基礎設施）+ 本技術棧搬家清單（v2） | 開練習專案、搬模板 | 練習專案踩到坑時 |
| `docs/PLAN.md` | 20 天計畫（2026-10-12）的決定紀錄：當時的前提、核心想法、至今未變的決定、後來推翻的、學習者的決定（2026-10-28 縮減；免費方案表併入 `PLAN-INFRA.md` 第 8 節、故障演練題庫搬到 `drills/README.md`） | 要知道「為什麼這樣排」 | 不改 |
| `docs/PLAN-INFRA.md` | 基礎設施路線（關卡 21～25）的決定紀錄：為什麼做、加 job 的規矩（第 2 節）、每一小塊做了什麼與 PR 編號（第 6 節）、Actions 分鐘數（第 7 節）、免費方案查證（第 8 節，含原 `PLAN.md` 的表） | 要加基礎設施的 job 之前；查免費方案 | 路線已完成（2026-10-22，含 25-D），只在修文件時動 |
| `docs/ARCHITECTURE.md` | 整條鏈的地圖：四條路徑的圖、每塊怎麼證明與擴充、刻意不做的清單、面試 60 秒說法、被大量請求打時的六層防護（第 7 節） | 接手第一天、面試前、想一眼看懂全貌時、要說明「為什麼這樣防」時 | 每加一塊基礎設施更新第 1、2 節 |
| `docs/PLAN-FULLSTACK.md` | 重帶走完之後的最小路線（五步、含時間估計）、差距目錄（先走／可晚／選配）、帶每一項的規矩、和 AI 合作的固定循環 | 重帶走完要排下一階段時、開練習專案前 | 每做完一步更新第 5 節 |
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

**接手帶新的練習專案（學法 C，一課一課帶；現在用這則）：**

> 先讀 `AGENTS.md`、`docs/HANDOFF.md`（第 1 節、第 2 節「2026-12 重新開始」、第 4、5 節）和 `docs/COURSE.md`。我是學習者。請照 `COURSE.md` 當我的家教，從 HANDOFF「走到哪」寫的那一課開始。開始前先照 `COURSE.md` 第 0 節第 6 條，把這課在你的環境試做一次，跑不通先改課表再上課。每課照 `COURSE.md` 第 1 節的流程走，家教的協助照第 2 節逐步減少，搬什麼、自己寫什麼照第 3 節那一課的「怎麼參考」。前端的測試照 `COURSE.md` 第 2 節「前端的測試」由我自己寫，每種測試寫法第一次走四步。用白話講，名詞第一次出現先解釋。動手時一次一個指令，我貼輸出，你從輸出講。要我做或決定的事一次只給一件（第 4 節第 10 條）。這課上完，開 PR 把「走到哪」改成下一課；課表要調整就改 `COURSE.md`、記版本紀錄。

**接著做範本修正的批次 4（2026-12-08 換新對話時用；已做完，PR #141）：**

> 先讀 `AGENTS.md` 和 `docs/HANDOFF.md`（第 2 節「2026-12 重新開始」和「批次 4」兩條、第 5 節第 15 條）。照「批次 4」那條做：一個問題一個 commit；每個修正先寫會紅的測試，在舊程式上確認紅了才修；C5 只查證，查完先報告，不要動手。全部做完開一個 PR，請另一個 AI 只看程式獨立審查一次，CI 全綠就自己合併。最後回報：合併的 commit、要我去平台確認的事、「我注意到但你沒要求、所以我沒做」的清單。

**接手帶範例專案的延伸主題（路線圖都做完了，從「之後還可以自己摸的」挑）：**

> 先讀 `AGENTS.md` 和 `docs/HANDOFF.md` 第 3 節。請照那個格式帶我做一關：＿＿＿（例如「一個分頁登出，其他分頁立刻跟著登出」，`LEARNING.md` 末尾的表有關鍵字）。先給我「觀念」段落，等我讀完說 OK 再寫程式。一關一個 commit，中文訊息，編號接在路線圖最後一關之後。

**帶我做某一關（範例專案）：**

> 先讀 `AGENTS.md`、`docs/HANDOFF.md`、`docs/COACHING.md` 第 1 節。我是學習者，請照 `docs/COACHING.md` 第 3 節「關卡 N」的腳本帶我做：一次給我一個指令、告訴我預期看到什麼，我貼輸出給你，你從我的輸出講。先確認我前後端有沒有跑起來。不要一次講整關，不要描述畫面長什麼樣，用數字和字串當預期值。收尾後問我哪一步要再講一次。

**壞掉了：**

> 症狀是：＿＿＿（貼 log 或截圖的文字）。先查 `docs/DEBUGGING.md` 有沒有一樣的症狀；沒有的話照它開頭的三個通用動作一步步帶我分段確認，先告訴我根本原因，再提修法。修好之後把這條加進 `DEBUGGING.md`。

**交接演練（每換一個工具或 session 做一次）：**

> 你沒有任何這個專案的記憶。只靠 repo 裡的文件，告訴我：(1) 這個專案是什麼、(2) 我現在走到哪、下一步該做什麼、(3) 如果我要新開一個練習專案，第一個任務該怎麼下。答不出來的地方直接說「文件裡找不到」。

演練之後，把它答不出來或答錯的地方補進對應的文件，這就是文件的洞。

## 9. 已知的限制與沒做的事

- 前端測試（關卡 16）只覆蓋攔截器、守門員、三個表單與 `ui.tsx`、`vercel.json` 的安全標頭（後四項 2026-12 批次 3 加的），批次 4 加了 App 啟動時的登入檢查、登出清 query 快取、頁面出錯的錯誤頁，PR #146 加了註冊、登入、登出的逾時（`api/auth.test.ts`）；跨分頁換票在 `api/refresh.test.ts`；端對端測試（Playwright，關卡 21）只走登入主路徑三條（2026-12 加了一條「兩個分頁同時換票」，批次 3 加了一條「正式 build 沒有違反 CSP」），其他頁面靠 Vitest 與手動。
- `LEARNING.md` 已完成的關卡是歷史紀錄：裡面的檔名、指令是當時的版本（例如關卡 6 以前用 `App.tsx`、關卡 9 以前用 `pip`）。開頭和關卡 6 有換算說明，不要回去改寫。
- `PLAN.md` 的 20 天時程已經過期（實際進度比它快），只當設計理由看，不當行事曆。
- 【2026-12 已修】兩個分頁同時換票原本會觸發重複使用偵測而登出（關卡 1 Q2、關卡 6 Q4 的答案是修之前的情況）：前端用 `navigator.locks` 讓分頁排隊（`client.ts`），後端偵測到重用只撤銷那次登入（`family_id`）。e2e 有一條用真瀏覽器開兩個分頁測。
- 【2026-12 已修】同一個人同時有兩個請求在改 refresh token 時，撤銷會漏票：換票換到一半，另一個請求偵測到重用（或登出所有裝置、改密碼），剛換出來的新票沒被刪到。現在會改票的操作都先鎖使用者那一列（`routes/auth.py` 的 `lock_user`），`test_auth.py` 有讓兩個請求真的交錯的測試。登出也改成刪掉那次登入的整組票。
- 登入的頻率限制還擋不住 **password spraying**（一組常見密碼輪流試很多個帳號，每個帳號只錯一兩次）：每個帳號的限制（`rate_limit.py` 下半）數不到；IP 的限制在有人跳過 Vercel、直接打 Render 的網址並自己填 `X-Forwarded-For` 時會被繞過（hops=2 假設請求一定經過 Vercel）。【2026-12-08 已做並啟用，PR #148、#150】Vercel 轉發時帶秘密標頭、後端比對（`backend/origin_secret.py`、`frontend/vercel.json` 的 `routes`），Vercel、Render 都設了 `ORIGIN_SECRET`，直接打 Render 一律 403（`/api/ping`、`/api/health` 例外；換秘密見 `RUNBOOK.md` 4.1）。啟用後只剩「從 Vercel 進來、每個帳號只錯一兩次」的 spraying 擋不到，那要靠 Vercel 的 WAF 次數限制或更嚴的註冊、登入設計。
- 每個帳號的登入失敗上限（`rate_limit.py` 下半）存在各程序的記憶體：k8s 跑兩個副本（`infra/k8s/base/deployment.yaml`）時，實際上限是兩倍。Render 只跑一台，線上不受影響；要準就改成 Redis（`rate_limit.py` 開頭）。2026-12 批次 4 決定不改，只註明（B2）
- 【2026-12 批次 4 已修】三個行為和舊文件寫的不一樣：網頁剛打開時連不上伺服器（冷啟動、5xx、斷線）不再顯示登入頁，改成「連不上伺服器」和重試（`auth/ServerUnreachable.tsx`）；過期的 refresh token 不再只在那個人登入時清，web 程序啟動時、之後每 6 小時清所有人的（`token_cleanup.py`；`LEARNING.md` 關卡 3 寫的是修之前的情況，已加註記）；頁面出錯顯示「這一頁出了問題」（`pages/ErrorPage.tsx`）
- 【2026-12-07 已修】**2026-10-28～12-07 後端沒有部署**：關卡 11 的 Render 退版演練（10-28）在 Dashboard 按了 Rollback，Render 自動把 Auto-Deploy 關掉，演練步驟沒有寫要改回來。這段時間合併的後端（關卡 17 起的 `--no-proxy-headers`、email 轉小寫的 0007、500 回 JSON、批次 1、批次 2）都沒上線，前端（Vercel）有，新前端配舊後端跑了五週；`deploy.yml` 沒設 Deploy Hook 時只印跳過，也沒發現。12-07 驗證 `/api/health` 時看到 `migration` 0006、`version` 停在 10-28 的 `13fdfc2`，手動部署（0006 → 0008 一次跑完）、Auto-Deploy 改回 After CI Checks Pass。之後：RUNBOOK 第 2 節的退版步驟加上「改回 Auto-Deploy」，加了每天比對線上版本的 `live-version.yml`。**這段時間在正式環境做的驗證，測到的是 10-28 的後端**。
- 【2026-12 已修】**登出所有裝置、改密碼後，其他裝置的 access token 原本還能用到過期（最多 30 分鐘）**（`LEARNING.md` 關卡 3 的限制與 Q2 寫的是修之前的情況，已加註記；`QA.md` Q2、`PLAIN.md`、`TOUR.md` 已改成現在的情況）：`user` 表多了 `token_version`（遷移 0009），這兩個動作把它加一，token 裡的 `ver` 對不上就 401。每個請求本來就要查這個人，沒有多一次查詢。單一裝置登出不加一。登入、改密碼在驗密碼（bcrypt）之後、鎖住使用者時再對一次版本號：驗密碼那一兩百毫秒裡被撤銷的，也擋得下來（`test_auth.py` 有讓請求真的停在中間的測試）。部署這版之後每個登入中的人第一個請求會 401 一次、前端自動換票，使用者看不出來
- 【2026-12 已修】**正式環境的設定原本是「預設不安全」**：`COOKIE_SECURE` 預設 false、`TRUSTED_PROXY_HOPS` 預設 0、`/docs` 一律公開、`JWT_ALGORITHM` 任意字串（填 `none` 就不簽章）。現在 `ENVIRONMENT` 沒設就當成正式環境，正式環境漏設或設錯拒絕啟動，`/docs`、`/openapi.json` 不公開，演算法只收 HS256／384／512；設定錯誤的訊息也不再附輸入值（以前 `JWT_SECRET` 太短時會把它印進 log）
- 【2026-12 已修】**前端沒有任何安全標頭**：`frontend/vercel.json` 加了 CSP（只准自己的網域、不准 inline script 和 `eval`）、`X-Frame-Options: DENY`、`nosniff` 等。zod 4 預設會用 `new Function` 探測，CSP 下會被擋（不影響功能但 Console 有紅字），`src/schemas/zodConfig.ts` 關掉它。**Vercel 實際送出的標頭只能部署後從外面看**（`RUNBOOK.md` 第 0 節第 3 步）；本機與 CI 用 `npm run preview` 套同一份標頭驗（`e2e/security-headers.spec.ts`）。C5（PR #148）之後 `/api` 由 `routes` 轉發，`vercel.json` 的 `headers` 不再套到 `/api` 的回應，API 的安全標頭改由後端 `security_headers.py` 加（PR #149）
- 【2026-12 已修】**表單的無障礙**：欄位原本只有 placeholder、沒有 label，錯誤訊息沒接到欄位上，按鈕在填好之前是灰的（鍵盤跳不到、螢幕閱讀器不知道為什麼不能按）。現在每個欄位有 label（`ui.tsx` 的 `TextField`），錯誤用 `aria-describedby` 接上、`aria-invalid` 標紅、出現時會念（`role="alert"`），按下去才驗證並把游標移到第一個錯的欄位。e2e 改用 `getByLabel` 找欄位
- 免費方案的條款會變；查證表在 `PLAN-INFRA.md` 第 8 節（2026-10-12 與 10-22 的結果）。
- 各關卡文件裡的「測試有幾個」是當時的數字（關卡 4 寫 34、關卡 11 寫 39、關卡 13 寫 42、關卡 17 寫 51、關卡 19 寫 52、關卡 24 起 67、PR #115 起 70、2026-12 起 92、2026-12 批次 3 起 118、批次 4 起 150；前端關卡 16 寫 11、2026-12 起 16、批次 3 起 32、批次 4 起 52、PR #146 起 62；後端 2026-12-08 文件總檢查後是 190；Claude Code hook 的測試 46 個），以 `uv run pytest -q`、`npm test`、`node --test` 的輸出為準。
- `LEARNING.md` 的「驗證方式」是寫給人自己照著做的清單，不是帶做腳本；帶做用 `COACHING.md`。兩邊若對不上，以現在的程式為準，修 `COACHING.md`，`LEARNING.md` 只加註記。
- 這份文件的第 2 節會過期。每次合併 PR、換工具、進度變，都要更新它。
