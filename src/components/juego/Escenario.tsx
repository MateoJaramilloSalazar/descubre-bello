"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { CURVA, gsap, sinMovimiento, useGSAP } from "@/lib/animacion";

/** Pasa el foco al título de la pantalla nueva (lectores de pantalla y teclado). */
function enfocarPantalla() {
  const titulos = document.querySelectorAll<HTMLElement>("[data-foco-pantalla]");
  const visible = Array.from(titulos).find((t) => t.offsetParent !== null);
  visible?.focus({ preventScroll: true });
}

/**
 * Cambio de pantalla como un vagón (GSAP): la pantalla actual arranca hacia
 * la izquierda, la nueva entra por la derecha frenando y sus bloques llegan en
 * cascada. Mientras sale, la pantalla vieja no recibe clics (inert).
 *
 * `vista` identifica la pantalla: si cambia, hay transición; si no, el
 * contenido se actualiza en su lugar (por ejemplo, al confirmar un reto).
 * Un bloque con data-propia anima su propia entrada y queda fuera de la cascada.
 *
 * Los cambios grandes (mapa, estación, resultado) no deslizan: una cortina de
 * franjas con los colores de Bello sube, cubre la pantalla y sigue de largo
 * dejando ver la nueva, como las barridas de color de un motion graphic.
 */

const FRANJAS = ["var(--azul)", "var(--teal)", "var(--amarillo)", "var(--naranja)"];

/** Entre retos se desliza; para cualquier otra pantalla pasa la cortina. */
const conCortina = (vista: string) => !vista.startsWith("reto-");
export function Escenario({ vista, children }: { vista: string; children: ReactNode }) {
  const [escena, setEscena] = useState({ vista, nodo: children });
  const caja = useRef<HTMLDivElement>(null);
  const pendiente = useRef({ vista, nodo: children });
  const saliendo = useRef(false);
  const primera = useRef(true);
  const cortina = useRef<HTMLDivElement>(null);
  const cubierta = useRef(false);

  // Misma pantalla: se pinta el contenido nuevo sin transición.
  if (vista === escena.vista && children !== escena.nodo) {
    setEscena({ vista, nodo: children });
  }

  // Lo último que pidió el juego; se monta al terminar la salida.
  useEffect(() => {
    pendiente.current = { vista, nodo: children };
  });

  // Salida de la pantalla actual; al terminar se monta la pendiente.
  useEffect(() => {
    const el = caja.current;
    if (!el || vista === escena.vista || saliendo.current) return;
    saliendo.current = true;
    el.inert = true;
    const fin = () => {
      saliendo.current = false;
      setEscena(pendiente.current);
    };
    const franjas = cortina.current?.children;
    if (sinMovimiento()) {
      gsap.to(el, { autoAlpha: 0, duration: 0.15, onComplete: fin });
    } else if (conCortina(vista) && franjas?.length) {
      cubierta.current = true;
      gsap.set(cortina.current, { visibility: "visible" });
      gsap.fromTo(
        franjas,
        { yPercent: 100 },
        { yPercent: 0, duration: 0.5, ease: "power3.in", stagger: 0.06, onComplete: fin },
      );
    } else {
      gsap.to(el, { x: -90, autoAlpha: 0, duration: 0.34, ease: CURVA.sale, onComplete: fin });
    }
  }, [vista, escena.vista]);

  // Entrada de la pantalla nueva (antes del primer pintado). Se anima
  // opacity y no visibility: el foco puede ir al título desde el inicio.
  useGSAP(
    () => {
      const el = caja.current;
      if (!el) return;
      el.inert = false;
      // La primera pantalla ya viene pintada del HTML estático: no se anima
      // el contenedor (cada pantalla puede animar lo suyo).
      if (primera.current) {
        primera.current = false;
        return;
      }
      window.scrollTo({ top: 0 });
      requestAnimationFrame(enfocarPantalla);

      // Tras la cortina: las franjas siguen hacia arriba y destapan la pantalla.
      const franjas = cortina.current?.children;
      const trasCortina = cubierta.current && !!franjas?.length;
      if (trasCortina && franjas) {
        cubierta.current = false;
        gsap.to(franjas, {
          yPercent: -100,
          duration: 0.7,
          ease: "power3.inOut",
          stagger: 0.06,
          delay: 0.05,
          onComplete: () => {
            gsap.set(cortina.current, { visibility: "hidden" });
          },
        });
      }

      if (sinMovimiento()) {
        gsap.fromTo(
          el,
          { opacity: 0, visibility: "visible" },
          { opacity: 1, duration: 0.2, clearProps: "all" },
        );
        return;
      }
      gsap.fromTo(
        el,
        { x: 90, opacity: 0, visibility: "visible" },
        { x: 0, opacity: 1, duration: 0.8, ease: CURVA.entra, clearProps: "all" },
      );
      const raiz = el.firstElementChild;
      const bloques = raiz
        ? Array.from(raiz.children).filter((b) => !(b as HTMLElement).dataset.propia)
        : [];
      gsap.from(bloques, {
        y: 30,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        stagger: 0.07,
        delay: trasCortina ? 0.3 : 0.1,
        clearProps: "transform,opacity",
      });
    },
    { dependencies: [escena.vista], scope: caja },
  );

  // La key por vista monta cada pantalla de cero (estado propio limpio).
  return (
    <>
      <div ref={caja}>
        <Fragment key={escena.vista}>{escena.nodo}</Fragment>
      </div>
      <div
        ref={cortina}
        aria-hidden="true"
        className="pointer-events-none invisible fixed inset-0 z-50 flex overflow-hidden"
      >
        {FRANJAS.map((color) => (
          <div
            key={color}
            className="relative -mx-px -my-[14vw] flex-1 rounded-full"
            style={{ background: color }}
          />
        ))}
      </div>
    </>
  );
}
