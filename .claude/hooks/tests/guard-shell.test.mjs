// 【工具】guard-shell.mjs 的測試。每一類都有「該擋」和「不該擋」：
// 不該擋的特別多，因為這個 hook 看的是 AI 下的每一個指令，誤擋會卡住所有工作。
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { splitCommands } from "../guard-shell.mjs";
import { denied, runHook } from "./helpers.mjs";

// 兩個暫時的 repo：一個停在 main、一個停在 feature，測「沒寫分支的 git push --force」
let onMain;
let onFeature;
const makeRepo = (branch) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "guard-shell-"));
  const g = (...a) =>
    execFileSync("git", ["-c", "user.email=t@test.com", "-c", "user.name=t", ...a], { cwd: dir, stdio: "ignore" });
  g("init", "-q", "-b", "main");
  g("commit", "-q", "--allow-empty", "-m", "init");
  if (branch !== "main") g("checkout", "-q", "-b", branch);
  return dir;
};
before(() => {
  onMain = makeRepo("main");
  onFeature = makeRepo("feature");
});
after(() => {
  for (const d of [onMain, onFeature]) fs.rmSync(d, { recursive: true, force: true });
});

const bash = (command, cwd = onFeature) =>
  runHook("guard-shell.mjs", { hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command }, cwd });
const pwsh = (command, cwd = onFeature) =>
  runHook("guard-shell.mjs", { hook_event_name: "PreToolUse", tool_name: "PowerShell", tool_input: { command }, cwd });

const expectBlocked = (cmds, pattern, runner = bash, cwd) => {
  for (const c of cmds) {
    const r = runner(c, cwd);
    assert.equal(r.status, 0);
    assert.ok(denied(r), `應該擋：${c}`);
    assert.match(r.json.hookSpecificOutput.permissionDecisionReason, pattern);
  }
};
const expectAllowed = (cmds, runner = bash, cwd) => {
  for (const c of cmds) {
    const r = runner(c, cwd);
    assert.equal(r.status, 0);
    assert.equal(r.stdout, "", `不該擋：${c}`);
  }
};

test("--no-verify、git commit -n、core.hooksPath：擋", () => {
  expectBlocked(
    [
      'git commit --no-verify -m "x"',
      'git commit -n -m "x"',
      'git commit -anm "x"',
      "git push --no-verify origin feature",
      'git -C backend commit --no-verify -m "x"',
      'git -c core.hooksPath=/dev/null commit -m "x"',
      'cd backend && git commit -n -m "x"',
      'bash -c "git commit --no-verify -m x"',
      "git merge --no-verify feature",
    ],
    /--no-verify/,
  );
});

test("--no-verify 相關：放行的", () => {
  expectAllowed([
    'git commit -m "x"',
    'git commit -am "x"',
    // -m 後面的 n 是訊息，不是 -n
    'git commit -mn "x"',
    // 訊息裡提到 --no-verify 不算
    'git commit -m "docs：說明為什麼不用 --no-verify"',
    "git push -n origin main", // push 的 -n 是 dry-run
    "git log --oneline -n 5",
    'git -c user.name=x commit -m "x"',
  ]);
});

test("commit 訊息的內容不當成選項（條列用「- 」開頭、訊息裡有 n）", () => {
  expectAllowed([
    'git commit -m "修正：hook 在 Windows 的路徑" -m "- 修正 Windows 路徑"',
    'git commit -m "工具：lint" -m "- 補上 lint 設定"',
    'git commit -m "-n 是什麼"',
    'git commit --message "-n 是什麼"',
    'git commit -F -n.txt',
    'git commit -C -n',
  ]);
  // 值黏在選項後面（-mfoo）時，下一個參數就是選項
  expectBlocked(['git commit -m"x" -n', 'git commit -mx -n'], /--no-verify/);
});

test("空 commit：擋；訊息裡提到不算", () => {
  expectBlocked(['git commit --allow-empty -m "觸發 CI"'], /空 commit/);
  expectAllowed(['git commit -m "說明 --allow-empty 為什麼不行"']);
});

test("heredoc 的 commit 訊息不看（可以寫 --no-verify、.env、git push --force）", () => {
  expectAllowed([
    "git commit -q -F - <<'EOF'\n工具：擋 --no-verify、.env、git push --force main\n\n說明\nEOF\ngit log --oneline -1",
  ]);
  // heredoc 結束後的指令照樣檢查
  expectBlocked(["git commit -F - <<'EOF'\n訊息\nEOF\ngit push --force origin main"], /main/);
});

test("force push main、刪除 main：擋", () => {
  expectBlocked(
    [
      "git push --force origin main",
      "git push -f origin main",
      "git push origin main --force",
      "git push -uf origin main",
      "git push --force-with-lease origin main",
      "git push --force-with-lease=main:abc origin main",
      "git push origin +main",
      "git push origin feature:main --force",
      "git push origin +HEAD:refs/heads/main",
      "git push origin :main",
      "git push --delete origin main",
      "git push -d origin main",
      "git push --force --all origin",
      "git -C . push -f origin main",
      "git  push   -f   origin   main",
      'sh -c "git push -f origin main"',
      "git push -f origin master",
    ],
    /main 一律走 PR/,
  );
});

