// 【工具】檔案工具（Read、Edit、Write、NotebookEdit、Grep）的守門員。docs/AI-WORKFLOW.md 第 3 節 R2、R3。
//
// 1. `.env`、`*.env`（`.env.example` 不算）：讀、寫都擋（AGENTS.md「不要碰」）。
//    .gitignore 只擋得住「推上去」，擋不住「讀進對話」：AI 讀了，密鑰就送到外部服務，收不回來。
// 2. `backend/migrations/versions/` 裡已經合併到 main 的遷移檔：擋改寫（AGENTS.md「慣例」與「不要碰」）。
//    正式資料庫已經跑過它，改了不會重跑，各環境的資料表從此不一樣；CI 的 alembic check 只比最後的結構，抓不到。
//    還沒進 main 的（剛用 --autogenerate 產生、正在這個分支上改的）可以改：那正是要檢查、補註解的時候。
//
// 只管得到 Claude Code 的檔案工具；用 Bash 指令改遷移檔（sed -i、rm）這裡看不到，靠文件和 PR 審查。
import fs from "node:fs";
import path from "node:path";
import { baseName, denyToolUse, git, isEnvFileName, isMain, readInput, toSlash } from "./lib.mjs";

const WRITE_TOOLS = new Set(["Edit", "Write", "NotebookEdit"]);
const MIGRATIONS_DIR = "backend/migrations/versions/";
// 「已經合併」用這兩個 ref 判斷：雲端 session 和學習者的 clone 都有 origin/main；本機只有 main 也算
const PROTECTED_REFS = ["origin/main", "main"];

export const ENV_REASON =
  "這是放密鑰的 .env 檔，AI 不讀也不改（AGENTS.md「不要碰」）：讀進對話就等於把密鑰送到外部服務。" +
  "要知道有哪些設定，看 backend/.env.example；要改設定，請學習者自己改。";

export function migrationReason(rel) {
  return (
    `${rel} 是已經合併到 main 的遷移檔，不能改（AGENTS.md「不要碰」）：正式資料庫已經跑過它，改了也不會重跑，` +
    "各環境的資料表會從此不一樣。要改資料表就改 backend/models.py，再產生一個新的遷移：" +
    '`uv run alembic revision --autogenerate --rev-id 000X -m "說明"`。'
  );
}

/** 工具要碰的路徑（各工具的欄位名稱不一樣）。 */
function targetPath(toolInput) {
  if (!toolInput || typeof toolInput !== "object") return null;
  for (const key of ["file_path", "notebook_path", "path"]) {
    if (typeof toolInput[key] === "string" && toolInput[key] !== "") return toolInput[key];
  }
  return null;
}

/**
 * 這個遷移檔是不是已經在 main 上。repoRoot 是 repo 根目錄，rel 是 `backend/migrations/versions/xxx.py`。
 * 兩個 ref 都不存在（例如還沒 fetch 過）時，退一步用「檔案已經存在」判斷，寧可擋錯也不放過。
 */
export function isMergedMigration(repoRoot, rel) {
  let anyRef = false;
  for (const ref of PROTECTED_REFS) {
    if (git(["rev-parse", "--verify", "--quiet", ref], repoRoot) === null) continue;
    anyRef = true;
    if (git(["cat-file", "-e", `${ref}:${rel}`], repoRoot) !== null) return true;
  }
  if (anyRef) return false;
  return fs.existsSync(path.join(repoRoot, rel));
}

/** 把 glob 的 `{a,b}` 展開成好幾個（`*.{env,py}` → `*.env`、`*.py`）。 */
function expandBraces(glob) {
  const m = /\{([^{}]*)\}/.exec(glob);
  if (!m) return [glob];
  return m[1]
    .split(",")
    .flatMap((alt) => expandBraces(glob.slice(0, m.index) + alt + glob.slice(m.index + m[0].length)));
}

/**
 * Grep 的 glob 是不是指名 .env 檔。帶了 glob，ripgrep 就會讀被 .gitignore 的檔案（獨立審查實測），
 * 所以 `glob: "*.env"` 和直接讀 .env 一樣。`glob: "*"` 這種什麼都配的擋不了，寫在 AI-WORKFLOW.md 4.3。
 */
export function globMentionsEnv(glob) {
  return expandBraces(String(glob)).some((g) => /^[\w*?[\]-]*\.env$/i.test(baseName(g)));
}

/** 回傳擋下的理由；放行回 null。 */
export function check(input) {
  if (!input || typeof input !== "object") return null;
  const tool = input.tool_name;
  if (tool === "Grep" && typeof input.tool_input?.glob === "string" && globMentionsEnv(input.tool_input.glob)) {
    return ENV_REASON;
  }
  const target = targetPath(input.tool_input);
  if (!target) return null;

  if (isEnvFileName(baseName(target))) return ENV_REASON;

  if (WRITE_TOOLS.has(tool)) {
    // 相對路徑照 cwd 解析；官方文件說檔案工具給的是絕對路徑，這只是保險
    const abs = toSlash(path.resolve(typeof input.cwd === "string" ? input.cwd : ".", target));
    const i = abs.lastIndexOf("/" + MIGRATIONS_DIR);
    if (i !== -1) {
      const rel = abs.slice(i + 1);
      const repoRoot = abs.slice(0, i) || "/";
      // 只管資料夾裡直接放的 .py（不含 __pycache__ 之類的子資料夾）
      if (/^backend\/migrations\/versions\/[^/]+\.py$/.test(rel) && isMergedMigration(repoRoot, rel)) {
        return migrationReason(rel);
      }
    }
  }
  return null;
}

if (isMain(import.meta.url)) {
  const reason = check(await readInput());
  if (reason) denyToolUse(reason);
}
