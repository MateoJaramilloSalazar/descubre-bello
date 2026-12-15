"use client";

import { useRef, type KeyboardEvent } from "react";
import { gsap, sinMovimiento, useGSAP } from "@/lib/animacion";
import type { Opcion } from "@/lib/juego/tipos";
import { IconoBien, IconoMal } from "./Iconos";

/**
 * Selección (A, B, C) y verdadero o falso: un radiogroup con foco itinerante.
 * Flechas mueven y seleccionan; Enter o Espacio seleccionan (PLAN §8).
 * Tras confirmar se bloquea y marca la correcta y la elegida.
 * Animación (GSAP): la letra elegida rebota; al confirmar, la respuesta
 * equivocada se sacude y la correcta late.
 */
export function RetoOpciones({
  opciones,
  valor,
  alCambiar,
  bloqueado,
  clave,
  etiquetadoPor,
  variante,
}: {
  opciones: Opcion[];
  valor: string | null;
  alCambiar: (id: string) => void;
  bloqueado: boolean;
  clave: string;
  etiquetadoPor: string;
  variante: "seleccion" | "verdadero_falso";
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const grupo = useRef<HTMLDivElement>(null);
  const previo = useRef({ valor, bloqueado });

  useGSAP(
    () => {
      const antes = previo.current;
      previo.current = { valor, bloqueado };
      if (sinMovimiento()) return;
      const boton = (id: string | null) =>
        grupo.current?.querySelector<HTMLElement>(`[data-opcion="${id}"]`);

      if (!bloqueado && valor && valor !== antes.valor) {
        gsap.fromTo(
          boton(valor)?.querySelector("[data-letra]") ?? boton(valor) ?? [],
          { scale: 0.7 },
          { scale: 1, duration: 0.5, ease: "back.out(3)" },
        );
      }
      if (bloqueado && !antes.bloqueado) {
        const correcta = boton(clave);
        if (valor !== clave && boton(valor)) {
          gsap.to(boton(valor)!, {
            keyframes: { x: [0, -10, 9, -7, 5, -2, 0] },
            duration: 0.6,
            ease: "power1.out",
            delay: 0.3,
          });
        }
        if (correcta) {
          gsap.fromTo(
            correcta,
            { scale: 1 },
            {
              scale: 1.035,
              duration: 0.22,
              ease: "power2.out",
              yoyo: true,
              repeat: 1,
              delay: 0.45,
            },
          );
        }
      }
    },
    { dependencies: [valor, bloqueado], scope: grupo },
  );
  const indiceFoco = Math.max(
    0,
    opciones.findIndex((o) => o.id === valor),
  );

  function teclas(e: KeyboardEvent, i: number) {
    if (bloqueado) return;
    const delta = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (delta === undefined) return;
    e.preventDefault();
    const j = (i + delta + opciones.length) % opciones.length;
    alCambiar(opciones[j].id);
    refs.current[j]?.focus();
  }

  const vf = variante === "verdadero_falso";

  return (
    <div
      ref={grupo}
      role="radiogroup"
      aria-labelledby={etiquetadoPor}
      aria-disabled={bloqueado || undefined}
      className={vf ? "grid grid-cols-2 gap-3" : "grid gap-3"}
    >
      {opciones.map((o, i) => {
        const elegida = valor === o.id;
        const correcta = bloqueado && o.id === clave;
        const fallida = bloqueado && elegida && o.id !== clave;
        return (
          <button
            key={o.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            data-opcion={o.id}
            role="radio"
            aria-checked={elegida}
            aria-disabled={bloqueado || undefined}
            tabIndex={i === indiceFoco ? 0 : -1}
            onClick={() => !bloqueado && alCambiar(o.id)}
            onKeyDown={(e) => teclas(e, i)}
            className={`opcion group relative flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[1.0625rem] leading-snug transition-[transform,background-color,border-color] duration-150 sm:text-lg ${
              vf ? "justify-center py-4 text-center font-bold" : ""
            } ${
              correcta
                ? "border-verde bg-[#e3f2ec]"
                : fallida
                  ? "border-naranja bg-[#fdebe1]"
                  : elegida
                    ? "border-navy bg-amarillo/35"
                    : "border-navy/20 bg-blanco hover:border-navy/50"
            } ${bloqueado ? "cursor-default" : "active:scale-[0.98]"}`}
          >
            {!vf && (
              <span
                aria-hidden="true"
                data-letra
                className={`flex size-9 shrink-0 items-center justify-center rounded-full font-bold ${
                  elegida || correcta ? "bg-navy text-blanco" : "bg-papel text-navy"
                }`}
              >
                {o.id}
              </span>
            )}
            <span className={vf ? "" : "flex-1"}>{o.texto}</span>
            {correcta && (
              <span className="flex shrink-0 items-center gap-1 text-[0.9375rem] font-bold text-verde">
                <IconoBien />
                <span className={vf ? "sr-only" : "sr-only sm:not-sr-only"}>Correcta</span>
              </span>
            )}
            {fallida && (
              <span className="flex shrink-0 items-center gap-1 text-[0.9375rem] font-bold text-naranja">
                <IconoMal />
                <span className={vf ? "sr-only" : "sr-only sm:not-sr-only"}>Tu respuesta</span>
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
