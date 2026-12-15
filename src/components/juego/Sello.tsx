"use client";

import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/animacion";

gsap.registerPlugin(DrawSVGPlugin);

/**
 * Matasellos que cae sobre la estampilla al confirmar (PLAN §6.2 paso 5).
 * Acierto: «¡Correcto!», ✓ y verde. Error: «Casi», ✕ y naranja.
 * Es decorativo: el resultado se anuncia en texto aparte (aria-live).
 *
 * Animación (GSAP): baja girando y acelera hasta el golpe; la estampilla
 * acusa el impacto, el sello se aplasta y rebota, y luego se entinta el trazo
 * de los aros y del ✓ o ✕.
 */
export function Sello({ acierto }: { acierto: boolean }) {
  const caja = useRef<HTMLDivElement>(null);
  const color = acierto ? "var(--verde)" : "var(--naranja)";

  useGSAP(
    () => {
      const sello = caja.current;
      const estampilla = sello?.closest("figure");
      if (!sello) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.from(sello, { autoAlpha: 0, duration: 0.2 });
      });
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const trazos = sello.querySelectorAll("[data-trazo]");
        gsap
          .timeline()
          .set(trazos, { drawSVG: "0%" })
          .fromTo(
            sello,
            { scale: 2.3, rotation: -34, autoAlpha: 0 },
            { scale: 1, rotation: -12, autoAlpha: 1, duration: 0.3, ease: "power4.in" },
          )
          // Golpe: la estampilla se hunde un instante.
          .fromTo(
            estampilla ?? [],
            { y: 0, scale: 1 },
            { y: 5, scale: 0.985, duration: 0.07, ease: "power2.out", yoyo: true, repeat: 1 },
          )
          .fromTo(
            sello,
            { scaleX: 1.12, scaleY: 0.88 },
            { scaleX: 1, scaleY: 1, duration: 0.7, ease: "elastic.out(1.1, 0.4)" },
            "<",
          )
          .to(
            trazos,
            { drawSVG: "100%", duration: 0.45, ease: "power2.out", stagger: 0.08 },
            "<0.05",
          );
      });
    },
    { scope: caja },
  );

  return (
    <div
      ref={caja}
      aria-hidden="true"
      className="pointer-events-none absolute inset-[14%] drop-shadow-[0_2px_0_rgb(255_255_255/0.6)]"
    >
      <svg viewBox="0 0 200 200" focusable="false" className="h-full w-full">
        <defs>
          <path id={`arco-${acierto}`} d="M100 100m-68 0a68 68 0 1 1 136 0a68 68 0 1 1-136 0" />
        </defs>
        <circle cx="100" cy="100" r="94" fill="var(--blanco)" fillOpacity=".82" />
        <circle
          data-trazo
          cx="100"
          cy="100"
          r="90"
          fill="none"
          stroke={color}
          strokeWidth="7"
          transform="rotate(-90 100 100)"
        />
        <circle
          data-trazo
          cx="100"
          cy="100"
          r="54"
          fill="none"
          stroke={color}
          strokeWidth="4"
          transform="rotate(90 100 100)"
        />
        <text fill={color} style={{ font: "700 17px var(--pila-ageo)", letterSpacing: "0.22em" }}>
          <textPath href={`#arco-${acierto}`} startOffset="2%">
            BELLO · ANTIOQUIA · FERROCARRIL BELLANITA ·
          </textPath>
        </text>
        {acierto ? (
          <path
            data-trazo
            d="m78 92 15 15 30-32"
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <>
            <path
              data-trazo
              d="m82 72 36 36"
              fill="none"
              stroke={color}
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              data-trazo
              d="m118 72-36 36"
              fill="none"
              stroke={color}
              strokeWidth="12"
              strokeLinecap="round"
            />
          </>
        )}
        <text
          x="100"
          y="134"
          textAnchor="middle"
          fill={color}
          style={{ font: "700 22px var(--pila-ageo)" }}
        >
          {acierto ? "¡Correcto!" : "Casi"}
        </text>
      </svg>
    </div>
  );
}
