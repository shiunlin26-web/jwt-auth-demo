/**
 * 【修正 2026-12】zod 的全域設定。一定要比任何 schema 先執行，所以是 main.tsx 的第一個 import
 *
 * zod 4 預設會試著用 new Function 產生比較快的驗證程式（JIT）。正式網站的 CSP（vercel.json）不允許
 * 「把字串當程式執行」，zod 一試就被擋：它自己接住了，功能照常，但瀏覽器每次載入都記一筆 CSP 違規，
 * 之後要是開了 CSP 回報，真的攻擊會淹沒在這種假警報裡。jitless 讓 zod 不試，用一般的寫法驗證；
 * 表單只有幾個欄位，速度差多少感覺不到。
 * 測試（Vitest）不經過 main.tsx，跑的是預設的 JIT，驗證結果一樣。
 */
import { z } from "zod";

z.config({ jitless: true });
