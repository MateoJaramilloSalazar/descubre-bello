// Comprueba que el unicode-range escrito en src/app/fonts.ts sea idéntico al
// de src/app/unicode-range-ageo.ts (fuente de verdad, PLAN §4.3).
// next/font exige literales en sus opciones, por eso el valor está duplicado.
import { readFileSync } from "node:fs";

const fuente = readFileSync(new URL("../src/app/unicode-range-ageo.ts", import.meta.url), "utf8");
const fonts = readFileSync(new URL("../src/app/fonts.ts", import.meta.url), "utf8");

const esperado = fuente.match(/["'](U\+0000[^"']*)["']/)?.[1];
if (!esperado) {
  console.error("✕ No se encontró UNICODE_RANGE_AGEO en unicode-range-ageo.ts");
  process.exit(1);
}

const usados = [...fonts.matchAll(/"(U\+0000[^"]*)"/g)].map((m) => m[1]);
const declaracionesAgeo = (fonts.match(/Ageo-[A-Za-z]+\.woff2/g) ?? []).length > 0;

if (!declaracionesAgeo || usados.length !== 2 || usados.some((u) => u !== esperado)) {
  console.error(
    "✕ El unicode-range de Ageo en src/app/fonts.ts no coincide con src/app/unicode-range-ageo.ts.\n" +
      "  Los 18 caracteres con marca de agua podrían mostrarse con el sello «PERSONAL USE ONLY».",
  );
  process.exit(1);
}
console.log("✓ unicode-range de Ageo verificado en los 2 grupos de @font-face.");
