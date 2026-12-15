import type { ReactNode } from "react";

/**
 * Las 16 piezas coleccionables (PLAN §5.3): íconos planos y redondeados en
 * colores de la paleta, sin contornos negros. 4 familias × 4 variantes.
 * Bloqueada: silueta en menta al 40 %.
 */

const NOMBRES = [
  [
    "Choza con paja amarilla",
    "Choza con puerta verde",
    "Choza con ventana azul",
    "Choza con humo de fogón",
  ],
  ["Vagón de pasajeros", "Vagón de carga", "Tolva de carbón", "Cabús"],
  [
    "Carrete de hilo naranja",
    "Carrete de hilo teal",
    "Carrete de hilo amarillo",
    "Carrete de hilo azul",
  ],
  ["Barranquero", "Colibrí", "Azulejo", "Toche"],
];

export function nombrePieza(pieza: number) {
  return NOMBRES[Math.floor(pieza / 4)][pieza % 4];
}

type Color = (c: string) => string;

const N = "var(--navy)";
const AZ = "var(--azul)";
const TE = "var(--teal)";
const ME = "var(--menta)";
const VE = "var(--verde)";
const NA = "var(--naranja)";
const AM = "var(--amarillo)";
const BL = "var(--blanco)";
const MADERA = "#b9794a";
const BAHAREQUE = "#efdcb7";

function choza(v: number, c: Color) {
  return (
    <>
      {v === 3 && (
        <g fill={c(ME)}>
          <circle cx="44" cy="12" r="4" />
          <circle cx="49" cy="7" r="3" />
        </g>
      )}
      {v === 3 && <rect x="40" y="16" width="6" height="10" rx="1.5" fill={c(MADERA)} />}
      <rect x="13" y="30" width="38" height="24" rx="2" fill={c(BAHAREQUE)} />
      <path
        d="M6 33 32 12l26 21c1.5 1.2.6 3.5-1.3 3.5H7.3c-1.9 0-2.8-2.3-1.3-3.5Z"
        fill={c(v === 0 ? AM : "#d9a441")}
      />
      <path
        d="M14 30h36"
        stroke={c(v === 0 ? "#e0a800" : "#b98a2f")}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect x="27" y="38" width="10" height="16" rx="2" fill={c(v === 1 ? VE : MADERA)} />
      <rect x="40" y="38" width="7" height="7" rx="1.5" fill={c(v === 2 ? AZ : MADERA)} />
      <rect x="17" y="38" width="7" height="7" rx="1.5" fill={c(v === 2 ? AZ : MADERA)} />
      <rect x="9" y="54" width="46" height="3" rx="1.5" fill={c(VE)} />
    </>
  );
}

function vagon(v: number, c: Color) {
  const ruedas = (
    <g fill={c(N)}>
      <circle cx="18" cy="49" r="5" />
      <circle cx="46" cy="49" r="5" />
    </g>
  );
  const chasis = <rect x="6" y="42" width="52" height="4" rx="2" fill={c(N)} />;
  if (v === 0)
    return (
      <>
        <path d="M8 22c0-3 2-5 5-5h38c3 0 5 2 5 5v20H8V22Z" fill={c(AZ)} />
        <path d="M6 18c0-2 1-3 3-3h46c2 0 3 1 3 3v1H6v-1Z" fill={c(N)} />
        <g fill={c(AM)}>
          <rect x="13" y="24" width="9" height="9" rx="2" />
          <rect x="27.5" y="24" width="9" height="9" rx="2" />
          <rect x="42" y="24" width="9" height="9" rx="2" />
        </g>
        <rect x="8" y="37" width="48" height="2" fill={c(AM)} />
        {chasis}
        {ruedas}
      </>
    );
  if (v === 1)
    return (
      <>
        <rect x="8" y="17" width="48" height="25" rx="2" fill={c(NA)} />
        <rect x="24" y="21" width="16" height="17" rx="1" fill={c("#c44508")} />
        <path d="M24 21l16 17M40 21 24 38" stroke={c(NA)} strokeWidth="2" />
        {chasis}
        {ruedas}
      </>
    );
  if (v === 2)
    return (
      <>
        <g fill={c(N)}>
          <circle cx="20" cy="19" r="5" />
          <circle cx="29" cy="16" r="6" />
          <circle cx="38" cy="18" r="5" />
          <circle cx="46" cy="20" r="4" />
        </g>
        <path d="M6 20h52l-7 22H13L6 20Z" fill={c(AZ)} />
        <path d="M11 27h42" stroke={c(ME)} strokeWidth="2" />
        {chasis}
        {ruedas}
      </>
    );
  return (
    <>
      <rect x="24" y="10" width="16" height="10" rx="2" fill={c(TE)} />
      <rect x="28" y="13" width="8" height="5" rx="1" fill={c(AM)} />
      <path d="M8 24c0-3 2-5 5-5h38c3 0 5 2 5 5v18H8V24Z" fill={c(TE)} />
      <path d="M6 20h52" stroke={c(N)} strokeWidth="3" strokeLinecap="round" />
      <g fill={c(AM)}>
        <rect x="14" y="26" width="8" height="8" rx="2" />
        <rect x="42" y="26" width="8" height="8" rx="2" />
      </g>
      <rect x="27" y="25" width="10" height="17" rx="1.5" fill={c(VE)} />
      {chasis}
      {ruedas}
    </>
  );
}

