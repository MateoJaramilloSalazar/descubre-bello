"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/animacion";

const BOCANADAS = 5;

/**
 * Bocanadas de humo (GSAP, decorativo): cada una nace pequeña en la
 * chimenea, crece, deriva hacia atrás con un recorrido distinto cada vez y
 * se desvanece. Con «reducir movimiento» no hay humo.
 */
export function Humo({ className = "" }: { className?: string }) {
  const caja = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("span", caja.current).forEach((bocanada, i) => {
          gsap
            .timeline({ repeat: -1, repeatRefresh: true, delay: i * 0.72 })
            .fromTo(
              bocanada,
              { xPercent: 0, yPercent: 0, scale: 0.35 },
              {
                xPercent: () => gsap.utils.random(-70, -30),
                yPercent: () => gsap.utils.random(-190, -140),
                scale: () => gsap.utils.random(1.4, 1.9),
                duration: 3.6,
                ease: "power1.out",
              },
            )
            .fromTo(bocanada, { opacity: 0 }, { opacity: 0.9, duration: 0.5, ease: "none" }, 0)
            .to(bocanada, { opacity: 0, duration: 2.4, ease: "power1.in" }, 1.2);
        });
      });
    },
    { scope: caja },
  );

  return (
    <span ref={caja} aria-hidden="true" className={`humo pointer-events-none ${className}`}>
      {Array.from({ length: BOCANADAS }, (_, i) => (
        <span key={i} />
      ))}
    </span>
  );
}
