// 【工具】專案路徑經過連結（symlink、Windows 的 junction、macOS 的 /tmp）時，hook 也要照常運作。
// 獨立審查抓到：判斷「這支檔案是不是被直接執行」時沒有解開連結，結果每支 hook 都安靜地什麼都不做，
// 守門員和中文提醒全部失效，而且沒有任何錯誤訊息。
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { HOOKS_DIR, denied, runHook } from "./helpers.mjs";

let tmp;
let linked;
before(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "hooks-link-"));
  linked = path.join(tmp, "hooks");
  // Windows 建 symlink 要管理員權限，junction 不用；其他系統 type 會被忽略
  fs.symlinkSync(HOOKS_DIR, linked, "junction");
});
after(() => fs.rmSync(tmp, { recursive: true, force: true }));

test("經過連結執行：每支 hook 都照常輸出", () => {
  const shell = runHook("guard-shell.mjs", { tool_name: "Bash", tool_input: { command: "cat .env" } }, { dir: linked });
  assert.ok(denied(shell), shell.stdout + shell.stderr);
  const files = runHook("guard-files.mjs", { tool_name: "Read", tool_input: { file_path: "/x/.env" } }, { dir: linked });
  assert.ok(denied(files));
  const remind = runHook("zh-reminder.mjs", { hook_event_name: "UserPromptSubmit" }, { dir: linked });
  assert.match(remind.stdout, /繁體中文/);
  const stop = runHook(
    "zh-stop-check.mjs",
    { last_assistant_message: "I have finished the task and pushed the branch to the remote repository." },
    { dir: linked },
  );
  assert.equal(stop.json?.decision, "block");
});
