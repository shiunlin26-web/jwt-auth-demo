// 【工具】Bash、PowerShell 指令的守門員。docs/AI-WORKFLOW.md 第 3 節 R3、R4、R5。
//
// 擋三件事：
// - R4 git 用 `--no-verify`（含 `git commit -n`）或 `--allow-empty` 繞過檢查（AGENTS.md「AI 在練習專案裡的規則」第 2 條）
// - R5 force push 或刪除 main（HANDOFF.md 第 5 節第 6 條：main 一律走 PR）。推自己的分支（含 force）照常
// - R3 指令裡出現 `.env`、`*.env` 檔案（AGENTS.md「不要碰」；`.env.example` 不算）
//
// 為什麼要把指令拆開，不直接比對整串字：Matt Pocock 的 git-guardrails 用 grep 比對整串，
// `git commit -m "說明 git push --force"` 也會被擋（誤擋），`git -C 目錄 push -f` 反而擋不到（漏擋）。
// 這裡把指令照 shell 的規則切成「一個個指令、一個個參數」：引號裡的字是同一個參數，heredoc 的內容（commit 訊息）不看。
// matcher 同時掛 Bash 和 PowerShell：Windows 沒裝 Git Bash 時，Claude Code 用的是 PowerShell 工具。
import path from "node:path";
import { baseName, denyToolUse, git, isEnvFileName, isMain, readInput, toSlash } from "./lib.mjs";

export const PROTECTED_BRANCHES = ["main", "master"];

export const REASONS = {
  noVerify:
    "不能用 --no-verify（或 git commit -n）跳過 git hook（AGENTS.md「AI 在練習專案裡的規則」第 2 條）。" +
    "檢查沒過就修到過；覺得檢查本身錯了，先告訴學習者。",
  allowEmpty:
    "不能做空 commit（AGENTS.md「AI 在練習專案裡的規則」第 2 條）。要重跑 CI 用 GitHub Actions 的 Re-run，" +
    "或推一個真的修正。",
  forceMain:
    "不能 force push 或刪除 main（HANDOFF.md 第 5 節第 6 條：main 一律走 PR）。開一個分支、推分支、開 PR；" +
    "自己的分支要 force push 可以。",
  env: "指令碰到了放密鑰的 .env 檔，AI 不讀也不改（AGENTS.md「不要碰」）：讀進對話就等於把密鑰送到外部服務。" +
    "要知道有哪些設定，看 backend/.env.example；要在文件裡找「.env」這幾個字，用 Grep 工具、不要帶 glob（不帶 glob 時它不會讀被 .gitignore 的檔案）。",
};

/**
 * 拿掉 heredoc（bash 的 <<EOF）和 here-string（PowerShell 的 @' '@）的內容：那是文字資料，通常是 commit 訊息。
 * 只認引號外面的 `<<`（`-m "use << operator"` 不是 heredoc）；找不到結尾的分隔行就不刪，寧可多看。
 */
