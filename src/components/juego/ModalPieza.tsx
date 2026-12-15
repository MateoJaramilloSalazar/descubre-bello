"use client";

import { useEffect, useRef } from "react";
import { claseBoton, IconoFlecha } from "@/components/ui/Boton";
import { CURVA, gsap, sinMovimiento, useGSAP } from "@/lib/animacion";
import { DATOS, PIEZAS_POR_ESTACION } from "@/lib/juego/datos";
import { nombrePieza, Pieza } from "./Pieza";

const CONFETI = [
  "var(--amarillo)",
  "var(--naranja)",
  "var(--teal)",
  "var(--verde)",
  "var(--azul)",
  "var(--menta)",
];
const PARTICULAS = 14;
const TOTAL_PIEZAS = DATOS.estaciones.length * PIEZAS_POR_ESTACION;

/** Por qué se gana esta pieza: cambia según el punto del viaje. */
function motivoPieza(pieza: number) {
  const estacion = DATOS.estaciones[Math.floor(pieza / PIEZAS_POR_ESTACION)];
  const nombre = estacion ? `la estación ${estacion.nombre}` : "esta estación";
  if (pieza === TOTAL_PIEZAS - 1) {
    return "¡Llegaste al final del viaje! Recorriste las cuatro estaciones y conociste lo bello de Bello.";
  }
  switch (pieza % PIEZAS_POR_ESTACION) {
    case 0:
      return `¡Buen comienzo en ${nombre}! Esta pieza es por seguir el recorrido.`;
    case 1:
      return `Ya conoces varios rincones de ${nombre}: esta pieza es por todo lo que has descubierto.`;
    case 2:
      return "Has aprendido muchas cosas nuevas sobre Bello. ¡Esta pieza te la ganaste!";
    default:
      return `¡Completaste ${nombre}! Has llegado lejos en este viaje.`;
  }
}

/**
 * «¡Ganaste una pieza para tu colección!» (PLAN §6.2 paso 6).
 * Animación (GSAP): el fondo se oscurece, el boleto sube, la pieza cae
 * girando y se estampa con un destello y confeti de la paleta. Al pulsar
 * «Recibir premio», la pieza vuela en arco hasta su lugar en el boleto
 * mientras el modal se desvanece; al aterrizar, sigue el viaje.
 */
