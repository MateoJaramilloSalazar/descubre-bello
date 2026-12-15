import type { CSSProperties } from "react";
import { Estampilla } from "@/components/ui/Estampilla";
import { ESTAMPILLAS } from "@/data/estampillas";

// Giro de reposo de cada estampilla, como pegadas a mano en un álbum.
const GIROS = ["-1.5deg", "1.2deg", "-0.8deg", "1.6deg", "-1.2deg", "0.8deg"];

/**
 * Colección completa de las 24 estampillas (PLAN §6.1, ajustada): columnas
 * con las alternas desfasadas, aparición al hacer scroll y reacción al pasar
 * el mouse. La aparición la hace RevelarAlScroll (GSAP); el hover, landing.css.
 */
export function ColeccionEstampillas() {
  return (
    <section aria-labelledby="titulo-descubre" className="py-16 sm:py-24">
      <div data-revelar className="mx-auto max-w-6xl px-5 text-center sm:px-8">
        <h2 id="titulo-descubre" className="titulo-display text-[2.5rem] sm:text-[3.25rem]">
          Descubre Bello
        </h2>
        <p className="mx-auto mt-3 max-w-[40ch] text-lg text-navy/80">
          Las paradas que te esperan en el mapa y en el viaje.
        </p>
      </div>

      <ul
        aria-label="Las 24 estampillas de Bello"
        className="coleccion mx-auto mt-12 grid max-w-6xl grid-cols-2 gap-x-4 gap-y-8 px-5 pb-16 sm:gap-x-8 sm:gap-y-12 sm:px-8 md:grid-cols-4 lg:gap-x-10"
      >
        {ESTAMPILLAS.map((e, i) => (
          <li
            key={e.numero}
            className="coleccion-item"
            style={{ "--giro": GIROS[i % GIROS.length] } as CSSProperties}
          >
            <div className="estampilla-album">
              <Estampilla
                src={e.src480}
                ancho={480}
                alto={642}
                nombre={e.nombre}
                numero={e.numero}
              />
            </div>
            <p className="mx-auto mt-4 max-w-[30ch] text-center text-[0.9375rem] leading-snug text-navy/80 sm:text-base">
              {e.frase}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
