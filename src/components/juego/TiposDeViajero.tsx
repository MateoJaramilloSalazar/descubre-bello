import { DATOS, TOTAL_RETOS } from "@/lib/juego/datos";
import { Insignia } from "./Insignia";

/**
 * Los tipos de viajero posibles, en la portada y al inicio del juego. Nombres
 * y rangos salen de la tabla `niveles` (la misma de la pantalla final).
 */
export function TiposDeViajero({ className = "bg-crema/70" }: { className?: string }) {
  return (
    <section
      aria-labelledby="tipos-de-viajero"
      className={`w-full rounded-3xl px-4 py-6 text-center sm:px-8 ${className}`}
    >
      <h2
        id="tipos-de-viajero"
        className="titulo-display text-[1.6rem] leading-tight text-navy sm:text-3xl"
      >
        ¿Qué tipo de viajero eres?
      </h2>
      <p className="mx-auto mt-2 max-w-[44ch] text-base leading-snug text-navy/80">
        Al final del viaje recibes tu insignia, según cuántas de las {TOTAL_RETOS} respuestas
        aciertes.
      </p>
      <ol className="mt-5 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-4">
        {DATOS.niveles.map((nivel) => (
          <li key={nivel.insignia} className="flex flex-col items-center">
            <Insignia nombre={nivel.insignia} className="size-20 sm:size-24" />
            <span className="mt-2 text-[0.95rem] leading-tight font-bold text-navy">
              {nivel.insignia}
            </span>
            <span className="mt-1 text-sm text-navy/70">
              {nivel.min} a {nivel.max} aciertos
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