export function stripHeredocs(cmd) {
  const src = String(cmd).replace(/@(['"])\r?\n[\s\S]*?\r?\n\1@/g, "@HERE@");
  let out = "";
  let quote = null;
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (quote) {
      out += c;
      if (c === quote) quote = null;
      else if (c === "\\" && quote === '"' && i + 1 < src.length) out += src[++i];
      i++;
      continue;
    }
    if (c === "'" || c === '"') {
      quote = c;
    } else if (c === "\\" && i + 1 < src.length) {
      out += c + src[i + 1];
      i += 2;
      continue;
    } else if (src.startsWith("<<", i) && src[i + 2] !== "<") {
      const m = /^<<-?[ \t]*(['"]?)([\w.-]+)\1/.exec(src.slice(i));
      const lineEnd = m ? src.indexOf("\n", i) : -1;
      if (m && lineEnd !== -1) {
        const lines = src.slice(lineEnd + 1).split("\n");
        const end = lines.findIndex((l) => l.trim() === m[2]);
        if (end !== -1) {
          // 保留 << 這一行（後面可能還有指令），跳過內容和結尾的分隔行
          out += src.slice(i, lineEnd + 1);
          i = lineEnd + 1 + lines.slice(0, end + 1).join("\n").length;
          continue;
        }
      }
    }
    out += c;
    i++;
  }
  return out;
}

/**
 * 把一行指令切成「指令」，每個指令是參數陣列。照 bash 的大原則：
 * 引號裡是同一個參數；`;`、`&`、`|`、換行、括號分開指令（`$(...)` 裡的指令也會被看到）；`<`、`>` 分開參數；
 * 參數開頭的 `#` 之後是註解。PowerShell 的規則很接近，這裡共用；
 * 差別是 PowerShell 的反斜線是路徑分隔（`backend\.env`），跳脫字元是反引號。
 */
export function splitCommands(cmd, { powershell = false } = {}) {
  const escape = powershell ? "`" : "\\";
  const src = stripHeredocs(cmd);
  const commands = [];
  let words = [];
  let word = "";
  let inWord = false;
  let quote = null;
  const endWord = () => {
    if (inWord) words.push(word);
    word = "";
    inWord = false;
  };
  const endCommand = () => {
    endWord();
    if (words.length) commands.push(words);
    words = [];
  };
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quote) {
      if (c === quote) quote = null;
      else if (c === escape && quote === '"' && i + 1 < src.length) word += src[++i];
      else word += c;
      continue;
    }
    if (c === "'" || c === '"') {
      quote = c;
      inWord = true;
    } else if (c === escape && i + 1 < src.length && src[i + 1] !== "\n") {
      word += src[++i];
      inWord = true;
    } else if (c === escape && src[i + 1] === "\n") {
      i++; // 續行
    } else if (c === "#" && !inWord) {
      const nl = src.indexOf("\n", i);
      if (nl === -1) break;
      i = nl - 1;
    } else if (";&|\n()".includes(c)) {
      endCommand();
    } else if ("<>".includes(c) || /\s/.test(c)) {
      endWord();
    } else {
      word += c;
      inWord = true;
    }
  }
  endCommand();
  return commands;
}

/** 指令開頭的 `FOO=bar`、`sudo`、`env` 這類前綴拿掉，回傳真正的程式名稱與參數。 */
function unwrap(words) {
  let i = 0;
  while (i < words.length) {
    const w = words[i];
    if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(w)) i++;
    else if (["sudo", "env", "command", "time", "nohup", "exec", "&", "."].includes(w)) i++;
    else if (w === "uv" && words[i + 1] === "run") i += 2; // uv run python -c "…"
    else break;
  }
  return words.slice(i);
}

function programName(word) {
  return baseName(word)
    .toLowerCase()
    .replace(/\.exe$/, "");
}

// git commit 後面要接一個值的選項：值不是選項，`-m "- 修正 Windows 路徑"` 裡的 n 不是 -n
const COMMIT_VALUE_SHORT = "mFCct";
const COMMIT_VALUE_LONG = ["--message", "--file", "--reuse-message", "--reedit-message", "--template", "--author", "--date", "--fixup", "--squash", "--trailer", "--cleanup", "--pathspec-from-file"];

/** 照順序掃 git commit 的參數，回傳有沒有 -n／--no-verify、--allow-empty。 */
function scanCommit(args) {
  const found = { noVerify: false, allowEmpty: false };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--") break;
    if (a === "--no-verify") found.noVerify = true;
    else if (a === "--allow-empty") found.allowEmpty = true;
    else if (COMMIT_VALUE_LONG.includes(a)) i++; // --message 值（--message=值 不用跳）
    else if (/^-[^-]/.test(a)) {
      for (let j = 1; j < a.length; j++) {
        const ch = a[j];
        if (ch === "n") found.noVerify = true;
        if (COMMIT_VALUE_SHORT.includes(ch)) {
          if (j === a.length - 1) i++; // 值在下一個參數（-m 值）；黏著的（-mx）就是這個參數剩下的字
          break;
        }
        if ("Su".includes(ch)) break; // -S、-u 的值只能黏著寫
      }
    }
  }
  return found;
}

