// 【工具】繁體中文 hook 的測試（zh-reminder.mjs、zh-stop-check.mjs）。
// 誤擋比漏擋糟：Stop hook 擋錯，之後每一個對話都會被要求「用中文重寫」已經是中文的回覆。
// 所以「中文夾英文術語、指令、錯誤訊息」的例子要多，而且要放真的會出現的回覆。
import assert from "node:assert/strict";
import { test } from "node:test";
import { analyze } from "../zh-stop-check.mjs";
import { REMINDER } from "../zh-reminder.mjs";
import { runHook } from "./helpers.mjs";

const stop = (message, extra = {}) =>
  runHook("zh-stop-check.mjs", {
    hook_event_name: "Stop",
    stop_hook_active: false,
    last_assistant_message: message,
    ...extra,
  });
const blocked = (r) => r.json?.decision === "block";

test("提醒：UserPromptSubmit 和 SessionStart 都印出繁體中文的提醒，結束碼 0", () => {
  for (const input of [
    { hook_event_name: "UserPromptSubmit", prompt: "繼續" },
    { hook_event_name: "SessionStart", source: "compact" },
    { hook_event_name: "SessionStart", source: "resume" },
  ]) {
    const r = runHook("zh-reminder.mjs", input);
    assert.equal(r.status, 0);
    assert.equal(r.stdout.trim(), REMINDER);
    assert.match(r.stdout, /繁體中文/);
  }
});

test("提醒：輸入壞掉也照樣印、不報錯", () => {
  const r = runHook("zh-reminder.mjs", null, { rawInput: "不是 JSON" });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /繁體中文/);
});

const ENGLISH_REPLIES = [
  "I've finished the research phase. The Matt Pocock skills repo has 40 skills; I recommend installing tdd and diagnosing-bugs in the practice repo.",
  "Done. I pushed the branch and opened the pull request. CI is running now, and I'll merge it once everything is green.",
  // 英文回覆裡引用一點中文（commit 標題），仍然是英文回覆
  "I committed the change with the message 工具：繁體中文 hook. All tests pass locally and the CI workflow should pick it up within a minute or two.",
  // 夾了程式碼，扣掉之後還是英文
  "Here is the fix:\n\n```python\ndef f():\n    return 1\n```\n\nThe function now returns early when the token is missing, which matches the behaviour described in the issue.",
];

const CHINESE_REPLIES = [
  "第一段做完了。分支 `claude/ai-workflow-rules` 上有兩個 commit，已經 push，還沒開 PR。",
  // 夾很多英文術語、UI 名稱
  "到 Render → Settings → Build & Deploy，把 Auto-Deploy 改成 After CI Checks Pass。改完開 https://jwt-auth-demo-backend.onrender.com/api/health，看 version 是不是 main 最新的 commit。",
  // 錯誤訊息照原文，放在引用裡
  "這個錯誤是 CORS 擋下來的：\n\n> Access to XMLHttpRequest at 'http://localhost:8000/api/me' from origin 'http://localhost:5173' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.\n\n原因是前端直接打了後端的網址，沒有走 Vite 的代理。",
  // 指令和輸出都在程式碼區塊裡
  "跑這個：\n\n```powershell\ncd backend\nuv run pytest -q\n```\n\n預期看到 `150 passed`。看最後一行。",
  // 表格裡很多英文名稱
  "| skill | 適合？ |\n| --- | --- |\n| tdd | 適合（練習專案） |\n| diagnosing-bugs | 適合（練習專案） |\n| writing-for-agents | 適合 |\n| retro | 適合 |\n| git-guardrails-claude-code | 不建議直接裝 |",
  // 很短的英文（低於門檻，不判斷）
  "OK.",
  "好，等 CI 跑完 Lint、Type check、Test 再合併。",
  // 一串用頓號隔開、沒加反引號的工具名（AGENTS.md 推之前的檢查清單）：是術語清單，不是英文句子
  "全部通過：ruff check、ruff format、pyright、pytest、eslint、prettier、vitest、tsc、build。",
  "CI 三個 job：backend、frontend、hooks（ubuntu-latest、windows-latest、macos-latest）都是 success。",
];

for (const [i, msg] of ENGLISH_REPLIES.entries()) {
  test(`Stop：英文回覆要擋 #${i + 1}`, () => {
    const r = stop(msg);
    assert.equal(r.status, 0);
    assert.ok(blocked(r), JSON.stringify(analyze(msg)));
    assert.match(r.json.reason, /繁體中文/);
  });
}

for (const [i, msg] of CHINESE_REPLIES.entries()) {
  test(`Stop：中文（夾英文術語）不能擋 #${i + 1}`, () => {
    const r = stop(msg);
    assert.equal(r.status, 0);
    assert.equal(r.stdout, "", JSON.stringify(analyze(msg)));
  });
}

test("Stop：stop_hook_active 是 true 時不再擋（避免無限迴圈）", () => {
  const r = stop(ENGLISH_REPLIES[0], { stop_hook_active: true });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
});

test("Stop：沒有 last_assistant_message、空字串、壞掉的輸入都放行", () => {
  for (const extra of [{ last_assistant_message: undefined }, { last_assistant_message: "" }]) {
    assert.equal(stop(undefined, extra).stdout, "");
  }
  const r = runHook("zh-stop-check.mjs", null, { rawInput: "{壞掉" });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
});

test("Stop：程式碼、網址、路徑、commit SHA 不算英文", () => {
  const r = analyze(
    "改了 `backend/routes/auth.py` 和 frontend/src/api/client.ts，commit 是 e6a098e，" +
      "說明在 https://code.claude.com/docs/en/hooks#stop-input。\n\n```\nTraceback (most recent call last):\n  File x\n```",
  );
  // 剩下的英文只有「commit」這一個詞，不成句子（連續三個字以上才算），不算
  assert.equal(r.latinWords, 0);
  assert.equal(r.block, false);
});
