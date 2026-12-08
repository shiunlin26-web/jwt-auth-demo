// 【工具】hook 共用的小函式。
//
// 為什麼用 Node 寫：學習者白天用 Windows、晚上用 Mac，雲端 session 是 Linux，三邊都有 Node（前端本來就要）。
// bash + jq 在 Windows 上沒有 jq 時會讀到空字串、什麼都不擋也不報錯（Matt Pocock 的 git-guardrails 就是這樣），
// 所以不用 shell 腳本。輸入輸出格式照官方文件：https://code.claude.com/docs/en/hooks
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

/** 讀標準輸入的 hook JSON。壞掉的輸入回 null：hook 自己出錯時要放行，不能卡住工作。 */
export async function readInput() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  const text = Buffer.concat(chunks).toString("utf8");
  try {
    return JSON.parse(text || "{}");
  } catch {
    return null;
  }
}

/**
 * 這支檔案是被直接執行（不是被測試 import）的時候才跑 main。
 * 兩邊都要解開連結再比：import.meta.url 是真實路徑，process.argv[1] 卻是照原樣給的，
 * 專案路徑經過 symlink（macOS 的 /tmp、Windows 的 junction）時會對不上，hook 就安靜地什麼都不做。
 */
export function isMain(metaUrl) {
  if (process.argv[1] === undefined) return false;
  try {
    return fs.realpathSync(fileURLToPath(metaUrl)) === fs.realpathSync(process.argv[1]);
  } catch {
    return false;
  }
}

/**
 * PreToolUse 擋下工具呼叫。用 JSON 的 permissionDecision 而不是 exit 2：
 * 官方文件說 deny 在任何權限模式都有效，理由會給 Claude 看，它才知道該改用什麼做法。
 */
export function denyToolUse(reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: reason,
      },
    }),
  );
}

/** 把 Windows 的反斜線換成斜線，路徑比對才不用寫兩套。 */
export function toSlash(p) {
  return String(p).replaceAll("\\", "/");
}

/**
 * `.env`、`jwt.env` 這種放密鑰的檔名（和 .gitignore 的 `.env`、`*.env` 一致）。
 * `.env.example` 是範本、可以看；`process.env`、`import.meta.env` 是程式裡的寫法，不是檔案，不能誤擋。
 */
export function isEnvFileName(name) {
  const m = /^([\w-]*)\.env$/i.exec(name);
  if (!m) return false;
  return m[1].toLowerCase() !== "process";
}

/** 路徑最後一段。 */
export function baseName(p) {
  const parts = toSlash(p).split("/");
  return parts[parts.length - 1];
}

/** 執行 git，失敗回 null（沒裝 git、不是 repo、ref 不存在）。 */
export function git(args, cwd) {
  try {
    return execFileSync("git", args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 5000,
    }).trim();
  } catch {
    return null;
  }
}
