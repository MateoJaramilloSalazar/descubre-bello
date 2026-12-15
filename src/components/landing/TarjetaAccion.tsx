import type { ReactNode } from "react";

/** Tarjeta de acción grande y táctil de la landing (PLAN §6.1). */
export function TarjetaAccion({
  id,
  etiqueta,
  titulo,
  texto,
  children,
}: {
  id: string;
  etiqueta: string;
  titulo: string;
  texto: string;
  children: ReactNode;
}) {
  return (
    <article
      data-revelar
      aria-labelledby={id}
      className="relative flex flex-col items-center overflow-hidden text-center rounded-[1.75rem] border border-navy/10 bg-blanco p-6 pt-7 shadow-[0_1px_0_rgb(19_40_90/0.06),0_18px_40px_-24px_rgb(19_40_90/0.35)] sm:p-8"
    >
      <p className="etiqueta text-sm text-azul">{etiqueta}</p>
      <h2
        id={id}
        className="titulo-display mt-2 max-w-[13ch] text-[2rem] text-navy sm:max-w-[13ch] sm:text-[2.375rem]"
      >
        {titulo}
      </h2>
      <p className="mt-3 mb-7 max-w-[36ch] text-[1.0625rem] text-navy/80">{texto}</p>
      <div className="mt-auto flex w-full justify-center">{children}</div>
    </article>
  );
}
