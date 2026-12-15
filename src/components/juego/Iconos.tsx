/** Íconos del juego en SVG (✓ y ✕ no existen en Ageo ni en DM Sans). */

const BASE = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

export function IconoBien({ className = "size-5" }: { className?: string }) {
  return (
    <svg {...BASE} strokeWidth={3} className={className}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

export function IconoMal({ className = "size-5" }: { className?: string }) {
  return (
    <svg {...BASE} strokeWidth={3} className={className}>
      <path d="m6.5 6.5 11 11m0-11-11 11" />
    </svg>
  );
}

export function IconoSubir({ className = "size-5" }: { className?: string }) {
  return (
    <svg {...BASE} strokeWidth={2.6} className={className}>
      <path d="M12 19V5m0 0-6 6m6-6 6 6" />
    </svg>
  );
}

export function IconoBajar({ className = "size-5" }: { className?: string }) {
  return (
    <svg {...BASE} strokeWidth={2.6} className={className}>
      <path d="M12 5v14m0 0-6-6m6 6 6-6" />
    </svg>
  );
}

export function IconoArrastrar({ className = "size-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {[7, 12, 17].map((y) => (
        <g key={y}>
          <circle cx="9" cy={y} r="1.6" />
          <circle cx="15" cy={y} r="1.6" />
        </g>
      ))}
    </svg>
  );
}

export function IconoDeshacer({ className = "size-5" }: { className?: string }) {
  return (
    <svg {...BASE} strokeWidth={2.4} className={className}>
      <path d="M9 7 4 12l5 5M4 12h10a6 6 0 0 1 0 12h-2" transform="translate(0 -3)" />
    </svg>
  );
}
