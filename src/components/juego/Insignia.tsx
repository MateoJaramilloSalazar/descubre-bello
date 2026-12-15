/**
 * Insignias finales (PLAN §5.4): sello postal redondo festoneado con un
 * ícono. El nombre va en HTML (Palmtick) junto a la insignia.
 */

const INSIGNIAS: Record<
  string,
  { fondo: string; acento: string; icono: "lupa" | "brujula" | "maleta" | "locomotora" }
> = {
  "Curioso de Bello": { fondo: "var(--teal)", acento: "var(--navy)", icono: "lupa" },
  "Explorador de Bello": { fondo: "var(--azul)", acento: "var(--amarillo)", icono: "brujula" },
  "Buen viajero": { fondo: "var(--verde)", acento: "var(--amarillo)", icono: "maleta" },
  "Viajero Bellanita": { fondo: "var(--naranja)", acento: "var(--amarillo)", icono: "locomotora" },
};

// Borde festoneado: 24 ondas alrededor de un círculo de radio 92.
const FESTON = (() => {
  const n = 24;
  const r = 92;
  const bulto = 8;
  let d = "";
  for (let k = 0; k < n; k++) {
    const a0 = (k / n) * Math.PI * 2;
    const a1 = ((k + 1) / n) * Math.PI * 2;
    const am = (a0 + a1) / 2;
    const p = (a: number, rr: number) =>
      `${(100 + rr * Math.cos(a)).toFixed(2)},${(100 + rr * Math.sin(a)).toFixed(2)}`;
    d += `${k === 0 ? `M${p(a0, r)}` : ""} Q${p(am, r + bulto * 2)} ${p(a1, r)}`;
  }
  return `${d}Z`;
})();

function Icono({ tipo, color }: { tipo: string; color: string }) {
  const trazo = {
    fill: "none",
    stroke: color,
    strokeWidth: 9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (tipo) {
    case "lupa":
      return (
        <g {...trazo}>
          <circle cx="92" cy="92" r="28" />
          <path d="m113 113 24 24" strokeWidth={13} />
        </g>
      );
    case "brujula":
      return (
        <g>
          <circle cx="100" cy="100" r="40" {...trazo} />
          <path d="m100 66 12 34-12 34-12-34Z" fill={color} />
          <circle cx="100" cy="100" r="6" fill="var(--blanco)" />
        </g>
      );
    case "maleta":
      return (
        <g>
          <path d="M84 72v-8c0-4 3-7 7-7h18c4 0 7 3 7 7v8" {...trazo} />
          <rect x="60" y="72" width="80" height="62" rx="10" fill={color} />
          <path d="M60 96h80" stroke="var(--verde)" strokeWidth="6" />
          <rect x="93" y="90" width="14" height="12" rx="3" fill="var(--verde)" />
        </g>
      );
    default:
      return (
        <g fill={color}>
          <rect x="58" y="88" width="62" height="34" rx="6" />
          <rect x="112" y="68" width="28" height="54" rx="5" />
          <rect x="68" y="66" width="14" height="24" rx="3" />
          <path d="M58 122h-8l8-14Z" />
          <circle cx="76" cy="130" r="11" />
          <circle cx="124" cy="130" r="11" />
          <circle cx="100" cy="132" r="8" />
          <rect x="117" y="74" width="18" height="14" rx="3" fill="var(--naranja)" />
        </g>
      );
  }
}

export function Insignia({
  nombre,
  className = "size-48",
}: {
  nombre: string;
  className?: string;
}) {
  const i = INSIGNIAS[nombre] ?? INSIGNIAS["Curioso de Bello"];
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true" focusable="false">
      <path d={FESTON} fill={i.fondo} />
      <circle
        cx="100"
        cy="100"
        r="78"
        fill="none"
        stroke="var(--blanco)"
        strokeWidth="3"
        strokeDasharray="2 6"
        strokeLinecap="round"
        opacity=".85"
      />
      <circle cx="100" cy="100" r="66" fill="var(--blanco)" opacity=".14" />
      <Icono tipo={i.icono} color={i.acento} />
    </svg>
  );
}
