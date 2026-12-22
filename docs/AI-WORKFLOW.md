# AI-WORKFLOW.md：和 AI 一起開發的工作方式（研究、規則分類、哪些規則有 hook 把關）

> 2026-12-08 整理。給學習者和接手的 AI 看：外面的人怎麼和 Claude Code 一起開發、哪些做法適合這個專案、
> 這個專案的規則各由誰把關（hook、CI、還是要 AI 或人判斷）。
> **規則的正本還是 `AGENTS.md`**（任何 AI 工具都讀它）；這份只是把規則分類、說明為什麼這樣分。
> 第 1、2 節是研究（有日期，外面的東西會變，以官方文件為準）；第 3 節是規則分類表；第 4 節是 Claude Code hook 的說明。

## 1. Matt Pocock 的 skills（只研究、沒安裝）

**來源**：官方 repo <https://github.com/mattpocock/skills>（commit `b2fb441`，2026-12-07），也是 Claude Code plugin 市集裡的 `mattpocock-skills`。40 個 `SKILL.md` 全部讀過，加上 `README.md`、`SCOPE.md`、各分類的 README。網路上的 fork 不算。

**先講結論**：這套是寫給「一個工程師 + issue tracker + `GLOSSARY.md` + `docs/adr/` + 常開子代理」的工作方式，和這個專案「初學者、一次一個指令帶做、文件放 `docs/`、子代理最多兩個」的帶法差很多。**不建議整包裝**；本 repo 已經凍結，幾個值得裝的比較適合練習專案。

**名詞**：skill 是一份「遇到某種事照這個步驟做」的說明書（`SKILL.md`）。分兩種：**你打 `/名字` 才會用的**（frontmatter 有 `disable-model-invocation: true`）和 **AI 自己覺得適合就會用的**。後者的說明每個對話都會佔一點 context，而且可能在你沒叫的時候改變 AI 的做法（例如帶做時突然丟出一整份除錯計畫），這是裝之前最要注意的。

### 1.1 每個 skill：做什麼、適不適合、和專案規則有沒有衝突

正式的 27 個（`engineering/`、`productivity/`、`misc/`）：

| skill | 誰叫 | 做什麼 | 適合？ | 和專案規則的衝突 |
| --- | --- | --- | --- | --- |
| `tdd` | AI 自己 | 紅綠重構：先約好從哪裡測、一次一小片、列了壞測試的樣子（例如期望值是把程式邏輯再算一次的「套套邏輯測試」） | **適合（練習專案）** | 沒有「在舊程式上確認紅了」這條（本專案要）；用到 seam、vertical slice 等英文術語，要求它用白話解釋 |
| `diagnosing-bugs` | AI 自己 | 六步除錯：先做出一個「在這個 bug 上會紅」的指令 → 縮小 → 列 3～5 個可推翻的假設 → 加 log → 先寫回歸測試再修 → 清理 | **適合（練習專案）**；本 repo 借想法 | 說「除錯」就會自己啟動，會和 `docs/DEBUGGING.md`、一次一個指令的帶法搶；一次列 3～5 個假設；第 3 步說「不要卡在使用者」，和「不確定就問」相反 |
| `writing-for-agents` | AI 自己 | 怎麼寫給 AI 看的文件（AGENTS.md、skill）：指引的措辭決定 AI 什麼時候去讀、單一正本、每一步要有能檢查的完成條件、刪掉 AI 本來就會做的指示 | **適合** | 只是建議，風險低；可能建議把 AGENTS.md 的「不要」清單改寫成正面說法，要不要改由你決定 |
| `retro` | 你叫 | 一次對話結束後，找出 AI 的工作環境哪裡可以改（導覽、自動檢查、規範、工具），最嚴重的先列 | **適合** | 要搭配 `writing-for-agents`；規則「機械的錯用自動檢查、要判斷的才寫成文字」和本文第 3 節同一個想法 |
| `git-guardrails-claude-code` | AI 自己 | 裝一個 hook，擋危險的 git 指令 | **只適合練習專案，而且要改** | 它擋**所有** `git push`，本 repo 的 AI 要推分支、合併 PR（`HANDOFF.md` 第 5 節第 15 條），裝了流程就斷了。細節見 1.3 |
| `code-review` | AI 自己 | 從某個 commit 起的 diff，分「規範」和「規格」兩份審查，各開一個子代理 | 可能（練習專案） | 要先跑 `/setup-matt-pocock-skills` 設 issue tracker；剛好用掉兩個子代理的上限；英文輸出 |
| `pr` | AI 自己 | PR 說明的格式：摘要圖、前後對照的證據、合併風險（能不能退、影響多大） | 可能 | 寫 PR 說明時會自己啟動、套英文格式；「合併風險」那一行值得借 |
| `handoff` | 你叫 | 把對話壓成交接文件（寫在暫存資料夾） | 可能 | 本專案已經有 `docs/HANDOFF.md`；開頭寫日期、「每句話在當時是真的，動手前先確認」值得借 |
| `grill-me`、`grilling` | 你叫／AI 自己 | 一直問你問題，直到計畫的每個分支都有答案 | 可能（練習專案規劃時） | 一輪問一整批問題、每題附建議答案，和「一次一個」的帶法相反 |
| `wizard` | AI 自己 | 產生一支互動式 bash 腳本，帶人一步步設定平台、密鑰 | 不適合 | 只有 bash（你白天是 PowerShell）；會寫 `.env`；沒有「付費先說」 |
| `teach` | 你叫 | 多次對話的教學工作區（`MISSION.md`、HTML 課程、學習紀錄） | 不裝，借想法 | 會在 `docs/LEARNING.md`、`COACHING.md` 旁邊另起一套；HTML 課程等於丟整關給他讀 |
| `wait-what` | 你叫 | 「剛剛那段我看不懂」時叫它，用簡化英文和 `GLOSSARY.md` 重講 | 不裝，借想法 | 英文、`GLOSSARY.md`；中文版的 `/我看不懂` 2026-12-08 決定不做（帶做規則本來就有） |
| `domain-modeling`、`grill-with-docs` | AI 自己／你叫 | 對話中建 `GLOSSARY.md` 和 ADR | 不適合 | 本專案文件放 `docs/`，不用 `GLOSSARY.md`、`docs/adr/` |
| `codebase-design`、`improve-codebase-architecture` | AI 自己／你叫 | 「深模組」的詞彙；掃整個程式找可以重構的地方，出 HTML 報告 | 不適合 | 範例專案凍結；一堆新名詞；後者開子代理 |
| `setup-matt-pocock-skills` | 你叫 | 設 issue tracker、標籤、文件放哪，會改 AGENTS.md | 不適合 | 會在 AGENTS.md 加一段、建 `docs/agents/`；本專案很少用 issue |
| `to-spec`、`to-tickets`、`triage`、`wayfinder` | 你叫 | 對話 → 規格 → 拆成 issue → issue 的狀態流轉；大工程拆成決策 issue | 不適合 | 都要 issue tracker |
| `implement`、`implement-spec` | 你叫 | 照規格做完並自動 commit；後者開一堆子代理平行做 | 不適合 | 自動 commit（只做被要求的事、一個問題一個 commit）；子代理數量 |
| `prototype`、`research` | AI 自己 | 拋棄式原型；開背景子代理查資料寫成檔案 | 不適合 | 原型不寫測試；子代理、會自己加檔案 |
| `ask-matt` | 你叫 | 問「現在該用哪個 skill」 | 不適合 | 整套都裝才有用 |
| `to-questionnaire` | 你叫 | 把要別人決定的事寫成問卷 | 不適合 | 用不到 |
| `setup-pre-commit` | AI 自己 | 裝 Husky + lint-staged，每次 commit 跑格式、型別、測試 | 不適合 | 只管 JS；自己用英文訊息 commit |
| `migrate-to-shoehorn`、`scaffold-exercises` | AI 自己 | 改 TS 測試的 `as`；作者自己課程的工具 | 不適合 | 和本專案無關 |