/** 分析 push 的參數：有沒有 force、要推哪些 refspec、是不是刪除。 */
function parsePush(args) {
  let force = false;
  let del = false;
  let all = false;
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--") {
      positional.push(...args.slice(i + 1));
      break;
    }
    if (a.startsWith("--")) {
      if (a === "--force" || a.startsWith("--force-with-lease")) force = true;
      else if (a === "--delete") del = true;
      else if (a === "--all" || a === "--branches") all = true;
      else if (a === "--mirror") {
        // --mirror 讓遠端變成和本機一模一樣：等於 force，而且會刪掉遠端多出來的分支
        all = true;
        force = true;
      }
      else if (["--repo", "--push-option", "--receive-pack", "--exec"].includes(a)) i++;
      continue;
    }
    if (a.startsWith("-") && a.length > 1) {
      for (const ch of a.slice(1)) {
        if (ch === "f") force = true;
        else if (ch === "d") del = true;
        else if (ch === "o") {
          if (a.endsWith("o")) i++; // -o 的值在下一個參數
          break;
        }
      }
      continue;
    }
    positional.push(a);
  }
  return { force, del, all, refspecs: positional.slice(1) };
}

/** refspec 推到哪個分支（`+a:b` → b；`main` → main；`HEAD` → 目前分支）。 */
function destination(refspec, currentBranch) {
  let r = refspec.replace(/^\+/, "");
  if (r.includes(":")) r = r.slice(r.lastIndexOf(":") + 1);
  else if (r === "HEAD" || r === "@") r = currentBranch ?? "";
  return r.replace(/^refs\/heads\//, "");
}

/** 看一個 git 指令要不要擋。cwd 用來問目前在哪個分支。 */
function checkGit(args, cwd) {
  let i = 0;
  let gitCwd = cwd;
  // git 自己的選項（git -C 目錄、git -c k=v）在子指令前面
  while (i < args.length && args[i].startsWith("-")) {
    const a = args[i];
    if (a === "-C" && i + 1 < args.length) {
      gitCwd = path.resolve(gitCwd ?? ".", args[i + 1]);
      i += 2;
    } else if (a === "-c" && /^core\.hookspath=/i.test(args[i + 1] ?? "")) {
      // 把 hook 的資料夾指到別處，等於 --no-verify
      return REASONS.noVerify;
    } else if (["-c", "--git-dir", "--work-tree", "--namespace"].includes(a)) i += 2;
    else i++;
  }
  const sub = args[i];
  const rest = args.slice(i + 1);
  if (!sub) return null;

  if (sub !== "commit" && rest.some((a) => a === "--no-verify")) return REASONS.noVerify;

  if (sub === "commit") {
    const c = scanCommit(rest);
    if (c.noVerify) return REASONS.noVerify;
    if (c.allowEmpty) return REASONS.allowEmpty;
  }

  if (sub === "push") {
    const p = parsePush(rest);
    let current;
    const branch = () => {
      if (current === undefined) current = git(["rev-parse", "--abbrev-ref", "HEAD"], gitCwd ?? undefined);
      return current;
    };
    const isProtected = (b) => PROTECTED_BRANCHES.includes(b);
    // `:main` 或 `--delete main` 都是刪掉遠端的 main
    const deletesMain = p.refspecs.some((r) => {
      const plain = r.replace(/^\+/, "");
      return (plain.startsWith(":") || p.del) && isProtected(destination(plain, null));
    });
    if (deletesMain) return REASONS.forceMain;
    const forced = p.force || p.refspecs.some((r) => r.startsWith("+"));
    if (forced) {
      const targetsMain =
        p.refspecs.length === 0
          ? p.all || isProtected(branch())
          : p.refspecs.some((r) => isProtected(destination(r, branch())));
      if (targetsMain) return REASONS.forceMain;
    }
  }
  return null;
}

/**
 * 參數裡有沒有 .env 檔（`--env-file=backend/.env`、`>.env` 都算）。
 * 有空白的參數是一段文字（commit 訊息、echo 的字串），不是檔名：`"說明 .env 的規則"` 不能擋。
 * `bash -c "cat .env"` 這種引號裡的指令，checkCommand 會另外拆開檢查。
 */
function mentionsEnvFile(word) {
  if (/\s/.test(word)) return false;
  return word.split("=").some((part) => {
    const cleaned = toSlash(part).replace(/^[([{'"]+|[)\]}'",;:]+$/g, "");
    if (cleaned === "") return false;
    const name = baseName(cleaned);
    // 萬用字元也算：`cat *.env`、`--include=*.env`、`cat .env*` 都會讀到 .env
    return isEnvFileName(name) || /^[\w*?[\]-]*\.env\*?$/i.test(name);
  });
}

// 直譯器的單行程式（python -c、node -e）：程式碼是一整個有空白的參數，上面的檢查會跳過，
// 所以另外找「引號包住的 .env 路徑」。只對直譯器找：git commit -m "說明 '.env'" 只是文字
const INTERPRETERS = new Set(["python", "python3", "py", "node", "deno", "bun", "ruby", "perl", "php"]);
const QUOTED_ENV_PATH = /['"`](?:[^'"`\s]*[\\/])?[\w-]*\.env['"`]/;

const SHELLS = new Set(["bash", "sh", "zsh", "dash", "pwsh", "powershell"]);

/** 回傳擋下的理由；放行回 null。depth 防止 `bash -c "bash -c ..."` 一直遞迴。 */
export function checkCommand(command, cwd, { depth = 0, powershell = false } = {}) {
  if (typeof command !== "string" || depth > 3) return null;
  for (const words of splitCommands(command, { powershell })) {
    if (words.some(mentionsEnvFile)) return REASONS.env;
    const [prog, ...args] = unwrap(words);
    if (!prog) continue;
    const name = programName(prog);
    if (INTERPRETERS.has(name) && args.some((a) => QUOTED_ENV_PATH.test(a))) return REASONS.env;
    if (name === "git") {
      const r = checkGit(args, cwd);
      if (r) return r;
    } else if (name === "eval") {
      // eval 把後面的參數接起來當成指令跑
      const r = checkCommand(args.join(" "), cwd, { depth: depth + 1, powershell });
      if (r) return r;
    } else if (name === "cmd") {
      // Windows 的 cmd /c 或 /k：後面整串是指令
      const i = args.findIndex((a) => /^\/[ck]$/i.test(a));
      if (i !== -1) {
        const r = checkCommand(args.slice(i + 1).join(" "), cwd, { depth: depth + 1 });
        if (r) return r;
      }
    } else if (SHELLS.has(name)) {
      // `bash -c "git push -f origin main"`、`bash -lc "…"`：引號裡的指令也要看
      const inner = name === "pwsh" || name === "powershell";
      for (let i = 0; i < args.length - 1; i++) {
        if (/^-(?:[a-z]*c|command)$/i.test(args[i])) {
          const r = checkCommand(args[i + 1], cwd, { depth: depth + 1, powershell: inner });
          if (r) return r;
        }
      }
    }
  }
  return null;
}

export function check(input) {
  if (!input || typeof input !== "object") return null;
  const command = input.tool_input?.command;
  return checkCommand(command, typeof input.cwd === "string" ? input.cwd : undefined, {
    powershell: input.tool_name === "PowerShell",
  });
}

if (isMain(import.meta.url)) {
  const reason = check(await readInput());
  if (reason) denyToolUse(reason);
}
