// 【工具】guard-files.mjs 的測試：.env 讀寫都擋、已經在 main 上的遷移檔擋改寫、新的遷移檔和其他檔案放行。
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { HOOKS_DIR, denied, runHook } from "./helpers.mjs";

const run = (tool, toolInput, cwd) =>
  runHook("guard-files.mjs", { hook_event_name: "PreToolUse", tool_name: tool, tool_input: toolInput, cwd });

// 暫時的 repo：main 上有 0001（已合併），工作目錄另有 0002（剛產生、還沒 commit）
let repo;
let versions;
const gitIn = (dir, ...args) =>
  execFileSync("git", ["-c", "user.email=t@test.com", "-c", "user.name=t", ...args], { cwd: dir, stdio: "ignore" });

before(() => {
  repo = fs.mkdtempSync(path.join(os.tmpdir(), "guard-files-"));
  versions = path.join(repo, "backend", "migrations", "versions");
  fs.mkdirSync(versions, { recursive: true });
  gitIn(repo, "init", "-q", "-b", "main");
  fs.writeFileSync(path.join(versions, "0001_merged.py"), "# 已合併\n");
  gitIn(repo, "add", ".");
  gitIn(repo, "commit", "-q", "-m", "0001");
  gitIn(repo, "checkout", "-q", "-b", "feature");
  fs.writeFileSync(path.join(versions, "0002_new.py"), "# 這個分支剛產生\n");
});

after(() => fs.rmSync(repo, { recursive: true, force: true }));

test(".env：Read、Edit、Write、Grep 都擋（含 Windows 路徑和 jwt.env）", () => {
  const cases = [
    ["Read", { file_path: "/home/user/proj/backend/.env" }],
    ["Edit", { file_path: "/home/user/proj/backend/.env", old_string: "a", new_string: "b" }],
    ["Write", { file_path: "/home/user/proj/.env", content: "X=1" }],
    ["Read", { file_path: "C:\\Users\\sandbox\\Desktop\\jwt-auth-demo\\backend\\.env" }],
    ["Read", { file_path: "D:\\jwt.env" }],
    ["Grep", { pattern: "SECRET", path: "backend/.env" }],
  ];
  for (const [tool, input] of cases) {
    const r = run(tool, input, "/home/user/proj");
    assert.equal(r.status, 0);
    assert.ok(denied(r), `${tool} ${JSON.stringify(input)}`);
    assert.match(r.json.hookSpecificOutput.permissionDecisionReason, /\.env\.example/);
  }
});

test(".env：範本和名字像的檔案放行", () => {
  for (const file of [
    "/home/user/proj/backend/.env.example",
    "/home/user/proj/backend/config.py",
    "/home/user/proj/frontend/src/vite-env.d.ts",
    "/home/user/proj/.envrc",
    "/home/user/proj/docs/environment.md",
  ]) {
    assert.ok(!denied(run("Read", { file_path: file }, "/home/user/proj")), file);
  }
  // Grep 整個資料夾、沒帶 glob 沒問題（ripgrep 本來就跳過 .gitignore 的檔案）
  assert.ok(!denied(run("Grep", { pattern: "JWT_SECRET", path: "/home/user/proj/backend" })));
  assert.ok(!denied(run("Grep", { pattern: "x", path: "/home/user/proj", glob: "*.{ts,tsx}" })));
  assert.ok(!denied(run("Grep", { pattern: "x", glob: "**/.env.example" })));
});

test(".env：Grep 的 glob 指名 .env 就擋（帶了 glob，ripgrep 會讀被 .gitignore 的檔案）", () => {
  for (const glob of [".env", "*.env", "**/.env", "backend/.env", "{.env,*.py}", "*.{env,py}"]) {
    const r = run("Grep", { pattern: "SECRET", path: "/home/user/proj/backend", glob });
    assert.ok(denied(r), glob);
  }
});

test("遷移：main 上已經有的遷移檔，Edit、Write、NotebookEdit 都擋", () => {
  const file = path.join(versions, "0001_merged.py");
  for (const [tool, input] of [
    ["Edit", { file_path: file, old_string: "a", new_string: "b" }],
    ["Write", { file_path: file, content: "x" }],
    ["NotebookEdit", { notebook_path: file, new_source: "x" }],
  ]) {
    const r = run(tool, input, repo);
    assert.ok(denied(r), tool);
    assert.match(r.json.hookSpecificOutput.permissionDecisionReason, /0001_merged\.py.*新的遷移/s);
  }
});

test("遷移：Read 可以；這個分支剛產生、還沒進 main 的遷移檔可以改；新建檔案可以", () => {
  assert.ok(!denied(run("Read", { file_path: path.join(versions, "0001_merged.py") }, repo)));
  assert.ok(!denied(run("Edit", { file_path: path.join(versions, "0002_new.py"), old_string: "a", new_string: "b" }, repo)));
  assert.ok(!denied(run("Write", { file_path: path.join(versions, "0003_brand_new.py"), content: "x" }, repo)));
  // 不是 .py、或在子資料夾裡的不管
  assert.ok(!denied(run("Write", { file_path: path.join(versions, "README.md"), content: "x" }, repo)));
  assert.ok(!denied(run("Write", { file_path: path.join(versions, "__pycache__", "a.py"), content: "x" }, repo)));
});

test("遷移：沒有 main 也沒有 origin/main 時，退一步用「檔案已經存在」判斷", () => {
  const bare = fs.mkdtempSync(path.join(os.tmpdir(), "guard-files-noref-"));
  try {
    const dir = path.join(bare, "backend", "migrations", "versions");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "0001_x.py"), "x");
    assert.ok(denied(run("Edit", { file_path: path.join(dir, "0001_x.py"), old_string: "a", new_string: "b" }, bare)));
    assert.ok(!denied(run("Write", { file_path: path.join(dir, "0002_y.py"), content: "x" }, bare)));
  } finally {
    fs.rmSync(bare, { recursive: true, force: true });
  }
});

test("遷移：這個 repo 真的遷移檔也擋", () => {
  const root = path.resolve(HOOKS_DIR, "..", "..");
  const file = path.join(root, "backend", "migrations", "versions", "0001_create_user_and_refreshtoken_tables.py");
  assert.ok(fs.existsSync(file));
  assert.ok(denied(run("Edit", { file_path: file, old_string: "a", new_string: "b" }, root)));
});

test("一般檔案、沒有路徑、壞掉的輸入都放行，結束碼 0", () => {
  assert.ok(!denied(run("Edit", { file_path: "/home/user/proj/backend/models.py", old_string: "a", new_string: "b" })));
  assert.ok(!denied(run("Write", { file_path: "/home/user/proj/docs/LEARNING.md", content: "x" })));
  assert.ok(!denied(run("Glob", { pattern: "**/*.py" })));
  const r = runHook("guard-files.mjs", null, { rawInput: "壞掉" });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
});
