"use client";

/* eslint-disable @next/next/no-img-element -- sitio estático: <img> normal (PLAN §9) */
import { useRef } from "react";
import { claseBoton, IconoFlecha } from "@/components/ui/Boton";
import { CURVA, gsap, useGSAP } from "@/lib/animacion";
import { DATOS, PIEZAS_POR_ESTACION } from "@/lib/juego/datos";
import { ACENTO_ESTACION } from "@/lib/juego/presentacion";
import { AvanceAutomatico } from "./AvanceAutomatico";
import { IconoBien } from "./Iconos";
import { Humo } from "./Humo";
import { Pieza } from "./Pieza";

/**
 * Recorrido (PLAN §6.2 paso 2): el riel con las 4 estaciones y el tren en la
 * estación actual. Horizontal en escritorio, vertical en móvil.
 * Animación (GSAP): el riel se tiende, las estaciones aparecen una a una y el
 * tren viaja desde la estación anterior traqueteando, frena y se asienta.
 */
export function Recorrido({
  estacion,
  piezas,
  alContinuar,
}: {
  estacion: number;
  piezas: number[];
  alContinuar: () => void;
}) {
  const escena = useRef<HTMLDivElement>(null);
  const porcentaje = (e: number) => (e - 1) * 25 + 12.5;
  const pos = (e: number) => `${porcentaje(e)}%`;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          escritorio: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
          movil: "(max-width: 767.98px) and (prefers-reduced-motion: no-preference)",
        },
        (ctx) => {
          const { escritorio } = ctx.conditions as { escritorio: boolean };
          const tl = gsap.timeline({ delay: 0.3, defaults: { ease: CURVA.entra } });
          const riel = escritorio ? "[data-riel]" : "[data-riel-vertical]";
          const nodos = escritorio ? "[data-nodo]" : "[data-nodo-movil]";
          // Cuerpo del tren (traqueteo e inclinación) y lo que viaja (posición).
          const tren = escritorio ? "[data-riel-h] [data-tren-cuerpo]" : "ol [data-tren-cuerpo]";
          const viaje = escritorio ? "[data-viaje]" : "[data-tren-movil]";

          tl.from(riel, {
            [escritorio ? "scaleX" : "scaleY"]: 0,
            transformOrigin: escritorio ? "left center" : "center top",
            duration: 1.1,
            ease: "power3.inOut",
          }).from(nodos, { scale: 0, duration: 0.6, ease: "back.out(2.6)", stagger: 0.09 }, 0.35);

          // El tren: llega desde la estación anterior (o entra por la izquierda
          // en la primera) y traquetea mientras avanza.
          const duracion = 1.9;
          if (escritorio) {
            const desde = estacion === 1 ? -8 : porcentaje(estacion - 1);
            tl.fromTo(
              viaje,
              { x: 0, xPercent: desde },
              { xPercent: porcentaje(estacion), duration: duracion, ease: CURVA.viaje },
              0.45,
            );
          } else {
            tl.from(
              viaje,
              { y: estacion === 1 ? -40 : -110, duration: duracion, ease: CURVA.viaje },
              0.45,
            );
          }
          tl.fromTo(
            tren,
            { y: 0 },
            { y: -3, duration: 0.12, ease: "sine.inOut", yoyo: true, repeat: 13 },
            0.45,
          )
            // Frena: se inclina hacia adelante y se asienta con un vaivén.
            .to(tren, { rotation: 2.2, transformOrigin: "80% 100%", duration: 0.3 }, duracion)
            .to(tren, { rotation: 0, duration: 1, ease: "elastic.out(1, 0.35)" }, duracion + 0.33);

          const ganadas = escena.current?.querySelectorAll("[data-pieza-ganada]");
          if (ganadas?.length) {
            tl.from(
              ganadas,
              { scale: 0, rotation: -25, duration: 0.6, ease: "back.out(2.4)", stagger: 0.05 },
              0.6,
            );
          }
        },
      );
    },
    { scope: escena },
  );

  const tren = (
    <span className="relative block w-[72px] sm:w-[96px]" data-tren-cuerpo>
      <Humo className="absolute -top-[30%] left-[20%] w-[30%]" />
      <img
        src="/assets/web/locomotora-640.webp"
        alt=""
        width={640}
        height={427}
        className="h-auto w-full"
      />
    </span>
  );

  return (
    <div ref={escena} className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
      <p className="etiqueta text-center text-sm text-azul">Recorrido</p>
      <h1
        tabIndex={-1}
        data-foco-pantalla
        className="titulo-display mt-2 text-center text-[clamp(2rem,8vw,3.25rem)] leading-[1.05] outline-none"
      >
        {estacion === 1 ? "Tu viaje empieza aquí" : `Próxima parada: estación ${estacion}`}
      </h1>

      {/* Riel horizontal (md+) */}
      <div data-riel-h className="relative mt-12 hidden h-28 md:block" aria-hidden="true">
        <div data-riel className="riel absolute inset-x-0 bottom-6 h-3" />
        {DATOS.estaciones.map((e) => (
          <span
            key={e.id}
            className="absolute bottom-[18px] -translate-x-1/2"
            style={{ left: pos(e.id) }}
          >
            <span
              data-nodo
              className="block size-7 rounded-full border-4 border-blanco"
              style={{ background: e.id <= estacion ? ACENTO_ESTACION[e.id] : "var(--menta)" }}
            />
          </span>
        ))}
        <div
          data-viaje
          className="absolute inset-x-0 bottom-9"
          style={{ transform: `translateX(${pos(estacion)})` }}
        >
          <span className="absolute bottom-0 left-0 -translate-x-1/2">{tren}</span>
        </div>
      </div>

      <div className="relative mt-8 md:mt-6">
        {/* Riel vertical (móvil): pasa por la columna de los nodos. */}
        <span
          aria-hidden="true"
          data-riel-vertical
          className="riel-vertical absolute top-4 bottom-4 left-[28px] w-3 -translate-x-1/2 md:hidden"
        />
        <ol className="relative grid gap-4 md:grid-cols-4 md:gap-6">
          {DATOS.estaciones.map((e) => {
            const completada = e.id < estacion;
            const actual = e.id === estacion;
            return (
              <li
                key={e.id}
                aria-current={actual ? "step" : undefined}
                className="relative grid grid-cols-[56px_minmax(0,1fr)] items-start gap-3 md:block"
              >
                <span
                  aria-hidden="true"
                  className="relative flex h-full justify-center pt-5 md:hidden"
                >
                  {actual ? (
                    <span data-tren-movil className="relative z-10 block w-[56px]">
                      {tren}
                    </span>
                  ) : (
                    <span
                      data-nodo-movil
                      className="relative z-10 size-6 rounded-full border-4 border-blanco"
                      style={{ background: completada ? ACENTO_ESTACION[e.id] : "var(--menta)" }}
                    />
                  )}
                </span>
                <div
                  className={`rounded-2xl border-2 p-4 ${
                    actual ? "border-navy bg-blanco" : "border-navy/15 bg-blanco/60"
                  }`}
                >
                  <p className="etiqueta text-[0.8125rem] text-azul">
                    Estación {e.id} · {e.etapa}
                  </p>
                  <p className="titulo-display mt-1 text-[1.375rem] leading-tight">{e.nombre}</p>
                  <p className="mt-2 flex items-center gap-1.5 text-base font-bold">
                    {completada ? (
                      <>
                        <IconoBien className="size-5 text-verde" /> Completada
                      </>
                    ) : actual ? (
                      "Siguiente parada"
                    ) : (
                      <span className="font-normal text-navy/75">Más adelante</span>
                    )}
                  </p>
                  {completada && (
                    <ul className="mt-2 flex gap-1" aria-label={`Colección: ${e.coleccion}`}>
                      {Array.from({ length: PIEZAS_POR_ESTACION }, (_, k) => {
                        const p = (e.id - 1) * PIEZAS_POR_ESTACION + k;
                        return (
                          <li key={p} data-pieza-ganada>
                            <Pieza pieza={p} bloqueada={!piezas.includes(p)} className="size-10" />
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="mt-10 flex justify-center">
        {estacion === 1 ? (
          // Al empezar el viaje no se pide otro clic: la estación 1 llega sola.
          <AvanceAutomatico
            mensaje="Prepárate, el viaje está por iniciar"
            segundos={4.5}
            alTerminar={alContinuar}
          />
        ) : (
          <button
            type="button"
            onClick={alContinuar}
            className={claseBoton("principal", "w-full sm:w-auto")}
          >
            Ir a la estación {estacion}
            <IconoFlecha />
          </button>
        )}
      </div>
    </div>
  );
}
