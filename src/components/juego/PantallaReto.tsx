"use client";

import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { claseBoton, IconoFlecha } from "@/components/ui/Boton";
import { Estampilla } from "@/components/ui/Estampilla";
import { CURVA, gsap, sinMovimiento, useGSAP } from "@/lib/animacion";
import { RETOS_POR_ESTACION } from "@/lib/juego/datos";
import { respuestaCompleta } from "@/lib/juego/evaluar";
import { estampillaDeReto, textoRespuesta } from "@/lib/juego/presentacion";
import type { Respuesta, RespuestaGuardada, Reto } from "@/lib/juego/tipos";
import { IconoBien, IconoMal } from "./Iconos";
import { RetoEmparejar } from "./RetoEmparejar";
import { RetoOpciones } from "./RetoOpciones";
import { RetoOrdenar } from "./RetoOrdenar";
import { Sello } from "./Sello";

/**
 * Un reto a la vez (PLAN §6.2 pasos 4 y 5): atractivo, estampilla, contexto,
 * pregunta y la dinámica del tipo. Al confirmar cae el sello y aparece la
 * retroalimentación con la respuesta correcta y la explicación del guion.
 */
export function PantallaReto({
  reto,
  indice,
  guardada,
  siguiente,
  alConfirmar,
  alContinuar,
}: {
  reto: Reto;
  indice: number;
  guardada: RespuestaGuardada | null;
  /** Reto siguiente, para precargar su ilustración. */
  siguiente?: Reto;
  alConfirmar: (r: Respuesta) => void;
  alContinuar: () => void;
}) {
  const [borrador, setBorrador] = useState<Respuesta | null>(() => valorInicial(reto));
  const respuesta = guardada?.respuesta ?? borrador;
  const bloqueado = guardada !== null;
  const lista = respuestaCompleta(reto, respuesta);
  const estampilla = estampillaDeReto(reto);
  const idPregunta = `pregunta-${reto.id}`;
  const refRetro = useRef<HTMLDivElement>(null);

  // Mientras se lee la retroalimentación, se adelanta la siguiente ilustración.
  if (bloqueado && siguiente) {
    preload(estampillaDeReto(siguiente).src, { as: "image", fetchPriority: "low" });
  }

  // Al confirmar, la retroalimentación sube y su ícono rebota (GSAP).
  useGSAP(
    () => {
      if (!bloqueado || sinMovimiento() || !refRetro.current) return;
      gsap
        .timeline({ delay: 0.25, defaults: { ease: CURVA.entra } })
        .from(refRetro.current, { y: 28, opacity: 0, scale: 0.97, duration: 0.8 })
        .from(
          "[data-icono-retro]",
          { scale: 0, rotation: -90, duration: 0.6, ease: "back.out(2.6)" },
          0.15,
        );
    },
    { dependencies: [bloqueado], scope: refRetro },
  );

  // Al confirmar, lleva la retroalimentación a la vista y le pasa el foco.
  const [recienConfirmado, setRecienConfirmado] = useState(false);
  useEffect(() => {
    if (!recienConfirmado) return;
    const el = refRetro.current;
    el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    el?.focus({ preventScroll: true });
  }, [recienConfirmado]);

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-5 pb-16 sm:px-8 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] md:gap-10 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
      {/* Estampilla: pequeña junto al título en móvil, columna fija en escritorio. */}
      <div className="flex items-start gap-4 md:block">
        <div className="w-[34%] max-w-[150px] shrink-0 md:sticky md:top-6 md:w-full md:max-w-none">
          <Estampilla
            src={estampilla.src}
            srcSet={estampilla.srcSet}
            sizes="(min-width: 1024px) 360px, (min-width: 768px) 300px, 34vw"
            ancho={480}
            alto={642}
            nombre={estampilla.nombre}
            numero={estampilla.numero}
            alt={reto.atractivo}
            prioridad
          >
            {guardada && <Sello acierto={guardada.acierto} />}
          </Estampilla>
        </div>
        <EncabezadoReto reto={reto} indice={indice} className="md:hidden" />
      </div>

      <div className="min-w-0">
        <EncabezadoReto reto={reto} indice={indice} className="hidden md:block" />

        {reto.contexto && (
          <p className="mt-4 rounded-2xl bg-blanco/70 p-4 text-[1.0625rem] leading-relaxed sm:text-lg md:mt-6">
            {reto.contexto}
          </p>
        )}

        <h2
          id={idPregunta}
          className="mt-5 text-[1.25rem] leading-snug font-bold text-pretty sm:text-[1.375rem]"
        >
          {reto.pregunta}
        </h2>

        <div className="mt-5">
          {(reto.tipo === "seleccion" || reto.tipo === "verdadero_falso") && (
            <RetoOpciones
              opciones={reto.opciones}
              valor={typeof respuesta === "string" ? respuesta : null}
              alCambiar={setBorrador}
              bloqueado={bloqueado}
              clave={reto.clave as string}
              etiquetadoPor={idPregunta}
              variante={reto.tipo}
            />
          )}
          {reto.tipo === "ordenar" && (
            <RetoOrdenar
              opciones={reto.opciones}
              orden={respuesta as string[]}
              alCambiar={setBorrador}
              bloqueado={bloqueado}
              clave={reto.clave as string[]}
              etiquetadoPor={idPregunta}
            />
          )}
          {reto.tipo === "emparejar" && (
            <RetoEmparejar
              elementos={reto.elementos ?? []}
              opciones={reto.opciones}
              pares={respuesta as Record<string, string>}
              alCambiar={setBorrador}
              bloqueado={bloqueado}
              clave={reto.clave as Record<string, string>}
              etiquetadoPor={idPregunta}
            />
          )}
        </div>

        {/* Región viva: anuncia el resultado al confirmar (PLAN §8). */}
        <div aria-live="polite">
          {guardada ? (
            <div
              ref={refRetro}
              tabIndex={-1}
              className={`retro mt-6 scroll-mt-28 rounded-2xl border-2 bg-blanco p-5 outline-none sm:p-6 ${
                guardada.acierto ? "border-verde" : "border-naranja"
              }`}
            >
              <p
                className={`flex items-center gap-2 text-[1.375rem] font-bold ${
                  guardada.acierto ? "text-verde" : "text-naranja"
                }`}
              >
                <span data-icono-retro className="inline-flex">
                  {guardada.acierto ? (
                    <IconoBien className="size-7" />
                  ) : (
                    <IconoMal className="size-7" />
                  )}
                </span>
                {guardada.acierto ? "¡Correcto!" : "Casi"}
              </p>
              {!guardada.acierto && (
                <div className="mt-3 text-[1.0625rem] sm:text-lg">
                  <p className="font-bold">Respuesta correcta:</p>
                  <RespuestaCorrecta reto={reto} />
                </div>
              )}
              <p className="mt-3 text-[1.0625rem] leading-relaxed sm:text-lg">{reto.explicacion}</p>
            </div>
          ) : null}
        </div>

        <div className="mt-6">
          {guardada ? (
            <button
              type="button"
              onClick={alContinuar}
              className={claseBoton("principal", "w-full sm:w-auto")}
            >
              {textoContinuar(indice)}
              <IconoFlecha />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  if (!lista || respuesta === null) return;
                  alConfirmar(respuesta);
                  setRecienConfirmado(true);
                }}
                aria-disabled={!lista}
                className={claseBoton(
                  "principal",
                  `w-full sm:w-auto ${lista ? "" : "cursor-not-allowed opacity-45 active:scale-100"}`,
                )}
              >
                Confirmar
              </button>
              {!lista && (
                <p className="mt-2 text-base text-navy/80">
                  {reto.tipo === "emparejar"
                    ? "Empareja todos los lugares para confirmar."
                    : "Elige una respuesta para confirmar."}
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function EncabezadoReto({
  reto,
  indice,
  className = "",
}: {
  reto: Reto;
  indice: number;
  className?: string;
}) {
  return (
    <div className={`min-w-0 ${className}`}>
      <p className="etiqueta text-[0.8125rem] text-azul">
        Reto {(indice % RETOS_POR_ESTACION) + 1} de {RETOS_POR_ESTACION}
      </p>
      <h1
        tabIndex={-1}
        data-foco-pantalla
        className="titulo-display mt-1 text-[clamp(1.5rem,6vw,2.5rem)] leading-[1.05] text-balance outline-none"
      >
        {reto.atractivo}
      </h1>
    </div>
  );
}

function RespuestaCorrecta({ reto }: { reto: Reto }) {
  const textos = textoRespuesta(reto, reto.clave);
  if (textos.length === 1) return <p>{textos[0]}</p>;
  return (
    <ol className="mt-1 list-decimal space-y-1 pl-6">
      {textos.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ol>
  );
}

function valorInicial(reto: Reto): Respuesta | null {
  if (reto.tipo === "ordenar") return reto.opciones.map((o) => o.id);
  if (reto.tipo === "emparejar") return {};
  return null;
}

/** Texto del botón tras responder: en el último reto de la estación, finalizarla. */
function textoContinuar(indice: number) {
  return indice % RETOS_POR_ESTACION === RETOS_POR_ESTACION - 1
    ? "Finalizar estación"
    : "Continuar";
}