export function ModalPieza({ pieza, alContinuar }: { pieza: number; alContinuar: () => void }) {
  const fondo = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const cerrando = useRef(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.from(fondo.current, { opacity: 0, duration: 0.2 });
      });
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ defaults: { ease: CURVA.entra } })
          .from(fondo.current, { opacity: 0, duration: 0.3, ease: "none" })
          .from("[data-tarjeta]", { y: 120, rotation: 3, duration: 0.8 }, 0)
          .from("[data-titulo]", { y: 24, opacity: 0, duration: 0.6 }, 0.1)
          .from(
            "[data-pieza]",
            { scale: 2.6, rotation: -28, autoAlpha: 0, duration: 0.36, ease: "power4.in" },
            0.18,
          )
          .addLabel("golpe")
          .fromTo(
            "[data-pieza]",
            { scaleX: 1.15, scaleY: 0.85 },
            { scaleX: 1, scaleY: 1, duration: 0.8, ease: "elastic.out(1.1, 0.4)" },
            "golpe",
          )
          .fromTo(
            "[data-destello]",
            { scale: 0.4, autoAlpha: 0.95 },
            { scale: 1.7, autoAlpha: 0, duration: 0.9, ease: "power2.out" },
            "golpe",
          )
          .fromTo(
            "[data-confeti]",
            { x: 0, y: 0, scale: 0, autoAlpha: 1 },
            {
              x: (i: number) =>
                Math.cos((i / PARTICULAS) * Math.PI * 2) * gsap.utils.random(80, 130),
              y: (i: number) =>
                Math.sin((i / PARTICULAS) * Math.PI * 2) * gsap.utils.random(70, 120),
              scale: () => gsap.utils.random(0.7, 1.3),
              rotation: () => gsap.utils.random(-200, 200),
              duration: 1,
              ease: "power3.out",
            },
            "golpe",
          )
          .to("[data-confeti]", { autoAlpha: 0, duration: 0.4, ease: "none" }, "golpe+=0.6")
          .from(
            "[data-nombre], [data-continuar]",
            { y: 16, opacity: 0, stagger: 0.08, duration: 0.6 },
            "golpe-=0.15",
          );
      });
    },
    { scope: fondo },
  );

  // La pieza vuela al boleto y luego continúa (una sola vez, aunque se pulse dos veces).
  function cerrar() {
    if (cerrando.current) return;
    cerrando.current = true;
    if (sinMovimiento()) {
      alContinuar();
      return;
    }
    const tarjeta = fondo.current?.querySelector<HTMLElement>("[data-tarjeta]");
    const origen = fondo.current?.querySelector<HTMLElement>("[data-pieza]");
    const destino = document.querySelector<HTMLElement>(`[data-pieza-boleto="${pieza}"]`);
    const desde = origen?.getBoundingClientRect();
    const hasta = destino?.getBoundingClientRect();

    // Sin boleto a la vista: salida sencilla.
    if (!origen || !desde || !hasta || hasta.width === 0) {
      gsap
        .timeline({ onComplete: alContinuar })
        .to(tarjeta ?? [], { y: 60, autoAlpha: 0, duration: 0.28, ease: "power2.in" })
        .to(fondo.current, { autoAlpha: 0, duration: 0.22, ease: "none" }, 0.08);
      return;
    }

    // Una copia de la pieza viaja por encima de todo; la original se oculta.
    const copia = origen.cloneNode(true) as HTMLElement;
    Object.assign(copia.style, {
      position: "fixed",
      left: `${desde.left}px`,
      top: `${desde.top}px`,
      width: `${desde.width}px`,
      height: `${desde.height}px`,
      margin: "0",
      zIndex: "70",
      pointerEvents: "none",
      transform: "none",
    });
    copia.setAttribute("aria-hidden", "true");
    document.body.appendChild(copia);
    gsap.set(origen, { autoAlpha: 0 });

    const dx = hasta.left + hasta.width / 2 - (desde.left + desde.width / 2);
    const dy = hasta.top + hasta.height / 2 - (desde.top + desde.height / 2);
    const escala = hasta.width / desde.width;

    gsap
      .timeline({
        onComplete: () => {
          copia.remove();
          alContinuar();
        },
      })
      .to(tarjeta ?? [], { y: 40, autoAlpha: 0, duration: 0.35, ease: "power2.in" }, 0)
      .to(fondo.current, { backgroundColor: "rgb(19 40 90 / 0)", duration: 0.6, ease: "none" }, 0)
      // Arco: primero se eleva un poco, luego cae al boleto encogiéndose y girando.
      .to(copia, { y: -40, scale: 1.08, duration: 0.25, ease: "power2.out" }, 0)
      .to(copia, { x: dx, duration: 0.75, ease: "power2.inOut" }, 0.2)
      .to(copia, { y: dy, duration: 0.75, ease: "power3.in" }, 0.2)
      .to(copia, { scale: escala, rotation: 360, duration: 0.75, ease: "power2.in" }, 0.2);
  }

  // Foco al botón (las entradas animan opacity, no visibility, para que el
  // foco funcione desde el primer instante); Escape también continúa.
  const alEscape = useRef(cerrar);
  useEffect(() => {
    alEscape.current = cerrar;
  });
  useEffect(() => {
    boton.current?.focus();
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && alEscape.current();
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, []);

  return (
    <div
      ref={fondo}
      className="fixed inset-0 z-50 flex items-end justify-center bg-navy/55 p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:items-center"
    >
      <div
        data-tarjeta
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-pieza"
        aria-describedby="motivo-pieza nombre-pieza"
        className="boleto relative w-full max-w-sm bg-blanco px-6 pt-8 pb-10 text-center"
      >
        <h2 data-titulo id="titulo-pieza" className="titulo-display text-[1.75rem] leading-tight">
          ¡Ganaste una pieza para tu colección!
        </h2>
        <p
          data-titulo
          id="motivo-pieza"
          className="mx-auto mt-2 max-w-[30ch] text-base text-navy/80"
        >
          {motivoPieza(pieza)}
        </p>
        <div className="relative mx-auto mt-5 size-36">
          <span
            data-destello
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-amarillo opacity-0"
          />
          <span aria-hidden="true" className="absolute top-1/2 left-1/2">
            {Array.from({ length: PARTICULAS }, (_, i) => (
              <span
                key={i}
                data-confeti
                className="absolute -mt-1 -ml-1.5 block h-2 w-3 rounded-[2px] opacity-0"
                style={{ background: CONFETI[i % CONFETI.length] }}
              />
            ))}
          </span>
          <div data-pieza className="relative">
            <Pieza pieza={pieza} className="size-36" decorativa />
          </div>
        </div>
        <p data-nombre id="nombre-pieza" className="mt-3 text-lg font-bold">
          {nombrePieza(pieza)}
        </p>
        <button
          ref={boton}
          data-continuar
          type="button"
          onClick={cerrar}
          className={claseBoton("principal", "mt-6 w-full")}
        >
          Recibir premio
          <IconoFlecha />
        </button>
      </div>
    </div>
  );
}
