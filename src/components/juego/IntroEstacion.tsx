"use client";

import { SplitText } from "gsap/SplitText";
import { useRef, type CSSProperties } from "react";
import { claseBoton, IconoFlecha } from "@/components/ui/Boton";
import { Estampilla } from "@/components/ui/Estampilla";
import { CURVA, gsap, useGSAP } from "@/lib/animacion";
import { DATOS, RETOS_POR_ESTACION } from "@/lib/juego/datos";
import { estampillaDeReto } from "@/lib/juego/presentacion";
import type { Estacion } from "@/lib/juego/tipos";

gsap.registerPlugin(SplitText);

/**
 * Intro de estación (PLAN §6.2 paso 3): nombre, etapa, el texto del guion y
 * las estampillas de los lugares que se visitan en ella.
 * Animación (GSAP): el nombre sube palabra por palabra desde una máscara,
 * como un letrero que se descubre; las estampillas se reparten en abanico,
 * como cartas sobre la mesa; el resto llega en la cascada del Escenario.
 */

/** Estampillas (sin repetir) de los retos de una estación. */
function estampillasDeEstacion(id: number) {
  const retos = DATOS.retos.slice((id - 1) * RETOS_POR_ESTACION, id * RETOS_POR_ESTACION);
  const vistas = new Set<string>();
  return retos
    .map(estampillaDeReto)
    .filter((e) => (vistas.has(e.src) ? false : (vistas.add(e.src), true)));
}
export function IntroEstacion({
  estacion,
  color,
  alContinuar,
}: {
  estacion: Estacion;
  /** Color de fondo de la bienvenida (texto y botón van en blanco). */
  color: string;
  alContinuar: () => void;
}) {
  const titulo = useRef<HTMLHeadingElement>(null);
  const abanico = useRef<HTMLUListElement>(null);
  const estampillas = estampillasDeEstacion(estacion.id);
  const mitad = (estampillas.length - 1) / 2;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const palabras = SplitText.create(titulo.current, {
          type: "words",
          mask: "words",
          tag: "span",
        });
        gsap.from(palabras.words, {
          yPercent: 110,
          rotation: 4,
          duration: 1.1,
          ease: CURVA.entra,
          stagger: 0.08,
          delay: 0.2,
          onComplete: () => palabras.revert(),
        });
      });
    },
    { scope: titulo },
  );

  // Las estampillas se reparten desde abajo, una tras otra, y caen en su giro.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("li", {
          y: 120,
          x: (i) => (mitad - i) * 30,
          rotation: (i) => (i - mitad) * -14,
          opacity: 0,
          duration: 0.9,
          ease: "back.out(1.4)",
          stagger: 0.07,
          delay: 0.45,
          clearProps: "transform,opacity",
        });
      });
    },
    { scope: abanico },
  );

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-5 pt-6 pb-20 text-center text-blanco sm:px-8 sm:pt-12">
      <p className="etiqueta text-sm text-blanco/90">
        Estación {estacion.id} · {estacion.etapa}
      </p>
      <h1
        ref={titulo}
        tabIndex={-1}
        data-foco-pantalla
        data-propia
        className="titulo-display mt-3 text-[clamp(2.5rem,11vw,4.5rem)] leading-[1.02] text-balance outline-none"
      >
        {estacion.nombre}
      </h1>
      <p className="mt-6 max-w-[48ch] text-lg leading-relaxed sm:text-xl">{estacion.intro}</p>

      {/* Móvil: filas de tres. Desde md: abanico, como cartas sobre la mesa. */}
      <ul
        ref={abanico}
        aria-label={`Lugares de esta estación: ${estampillas.map((e) => e.nombre.replace(/\n/g, " ")).join(", ")}`}
        className="mt-10 flex w-full flex-wrap justify-center gap-x-3 gap-y-5 pb-4 md:w-[min(94vw,880px)] md:flex-nowrap md:gap-0"
      >
        {estampillas.map((e, i) => (
          <li
            key={e.src}
            aria-hidden="true"
            className="estampilla-abanico w-[30%] max-w-[130px] md:-ml-3 md:w-28 md:max-w-none md:first:ml-0"
            style={{ zIndex: i }}
          >
            {/* El giro va en un envoltorio: GSAP anima el transform del li. */}
            <div
              className="[rotate:var(--giro-movil)] md:[translate:0_var(--baja)] md:[rotate:var(--giro)]"
              style={
                {
                  "--giro": `${(i - mitad) * 3.5}deg`,
                  "--giro-movil": `${i % 2 ? 2.5 : -2.5}deg`,
                  "--baja": `${Math.abs(i - mitad) * 6}px`,
                } as CSSProperties
              }
            >
              <Estampilla
                src={e.src}
                ancho={480}
                alto={642}
                nombre={e.nombre}
                numero={e.numero}
                alt=""
              />
            </div>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={alContinuar}
        className={claseBoton(
          "principal",
          "mt-8 w-full !bg-blanco shadow-[0_2px_0_rgb(19_40_90/0.3)] hover:!bg-blanco/90 sm:w-auto",
        )}
        style={{ color }}
      >
        Continuar
        <IconoFlecha />
      </button>
    </div>
  );
}
