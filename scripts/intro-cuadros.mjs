// Captura la intro de la landing cuadro a cuadro para revisarla.
// Uso: node scripts/intro-cuadros.mjs [url] [carpeta]   (con `out/` servido)
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const base = process.argv[2] ?? "http://localhost:3001";
const dir = process.argv[3] ?? "capturas/intro";
mkdirSync(dir, { recursive: true });
const MOMENTOS = [300, 700, 1100, 1500, 1900, 2300, 2800, 3600, 4500];

for (const [nombre, viewport] of [
  ["movil", { width: 390, height: 844 }],
  ["escritorio", { width: 1440, height: 900 }],
]) {
  const b = await chromium.launch({ channel: "chrome" });
  const p = await b.newPage({ viewport });
  const errores = [];
  p.on("pageerror", (e) => errores.push(e.message));
  await p.goto(base + "/", { waitUntil: "commit" });
  const t0 = Date.now();
  for (const ms of MOMENTOS) {
    const espera = ms - (Date.now() - t0);
    if (espera > 0) await p.waitForTimeout(espera);
    await p.screenshot({ path: `${dir}/${nombre}-${String(ms).padStart(4, "0")}.png` });
  }
  console.log(nombre, errores.length ? `✕ ${errores.join(" | ")}` : "✓ sin errores");
  await b.close();
}
