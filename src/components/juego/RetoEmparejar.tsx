"use client";

import { useRef, useState } from "react";
import { gsap, sinMovimiento, useGSAP } from "@/lib/animacion";
import type { Opcion } from "@/lib/juego/tipos";
import { IconoBien, IconoDeshacer, IconoMal } from "./Iconos";

// Cada par comparte número y color (el color nunca va solo: lleva el número).
const COLORES_PAR = ["bg-azul text-blanco", "bg-verde text-blanco", "bg-navy text-blanco"];

/**
 * Emparejar: se toca un elemento (izquierda) y luego su pareja (derecha).
 * El par queda marcado con un número compartido. Se puede deshacer cada par.
 * Todo son botones: funciona igual con teclado (PLAN §8).
 * Animación (GSAP): al formar un par, sus dos números aparecen con un rebote;
 * al confirmar, los pares equivocados se sacuden.
 */
export function RetoEmparejar({
  elementos,
  opciones,
  pares,
  alCambiar,
  bloqueado,
  clave,
  etiquetadoPor,
}: {
  elementos: Opcion[];
  opciones: Opcion[];
  pares: Record<string, string>;
  alCambiar: (pares: Record<string, string>) => void;
  bloqueado: boolean;
  clave: Record<string, string>;
  etiquetadoPor: string;
}) {
  // Empieza con el primer lugar listo para emparejar.
  const [activo, setActivo] = useState<string | null>(
    bloqueado ? null : (elementos[0]?.id ?? null),
  );
  const numeroDe = (elemento: string) => elementos.findIndex((e) => e.id === elemento);
  const elementoDeOpcion = (opcion: string) =>
    Object.keys(pares).find((e) => pares[e] === opcion) ?? null;
  const textoOpcion = (id: string) => opciones.find((o) => o.id === id)?.texto ?? id;

  const caja = useRef<HTMLDivElement>(null);
  const previo = useRef({ pares, bloqueado });
  useGSAP(
    () => {
      const antes = previo.current;
      previo.current = { pares, bloqueado };
      if (sinMovimiento()) return;
      const nuevos = Object.keys(pares).filter((e) => pares[e] !== antes.pares[e]);
      nuevos.forEach((e) => {
        gsap.fromTo(
          gsap.utils.toArray(`[data-par="${e}"]`, caja.current),
          { scale: 0, rotation: -90 },
          { scale: 1, rotation: 0, duration: 0.55, ease: "back.out(2.6)", stagger: 0.12 },
        );
      });
      const mal = gsap.utils.toArray("[data-par-mal]", caja.current);
      // (GSAP falla con keyframes sobre una lista vacía.)
      if (bloqueado && !antes.bloqueado && mal.length) {
        gsap.to(mal, {
          keyframes: { x: [0, -9, 8, -6, 4, 0] },
          duration: 0.55,
          ease: "power1.out",
          stagger: 0.06,
          delay: 0.35,
        });
      }
    },
    { dependencies: [pares, bloqueado], scope: caja },
  );

  function elegirElemento(id: string) {
    setActivo(id);
  }

  function elegirOpcion(opcion: string) {
    if (!activo) return;
    const nuevos = { ...pares };
    const previo = elementoDeOpcion(opcion);
    if (previo) delete nuevos[previo];
    nuevos[activo] = opcion;
    alCambiar(nuevos);
    // Sigue con el siguiente elemento sin pareja, si lo hay.
    setActivo(elementos.find((e) => !nuevos[e.id])?.id ?? null);
  }

  function deshacer(elemento: string) {
    const nuevos = { ...pares };
    delete nuevos[elemento];
    alCambiar(nuevos);
    setActivo(elemento);
  }

  const insignia = (k: number, elemento: string) => (
    <span
      aria-hidden="true"
      data-par={elemento}
      className={`flex size-8 shrink-0 items-center justify-center rounded-full text-[0.9375rem] font-bold ${COLORES_PAR[k % COLORES_PAR.length]}`}
    >
      {k + 1}
    </span>
  );

  return (
    <div ref={caja}>
      <p id={`${etiquetadoPor}-ayuda`} className="mb-3 text-base text-navy/80">
        {bloqueado
          ? "Así quedaron tus parejas."
          : activo
            ? `Ahora elige la pareja de «${elementos.find((e) => e.id === activo)?.texto}».`
            : "Toca un lugar y luego su pista."}
      </p>

      <div
        role="group"
        aria-labelledby={etiquetadoPor}
        aria-describedby={`${etiquetadoPor}-ayuda`}
        className="grid gap-5 md:grid-cols-2 md:gap-6"
      >
        <ul className="grid content-start gap-3" aria-label="Lugares">
          {elementos.map((e, k) => {
            const par = pares[e.id];
            const bien = bloqueado && clave[e.id] === par;
            return (
              <li key={e.id}>
                <div
                  data-par-mal={bloqueado && !bien ? "" : undefined}
                  className={`flex items-center gap-2 rounded-2xl border-2 bg-blanco p-2 pl-3 ${
                    bloqueado
                      ? bien
                        ? "border-verde"
                        : "border-naranja"
                      : activo === e.id
                        ? "border-navy bg-amarillo/35"
                        : "border-navy/20"
                  }`}
                >
                  <button
                    type="button"
                    disabled={bloqueado}
                    aria-pressed={activo === e.id}
                    onClick={() => elegirElemento(e.id)}
                    className="flex min-h-11 flex-1 items-center gap-3 text-left text-[1.0625rem] leading-snug font-bold sm:text-lg"
                  >
                    {par ? (
                      insignia(k, e.id)
                    ) : (
                      <span
                        aria-hidden="true"
                        className="size-8 shrink-0 rounded-full border-2 border-dashed border-navy/40"
                      />
                    )}
                    <span>
                      {e.texto}
                      <span className="sr-only">
                        {par ? `, emparejado con: ${textoOpcion(par)}` : ", sin pareja"}
                      </span>
                    </span>
                  </button>
                  {bloqueado ? (
                    <span className={bien ? "pr-2 text-verde" : "pr-2 text-naranja"}>
                      {bien ? <IconoBien className="size-6" /> : <IconoMal className="size-6" />}
                      <span className="sr-only">
                        {bien ? "Pareja correcta" : "Pareja incorrecta"}
                      </span>
                    </span>
                  ) : (
                    par && (
                      <button
                        type="button"
                        onClick={() => deshacer(e.id)}
                        aria-label={`Deshacer el par de ${e.texto}`}
                        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-papel text-navy active:scale-95"
                      >
                        <IconoDeshacer />
                      </button>
                    )
                  )}
                </div>
                {bloqueado && !bien && (
                  <p className="mt-1 pl-3 text-base text-navy">
                    <span className="font-bold text-verde">Correcta:</span>{" "}
                    {textoOpcion(clave[e.id])}
                  </p>
                )}
              </li>
            );
          })}
        </ul>

        <ul className="grid content-start gap-3" aria-label="Pistas">
          {opciones.map((o) => {
            const elemento = elementoDeOpcion(o.id);
            const k = elemento ? numeroDe(elemento) : -1;
            return (
              <li key={o.id}>
                <button
                  type="button"
                  disabled={bloqueado || !activo}
                  onClick={() => elegirOpcion(o.id)}
                  className={`flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 bg-blanco px-3 py-2 text-left text-[1.0625rem] leading-snug transition-[transform,border-color] duration-150 sm:text-lg ${
                    activo && !bloqueado
                      ? "border-navy/50 hover:border-navy active:scale-[0.98]"
                      : "border-navy/20"
                  } disabled:cursor-default`}
                >
                  {k >= 0 && elemento ? (
                    insignia(k, elemento)
                  ) : (
                    <span
                      aria-hidden="true"
                      className="size-8 shrink-0 rounded-full border-2 border-dashed border-navy/40"
                    />
                  )}
                  <span>
                    {o.texto}
                    {elemento && (
                      <span className="sr-only">, emparejada con: {elementos[k].texto}</span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
