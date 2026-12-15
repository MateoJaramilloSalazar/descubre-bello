import { DM_Sans } from "next/font/google";
import localFont from "next/font/local";

/**
 * Tipografías (PLAN §4.3).
 *
 * - Ageo (versión Trial) trae 18 caracteres con sello «PERSONAL USE ONLY».
 *   Cada @font-face de Ageo lleva un `unicode-range` que los excluye, así el
 *   navegador los dibuja con la siguiente fuente de la pila: DM Sans.
 * - `adjustFontFallback: false` en Ageo es obligatorio: si no, next/font
 *   insertaría «Ageo Fallback» (Arial) en la pila ANTES de DM Sans y los
 *   caracteres excluidos saldrían en Arial.
 * - `preload` se define por llamada, no por archivo. Para precargar solo
 *   Regular y Bold, Ageo se declara en dos grupos que comparten el mismo
 *   `font-family: 'Ageo'` (el navegador los une en una sola familia).
 */

export const dmSans = DM_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "700"],
  display: "swap",
  variable: "--font-dmsans",
  // Solo entra como respaldo de los caracteres excluidos de Ageo.
  preload: false,
});

export const ageo = localFont({
  src: [
    { path: "../../public/assets/fonts/Ageo-Regular.woff2", weight: "400", style: "normal" },
    { path: "../../public/assets/fonts/Ageo-Bold.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
  variable: "--font-ageo",
  preload: true,
  adjustFontFallback: false,
  declarations: [
    { prop: "font-family", value: "ageo" },
    {
      prop: "unicode-range",
      // = UNICODE_RANGE_AGEO (src/app/unicode-range-ageo.ts). next/font solo acepta
      // literales; scripts/verificar-unicode-range.mjs comprueba que coincidan.
      value:
        "U+0000, U+000D, U+0020-0022, U+0024, U+0027-0029, U+002C-003A, U+003F, U+0041-005A, U+005F-007A, U+007E, U+00A0-017F, U+0192, U+0218-021B, U+0237, U+02C6-02C7, U+02C9, U+02D8-02DD, U+0313, U+0394, U+03A9, U+03BC, U+03C0, U+1E80-1E85, U+1E9E, U+2013-2014, U+2018-201A, U+201C-201E, U+2021-2022, U+2026, U+2030, U+2039-203A, U+2044, U+20A3-20A4, U+20A7, U+2113, U+2122, U+2126, U+212E, U+2202, U+2206, U+220F, U+2211-2212, U+2215, U+2219-221A, U+221E, U+222B, U+2248, U+2260, U+2264-2265, U+24C5, U+25CA, U+E132-E133, U+FB00-FB04",
    },
  ],
});

export const ageoPesosExtra = localFont({
  src: [
    { path: "../../public/assets/fonts/Ageo-Light.woff2", weight: "300", style: "normal" },
    { path: "../../public/assets/fonts/Ageo-Medium.woff2", weight: "500", style: "normal" },
    { path: "../../public/assets/fonts/Ageo-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "../../public/assets/fonts/Ageo-ExtraBold.woff2", weight: "800", style: "normal" },
  ],
  display: "swap",
  variable: "--font-ageo-extra",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: "font-family", value: "ageo" },
    {
      prop: "unicode-range",
      // = UNICODE_RANGE_AGEO (src/app/unicode-range-ageo.ts). next/font solo acepta
      // literales; scripts/verificar-unicode-range.mjs comprueba que coincidan.
      value:
        "U+0000, U+000D, U+0020-0022, U+0024, U+0027-0029, U+002C-003A, U+003F, U+0041-005A, U+005F-007A, U+007E, U+00A0-017F, U+0192, U+0218-021B, U+0237, U+02C6-02C7, U+02C9, U+02D8-02DD, U+0313, U+0394, U+03A9, U+03BC, U+03C0, U+1E80-1E85, U+1E9E, U+2013-2014, U+2018-201A, U+201C-201E, U+2021-2022, U+2026, U+2030, U+2039-203A, U+2044, U+20A3-20A4, U+20A7, U+2113, U+2122, U+2126, U+212E, U+2202, U+2206, U+220F, U+2211-2212, U+2215, U+2219-221A, U+221E, U+222B, U+2248, U+2260, U+2264-2265, U+24C5, U+25CA, U+E132-E133, U+FB00-FB04",
    },
  ],
});

export const palmtick = localFont({
  src: "../../public/assets/fonts/Palmtick-Regular.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--font-palmtick",
  preload: true,
  // Palmtick es una serifa de display: su respaldo métrico es Times.
  adjustFontFallback: "Times New Roman",
});

export const fontVariables = [
  ageo.variable,
  ageoPesosExtra.variable,
  palmtick.variable,
  dmSans.variable,
].join(" ");
