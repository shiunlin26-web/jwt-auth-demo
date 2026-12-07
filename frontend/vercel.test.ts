// @vitest-environment node
// （讀的是設定檔，用不到 DOM；jsdom 環境裡 import.meta.url 不是 file://，讀不到檔案）
/**
 * 【修正 2026-12】vercel.json 的安全標頭不能被改鬆
 *
 * 兩邊各管一半：
 *   e2e 的 security-headers.spec.ts 確認「不會太嚴」：正式的程式在這份 CSP 底下跑得動、沒有東西被擋。
 *   這裡確認「不會太鬆」：加了 'unsafe-inline' 之類的，被擋的東西變少，e2e 反而照樣綠，只有這裡抓得到。
 * 這個檔案每個 PR 都跑（ci.yml 的 npm test）；e2e 只在部分路徑有改動時跑（infra.yml）。
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type VercelConfig = { headers?: { source: string; headers: { key: string; value: string }[] }[] };

const config = JSON.parse(
  readFileSync(new URL("./vercel.json", import.meta.url), "utf8"),
) as VercelConfig;
const headers = Object.fromEntries(
  (config.headers?.find((rule) => rule.source === "/(.*)")?.headers ?? []).map(({ key, value }) => [
    key.toLowerCase(),
    value,
  ]),
);

/** "default-src 'self'; frame-ancestors 'none'" → { "default-src": ["'self'"], "frame-ancestors": ["'none'"] } */
function parseCsp(policy: string): Record<string, string[]> {
  return Object.fromEntries(
    policy
      .split(";")
      .map((directive) => directive.trim().split(/\s+/))
      .filter(([name]) => name)
      .map(([name, ...sources]) => [name, sources]),
  );
}

describe("vercel.json 的安全標頭", () => {
  const csp = parseCsp(headers["content-security-policy"] ?? "");

  it("CSP 預設只准自己網站的資源（JS、CSS、API 都是）", () => {
    expect(csp["default-src"]).toEqual(["'self'"]);
  });

  it("CSP 沒有放寬：不准 inline script、eval、任意網域", () => {
    // 'unsafe-inline' 一加，XSS 塞進頁面的 <script> 就能跑，CSP 等於沒設；'unsafe-eval' 同理（字串當程式跑）
    const all = Object.values(csp).flat();
    for (const loose of ["'unsafe-inline'", "'unsafe-eval'", "*", "http:", "https:", "data:"]) {
      expect(all, `CSP 不該有 ${loose}`).not.toContain(loose);
    }
  });

  it("CSP 補上不會從 default-src 繼承的那幾條", () => {
    expect(csp["frame-ancestors"]).toEqual(["'none'"]); // 不准被嵌進別人的網頁（點擊劫持）
    expect(csp["base-uri"]).toEqual(["'none'"]); // 不准用 <base> 把相對網址導去別的網站
    expect(csp["form-action"]).toEqual(["'self'"]); // 表單只能送回自己網站
    expect(csp["object-src"]).toEqual(["'none'"]); // 不准 <object>、<embed> 這類外掛
  });

  it("其他安全標頭", () => {
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY"); // 不支援 frame-ancestors 的舊瀏覽器看這個
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  });
});