`in-progress/` 的 9 個（`chief-of-staff`、`claude-handoff`、`loop-me`、`perfect-docs`、`setup-ts-deep-modules`、`software-factory`、`writing-beats`、`writing-fragments`、`writing-shape`）是測試版，作者自己說不放進 plugin（`skills/in-progress/README.md`）：寫文章、大量派子代理、TS 工具，**都不適合**。`deprecated/` 是空的。

### 1.2 建議（2026-12-08 學習者已決定：先不裝，練習專案開始寫功能時裝 `tdd`，見 `HANDOFF.md` 第 2 節）

| 建議 | 裝在哪 | 為什麼 |
| --- | --- | --- |
| `tdd` | 練習專案 | 和「先寫會紅的測試」一致，壞測試清單對初學者有用。補一句「在舊程式上確認紅了」 |
| `diagnosing-bugs` | 練習專案 | 第一步「先做出會紅的指令」就是本專案的規則；壞處是會自己啟動，所以要改成你叫才用 |
| `writing-for-agents` | 兩邊都可以 | 維護 AGENTS.md 和文件時用，執行時不花什麼 |
| `retro` | 兩邊都可以 | 一關或一個功能結束時叫一次，找出「哪條規則該變成自動檢查」 |
| `git-guardrails-claude-code` | **不建議直接裝** | 本 repo 用不了（擋 push）；它的做法已經參考到第 4 節的 hook 裡（見 1.3） |

**怎麼裝**（擇一，不要兩種都用，不然每個 skill 會有兩份，`README.md` 說的）：

- **整包 plugin**：`claude plugin install mattpocock-skills@claude-plugins-official`（會自動更新）。**不建議**：一次裝 27 個，其中 11 個會自己啟動（`code-review`、`codebase-design`、`diagnosing-bugs`、`domain-modeling`、`grilling`、`pr`、`prototype`、`research`、`tdd`、`wizard`、`writing-for-agents`），plugin 沒辦法只選幾個。
- **只裝幾個（建議）**：把需要的資料夾複製到專案的 `.claude/skills/<名字>/`（例：`skills/engineering/tdd/` 整個資料夾，含 `tests.md`、`mocking.md`；`agents/openai.yaml` 是給 Codex 的，可以不要）。好處是每個檔案都看得到、可以改：在 `SKILL.md` 開頭的 frontmatter 加 `disable-model-invocation: true`，它就只在你打 `/tdd` 時才用，不會在帶做時自己跳出來。
- **用 skills.sh 選**：`npx skills@latest add mattpocock/skills --skill=tdd`（`skills/in-progress/README.md` 寫的格式；沒試過一次給好幾個 `--skill`）。它複製的是檔案，之後要自己 `npx skills@latest update`。
- 三種都不用 `/setup-matt-pocock-skills`：上面建議的四個不需要 issue tracker。
- 都是英文寫的；本專案的 `AGENTS.md`「一律繁體中文」會照樣讀進對話，第 4 節的 hook 也會擋英文回覆。

### 1.3 `git-guardrails-claude-code` 的做法（第 4 節 hook 的參考）