function hilo(v: number, c: Color) {
  const color = [NA, TE, AM, AZ][v];
  return (
    <>
      <rect x="14" y="8" width="36" height="7" rx="3.5" fill={c(MADERA)} />
      <rect x="14" y="49" width="36" height="7" rx="3.5" fill={c(MADERA)} />
      <rect x="18" y="15" width="28" height="34" fill={c(color)} />
      <g stroke={c(BL)} strokeOpacity=".45" strokeWidth="1.6">
        <path d="M18 21 46 25M18 29l28 4M18 37l28 4M18 45l28 3" />
      </g>
      <path
        d="M46 40c6 2 9 7 8 13"
        fill="none"
        stroke={c(color)}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </>
  );
}

function ave(v: number, c: Color) {
  if (v === 0)
    // Barranquero: cola larga con raquetas.
    return (
      <>
        <path d="M30 40 16 58" stroke={c(TE)} strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="14" cy="59" rx="4" ry="3" fill={c(AZ)} transform="rotate(-50 14 59)" />
        <ellipse cx="34" cy="30" rx="15" ry="11" fill={c(VE)} />
        <circle cx="44" cy="20" r="8" fill={c(TE)} />
        <path d="M51 21h7l-7 3Z" fill={c(N)} />
        <circle cx="45" cy="19" r="2.6" fill={c(N)} />
        <circle cx="45" cy="19" r="1" fill={c(NA)} />
        <path d="M24 28c6 8 16 9 20 4" fill={c(TE)} />
      </>
    );
  if (v === 1)
    // Colibrí: pico largo y alas abiertas.
    return (
      <>
        <path d="M30 30C22 16 12 12 6 14c6 6 12 14 22 19Z" fill={c(TE)} />
        <ellipse cx="34" cy="36" rx="12" ry="8" fill={c(VE)} transform="rotate(-20 34 36)" />
        <circle cx="44" cy="28" r="6" fill={c(VE)} />
        <path d="M49 27 62 22l-12 7Z" fill={c(N)} />
        <circle cx="45" cy="27" r="1.6" fill={c(BL)} />
        <path d="M24 42 16 54l12-8Z" fill={c(N)} />
        <path
          d="M38 38c-3 4-8 5-12 4"
          fill="none"
          stroke={c(NA)}
          strokeWidth="3"
          strokeLinecap="round"
        />
      </>
    );
  if (v === 2)
    // Azulejo: redondo y azul.
    return (
      <>
        <path d="M14 40 4 50l14-4Z" fill={c(AZ)} />
        <circle cx="30" cy="36" r="16" fill={c(TE)} />
        <path d="M18 34c6 10 18 12 26 6-4 9-16 12-24 6Z" fill={c(AZ)} />
        <circle cx="40" cy="24" r="9" fill={c(TE)} />
        <path d="M48 24h8l-8 4Z" fill={c(N)} />
        <circle cx="42" cy="22" r="2" fill={c(N)} />
        <path d="M26 52v6M34 52v6" stroke={c(N)} strokeWidth="2" strokeLinecap="round" />
      </>
    );
  // Toche: naranja con ala negra (navy).
  return (
    <>
      <path d="M12 38 4 46l12-3Z" fill={c(N)} />
      <ellipse cx="30" cy="36" rx="16" ry="13" fill={c(NA)} />
      <path d="M18 32c8 0 16 6 18 14-10 2-18-4-18-14Z" fill={c(N)} />
      <circle cx="42" cy="22" r="9" fill={c(NA)} />
      <path d="M50 22h9l-9 5Z" fill={c(N)} />
      <circle cx="44" cy="20" r="2" fill={c(N)} />
      <path d="M38 27h8" stroke={c(N)} strokeWidth="3" strokeLinecap="round" />
      <path d="M26 49v8M34 49v8" stroke={c(N)} strokeWidth="2" strokeLinecap="round" />
    </>
  );
}

const FAMILIAS: Array<(v: number, c: Color) => ReactNode> = [choza, vagon, hilo, ave];

export function Pieza({
  pieza,
  bloqueada = false,
  className = "size-12",
  decorativa = false,
}: {
  pieza: number;
  bloqueada?: boolean;
  className?: string;
  /** true cuando el texto que la acompaña ya la nombra. */
  decorativa?: boolean;
}) {
  const color: Color = bloqueada ? () => "var(--menta)" : (x) => x;
  const nombre = nombrePieza(pieza);
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role={decorativa ? undefined : "img"}
      aria-hidden={decorativa ? true : undefined}
      aria-label={decorativa ? undefined : bloqueada ? `${nombre} (por ganar)` : nombre}
      focusable="false"
    >
      <g opacity={bloqueada ? 0.4 : 1}>{FAMILIAS[Math.floor(pieza / 4)](pieza % 4, color)}</g>
    </svg>
  );
}
