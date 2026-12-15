// Mide el peso transferido y el LCP de la carga inicial en móvil (PLAN §9).
// Uso: node scripts/medir-peso.mjs [url]   (con `out/` servido)
import { chromium } from "@playwright/test";

const url = process.argv[2] ?? "http://localhost:3000/";
const b = await chromium.launch({ channel: "chrome" });
const ctx = await b.newContext({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  deviceScaleFactor: 2,
});
const p = await ctx.newPage();
const cdp = await ctx.newCDPSession(p);
await cdp.send("Network.enable");
const urls = new Map();
const pesos = [];
cdp.on("Network.responseReceived", (e) => urls.set(e.requestId, e.response.url));
cdp.on("Network.loadingFinished", (e) => {
  const u = urls.get(e.requestId);
  if (u && !u.startsWith("data:")) pesos.push([u, e.encodedDataLength]);
});
await p.goto(url, { waitUntil: "networkidle" });
await p.waitForTimeout(3000);
pesos.sort((a, c) => c[1] - a[1]);
for (const [u, n] of pesos)
  console.log(String((n / 1024).toFixed(0)).padStart(5), "KB", new URL(u).pathname);
const total = pesos.reduce((s, [, n]) => s + n, 0);
console.log(
  `TOTAL ${(total / 1024).toFixed(0)} KB · presupuesto 600 KB · ${total / 1024 <= 600 ? "✓" : "✕"}`,
);
const lcp = await p.evaluate(
  () =>
    new Promise((r) =>
      new PerformanceObserver((l) => {
        const e = l.getEntries().at(-1);
        r(
          `${Math.round(e.startTime)} ms · ${e.element?.tagName ?? ""} ${e.url || e.element?.textContent?.slice(0, 30) || ""}`,
        );
      }).observe({ type: "largest-contentful-paint", buffered: true }),
    ),
);
console.log("LCP (local, sin limitar red):", lcp);
await b.close();