- **怎麼掛**：`PreToolUse`、`matcher: "Bash"`，設定在 `.claude/settings.json`，指令是 `"$CLAUDE_PROJECT_DIR"/.claude/hooks/block-dangerous-git.sh`（`skills/misc/git-guardrails-claude-code/SKILL.md`）。
- **怎麼判斷**：從標準輸入讀 hook 的 JSON，用 `jq` 取 `tool_input.command`，對 9 個字串做 `grep -E`：`git push`、`git reset --hard`、`git clean -fd`、`git clean -f`、`git branch -D`、`git checkout \.`、`git restore \.`、`push --force`、`reset --hard`。對到就把原因印到 stderr、`exit 2`（Claude Code 把 exit 2 當成「擋下」，stderr 給 AI 看）。
- **借得到的**：exit 2 + stderr 擋下的做法；用假的 JSON 餵腳本來測（`SKILL.md` 的驗證步驟就是 `echo '{"tool_input":{"command":"git push origin main"}}' | 腳本`）。
- **不借的**：
  - **Windows 跑不了**：bash 加 `jq`，Windows 沒有 `jq` 時取到空字串、什麼都不擋，而且不報錯。第 4 節改用 Node 寫。
  - **整串字串比對會誤擋**：`git commit -m "說明 git push 的用法"`、`echo "reset --hard"` 都會被擋。第 4 節的 hook 把指令拆開，只看真的在跑的 git 指令。
  - **也會漏擋**：`git -C 目錄 push`、兩個空格、`git checkout -- .` 都擋不到。
  - **擋所有 push**：本 repo 不能用。
  - 擋下時只說「使用者不准」，沒說為什麼、該怎麼做；第 4 節的訊息寫了原因和正確做法。
  - 作者在 `SCOPE.md` 說 `misc/` 不再維護。

### 1.4 不裝也值得借的想法

- **除錯**（`diagnosing-bugs`）：完成條件是「說得出一個已經跑過、在這個症狀上會紅的指令」；臨時加的 log 用同一個前綴（例如 `[DEBUG-a4f2]`），清理時 grep 一次就找完；假設要寫成可以推翻的句子（「如果原因是 X，改 Y 之後 bug 就會消失」）；學習者貼的輸出先遮掉密鑰。已補進 `docs/DEBUGGING.md` 開頭的四個做法（PR #145）。
- **測試**（`tdd/tests.md`）：期望值寫死一個已知的值，不要用程式的邏輯再算一次；一次一個測試、一個修正，不要先寫完全部測試。
- **交接**（`handoff`）：交接文件開頭寫日期時間，註明「每句話在當時是真的，動手前先確認」。
- **教學**（`teach`）：學習紀錄只在「有證據他懂了、他說他本來就會、糾正了誤解」時寫；選擇題的答案長度一樣、正確答案的位置要換。
- **反省**（`retro`）：機械的錯做成自動檢查，要判斷的才寫成文字規則；定期刪掉 AI 本來就會照做的指示。本文第 3 節就是照這個分的。
- **本機檢查**（`setup-pre-commit`）：`AGENTS.md` 的「推之前跑」的指令（現在 10 個，含 hook 的測試）已做成 `scripts/check.ps1`／`check.sh`（PR #145），和 CI 跑一樣的東西。

## 2. 社群和官方怎麼用 Claude Code（2026-12-08 讀的）

**讀了哪些**（全文，不是搜尋摘要；新的寫法以官方文件為準）：

