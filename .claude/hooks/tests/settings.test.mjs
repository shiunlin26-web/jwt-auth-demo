// 【工具】.claude/settings.json 的測試：每個 hook 都掛對事件、指到存在的腳本，CI 也真的有跑這些測試。
// 設定寫錯不會有任何東西變紅，只會在某天「該擋的沒擋」時才發現（和 backend/tests/test_repo_config.py 同一個想法）。
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { HOOKS_DIR } from "./helpers.mjs";

const ROOT = path.resolve(HOOKS_DIR, "..", "..");
const settings = JSON.parse(fs.readFileSync(path.join(ROOT, ".claude", "settings.json"), "utf8"));

/** 某個事件下所有 hook，附上它的 matcher。 */
const hooksOf = (event) =>
  (settings.hooks?.[event] ?? []).flatMap((group) => (group.hooks ?? []).map((h) => ({ ...h, matcher: group.matcher })));

const scriptOf = (h) => path.basename(h.args?.[0] ?? "");

test("每個 hook 都用 node 直接執行 .claude/hooks/ 裡存在的腳本（Windows 不經過 shell 也跑得動）", () => {
  const all = Object.keys(settings.hooks).flatMap(hooksOf);
  assert.ok(all.length > 0);
  for (const h of all) {
    assert.equal(h.type, "command");
    // 官方文件：exec form 在 Windows 要指到真的執行檔，node.exe 是；.cmd、.bat 不行
    assert.equal(h.command, "node");
    assert.equal(h.args.length, 1);
    assert.match(h.args[0], /^\$\{CLAUDE_PROJECT_DIR\}\/\.claude\/hooks\/[\w-]+\.mjs$/);
    assert.ok(fs.existsSync(path.join(HOOKS_DIR, scriptOf(h))), h.args[0]);
  }
});

test("繁體中文：每次送出訊息、壓縮與接續之後提醒，回覆完檢查", () => {
  assert.ok(hooksOf("UserPromptSubmit").some((h) => scriptOf(h) === "zh-reminder.mjs"));
  const start = hooksOf("SessionStart").find((h) => scriptOf(h) === "zh-reminder.mjs");
  assert.ok(start);
  assert.deepEqual(start.matcher.split("|").sort(), ["compact", "resume"]);
  assert.ok(hooksOf("Stop").some((h) => scriptOf(h) === "zh-stop-check.mjs"));
});

test("PreToolUse：指令同時掛 Bash 和 PowerShell，檔案工具掛齊", () => {
  const pre = hooksOf("PreToolUse");
  const shell = pre.find((h) => scriptOf(h) === "guard-shell.mjs");
  assert.deepEqual(shell.matcher.split("|").sort(), ["Bash", "PowerShell"]);
  const files = pre.find((h) => scriptOf(h) === "guard-files.mjs");
  assert.deepEqual(files.matcher.split("|").sort(), ["Edit", "Grep", "NotebookEdit", "Read", "Write"]);
});

test("每支 hook 腳本都有掛上去，也都有測試檔", () => {
  const scripts = fs.readdirSync(HOOKS_DIR).filter((f) => f.endsWith(".mjs") && f !== "lib.mjs");
  const used = new Set(Object.keys(settings.hooks).flatMap(hooksOf).map(scriptOf));
  for (const s of scripts) assert.ok(used.has(s), `${s} 沒有掛在 settings.json`);
  const tests = fs.readdirSync(path.join(HOOKS_DIR, "tests")).join(" ");
  for (const [script, testFile] of [
    ["guard-files.mjs", "guard-files.test.mjs"],
    ["guard-shell.mjs", "guard-shell.test.mjs"],
    ["zh-reminder.mjs", "zh.test.mjs"],
    ["zh-stop-check.mjs", "zh.test.mjs"],
  ]) {
    assert.ok(scripts.includes(script), script);
    assert.ok(tests.includes(testFile), testFile);
  }
});

test("CI 在 Linux、Windows、macOS 都跑這些測試", () => {
  const ci = fs.readFileSync(path.join(ROOT, ".github", "workflows", "ci.yml"), "utf8");
  assert.ok(ci.includes('node --test ".claude/hooks/tests/*.test.mjs"'));
  assert.match(ci, /os: \[ubuntu-latest, windows-latest, macos-latest\]/);
});
