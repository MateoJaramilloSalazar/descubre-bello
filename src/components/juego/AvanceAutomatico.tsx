"use client";

/* eslint-disable @next/next/no-img-element -- sitio estático: <img> normal (PLAN §9) */
import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/animacion";

/**
 * En lugar de un botón: un aviso con una barra de carga por la que avanza
 * una locomotora pequeña. Al llenarse (segundos), pasa sola a la pantalla
 * siguiente. El aviso se anuncia a lectores de pantalla (role="status").
 * Con movimiento reducido no hay animación, pero el tiempo se respeta igual.
 */
export function AvanceAutomatico({
  mensaje,
  detalle,
  segundos,
  alTerminar,
}: {
  mensaje: string;
  detalle?: string;
  segundos: number;
  alTerminar: () => void;
}) {
  const caja = useRef<HTMLDivElement>(null);
  // Siempre la última función (el padre puede volver a crearla al pintar).
  const terminar = useRef(alTerminar);
  useEffect(() => {
    terminar.current = alTerminar;
  });

  useGSAP(
    () => {
      gsap.delayedCall(segundos, () => terminar.current());
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Avance con ritmo de carga real: arranca, se detiene un poco y remata.
        gsap
          .timeline()
          .fromTo(
            "[data-barra]",
            { scaleX: 0 },
            { scaleX: 1, duration: segundos, ease: "power1.inOut" },
            0,
          )
          .fromTo(
            "[data-tren-carga]",
            { left: "0%" },
            { left: "100%", duration: segundos, ease: "power1.inOut" },
            0,
          );
        // Traqueteo de la locomotora mientras avanza.
        gsap.to("[data-tren-carga] img", {
          y: -2,
          duration: 0.14,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
        // Los puntos suspensivos laten.
        gsap.to("[data-punto]", {
          opacity: 0.15,
          duration: 0.5,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          stagger: 0.18,
        });
      });
    },
    { scope: caja },
  );

  return (
    <div
      ref={caja}
      role="status"
      className="flex w-full max-w-sm flex-col items-center text-center"
    >
      <p className="titulo-display text-[1.5rem] leading-tight text-navy sm:text-[1.75rem]">
        {mensaje}
        <span aria-hidden="true">
          <span data-punto>.</span>
          <span data-punto>.</span>
          <span data-punto>.</span>
        </span>
      </p>
      {detalle && <p className="mt-2 text-base text-navy/70">{detalle}</p>}

      <div aria-hidden="true" className="relative mt-8 w-full px-7">
        <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-navy/10">
          <div
            data-barra
            className="absolute inset-0 origin-left rounded-full bg-naranja"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
        <div className="absolute inset-x-7 bottom-1.5">
          <div data-tren-carga className="absolute bottom-0 left-0 w-14 -translate-x-1/2">
            <img
              src="/assets/web/locomotora-640.webp"
              alt=""
              width={640}
              height={427}
              className="h-auto w-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
