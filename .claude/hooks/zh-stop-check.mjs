// 【工具】回覆完檢查是不是繁體中文（AGENTS.md「慣例」第一條，docs/AI-WORKFLOW.md 第 3 節 R1）。
//
// Stop 事件：Claude 每次回覆完、要停下來之前跑。英文明顯多於中文就擋下，Claude 會接著用中文重寫。
// 判斷方式：扣掉程式碼區塊、行內程式碼、網址、檔案路徑、引用（多半是貼上的英文錯誤訊息）之後，
// 比「中文字數」和「英文單字數」。中文夾英文術語、指令、錯誤訊息是正常的，不能誤擋，所以：
// - 英文只算「英文句子」：連續 MIN_RUN 個以上、用空白隔開的英文單字。用頓號、逗號隔開的一串工具名
//   （「ruff check、pyright、pytest」）是術語清單，不算（獨立審查抓到的誤擋）
// - 英文單字至少 MIN_WORDS 個，而且中文字不到英文單字的 RATIO 倍才擋（一個英文單字大約等於一兩個中文字）
import { isMain, readInput } from "./lib.mjs";

export const MIN_WORDS = 8;
export const MIN_RUN = 3;
export const RATIO = 0.5;

/** 拿掉不算「說話」的部分：照原文是規則允許的，不該拿來算英文。 */
export function stripNonProse(text) {
  let t = String(text);
  // 程式碼區塊（``` 或 ~~~），沒收尾的就拿掉到最後
  t = t.replace(/^[ \t]*(`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ \t]*\1[ \t]*$/gm, " ");
  t = t.replace(/^[ \t]*(`{3,}|~{3,})[\s\S]*$/m, " ");
  // 行內程式碼
  t = t.replace(/`[^`\n]*`/g, " ");
  // 引用的行（貼上的錯誤訊息、文件原文）
  t = t.replace(/^[ \t]*>.*$/gm, " ");
  // Markdown 連結的網址部分、HTML 標籤、網址、email
  t = t.replace(/\]\([^)\s]*\)/g, "]");
  t = t.replace(/<[^<>\n]+>/g, " ");
  t = t.replace(/\b(?:https?|ftp|file):\/\/\S+/gi, " ");
  t = t.replace(/\bwww\.\S+/gi, " ");
  t = t.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, " ");
  // 路徑（有 / 或 \ 的詞）、有副檔名的檔名
  t = t.replace(/(?:[A-Za-z]:)?[\w.~$-]*[\\/][\w.\\/~:$-]*/g, " ");
  t = t.replace(/\b[\w-]+\.[A-Za-z][A-Za-z0-9]{0,5}\b/g, " ");
  // 有數字的詞（commit SHA、版本號、PR 編號）拆成字母會被算成好幾個英文字
  t = t.replace(/\b\w*\d\w*\b/g, " ");
  return t;
}

/** 回傳中文字數、英文單字數，以及要不要擋。 */
export function analyze(text) {
  const prose = stripNonProse(text);
  const cjk = (prose.match(/\p{Script=Han}/gu) ?? []).length;
  // 一段英文：單字（可含 - 和 '）之間只有空白
  const runs = prose.match(/[A-Za-z]+(?:[-'’][A-Za-z]+)*(?:[ \t]+[A-Za-z]+(?:[-'’][A-Za-z]+)*)*/g) ?? [];
  const latinWords = runs
    .map((run) => run.split(/[ \t]+/).length)
    .filter((n) => n >= MIN_RUN)
    .reduce((a, b) => a + b, 0);
  const block = latinWords >= MIN_WORDS && cjk < latinWords * RATIO;
  return { cjk, latinWords, block };
}

export function decide(input) {
  if (!input || typeof input !== "object") return null;
  // Claude 已經是因為 Stop hook 擋下才繼續的：再擋就可能無限迴圈，放行（官方文件的建議）
  if (input.stop_hook_active === true) return null;
  const message = input.last_assistant_message;
  if (typeof message !== "string" || message.trim() === "") return null;
  const r = analyze(message);
  if (!r.block) return null;
  return {
    decision: "block",
    reason:
      `剛才的回覆主要是英文（扣掉程式碼、網址、路徑後，中文字 ${r.cjk} 個、英文單字 ${r.latinWords} 個）。` +
      "這個專案的學習者讀繁體中文（AGENTS.md「慣例」第一條）：請用繁體中文把同樣的內容重寫一次，" +
      "程式碼、指令、錯誤訊息、檔名照原文。",
  };
}

if (isMain(import.meta.url)) {
  const result = decide(await readInput());
  if (result) process.stdout.write(JSON.stringify(result));
}
