"use client";

import { Draggable } from "gsap/Draggable";
import { Flip } from "gsap/Flip";
import { useLayoutEffect, useRef } from "react";
import { gsap, sinMovimiento, useGSAP } from "@/lib/animacion";
import type { Opcion } from "@/lib/juego/tipos";
import { IconoArrastrar, IconoBajar, IconoBien, IconoMal, IconoSubir } from "./Iconos";

gsap.registerPlugin(Draggable, Flip);

/** Separación entre tarjetas (gap-3). */
const SEPARACION = 12;

const tarjetasDe = (lista: HTMLElement | null) =>
  Array.from(lista?.querySelectorAll<HTMLElement>("[data-orden-id]") ?? []);

/**
 * Ordenar: tarjetas con «Subir» y «Bajar» (como pide el guion) y, además,
 * arrastre con dedo o mouse.
 * Animación (GSAP): al arrastrar, la tarjeta se levanta y las demás le abren
 * espacio; al soltar o al usar los botones, todas se acomodan con Flip.
 * Tras confirmar, las tarjetas fuera de lugar se sacuden.
 */
export function RetoOrdenar({
  opciones,
  orden,
  alCambiar,
  bloqueado,
  clave,
  etiquetadoPor,
}: {
  opciones: Opcion[];
  orden: string[];
  alCambiar: (orden: string[]) => void;
  bloqueado: boolean;
  clave: string[];
  etiquetadoPor: string;
}) {
  const lista = useRef<HTMLUListElement>(null);
  const antesDeMover = useRef<Flip.FlipState | null>(null);
  const texto = (id: string) => opciones.find((o) => o.id === id)?.texto ?? id;

  /** Guarda dónde se ven las tarjetas, las suelta y aplica el orden nuevo. */
  function cambiar(nuevo: string[]) {
    const tarjetas = tarjetasDe(lista.current);
    if (!sinMovimiento()) antesDeMover.current = Flip.getState(tarjetas);
    // Corta cualquier acomodo en curso (clics seguidos) y parte de cero.
    gsap.killTweensOf(tarjetas);
    gsap.set(tarjetas, { clearProps: "transform,zIndex,boxShadow" });
    alCambiar(nuevo);
  }

  function mover(i: number, delta: number) {
    const j = i + delta;
    if (j < 0 || j >= orden.length) return;
    const nuevo = orden.slice();
    [nuevo[i], nuevo[j]] = [nuevo[j], nuevo[i]];
    cambiar(nuevo);
  }

  // Con el orden nuevo ya en el DOM, cada tarjeta viaja desde donde se veía.
  useLayoutEffect(() => {
    const estado = antesDeMover.current;
    if (!estado) return;
    antesDeMover.current = null;
    Flip.from(estado, {
      targets: tarjetasDe(lista.current),
      duration: 0.5,
      ease: "power3.out",
    });
  }, [orden]);

  // Arrastre: la tarjeta sigue al dedo y las demás le abren espacio.
  // Los Draggable se destruyen con kill() (no revert()): revertirlos
  // devolvería las tarjetas a la posición que tenían al crearse.
  useLayoutEffect(() => {
    if (bloqueado) return;
    const arrastres: Draggable[] = [];
    const tarjetas = tarjetasDe(lista.current);
    let medidas: DOMRect[] = [];
    let destino = 0;

    tarjetas.forEach((tarjeta, desde) => {
      const [arrastre] = Draggable.create(tarjeta, {
        type: "y",
        bounds: lista.current,
        zIndexBoost: true,
        onPress() {
          medidas = tarjetas.map((t) => t.getBoundingClientRect());
          destino = desde;
        },
        onDragStart() {
          gsap.to(tarjeta, {
            scale: 1.03,
            boxShadow: "0 16px 32px rgb(19 40 90 / 0.22)",
            duration: 0.2,
          });
        },
        onDrag() {
          const propia = medidas[desde];
          // Pasa a otra tarjeta cuando su borde cruza la mitad de esa tarjeta.
          const arriba = propia.top + this.y;
          const abajo = arriba + propia.height;
          destino = desde;
          medidas.forEach((m, k) => {
            const mitad = m.top + m.height / 2;
            if (k < desde && arriba < mitad) destino = Math.min(destino, k);
            if (k > desde && abajo > mitad) destino = Math.max(destino, k);
          });
          const paso = propia.height + SEPARACION;
          tarjetas.forEach((t, k) => {
            if (k === desde) return;
            let y = 0;
            if (desde < destino && k > desde && k <= destino) y = -paso;
            if (destino < desde && k >= destino && k < desde) y = paso;
            gsap.to(t, { y, duration: 0.28, ease: "power2.out", overwrite: "auto" });
          });
        },
        onRelease() {
          gsap.to(tarjeta, { scale: 1, boxShadow: "0 0 0 rgb(19 40 90 / 0)", duration: 0.25 });
          if (destino === desde) {
            gsap.to(tarjeta, { y: 0, duration: 0.35, ease: "power3.out" });
            return;
          }
          const nuevo = orden.slice();
          const [movida] = nuevo.splice(desde, 1);
          nuevo.splice(destino, 0, movida);
          cambiar(nuevo);
        },
      });
      arrastres.push(arrastre);
    });
    return () => arrastres.forEach((a) => a.kill());
    // `cambiar` usa el orden de este render, igual que los Draggable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orden, bloqueado]);

  // Al confirmar: las que quedaron fuera de lugar se sacuden.
  const yaBloqueado = useRef(bloqueado);
  useGSAP(
    () => {
      if (!bloqueado || yaBloqueado.current) return;
      yaBloqueado.current = true;
      if (sinMovimiento()) return;
      // (GSAP falla con keyframes sobre una lista vacía.)
      const fuera = tarjetasDe(lista.current).filter((t, i) => clave[i] !== t.dataset.ordenId);
      if (!fuera.length) return;
      gsap.to(fuera, {
        keyframes: { x: [0, -9, 8, -6, 4, 0] },
        duration: 0.55,
        ease: "power1.out",
        stagger: 0.06,
        delay: 0.35,
      });
    },
    { dependencies: [bloqueado], scope: lista },
  );

  return (
    <div>
      <p id={`${etiquetadoPor}-ayuda`} className="mb-3 text-base text-navy/80">
        Usa «Subir» y «Bajar», o arrastra las tarjetas. Arriba va el primero.
      </p>
      <ul
        ref={lista}
        aria-labelledby={etiquetadoPor}
        aria-describedby={`${etiquetadoPor}-ayuda`}
        className="grid gap-3"
      >
        {orden.map((id, i) => {
          const bien = bloqueado && clave[i] === id;
          const lugarCorrecto = clave.indexOf(id) + 1;
          return (
            <li
              key={id}
              data-orden-id={id}
              className={`relative flex items-center gap-2 rounded-2xl border-2 bg-blanco py-2 pr-2 pl-3 ${
                bloqueado ? (bien ? "border-verde" : "border-naranja") : "border-navy/20"
              } ${bloqueado ? "" : "cursor-grab touch-none active:cursor-grabbing"}`}
            >
              {!bloqueado && <IconoArrastrar className="size-5 shrink-0 text-navy/45" />}
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-navy font-bold text-blanco"
              >
                {i + 1}
              </span>
              <span className="flex-1 py-1 text-[1.0625rem] leading-snug sm:text-lg">
                <span className="sr-only">Posición {i + 1}: </span>
                {texto(id)}
                {bloqueado && !bien && (
                  <span className="mt-1 block text-base font-bold text-naranja">
                    Va en el lugar {lugarCorrecto}
                  </span>
                )}
              </span>
              {bloqueado ? (
                <span className={bien ? "text-verde" : "text-naranja"}>
                  {bien ? <IconoBien className="size-6" /> : <IconoMal className="size-6" />}
                  <span className="sr-only">{bien ? "En su lugar" : "Fuera de lugar"}</span>
                </span>
              ) : (
                <span className="flex shrink-0 flex-col gap-1 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => mover(i, -1)}
                    disabled={i === 0}
                    aria-label={`Subir: ${texto(id)}`}
                    className="flex size-11 items-center justify-center rounded-full bg-papel text-navy transition-transform active:scale-95 disabled:opacity-35"
                  >
                    <IconoSubir />
                  </button>
                  <button
                    type="button"
                    onClick={() => mover(i, 1)}
                    disabled={i === orden.length - 1}
                    aria-label={`Bajar: ${texto(id)}`}
                    className="flex size-11 items-center justify-center rounded-full bg-papel text-navy transition-transform active:scale-95 disabled:opacity-35"
                  >
                    <IconoBajar />
                  </button>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
