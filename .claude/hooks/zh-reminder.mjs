// 【工具】提醒「回覆一律用繁體中文」（AGENTS.md「慣例」第一條，docs/AI-WORKFLOW.md 第 3 節 R1）。
//
// 掛在兩個地方（.claude/settings.json）：
// - UserPromptSubmit：學習者每次送出訊息
// - SessionStart 的 compact、resume：對話被壓縮或接續之後
// 為什麼要重複講：曾經對話壓縮之後 AI 改用英文回，被學習者抓到。CLAUDE.md 壓縮後雖然會重讀，
// 但官方文件說它「不保證一定照做」；離回覆最近的一句提醒最有效。
// 這兩個事件的標準輸出會被加進 Claude 的 context。官方建議寫成「事實」而不是「系統命令」，
// 命令口吻可能被當成 prompt injection。
import { isMain, readInput } from "./lib.mjs";

export const REMINDER =
  "這個專案的學習者讀繁體中文：回覆、提問、表格、清單都用繁體中文，程式碼、指令、錯誤訊息、檔名照原文" +
  "（AGENTS.md「慣例」第一條）。對話被壓縮或接續之後也一樣。";

if (isMain(import.meta.url)) {
  // 輸入用不到，但要讀完，不然寫入端可能收到 EPIPE
  await readInput();
  process.stdout.write(REMINDER + "\n");
}
