"use client";

/* eslint-disable @next/next/no-img-element -- sitio estático: <img> normal (PLAN §9) */
import { useRef } from "react";
import { claseBoton, IconoFlecha } from "@/components/ui/Boton";
import { CURVA, gsap, sinMovimiento, useGSAP } from "@/lib/animacion";
import { DATOS, RETOS_POR_ESTACION } from "@/lib/juego/datos";
import type { EstadoJuego } from "@/lib/juego/tipos";
import { AvanceAutomatico } from "./AvanceAutomatico";
import { Humo } from "./Humo";

/**
 * Entrada (PLAN §6.2 paso 1): texto del guion y una carga de unos segundos
 * tras la que el viaje empieza solo. Si hay un boleto guardado, ofrece
 * continuarlo o empezar de nuevo.
 * Animación (GSAP): la locomotora entra por la izquierda,
 * traqueteando hasta frenar. Detrás, el paisaje de Bello pasa en tres planos
 * (lejos lento, cerca rápido) y frena con el tren, como en un paneo de cámara.
 */

/** Duración de la carga antes de partir y momento del relevo de textos (s). */
const SEGUNDOS_CARGA = 12;
const RELEVO = 5;

/** Planos del paisaje: cuánto se desplazan durante la llegada (px). */
const PLANOS: { recorrido: number; piezas: { src: string; clase: string }[] }[] = [
  {
    recorrido: 40,
    piezas: [
      { src: "monte", clase: "left-[-6%] bottom-0 w-[58%] opacity-80" },
      { src: "monte", clase: "right-[-10%] bottom-0 w-[66%] opacity-60" },
    ],
  },
  {
    recorrido: 120,
    piezas: [
      { src: "pino", clase: "left-[4%] bottom-0 w-[6%]" },
      { src: "guayacan-amarillo", clase: "left-[12%] bottom-0 w-[9%]" },
      { src: "arbol-verde", clase: "right-[20%] bottom-0 w-[7%]" },
      { src: "guayacan-rosado", clase: "right-[4%] bottom-0 w-[9%]" },
      { src: "pino", clase: "right-[32%] bottom-0 w-[5%]" },
    ],
  },
  {
    recorrido: 260,
    piezas: [
      { src: "matorral-oscuro", clase: "left-[0%] bottom-0 w-[9%]" },
      { src: "pasto-medio", clase: "left-[30%] bottom-0 w-[6%]" },
      { src: "matorral-medio", clase: "right-[10%] bottom-0 w-[8%]" },
      { src: "pasto-claro", clase: "right-[0%] bottom-0 w-[6%]" },
    ],
  },
];
export function Entrada({
  guardada,
  alSubir,
  alContinuar,
  alEmpezarDeNuevo,
}: {
  guardada: EstadoJuego | null;
  alSubir: () => void;
  alContinuar: () => void;
  alEmpezarDeNuevo: () => void;
}) {
  const escena = useRef<HTMLDivElement>(null);
  const textos = useRef<HTMLDivElement>(null);
  const nuevo = !guardada;

  // Relevo de textos durante la carga: la entradilla se va y llega «Cómo se juega».
  useGSAP(
    () => {
      if (!nuevo) return;
      const quieto = sinMovimiento();
      gsap
        .timeline({ delay: RELEVO })
        .to("[data-entradilla]", {
          autoAlpha: 0,
          y: quieto ? 0 : -16,
          duration: quieto ? 0.01 : 0.45,
          ease: CURVA.sale,
        })
        .fromTo(
          "[data-como-se-juega]",
          { autoAlpha: 0, y: quieto ? 0 : 24, scale: quieto ? 1 : 0.97 },
          { autoAlpha: 1, y: 0, scale: 1, duration: quieto ? 0.01 : 0.8, ease: CURVA.entra },
        );
    },
    { scope: textos, dependencies: [nuevo], revertOnUpdate: true },
  );
  const estacion = guardada ? Math.floor(guardada.indiceActual / RETOS_POR_ESTACION) + 1 : 1;

  useGSAP(
    () => {
      const tren = escena.current?.querySelector<HTMLElement>(".tren-entrada");
      if (!tren) return;
      // Los estados de partida vienen del CSS; desde aquí manda GSAP.
      tren.classList.remove("tren-entrada");
      const planos = gsap.utils.toArray<HTMLElement>("[data-plano]", escena.current);
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Traqueteo ligado a la velocidad: rápido y marcado al entrar, se
        // apaga a medida que el tren frena (en lugar de un yoyo de ritmo fijo).
        const marcha = { v: 1, fase: 0 };
        const traqueteo = () => {
          marcha.fase += 0.55 * marcha.v + 0.02;
          gsap.set(tren, { y: -Math.abs(Math.sin(marcha.fase)) * 3.2 * marcha.v });
        };
        gsap.ticker.add(traqueteo);

        const tl = gsap
          .timeline({ delay: 0.15, onComplete: () => gsap.ticker.remove(traqueteo) })
          .fromTo(tren, { xPercent: -70 }, { xPercent: 0, duration: 1.6, ease: CURVA.entra }, 0.2)
          .to(marcha, { v: 0, duration: 1.6, ease: CURVA.entra }, 0.2)
          // El paisaje pasa en sentido contrario, cada plano a su velocidad.
          .fromTo(
            planos,
            { x: (i) => PLANOS[i]?.recorrido ?? 0 },
            { x: 0, duration: 1.8, ease: CURVA.entra },
            0,
          )
          // Al frenar se inclina hacia adelante y se asienta.
          .to(tren, { rotation: 1.6, transformOrigin: "80% 100%", duration: 0.25 }, 1.15)
          .to(tren, { rotation: 0, duration: 0.9, ease: "elastic.out(1, 0.4)" }, 1.4);

        // Ya detenidos, los árboles se mecen con el viento.
        tl.add(() => {
          escena.current?.querySelectorAll("[data-mece]").forEach((arbol) => {
            gsap.to(arbol, {
              rotation: gsap.utils.random(-2.5, 2.5),
              transformOrigin: "50% 100%",
              duration: gsap.utils.random(1.8, 2.8),
              ease: "sine.inOut",
              yoyo: true,
              repeat: -1,
            });
          });
        });
        return () => gsap.ticker.remove(traqueteo);
      });
    },
    { scope: escena },
  );

  return (
    <div
      ref={escena}
      className="mx-auto flex max-w-3xl flex-col items-center overflow-x-clip px-5 pb-16 text-center sm:px-8"
    >
      <p className="etiqueta text-sm text-azul">4 estaciones · 32 retos</p>
      <h1
        tabIndex={-1}
        data-foco-pantalla
        className="titulo-display mt-3 text-[clamp(2.5rem,11vw,4.5rem)] leading-[1.02] outline-none"
      >
        {DATOS.titulo}
      </h1>

      <div className="relative mt-8 w-full max-w-[420px]" aria-hidden="true">
        <div className="paisaje-entrada absolute inset-x-[-14%] bottom-[16%] h-[60%]">
          {PLANOS.map((plano, i) => (
            <div key={i} data-plano className="absolute inset-0">
              {plano.piezas.map((pieza, j) => (
                <img
                  key={j}
                  src={`/assets/paisaje/${pieza.src}.svg`}
                  alt=""
                  {...(i === 1 ? { "data-mece": "" } : {})}
                  className={`absolute h-auto ${pieza.clase}`}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="tren-entrada relative">
          <Humo className="absolute top-[2%] left-[24%] w-[18%]" />
          <img
            src="/assets/web/locomotora-640.webp"
            alt=""
            width={640}
            height={427}
            className="relative h-auto w-full"
          />
        </div>
      </div>

      {/* Viaje nuevo: primero la entradilla y, a los segundos, «Cómo se juega»
          en el mismo lugar (las dos comparten celda: la página no se alarga). */}
      <div ref={textos} className="mt-8 grid w-full max-w-[52ch] place-items-center">
        <p data-entradilla className="[grid-area:1/1] text-lg leading-relaxed sm:text-xl">
          {DATOS.entrada}
        </p>
        {!guardada && (
          <section
            data-como-se-juega
            aria-labelledby="como-se-juega"
            className="invisible w-full rounded-3xl bg-blanco/70 px-6 py-5 text-left opacity-0 shadow-[0_14px_30px_-22px_rgb(19_40_90/0.5)] [grid-area:1/1] sm:px-8"
          >
            <h2 id="como-se-juega" className="etiqueta text-sm text-azul">
              Cómo se juega
            </h2>
            <p className="mt-2 text-[1.0625rem] leading-relaxed sm:text-lg">
              Recorrerás cuatro estaciones y en cada una visitarás lugares de Bello y descubrirás su
              historia, sus tradiciones y su gente. Responde los retos para sumar puntos y demuestra
              que eres un auténtico bellanita.
            </p>
          </section>
        )}
      </div>

      <div className="mt-8 flex w-full flex-col items-center gap-3">
        {guardada ? (
          <>
            <button
              type="button"
              onClick={alContinuar}
              className={claseBoton("principal", "w-full sm:w-auto")}
            >
              {guardada.terminado
                ? "Ver mi resultado"
                : `Continuar mi viaje · Estación ${estacion}`}
              <IconoFlecha />
            </button>
            <button type="button" onClick={alEmpezarDeNuevo} className={claseBoton("texto")}>
              {guardada.terminado ? "Volver a viajar" : "Empezar de nuevo"}
            </button>
          </>
        ) : (
          // Quien llega desde la landing ya pulsó «Subir al tren»: aquí el
          // tren carga y parte solo, sin repetir el botón.
          <AvanceAutomatico
            mensaje="Preparando tu viaje"
            detalle="El tren sale en unos segundos"
            segundos={SEGUNDOS_CARGA}
            alTerminar={alSubir}
          />
        )}
      </div>
    </div>
  );
}
