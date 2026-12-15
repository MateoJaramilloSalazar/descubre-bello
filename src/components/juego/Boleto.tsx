"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/animacion";
import { PIEZAS_POR_ESTACION, RETOS_POR_ESTACION } from "@/lib/juego/datos";
import type { Estacion, RespuestaGuardada } from "@/lib/juego/tipos";
import { IconoBien, IconoMal } from "./Iconos";
import { Pieza } from "./Pieza";

/**
 * Boleto del viajero (PLAN §5 y §6.2): borde troquelado, la estación, el
 * avance «3 de 8», los sellos de la estación y sus 4 piezas.
 * Animación (GSAP): al confirmar, el sello del reto se marca con un rebote y
 * una onda; la pieza ganada aterriza en su lugar (llega volando desde el modal).
 */
export function Boleto({
  estacion,
  indiceActual,
  respuestas,
  piezas,
  className = "",
}: {
  estacion: Estacion;
  indiceActual: number;
  respuestas: (RespuestaGuardada | null)[];
  piezas: number[];
  className?: string;
}) {
  const caja = useRef<HTMLElement>(null);
  const desde = (estacion.id - 1) * RETOS_POR_ESTACION;
  const posicion = indiceActual - desde + 1;
  const sellos = respuestas.slice(desde, desde + RETOS_POR_ESTACION);
  const primeraPieza = (estacion.id - 1) * PIEZAS_POR_ESTACION;
  const contestados = respuestas.filter(Boolean).length;
  const previo = useRef({ contestados, piezas: piezas.length });

  // Solo anima lo que cambió desde el render anterior (no al montar).
  useGSAP(
    () => {
      const antes = previo.current;
      previo.current = { contestados, piezas: piezas.length };
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (contestados > antes.contestados) {
        const sello = caja.current?.querySelector(`[data-sello="${indiceActual}"]`);
        const onda = caja.current?.querySelector(`[data-onda="${indiceActual}"]`);
        if (sello) {
          gsap.fromTo(
            sello,
            { scale: 1.9, rotation: -40 },
            { scale: 1, rotation: 0, duration: 0.8, ease: "elastic.out(1.2, 0.45)", delay: 0.25 },
          );
        }
        if (onda) {
          gsap.fromTo(
            onda,
            { scale: 1, opacity: 0.7 },
            { scale: 2.4, opacity: 0, duration: 0.7, ease: "power2.out", delay: 0.3 },
          );
        }
      }
      if (piezas.length > antes.piezas) {
        const nueva = caja.current?.querySelector(`[data-pieza-boleto="${piezas.at(-1)}"]`);
        if (nueva) {
          gsap.fromTo(
            nueva,
            // Aterriza: llega volando desde el modal y se asienta en su lugar.
            { scale: 1.45 },
            { scale: 1, duration: 0.7, ease: "elastic.out(1.1, 0.45)" },
          );
        }
      }
    },
    { dependencies: [contestados, piezas.length], scope: caja },
  );

  return (
    <section
      ref={caja}
      aria-label={`Boleto · Estación ${estacion.id}: ${estacion.nombre}`}
      className={`boleto relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 bg-blanco px-4 py-3 text-navy sm:px-7 ${className}`}
    >
      <div className="min-w-0">
        <p className="etiqueta text-[0.8125rem] text-azul">
          Estación {estacion.id}
          <span className="hidden sm:inline"> · {estacion.etapa}</span>
        </p>
        <p className="truncate text-base font-bold sm:text-lg">{estacion.nombre}</p>
      </div>
      <p className="text-right text-base font-bold tabular-nums sm:text-lg">
        Reto {Math.min(posicion, RETOS_POR_ESTACION)} de {RETOS_POR_ESTACION}
      </p>

      {/* Riel de progreso: un sello por reto de la estación. */}
      <ol aria-label="Sellos de la estación" className="flex items-center gap-1 sm:gap-1.5">
        {sellos.map((r, k) => {
          const actual = desde + k === indiceActual && !r;
          const estado = r
            ? r.acierto
              ? "acertado"
              : "fallado"
            : actual
              ? "en curso"
              : "pendiente";
          return (
            <li key={k} className="relative flex size-5 items-center justify-center sm:size-6">
              <span className="sr-only">
                Reto {k + 1}: {estado}
              </span>
              <span
                aria-hidden="true"
                data-onda={desde + k}
                className="absolute inset-0 rounded-full border-2 border-current opacity-0"
                style={{ color: r?.acierto ? "var(--verde)" : "var(--naranja)" }}
              />
              <span
                aria-hidden="true"
                data-sello={desde + k}
                className={`flex size-5 items-center justify-center rounded-full border-2 sm:size-6 ${
                  r
                    ? r.acierto
                      ? "border-verde bg-verde text-blanco"
                      : "border-naranja bg-blanco text-naranja"
                    : actual
                      ? "border-navy bg-amarillo"
                      : "border-dashed border-navy/35"
                }`}
              >
                {r ? (
                  r.acierto ? (
                    <IconoBien className="size-3 sm:size-3.5" />
                  ) : (
                    <IconoMal className="size-3 sm:size-3.5" />
                  )
                ) : null}
              </span>
            </li>
          );
        })}
      </ol>

      <ul aria-label="Piezas de la estación" className="flex items-center gap-0.5 sm:gap-1">
        {Array.from({ length: PIEZAS_POR_ESTACION }, (_, k) => {
          const p = primeraPieza + k;
          return (
            <li key={p} data-pieza-boleto={p}>
              <Pieza pieza={p} bloqueada={!piezas.includes(p)} className="size-7 sm:size-10" />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
