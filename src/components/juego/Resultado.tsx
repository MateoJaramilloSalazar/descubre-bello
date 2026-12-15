"use client";

import { useRef, useSyncExternalStore } from "react";
import { claseBoton, IconoDescarga, IconoFlecha } from "@/components/ui/Boton";
import { SITIO } from "@/config/sitio";
import { gsap, useGSAP } from "@/lib/animacion";
import { DATOS, PIEZAS_POR_ESTACION, RETOS_POR_ESTACION, TOTAL_RETOS } from "@/lib/juego/datos";
import { nivelPorAciertos, porcentaje } from "@/lib/juego/niveles";
import type { EstadoJuego } from "@/lib/juego/tipos";
import { track } from "@/lib/track";
import { IconoBien, IconoMal } from "./Iconos";
import { Insignia } from "./Insignia";
import { Pieza } from "./Pieza";

const sinSuscripcion = () => () => {};

/**
 * Llegada y resultado (PLAN §6.2 paso 8): puntaje sobre 32, porcentaje con
 * un decimal, insignia con su mensaje, boleto completo y los botones del guion.
 * Animación (GSAP): la insignia entra girando y se asienta, el puntaje cuenta
 * desde cero y los sellos del boleto se estampan uno tras otro.
 */
export function Resultado({
  estado,
  alVerRespuestas,
  alVolverAViajar,
}: {
  estado: EstadoJuego;
  alVerRespuestas: () => void;
  alVolverAViajar: () => void;
}) {
  const escena = useRef<HTMLDivElement>(null);
  const contador = useRef<HTMLSpanElement>(null);
  const nivel = nivelPorAciertos(estado.aciertos, DATOS.niveles);
  // «Invitar» (compartir el enlace del juego) solo si el navegador lo soporta (sin hidratación distinta).
  const puedeCompartir = useSyncExternalStore(
    sinSuscripcion,
    () => typeof navigator.share === "function",
    () => false,
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ delay: 0.35 });
        tl.from("[data-insignia]", {
          scale: 0.2,
          rotation: -220,
          duration: 1.3,
          ease: "back.out(1.5)",
        }).fromTo(
          "[data-rayos]",
          { scale: 0.3, opacity: 0.9 },
          { scale: 1.6, opacity: 0, duration: 1.1, ease: "power2.out" },
          0.75,
        );

        // Cuenta los aciertos (el texto real está oculto para lectores aparte).
        const cuenta = { n: 0 };
        tl.to(
          cuenta,
          {
            n: estado.aciertos,
            duration: 1.4,
            ease: "power2.out",
            snap: { n: 1 },
            onUpdate: () => {
              if (contador.current) {
                contador.current.textContent = `${cuenta.n} de ${TOTAL_RETOS} aciertos · ${porcentaje(cuenta.n)}`;
              }
            },
          },
          0.3,
        );

        tl.from(
          "[data-sello-final]",
          {
            scale: 0,
            rotation: -60,
            duration: 0.5,
            ease: "back.out(2.6)",
            stagger: { each: 0.035 },
          },
          0.9,
        );
      });
    },
    { scope: escena },
  );

  async function compartir() {
    try {
      await navigator.share({
        title: DATOS.titulo,
        text: `Obtuve la insignia «${nivel.insignia}» en ${DATOS.titulo}. ¡Súbete tú también y descubre Bello!`,
        url: SITIO.url + "/ferrocarril/",
      });
    } catch {
      // La persona canceló: no pasa nada.
    }
  }

  return (
    <div ref={escena} className="mx-auto max-w-5xl px-5 pb-20 sm:px-8">
      <div className="flex flex-col items-center text-center">
        <p className="etiqueta text-sm text-azul">Llegada · Fin del recorrido</p>
        <h1
          tabIndex={-1}
          data-foco-pantalla
          className="titulo-display mt-2 text-[clamp(2.25rem,9vw,3.75rem)] leading-[1.04] outline-none"
        >
          {nivel.insignia}
        </h1>

        <div className="relative mt-6">
          <span
            data-rayos
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-amarillo opacity-0"
          />
          <div data-insignia className="relative -rotate-6">
            <Insignia nombre={nivel.insignia} className="size-44 sm:size-52" />
          </div>
        </div>

        <p className="mt-6 text-[1.375rem] font-bold tabular-nums sm:text-2xl">
          <span ref={contador} aria-hidden="true">
            {estado.aciertos} de {TOTAL_RETOS} aciertos · {porcentaje(estado.aciertos)}
          </span>
          <span className="sr-only">
            {estado.aciertos} de {TOTAL_RETOS} aciertos · {porcentaje(estado.aciertos)}
          </span>
        </p>
        <p className="mt-3 max-w-[56ch] text-lg leading-relaxed sm:text-xl">{nivel.mensaje}</p>

        <div className="mt-8 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center">
          <button type="button" onClick={alVerRespuestas} className={claseBoton("secundario")}>
            Ver mis respuestas
          </button>
          <button type="button" onClick={alVolverAViajar} className={claseBoton("principal")}>
            Volver a viajar
            <IconoFlecha />
          </button>
          {puedeCompartir && (
            <button type="button" onClick={compartir} className={claseBoton("texto")}>
              Invita a tus amigos a descubrir Bello
            </button>
          )}
        </div>
      </div>

      {/* Boleto completo: las 4 colecciones y las marcas por reto. */}
      <section aria-labelledby="titulo-boleto" className="boleto mt-12 bg-blanco px-5 py-6 sm:px-8">
        <h2 id="titulo-boleto" className="titulo-display text-[1.75rem]">
          Tu boleto
        </h2>
        <ol className="mt-4 grid gap-5 sm:grid-cols-2">
          {DATOS.estaciones.map((e) => {
            const desde = (e.id - 1) * RETOS_POR_ESTACION;
            return (
              <li key={e.id} className="rounded-2xl bg-papel/70 p-4">
                <p className="etiqueta text-[0.8125rem] text-azul">Estación {e.id}</p>
                <p className="titulo-display text-[1.25rem] leading-tight">{e.nombre}</p>
                <ul className="mt-2 flex gap-1" aria-label={`Colección: ${e.coleccion}`}>
                  {Array.from({ length: PIEZAS_POR_ESTACION }, (_, k) => {
                    const p = (e.id - 1) * PIEZAS_POR_ESTACION + k;
                    return (
                      <li key={p}>
                        <Pieza
                          pieza={p}
                          bloqueada={!estado.piezas.includes(p)}
                          className="size-11"
                        />
                      </li>
                    );
                  })}
                </ul>
                <ol className="mt-3 flex flex-wrap gap-1.5" aria-label="Sellos">
                  {estado.respuestas.slice(desde, desde + RETOS_POR_ESTACION).map((r, k) => (
                    <li
                      key={k}
                      data-sello-final
                      className={`flex size-7 items-center justify-center rounded-full border-2 ${
                        r?.acierto
                          ? "border-verde bg-verde text-blanco"
                          : "border-naranja bg-blanco text-naranja"
                      }`}
                    >
                      {r?.acierto ? (
                        <IconoBien className="size-4" />
                      ) : (
                        <IconoMal className="size-4" />
                      )}
                      <span className="sr-only">
                        Reto {desde + k + 1}: {r?.acierto ? "acertado" : "fallado"}
                      </span>
                    </li>
                  ))}
                </ol>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Cierre del guion: descarga del mapa. */}
      <div className="mt-10 flex flex-col items-center text-center">
        <a
          href={SITIO.mapaPdf}
          download={SITIO.mapaNombreDescarga}
          type="application/pdf"
          onClick={() => track("descarga_mapa")}
          className={claseBoton("principal", "w-full sm:w-auto")}
        >
          <IconoDescarga />
          Descubre Bello: explora su mapa turístico
          <span className="sr-only">(PDF, {SITIO.mapaPeso})</span>
        </a>
      </div>
    </div>
  );
}
