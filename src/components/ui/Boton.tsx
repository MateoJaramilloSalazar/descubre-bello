/**
 * Estilos de botón (PLAN §4.2):
 * - principal: fondo naranja, texto blanco. El blanco sobre naranja da 3,66:1,
 *   así que el texto va en Ageo Bold ≥ 19 px (texto grande AA ≥ 3:1).
 * - secundario: borde navy, texto navy.
 * Alto mínimo 56 px (PLAN §6.1). Se usa en <a>, <Link> y <button>.
 */
export type VarianteBoton = "principal" | "secundario" | "texto";

const BASE =
  "inline-flex min-h-14 items-center justify-center gap-2.5 rounded-full px-6 text-center font-bold select-none " +
  "transition-[transform,background-color,box-shadow] duration-150 active:scale-[0.98] motion-reduce:transition-none";

const VARIANTES: Record<VarianteBoton, string> = {
  principal:
    "bg-naranja text-blanco text-[1.1875rem] shadow-[0_2px_0_rgb(19_40_90/0.25)] hover:bg-[#d24c0b] hover:shadow-[0_3px_0_rgb(19_40_90/0.3)]",
  secundario:
    "border-2 border-navy text-navy text-[1.0625rem] bg-blanco/60 hover:bg-navy hover:text-blanco",
  texto:
    "min-h-11 px-3 text-navy text-base underline decoration-navy/40 underline-offset-4 hover:decoration-navy",
};

export function claseBoton(variante: VarianteBoton = "principal", extra = "") {
  return `${BASE} ${VARIANTES[variante]} ${extra}`;
}

export function IconoDescarga({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path
        d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconoFlecha({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path
        d="M5 12h13m0 0-5-5m5 5-5 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