| # | 來源 | 類別 | 為什麼選 |
| --- | --- | --- | --- |
| S1 | [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices) | 官方 | 正本。原本的工程部落格〈Claude Code: Best practices for agentic coding〉現在直接轉址到這頁 |
| S2 | [Hooks reference](https://code.claude.com/docs/en/hooks)、[Hooks guide](https://code.claude.com/docs/en/hooks-guide) | 官方 | 第 4 節 hook 的格式依據 |
| S3 | [How Claude remembers your project](https://code.claude.com/docs/en/memory) | 官方 | CLAUDE.md／AGENTS.md 怎麼被讀 |
| S4 | [Skills](https://code.claude.com/docs/en/skills)、[Subagents](https://code.claude.com/docs/en/sub-agents)、[Common workflows](https://code.claude.com/docs/en/common-workflows)、[Settings](https://code.claude.com/docs/en/settings) | 官方 | skill、子代理、plan mode、設定檔在哪 |
| S5 | [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)（2025-09-29） | Anthropic 工程部落格 | context 管理的原理 |
| S6 | HumanLayer〈[Writing a good CLAUDE.md](https://www.humanlayer.dev/blog/writing-a-good-claude-md)〉（2025-11-25） | 社群 | awesome-claude-code 的「從這裡開始」 |
| S7 | Shrivu Shankar〈[How I Use Every Claude Code Feature](https://blog.sshh.io/p/how-i-use-every-claude-code-feature)〉（2025-11-02） | 社群 | Hacker News 上被大量轉貼；hook、context、子代理的實戰 |
| S8 | Armin Ronacher〈[Agentic Coding Recommendations](https://lucumr.pocoo.org/2025/6/12/agentic-coding/)〉（2025-06-12） | 社群 | Hacker News 上被大量轉貼；Python 的坑 |
| S9 | Jesse Vincent〈[Superpowers](https://blog.fsck.com/2025/10/09/superpowers/)〉（2025-10-09） | 社群 | skill + 紅綠 TDD + 子代理審查的完整流程 |
| S10 | [awesome-claude-code](https://github.com/hesreallyhim/awesome-claude-code) README | 社群 | 社群的總索引 |

### 2.1 各主題的建議

**CLAUDE.md／AGENTS.md 怎麼寫**

- 只寫 AI 讀程式找不到的東西：確切的指令、會誤導人的程式、沒寫進 repo 的決定、「已經糾正過兩次的事」（S1）。
- 一個檔案 200 行以內，太長 AI 比較不會照做；只跟某個資料夾有關的規則可以放 `.claude/rules/`，流程放 skill（S1、S3）。
- **不要再堆「IMPORTANT」、全大寫**，會讓 AI 過度套用；**沒有例外的規則放 hook 或 deny 規則**（S1）。這就是本文第 3 節和第 4 節 hook 的依據。
- CLAUDE.md 是當成一則訊息送進對話的，「不保證一定照做」；專案根目錄的 CLAUDE.md **在 `/compact` 之後會重新讀一次**（S3）。所以「壓縮後換英文」不是因為規則不見，是 AI 沒照做，這更需要 hook 檢查。
- `CLAUDE.md` 只寫 `@AGENTS.md` 是官方寫的共用做法，Windows 上比 symlink 穩（S3）。**本專案已經這樣做**。
- `/context` 看哪些東西讀進來了（S1、S3）。
- 社群意見不同的地方：S6 說不要用 `/init`、要給 AI 一張專案地圖；官方說 `/init` 之後大量刪減、不要描述檔案結構。S9 用 `<EXTREMELY_IMPORTANT>` 強調；官方不建議。**以官方為準**。本專案 `AGENTS.md` 的「結構」一段給人看也有用，先不動。

**Hooks**

- 指示分兩種：CLAUDE.md、skill 是 AI 自己決定照不照做；hook、deny 規則一定會執行。「一直加強調 AI 還是會漏的那行，就該變成 hook；反過來也一樣」（S1）。
- 強制的規則要少（「如果有四十條，大多是偏好」）；**要擋檔案讀寫，官方建議優先用權限的 deny 規則**，hook 的 `if` 篩選只是盡力而為（S1、S2）。
- 社群（S7）：品質檢查（測試、lint）在 commit 時擋，不要在 AI 改到一半時擋，會打亂它；只有「永遠不准改」的檔案才在寫入時擋。和官方不衝突。

**Skills**

- 重複的流程做成 `.claude/skills/<名字>/SKILL.md`；平常只有說明在 context 裡，用到才讀全文；會改東西的流程加 `disable-model-invocation: true`（S1、S4）。
- 讀進來的 skill 會一直留在 context；壓縮後每個 skill 只重新附上前 5,000 token，所以要短（S4）。

**子代理**

- 適合：平行的工作、不想讓大量輸出塞滿主對話、獨立審查、限制工具。「把同一件事交給子代理不會更好；換一個沒看過對話的審查者才有幫助」（S1）。
- 子代理不會繼承主對話，但會讀 CLAUDE.md；重要的規則要在交辦時再講一次（S4）。
- 簡單的查找用便宜的模型、要它只回短摘要（S1）。本專案「同時最多兩個、最多 Opus」的規定和這個一致。

**Plan mode 和規格**

- 想先看計畫再動手時用 plan mode（`Shift+Tab`）。模糊的工作：「一直問我，直到你寫得出規格，寫進 SPEC.md」，再開新對話照規格做（S1、S4）。
- 盯著第一分鐘，偏了就按 `Esc`；**糾正兩次還不對就 `/clear`，重寫一個更好的提示**，不要糾正第三次（S1）。
- 本專案已經有對應的做法：`PLAN-FULLSTACK.md` 第 4 節「需求 → 計畫 → 看懂 → 拆任務」。

**TDD**

- 在提示裡就寫「先寫一個會重現 bug 的測試，再修」；要 AI 拿出**證據**（它跑的指令和輸出），只說「測試都過了」沒什麼用（S1）。S9 也是紅綠。
- S8：AI 在 Python 的「魔法」上容易錯，例如 pytest fixture 的注入、async 的 event loop。和 `HANDOFF.md` 第 1 節「準備型程式」那段一樣。

**Context 管理**

- 現在多數模型有 1M token 的視窗、會自動壓縮，用完的情況少；但**不相關的工作之間要 `/clear`**；`/compact` 少用；跨好幾天的工作用 `/rename` 加 `--resume`（S1）。
- context 是有限的「注意力預算」；三個做法：壓縮、把進度寫成筆記檔、子代理只回 1,000～2,000 token 的摘要（S5）。
- S7 不用 `/compact`，改成「把計畫和進度寫進一個 .md → `/clear` → 從檔案接著做」。本專案的 `HANDOFF.md` 第 8 節開場提示就是這個做法。
- 官方的 hook 文件有寫：SessionStart 的 `compact` matcher 可以在壓縮後補回重要的規則（S2）。第 4 節的繁體中文 hook 用這個。

**審查**

- `/code-review` 用一個沒看過對話的子代理看 diff；或定義一個只能讀的審查者（`.claude/agents/reviewer.md`、`tools: Read, Grep, Glob`）；或開第二個對話當審查者。要它「只報影響正確性的問題、不管風格」，因為「被要求找問題的審查者一定會找到東西」（S1）。
- 本專案「請另一個 AI 只看程式獨立審查」（`HANDOFF.md` 第 2 節「2026-12 重新開始」的修法）就是這個做法。

### 2.2 建議採用的（和本專案的對應）

| 做法 | 來源 | 本專案現況 | 建議 |
| --- | --- | --- | --- |
| 沒有例外的規則交給 hook／deny 規則，偏好留在文件 | S1 | 全部寫在文件 | **已做**（第 3 節的 R1～R5，第 4 節） |
| 壓縮後用 SessionStart（`compact`）補回規則 | S2 | 沒有 | **已做**（繁體中文） |
| 回覆完用 Stop hook 檢查 | S1、S2 | 沒有 | **已做**（英文多於中文就要求重寫） |
| `CLAUDE.md` 只寫 `@AGENTS.md` | S3 | 已經這樣 | 維持 |
| AGENTS.md 短、指向其他文件 | S1、S6 | 88 行，指向 HANDOFF 第 6 節文件地圖 | 維持 |
| 先寫會紅的測試、要 AI 拿出指令和輸出當證據 | S1、S9 | 已經是規則（`HANDOFF.md` 第 2 節「2026-12 重新開始」） | 維持 |
| 沒看過對話的獨立審查、只報正確性問題 | S1 | 已經這樣做 | 交辦審查時加一句「不管風格」 |
| 不相關的工作之間開新對話；長工作寫進文件再接 | S1、S5、S7 | `HANDOFF.md` 第 8 節的開場提示 | 維持；一關一個對話 |
| 糾正兩次不對就重開 | S1 | 沒寫 | 學習者可以自己用，不用改文件 |
| skill 只裝幾個、改成你叫才用 | S1、S4 | 沒裝 | 2026-12-08 決定先不裝（1.2） |

**不適合的**：

- 跳過權限確認的「YOLO 模式」（S8）：初學者、自己的電腦，不適合。
- 大量平行的 `claude -p`、很多 worktree、一個任務一個子代理（S9）：超過「同時最多兩個子代理」和額度的規定。
- 一次裝一大堆 plugin、skill：每個都佔 context，初學者還要背一堆指令（S1、S7）。
- 在 AI 改檔案時就跑 lint、測試來擋：會打亂它（S7）；本專案交給 CI。


## 3. 規則分類表

**怎麼讀**：「誰把關」有五種。

- **hook**：Claude Code 的 hook，在 AI 動手前或回覆後由程式自動檢查（第 4 節）。**只管得到 Claude Code**，Cursor、Codex、學習者自己在 VS Code 按的按鈕都管不到。
- **CI**：`.github/workflows/` 已經在檢查，沒過就不能合併（main 有 branch protection）。
- **平台**：GitHub 的 branch protection、`.gitignore` 這類不靠 AI 自覺的設定。
- **AI**：要 AI 讀懂情境自己判斷，機器判斷不了；寫在文件裡，靠 AI 遵守、靠 PR 審查抓。
- **人**：學習者自己做或自己決定的事。

下面表格的「出處」寫章節和條號，不寫行號：行號一改文件就跑掉（2026-12-08 改，原本的行號在 PR #144 合併時就已經對不上）。

挑 hook 的標準（三個都要）：**一定要遵守**（違反會造成難救的後果，或學習者明確抓過）、**能機械判斷**（看指令或檔名就知道，不用懂語意）、**很少誤擋**（誤擋會卡住之後每一個對話）。

### 3.1 會被 AI 做錯、而且做錯很難救的（hook 候選）

| # | 規則 | 出處 | 誰把關 | 為什麼這樣分 |
| --- | --- | --- | --- | --- |
| R1 | 和學習者對話一律用繁體中文（程式碼、指令、錯誤訊息、檔名照原文） | `AGENTS.md`「慣例」（繁體中文那條）、`HANDOFF.md` 第 1 節「語言」 | **hook ✅**（`zh-reminder.mjs`、`zh-stop-check.mjs`）+ AI | 對話被壓縮之後 AI 換成英文回、被學習者抓到過（`AGENTS.md`「慣例」繁體中文那條的括號）。壓縮後 AI 只剩摘要，規則可能不在眼前，所以要在每次送出訊息、壓縮或接續之後再注入一次；回覆完能用「扣掉程式碼、網址、路徑後，中文字和英文字的比例」判斷，夾英文術語不會誤擋 |
| R2 | 不改 `backend/migrations/versions/` 裡已存在的檔案（新增遷移可以） | `AGENTS.md`「慣例」（`models.py` 那條）、「不要碰」 | **hook ✅**（`guard-files.mjs`） | 已經跑過的遷移被改了，正式資料庫不會重跑，各環境的資料表從此不一樣；CI 的 `alembic check` 只比對「最後的結構」，抓不到「改了舊檔」。看檔名就能判斷：那個資料夾、檔案已經存在、動作是寫入 |
| R3 | 不碰 `.env`、任何含密鑰的東西；`.env` 永遠不進 git | `AGENTS.md`「慣例」（`.env` 那條）、「不要碰」 | `.gitignore`（平台）+ **hook ✅**（`guard-files.mjs`、`guard-shell.mjs`） | `.gitignore` 擋得住 `git add .`，擋不住 `git add -f`；而且 AI **讀**了 `.env`，密鑰就送進對話、到了外部服務，收不回來。檔名是 `.env` 或 `*.env`（`.env.example` 不算）就能判斷 |
| R4 | git 不用 `--no-verify`、不做空 commit 繞過檢查 | `AGENTS.md`「AI 在練習專案裡的規則」第 2 條 | **hook ✅**（`guard-shell.mjs`） | 看指令就能判斷（`--no-verify`、`git commit -n`、`--allow-empty`），正常工作用不到，幾乎不會誤擋。本 repo 現在沒有 git hook，`--no-verify` 目前繞不過什麼；但規則是寫給「搬去別的專案」的模板用的，練習專案加了 pre-commit 就有用 |
| R5 | main 一律走 PR，不 force push main | `HANDOFF.md` 第 5 節第 6 條 | GitHub branch protection（平台）+ **hook ✅**（`guard-shell.mjs`） | 伺服器端已經擋，hook 是在本機先擋、給一句中文說明，免得 AI 被拒之後想別的辦法繞。看指令就能判斷（`git push` 帶 `--force`／`-f`／`+main`，目標是 main） |

### 3.2 CI 或平台已經在檢查的

| # | 規則 | 出處 | 誰把關 | 為什麼這樣分 |
| --- | --- | --- | --- | --- |
| R6 | 改了 `models.py` 一定要產生遷移 | `AGENTS.md`「慣例」（`models.py` 那條） | CI：`alembic check`（`.github/workflows/ci.yml` backend job 的「遷移檢查」） | CI 比對 models 和遷移，對不上就紅，不用 hook |
| R7 | 改 `pyproject.toml` 要 commit `uv.lock`；改 `package.json` 要 commit `package-lock.json` | `AGENTS.md`「慣例」（`pyproject.toml` 那條） | CI：`uv sync --locked`（`ci.yml` backend job 的「安裝套件」）、`npm ci`（frontend job 的「安裝套件」） | 鎖檔對不上時這兩個指令會失敗 |
| R8 | 推之前跑 ruff format／check、pyright、pytest、prettier、eslint、typecheck、vitest、build、hook 的測試（`node --test`） | `AGENTS.md`「慣例」（推之前本機跑那條） | CI 跑同一套（`ci.yml` 的 backend、frontend、hooks 三個 job） | 本機先跑是省一輪 CI 的時間；漏跑 CI 會紅，不會壞掉 main |
| R9 | 型別、格式、lint、測試、CI 全綠才合併 | `AGENTS.md`「慣例」（專業水準那條）、`HANDOFF.md` 第 5 節第 10 條 | CI + branch protection | 合併鍵在 CI 紅的時候按不下去 |
| R10 | 每個 workflow 寫 `permissions:`；action 用 commit SHA 釘 | `.github/workflows/ci.yml` 開頭 `permissions:` 的註解 | CI：`backend/tests/test_repo_config.py` | 已經是測試 |
| R11 | `infra.yml` 的 `paths` 要含前端程式 | `docs/PLAN-INFRA.md` 第 2 節 | CI：`test_repo_config.py` 的 `test_infra_只改前端程式的PR也要跑e2e` | 已經是測試；「基礎設施 job 不放 `ci.yml`」本身是 AI 判斷 |
| R12 | `.env` 不進 git | `AGENTS.md`「慣例」（`.env` 那條） | `.gitignore` | 見 R3 |

### 3.3 要 AI 判斷的（寫在文件裡，靠 PR 審查抓）

| # | 規則 | 出處 | 為什麼不做成 hook |
| --- | --- | --- | --- |
| R13 | 只做被要求的事，做完列「我注意到但你沒要求、所以我沒做」 | `AGENTS.md`「AI 在練習專案裡的規則」第 1 條、`HANDOFF.md` 第 4 節第 4 條 | 「被要求」是語意，機器不知道學習者要了什麼 |
| R14 | 不為了讓測試過而改測試、跳過測試 | `AGENTS.md`「AI 在練習專案裡的規則」第 2 條 | 規格改了就該改測試（批次 4 有，PR 說明寫清楚），機器分不出「改規格」和「作弊」 |
| R15 | 不確定就先問；已經定了的事不要再問 | `AGENTS.md`「AI 在練習專案裡的規則」第 3 條、`HANDOFF.md` 第 4 節第 6 條 | 語意 |
| R16 | 修 bug 先講根本原因再改 | `AGENTS.md`「AI 在練習專案裡的規則」第 4 條、`HANDOFF.md` 第 4 節第 5 條 | 語意 |
| R17 | 一關（一個問題）一個 commit | `AGENTS.md`「慣例」（一關一個 commit 那條） | 「一個問題」是語意 |
| R18 | commit 訊息中文、開頭標類別（`關卡 N：`、`docs：`、`修正：`） | `AGENTS.md`「慣例」（一關一個 commit 那條） | 能機械判斷，但：訊息的寫法很多（`-m`、heredoc、`-F` 檔案），解析容易誤擋；學習者自己用 VS Code 按鈕 commit，hook 管不到；寫錯了 PR 上看得到、改得回來。不值得冒誤擋的風險 |
| R19 | 程式註解中文、說「為什麼」、新東西標 `【關卡 N】` | `AGENTS.md`「慣例」（註解那條） | 「說為什麼」是語意 |
| R20 | 不用 `create_all` | `AGENTS.md`「慣例」（`models.py` 那條） | `main.py` 的註解和測試環境合法地提到它（`backend/main.py` 關卡 5 拿掉 `create_all` 的那段說明、`/api/health` 查遷移版本那段），用字串擋會誤擋 |
| R21 | 不改寫 `docs/LEARNING.md` 已完成關卡（可以加註記） | `AGENTS.md`「不要碰」、`HANDOFF.md` 第 6 節（`LEARNING.md` 那列） | 「加註記」允許、「改寫」不允許，看 diff 才分得出來 |
| R22 | 會碰到付費門檻的事，動手前先說 | `AGENTS.md`「慣例」（付費門檻那條）、`HANDOFF.md` 第 5 節第 11 條 | 語意 |
| R23 | 前端只打自己網域的 `/api`，不設 `VITE_API_URL` | `AGENTS.md`「結構」最後一段、`HANDOFF.md` 第 7 節（`VITE_API_URL` 那條） | 程式審查的事 |
| R24 | 每個修正先寫會紅的測試，在舊程式上確認紅了才修 | `HANDOFF.md` 第 2 節「2026-12 重新開始」 | 順序只能從 PR 說明和 commit 看 |
| R25 | 修完請另一個 AI 只看程式獨立審查 | `HANDOFF.md` 第 2 節「2026-12 重新開始」 | 流程 |
| R26 | 本 repo 的 PR，CI 全綠由 AI 合併（merge commit）；訂閱通知不輪詢 | `HANDOFF.md` 第 5 節第 15 條 | 流程 |
| R27 | 開 PR 前先 `git fetch origin main`，有新的先合進來 | `COACHING.md` 第 1 節「規則」（開 PR 前 fetch 那條） | 可以做，但「什麼時候算要開 PR」機器不知道 |
| R28 | 改了程式檔（連註解）之後，grep 文件裡引用那個檔案的行數 | `COACHING.md` 第 1 節「規則」（改了程式檔 grep 那條） | 要判斷行號有沒有跑掉，是語意 |
| R29 | 文件地圖只有一份（`HANDOFF.md` 第 6 節） | `AGENTS.md`「這個專案是什麼」 | 語意 |
| R30 | 範例專案凍結，不加業務功能 | `HANDOFF.md` 第 2 節（範例專案已凍結那條） | 語意 |
| R31 | 新端點照檢查表 | `docs/API.md` 第 8 節 | 審查清單 |
| R32 | Dependabot 的 PR 被取代時，PR 說明寫「合併後請關掉 #N」 | `docs/RUNBOOK.md` 第 7 節 | 流程 |

### 3.4 帶人的規則（只有 AI 判斷得了）

| # | 規則 | 出處 |
| --- | --- | --- |
| R33 | 帶著做：一次一個指令，他貼輸出，從輸出講；不要丟整關給他讀 | `HANDOFF.md` 第 1 節「學習模式」、第 4 節第 1 條，`COACHING.md` 第 1 節「一步的固定格式」 |
| R34 | 預期值用數字或字串，不描述畫面長相 | `COACHING.md` 第 1 節「一步的固定格式」第 1 條 |
| R35 | 先名詞、再在哪看、最後邏輯；不要自創名詞 | `COACHING.md` 第 1 節「規則」（先名詞、名詞先定義那兩條），`HANDOFF.md` 第 1 節「背景」 |
| R36 | 收尾三段；他說「下一關」才開下一關 | `COACHING.md` 第 1 節「規則」（收尾三段那條） |
| R37 | 驗收是他的事，不替他說「過了」 | `HANDOFF.md` 第 4 節第 3 條、`COACHING.md` 第 1 節「規則」（驗收那條） |
| R38 | PowerShell 指令列打中文會變 `?`，預期值用英文片段 | `COACHING.md` 第 1 節「規則」（PowerShell 那條） |
| R39 | 練習專案（2026-12 起的新專案，學法 C：核心他自己寫、AI 當家教）：commit、push、合併他自己做；commit 訊息只給純文字、單獨一個框 | `HANDOFF.md` 第 2 節「2026-12 重新開始」、第 4 節第 9 條、第 5 節第 14、15 條 |
| R40 | 不要叫他去看你自己看得到的東西 | `HANDOFF.md` 第 5 節第 14 條 |
| R41 | 只用免費方案，不買網域 | `HANDOFF.md` 第 5 節第 2 條 |

這一類沒有一條能做成 hook：都要看對話的內容和學習者的狀態。R1（繁體中文）是唯一能從回覆的文字直接判斷的帶人規則。

## 4. Claude Code hook（`.claude/`）

hook 是 Claude Code 在固定時間點自動執行的小程式：學習者送出訊息時、AI 要用工具之前、AI 回覆完之後。
它不靠 AI 自覺，所以拿來守第 3 節裡「一定要遵守、能機械判斷、很少誤擋」的規則。格式照官方文件 <https://code.claude.com/docs/en/hooks>（2026-12-08 讀的）。

### 4.1 有哪些

| 腳本 | 什麼時候跑（事件／matcher） | 做什麼 | 規則 |
| --- | --- | --- | --- |
| `zh-reminder.mjs` | `UserPromptSubmit`（每次送出訊息）；`SessionStart` 的 `compact`、`resume`（壓縮、接續之後） | 在對話裡加一句「學習者讀繁體中文」 | R1 |
| `zh-stop-check.mjs` | `Stop`（每次回覆完） | 扣掉程式碼區塊、行內程式碼、網址、路徑、引用、有數字的詞之後，只算「英文句子」（連續 3 個以上、用空白隔開的英文單字；「ruff check、pyright、pytest」這種頓號隔開的術語清單不算），英文單字至少 8 個、而且中文字不到英文單字的一半，就擋下來要它用繁體中文重寫。`stop_hook_active` 是 true（已經是被擋之後的重寫）就放行，不會無限迴圈 | R1 |
| `guard-files.mjs` | `PreToolUse`：`Read`、`Edit`、`Write`、`NotebookEdit`、`Grep` | `.env`、`*.env`（`.env.example` 不算）讀寫都擋，`Grep` 的 `glob` 指名 `.env` 也擋；`backend/migrations/versions/*.py` 已經在 `main` 或 `origin/main` 上的擋改寫（分支上剛產生的可以改） | R2、R3 |
| `guard-shell.mjs` | `PreToolUse`：`Bash`、`PowerShell` | 擋 `--no-verify`、`git commit -n`、`git -c core.hooksPath=…`、`--allow-empty`；擋 force push（含 `--mirror`）或刪除 `main`／`master`（自己的分支可以）；擋參數裡有 `.env` 檔（含 `*.env`、`.env*`）、或 `python -c`、`node -e` 的程式碼裡有 `'.env'` 的指令。`bash -c`／`-lc`、`eval`、`cmd /c`、`$(…)` 裡的指令也會拆開看 | R3、R4、R5 |

設計上的幾個決定：

- **用 Node 寫、用 `node` 直接執行**（`"command": "node"`、`"args": [腳本]`），不經過 shell：Windows、Mac、雲端 Linux 都一樣。bash + `jq` 在 Windows 沒有 `jq` 時會什麼都不擋也不報錯（1.3）。
- **指令照 shell 的規則拆開再看**，不比對整串字：引號裡是同一個參數、heredoc 的內容（commit 訊息）不看，所以 commit 訊息裡寫「不用 --no-verify」不會被擋；`git -C 目錄 push -f`、`bash -c "…"`、`$(…)` 也看得到。
- **擋下時給理由和正確做法**（中文），Claude 才知道改用什麼，不會想別的辦法繞。
- **hook 自己出錯（輸入壞掉、沒裝 git）就放行**：寧可漏擋一次，也不要卡住所有工作；規則的正本還在 `AGENTS.md`。
- `.env` 原本打算用權限的 deny 規則（官方建議）擋檔案工具，最後統一用 hook：同一份程式能測試，也蓋得到 `Grep`、`NotebookEdit` 和指令。
- 中文的門檻用現有文件校準過：`docs/` 等 14 份中文文件全部放行（達到判斷門檻的章節裡，中文字／英文單字最低 4.44 倍，門檻是 0.5 倍）；官方的英文文件 469 段全部擋下。
- **獨立審查（PR #144）抓到、已修**：commit 訊息用「- 」開頭的條列被誤當成 `-n`；`Grep` 帶 `glob` 會讀到 `.env`；專案路徑經過 symlink 時 hook 全部不做事；中文回覆列一串工具名被誤擋；幾種漏擋的寫法。每個都先有會紅的測試。

### 4.2 對學習者的影響

- **AI 回了英文**：你會先看到那則英文回覆，接著 AI 自己用繁體中文重寫一次（Stop hook 是在回覆完之後才檢查，擋不住已經印出來的那則）。
- **每次送出訊息**，對話裡多一句提醒（看不到，大約幾十個 token）。
- **AI 被擋下時**，它會收到中文理由，改用正確做法；你不用做什麼。如果你真的要它做被擋的事（例如你自己決定要 force push main），要自己在終端機做，hook 只擋 AI。
- **你自己的操作完全不受影響**：VS Code 的 commit、Sync 按鈕、你在終端機打的指令，都不經過 Claude Code 的 hook。
- 第一次在一台電腦用 Claude Code 打開這個 repo，會跳「信任這個資料夾」的確認；按信任之後 hook 才會跑（官方的安全設計）。雲端 session 會直接讀。
- 需要電腦上有 Node（`scripts/setup.ps1`、`setup.sh` 本來就會裝，前端要用）。

### 4.3 管不到的

- **Cursor、Codex 等其他工具**：hook 是 Claude Code 的功能。規則的正本是 `AGENTS.md`。
- **練習專案**（2026-12 起的新專案）：2026-12-22 決定不搬 `.claude/`（取代 2026-12-08 的「一起搬」）：登入那段是學習者自己寫，沒有 AI 要管；功能階段開始前再決定（`COURSE.md` 第 4 節）。要搬時照 `CHAIN.md` 附錄 A 的 `.claude/` 那列。第 1 節的 skill 也一樣是各 repo 自己裝。
- **用指令改遷移檔**（`sed -i`、`rm`、`git checkout`）：`guard-files.mjs` 只看檔案工具；指令能寫檔案的方式太多，硬擋會誤擋，靠文件和 PR 審查。
- **子代理的回覆**：Stop 只檢查主對話；子代理的報告是給主對話看的，不是給學習者看的。
- **不是 force 的 `git push origin main`**：GitHub 的 branch protection 會擋，不重複做。
- `Grep` 帶 `glob: "*"` 這種什麼都配的寫法，會讀到被 `.gitignore` 的 `.env`，hook 判斷不了（不能為了它擋所有帶 glob 的搜尋）。
- 指令裡**找**「.env」這幾個字（例如 `grep "\.env" docs`）會被當成碰到 `.env` 而擋下：理由裡會說改用 Grep 工具、不要帶 glob。這是刻意的取捨：`grep JWT backend/.env` 這種真的會讀到密鑰的指令長得一樣。

### 4.4 怎麼測、怎麼暫時關

- 測試（repo 根目錄）：`node --test ".claude/hooks/tests/*.test.mjs"`。每個 hook 都用假的輸入 JSON 測「該擋的擋、不該擋的放行」，CI 的 `hooks` job 在 Linux、Windows、macOS 各跑一次。
- 在 Claude Code 裡打 `/hooks` 看現在掛了哪些。
- 自己手動試一個：`echo '{"tool_name":"Bash","tool_input":{"command":"git push -f origin main"}}' | node .claude/hooks/guard-shell.mjs`（Windows PowerShell 把 `echo` 換成 `'...' |`）。
- 暫時全部關掉：在 `.claude/settings.local.json`（不進 git）寫 `{"disableAllHooks": true}`，或啟動時加 `--settings '{"disableAllHooks": true}'`。官方沒有只關一個的開關。**關掉之前先想一下是不是誤擋**：誤擋就是 bug，照 `AGENTS.md`「修 bug 先寫會紅的測試」修。

### 4.5 要加新的 hook

1. 先在第 3 節的表確認它符合三個標準（一定要遵守、能機械判斷、很少誤擋）。偏好、要看語意的，留在文件。
2. 先寫測試：該擋的、**不該擋的**（後者要更多，用真的會出現的指令或回覆）。
3. 腳本放 `.claude/hooks/`，掛在 `.claude/settings.json`（`settings.test.mjs` 會檢查每支腳本都有掛、都有測試）；更新本節和第 3 節的「誰把關」。

