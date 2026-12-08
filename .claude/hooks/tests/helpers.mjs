// 【工具】測試用：把假的 hook 輸入 JSON 從標準輸入餵給 hook 腳本，像 Claude Code 一樣執行它，拿回輸出。
// 走真的子程序（不是直接呼叫函式），才測得到「讀標準輸入、寫標準輸出、結束碼」這一整段。
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const HOOKS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/**
 * 執行 hook，回傳 { status, stdout, stderr, json }。json 是標準輸出解析成的物件（沒有輸出就是 null）。
 * dir 可以換成指向 hooks 資料夾的連結（symlink、Windows 的 junction），測「專案路徑經過連結」的情況。
 */
export function runHook(script, input, { cwd, rawInput, dir = HOOKS_DIR } = {}) {
  const r = spawnSync(process.execPath, [path.join(dir, script)], {
    input: rawInput ?? JSON.stringify(input),
    encoding: "utf8",
    cwd,
  });
  const stdout = r.stdout ?? "";
  let json = null;
  if (stdout.trim().startsWith("{")) json = JSON.parse(stdout);
  return { status: r.status, stdout, stderr: r.stderr ?? "", json };
}

/** PreToolUse 有沒有被擋（hook 回了 deny）。 */
export function denied(result) {
  return result.json?.hookSpecificOutput?.permissionDecision === "deny";
}
