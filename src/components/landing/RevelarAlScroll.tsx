"use client";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { CURVA, gsap, useGSAP } from "@/lib/animacion";

gsap.registerPlugin(ScrollTrigger);

/**
 * Aparición al hacer scroll (GSAP ScrollTrigger) para todo lo que hay dentro
 * del contenedor padre:
 *  - [data-revelar]: bloques que suben y aparecen en cascada.
 *  - .coleccion-item: estampillas que se «pegan» en el álbum, por filas.
 * Sin JavaScript o con «reducir movimiento» todo se ve desde el principio.
 */
export function RevelarAlScroll() {
  const marca = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const raiz = marca.current?.parentElement;
    if (!raiz) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const bloques = gsap.utils.toArray<HTMLElement>("[data-revelar]", raiz);
      const estampillas = gsap.utils.toArray<HTMLElement>(".coleccion-item", raiz);

      gsap.set(bloques, { autoAlpha: 0, y: 48 });
      ScrollTrigger.batch(bloques, {
        start: "top 90%",
        once: true,
        onEnter: (lote) =>
          gsap.to(lote, {
            autoAlpha: 1,
            y: 0,
            duration: 1.1,
            ease: CURVA.entra,
            stagger: 0.12,
          }),
      });

      // Cada estampilla llega girada y se asienta con un pequeño rebote.
      gsap.set(estampillas, {
        autoAlpha: 0,
        y: 90,
        scale: 0.9,
        rotation: (i: number) => (i % 2 ? 7 : -7),
      });
      ScrollTrigger.batch(estampillas, {
        start: "top 92%",
        once: true,
        onEnter: (lote) =>
          gsap.to(lote, {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            rotation: 0,
            duration: 1.1,
            ease: "back.out(1.3)",
            stagger: 0.09,
          }),
      });
    });
  });

  return <span ref={marca} hidden />;
}