test("包在別的寫法裡的 force push main 也擋（--mirror、bash -lc、eval、cmd /c、引號裡的 <<）", () => {
  expectBlocked(
    [
      "git push --mirror origin",
      'bash -lc "git push -f origin main"',
      'eval "git push -f origin main"',
      "eval git push -f origin main",
      "cmd /c git push -f origin main",
      'cmd.exe /C "git push -f origin main"',
      'git commit -m "use << operator"\ngit push -f origin main',
    ],
    /main 一律走 PR/,
  );
  expectAllowed(['bash -lc "git push -f origin feature"', 'eval "echo hi"', "cmd /c dir"]);
});

test("沒寫分支的 git push --force：在 main 上擋、在別的分支放行", () => {
  expectBlocked(["git push --force", "git push -f origin", "git push -f origin HEAD"], /main/, bash, onMain);
  expectAllowed(["git push --force", "git push -f origin", "git push -f origin HEAD"], bash, onFeature);
});

test("推自己的分支（含 force）、一般 push 到 main 放行", () => {
  expectAllowed([
    "git push -u origin claude/ai-workflow-rules",
    "git push --force-with-lease origin claude/ai-workflow-rules",
    "git push -f origin feature",
    "git push origin +feature",
    "git push origin main", // 不是 force：branch protection 會擋，這裡不管
    "git push origin --delete claude/old-branch",
    "git push",
  ]);
});

test(".env：指令碰到就擋（cat、cp、重導向、--env-file、PowerShell）", () => {
  expectBlocked(
    [
      "cat backend/.env",
      "cat .env",
      "cp backend/.env.example backend/.env",
      "echo JWT_SECRET=x >> backend/.env",
      "echo x>.env",
      "docker run --env-file=backend/.env image",
      "docker run --env-file backend/.env image",
      "git add -f backend/.env",
      "source ~/jwt.env",
      "type backend\\.env", // Windows cmd 的寫法在 bash 裡
    ],
    /\.env/,
  );
  expectBlocked(
    ["Get-Content backend\\.env", "Copy-Item D:\\jwt.env backend\\.env", "Get-Content .env | Select-String JWT"],
    /\.env/,
    pwsh,
  );
});

test(".env：萬用字元、直譯器的單行程式也擋", () => {
  expectBlocked(
    [
      "cat *.env",
      'grep -r SECRET --include="*.env" .',
      "cat .env*",
      "python -c \"print(open('.env').read())\"",
      "python3 -c \"print(open('backend/.env').read())\"",
      "node -e \"console.log(require('fs').readFileSync('backend/.env', 'utf8'))\"",
      "uv run python -c \"from dotenv import dotenv_values; print(dotenv_values('backend/.env'))\"",
    ],
    /\.env/,
  );
  expectAllowed([
    "ls *.example",
    "python -c \"import os; print(os.environ.get('HOME'))\"",
    "node -e \"console.log(process.env.HOME)\"",
    // 不是直譯器：commit 訊息裡用引號包住的 '.env' 只是文字
    "git commit -m \"docs：說明 '.env' 不進 git\"",
  ]);
});

test(".env：範本、程式裡的 process.env、import.meta.env、文字裡提到的放行", () => {
  expectAllowed([
    "cat backend/.env.example",
    "cp backend/.env.example /tmp/x",
    'grep -rn "import.meta.env" frontend/src',
    "node -e \"console.log(process.env.HOME)\"",
    "node -e 'console.log(process.env)'",
    'git commit -m "docs：.env 永遠不進 git"',
    // 有空白的參數是文字不是檔名（曾經因為開頭是中文字被誤擋）
    'echo "說明 .env 的規則"',
    "echo $env:Path",
    "ls docs/environment",
    "uv run pytest -q",
  ]);
  expectAllowed(["$env:Path", "Get-Content backend\\.env.example", 'Write-Output "說明 .env 的規則"'], pwsh);
});

test("壞掉的輸入、沒有 command、不是字串：放行，結束碼 0", () => {
  for (const raw of ["", "壞掉", "null", '{"tool_input":{}}', '{"tool_input":{"command":42}}']) {
    const r = runHook("guard-shell.mjs", null, { rawInput: raw });
    assert.equal(r.status, 0, raw);
    assert.equal(r.stdout, "", raw);
  }
});

test("splitCommands：引號、分隔符號、子指令、註解", () => {
  assert.deepEqual(splitCommands('git commit -m "a b; c" && echo ok'), [
    ["git", "commit", "-m", "a b; c"],
    ["echo", "ok"],
  ]);
  assert.deepEqual(splitCommands("echo $(git push -f origin main) # git push"), [
    ["echo", "$"],
    ["git", "push", "-f", "origin", "main"],
  ]);
  assert.deepEqual(splitCommands("a | b\nc; d"), [["a"], ["b"], ["c"], ["d"]]);
});
