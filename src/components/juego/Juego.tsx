"use client";

import { useCallback, useEffect, useMemo, useReducer, useSyncExternalStore } from "react";
import { Encabezado } from "@/components/marca/Encabezado";
import { DATOS, TOTAL_RETOS } from "@/lib/juego/datos";
import { nivelPorAciertos } from "@/lib/juego/niveles";
import { leerPartidaCruda } from "@/lib/juego/partida-guardada";
import { cargarPartida, guardarPartida } from "@/lib/juego/persistencia";
import { FONDO_ESTACION, COLOR_BIENVENIDA } from "@/lib/juego/presentacion";
import { estacionActual, estadoInicial, piezaDelReto, reducerJuego } from "@/lib/juego/reducer";
import type { Respuesta } from "@/lib/juego/tipos";
import { track } from "@/lib/track";
import { Boleto } from "./Boleto";
import { Entrada } from "./Entrada";
import { Escenario } from "./Escenario";
import { IntroEstacion } from "./IntroEstacion";
import { ModalPieza } from "./ModalPieza";
import { PantallaReto } from "./PantallaReto";
import { Recorrido } from "./Recorrido";
import { Resultado } from "./Resultado";
import { RevisarRespuestas } from "./RevisarRespuestas";

const sinSuscripcion = () => () => {};
const ahora = () => new Date().toISOString();

/**
 * El juego completo (PLAN §6.2). Estado en un reducer puro (src/lib/juego),
 * guardado en localStorage después de cada cambio. Las pantallas entran y
 * salen como vagones (Escenario, GSAP).
 */
export function Juego() {
  const [estado, dispatch] = useReducer(reducerJuego, undefined, () => estadoInicial());

  // Boleto guardado (solo en el cliente; en el servidor no hay localStorage).
  const cruda = useSyncExternalStore(sinSuscripcion, leerPartidaCruda, () => null);
  const guardada = useMemo(() => cargarPartida(cruda, TOTAL_RETOS), [cruda]);

  // Guarda después de cada cambio (no guarda en la pantalla de entrada).
  useEffect(() => {
    guardarPartida(estado);
  }, [estado]);

  // «Continuar mi viaje» desde la landing llega con ?continuar.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("continuar")) return;
    url.searchParams.delete("continuar");
    window.history.replaceState(null, "", url.pathname + url.search);
    const previa = cargarPartida(leerPartidaCruda(), TOTAL_RETOS);
    if (previa) dispatch({ tipo: "RESTAURAR", estado: previa });
  }, []);

  const continuar = useCallback(() => {
    // Analítica al cerrar la última pieza de cada estación.
    if (estado.pantalla === "pieza" && piezaDelReto(estado.indiceActual) !== null) {
      const fin = (estado.indiceActual + 1) % 8 === 0;
      if (fin) track("estacion_completada", { estacion: estacionActual(estado) });
      if (estado.indiceActual === TOTAL_RETOS - 1) {
        track("juego_completado", {
          insignia: nivelPorAciertos(estado.aciertos, DATOS.niveles).insignia,
        });
      }
    }
    dispatch({ tipo: "CONTINUAR" });
  }, [estado]);

  const confirmar = useCallback((respuesta: Respuesta) => {
    dispatch({ tipo: "CONFIRMAR", respuesta });
  }, []);

  const volverAViajar = useCallback(() => {
    track("volver_a_viajar");
    dispatch({ tipo: "VOLVER_A_VIAJAR", fecha: ahora() });
  }, []);

  const estacion = estacionActual(estado);
  const datosEstacion = DATOS.estaciones[estacion - 1];
  const enViaje = !["entrada", "resultado", "revision"].includes(estado.pantalla);
  const enBienvenida = estado.pantalla === "intro";
  const fondo = enBienvenida
    ? COLOR_BIENVENIDA[estacion]
    : enViaje
      ? FONDO_ESTACION[estacion]
      : "var(--papel)";
  const enReto = estado.pantalla === "reto" || estado.pantalla === "pieza";
  // La pieza se muestra encima del reto: comparten vista.
  const vista = enReto ? `reto-${estado.indiceActual}` : `${estado.pantalla}-${estacion}`;

  function pantalla() {
    switch (estado.pantalla) {
      case "entrada":
        return (
          <Entrada
            guardada={guardada}
            alSubir={() => {
              track("inicio_juego");
              dispatch({ tipo: "SUBIR_AL_TREN", fecha: ahora() });
            }}
            alContinuar={() => guardada && dispatch({ tipo: "RESTAURAR", estado: guardada })}
            alEmpezarDeNuevo={() => {
              track(guardada?.terminado ? "volver_a_viajar" : "inicio_juego");
              dispatch({ tipo: "VOLVER_A_VIAJAR", fecha: ahora() });
            }}
          />
        );
      case "recorrido":
        return <Recorrido estacion={estacion} piezas={estado.piezas} alContinuar={continuar} />;
      case "intro":
        return (
          <IntroEstacion
            estacion={datosEstacion}
            color={COLOR_BIENVENIDA[estacion]}
            alContinuar={continuar}
          />
        );
      case "reto":
      case "pieza":
        return (
          <PantallaReto
            reto={DATOS.retos[estado.indiceActual]}
            indice={estado.indiceActual}
            guardada={estado.respuestas[estado.indiceActual]}
            siguiente={DATOS.retos[estado.indiceActual + 1]}
            alConfirmar={confirmar}
            alContinuar={continuar}
          />
        );
      case "resultado":
        return (
          <Resultado
            estado={estado}
            alVerRespuestas={() => dispatch({ tipo: "VER_RESPUESTAS" })}
            alVolverAViajar={volverAViajar}
          />
        );
      case "revision":
        return (
          <RevisarRespuestas
            respuestas={estado.respuestas}
            alVolver={() => dispatch({ tipo: "VOLVER_AL_RESULTADO" })}
          />
        );
    }
  }

  const piezaGanada = piezaDelReto(estado.indiceActual);

  return (
    <>
      <div
        className="min-h-dvh transition-[background-color] duration-700 motion-reduce:transition-none"
        style={{ backgroundColor: fondo }}
      >
        <Encabezado claro={enBienvenida} />

        {enReto && (
          <div className="sticky top-0 z-20 mx-auto mt-[15px] max-w-6xl px-3 pt-2 pb-3 sm:px-8">
            <Boleto
              estacion={datosEstacion}
              indiceActual={estado.indiceActual}
              respuestas={estado.respuestas}
              // La pieza recién ganada llega al boleto al pulsar «Recibir premio».
              piezas={
                estado.pantalla === "pieza"
                  ? estado.piezas.filter((p) => p !== piezaGanada)
                  : estado.piezas
              }
            />
          </div>
        )}

        <main id="contenido" className="pt-4 sm:pt-8">
          <Escenario vista={vista}>{pantalla()}</Escenario>
        </main>
      </div>

      {estado.pantalla === "pieza" && piezaGanada !== null && (
        <ModalPieza pieza={piezaGanada} alContinuar={continuar} />
      )}
    </>
  );
}
