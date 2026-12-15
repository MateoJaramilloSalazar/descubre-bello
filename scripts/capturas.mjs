// Capturas de control por fase (PLAN §12): 390×844 y 1440×900.
// Uso: node scripts/capturas.mjs <url-base> <carpeta-salida> [ruta…]
// Requiere que `out/` esté servido (npm run preview).
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const [base = "http://localhost:3000", salida = "capturas", ...rutas] = process.argv.slice(2);
const paginas = rutas.length ? rutas : ["/"];
const VISTAS = [
  {
    nombre: "movil-390x844",
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  },
  { nombre: "escritorio-1440x900", width: 1440, height: 900, deviceScaleFactor: 1 },
];

mkdirSync(salida, { recursive: true });
const navegador = await chromium.launch({ channel: "chrome" });
const externas = new Set();

for (const vista of VISTAS) {
  const { nombre, width, height, ...resto } = vista;
  const ctx = await navegador.newContext({
    viewport: { width, height },
    locale: "es-CO",
    ...resto,
  });
  const page = await ctx.newPage();
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (!["localhost", "127.0.0.1"].includes(u.hostname) && u.protocol !== "data:")
      externas.add(r.url());
  });

  for (const ruta of paginas) {
    await page.goto(base + ruta, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(3600); // deja terminar la entrada del tren
    // Recorre la página y los carruseles para disparar la carga diferida.
    await page.evaluate(async () => {
      const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
      for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.8) {
        scrollTo(0, y);
        await pausa(120);
      }
      for (const el of document.querySelectorAll(".carrusel")) {
        el.scrollLeft = el.scrollWidth;
        await pausa(300);
        el.scrollLeft = 0;
      }
      scrollTo(0, 0);
      const cargas = Promise.all(
        [...document.images].map((i) =>
          i.complete
            ? null
            : new Promise((r) => {
                i.addEventListener("load", r, { once: true });
                i.addEventListener("error", r, { once: true });
              }),
        ),
      );
      await Promise.race([cargas, pausa(4000)]);
      await pausa(400);
    });
    const slug = ruta === "/" ? "inicio" : ruta.replace(/\//g, "-").replace(/^-|-$/g, "");
    await page.screenshot({ path: join(salida, `${slug}-${nombre}-pantalla.png`) });
    await page.screenshot({ path: join(salida, `${slug}-${nombre}-completa.png`), fullPage: true });

    const prueba = page.locator("[data-prueba=unicode-range]");
    if (await prueba.count()) {
      await prueba.scrollIntoViewIfNeeded();
      await prueba.screenshot({ path: join(salida, `${slug}-${nombre}-prueba-unicode.png`) });
      // Qué fuentes dibujaron realmente los glifos (Chrome DevTools Protocol).
      const cdp = await ctx.newCDPSession(page);
      await cdp.send("DOM.enable");
      await cdp.send("CSS.enable");
      const { root } = await cdp.send("DOM.getDocument", { depth: -1 });
      const { nodeIds } = await cdp.send("DOM.querySelectorAll", {
        nodeId: root.nodeId,
        selector: "[data-prueba=unicode-range] p",
      });
      for (const nodeId of nodeIds.slice(1)) {
        const { outerHTML } = await cdp.send("DOM.getOuterHTML", { nodeId });
        const texto = outerHTML
          .replace(/<[^>]+>/g, "")
          .replace(/&amp;/g, "&")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">");
        const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
        console.log(
          `[${nombre}] «${texto.slice(0, 48)}» →`,
          fonts
            .map((f) => `${f.familyName}${f.isCustomFont ? "" : " (sistema)"}: ${f.glyphCount}`)
            .join(" · "),
        );
      }
      await cdp.detach();
    }
  }
  await ctx.close();
}

await navegador.close();
console.log(
  externas.size
    ? `✕ Peticiones externas:\n${[...externas].join("\n")}`
    : "✓ Ninguna petición a servicios externos.",
);
