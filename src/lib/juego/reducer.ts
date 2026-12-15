import { DATOS, PIEZAS_POR_ESTACION, RETOS_POR_ESTACION } from "./datos";
import { evaluar } from "./evaluar";
import type { Accion, EstadoJuego, Reto } from "./tipos";

/**
 * Máquina de estados del viaje (PLAN §6.2):
 *
 * entrada ─SUBIR_AL_TREN─► recorrido ─CONTINUAR─► intro ─CONTINUAR─► reto
 * reto ─CONFIRMAR─► reto (con retroalimentación) ─CONTINUAR─► pieza | reto | recorrido | resultado
 * pieza ─CONTINUAR─► reto | recorrido | resultado
 * resultado ⇄ revision · resultado ─VOLVER_A_VIAJAR─► recorrido (boleto nuevo)
 */

export function estadoInicial(total = DATOS.retos.length): EstadoJuego {
  return {
    pantalla: "entrada",
    indiceActual: 0,
    respuestas: Array.from({ length: total }, () => null),
    aciertos: 0,
    piezas: [],
    inicio: null,
    terminado: false,
  };
}

/**
 * Las piezas se ganan al completar los retos 2, 4, 6 y 8 de cada estación,
 * se acierte o no (decisión confirmada: premian el recorrido, no el puntaje).
 */
export function piezaDelReto(indice: number): number | null {
  const posicion = indice % RETOS_POR_ESTACION; // 0–7
  if (posicion % 2 === 0) return null;
  const estacion = Math.floor(indice / RETOS_POR_ESTACION);
  return estacion * PIEZAS_POR_ESTACION + (posicion - 1) / 2;
}

/** Estación (1–4) del reto en curso. */
export function estacionActual(estado: EstadoJuego): number {
  return Math.floor(estado.indiceActual / RETOS_POR_ESTACION) + 1;
}

/** ¿Se respondió el reto en curso? (la retroalimentación está a la vista) */
export function retoConfirmado(estado: EstadoJuego): boolean {
  return estado.respuestas[estado.indiceActual] != null;
}

function avanzar(estado: EstadoJuego): EstadoJuego {
  const ultimo = estado.respuestas.length - 1;
  if (estado.indiceActual >= ultimo) {
    return { ...estado, pantalla: "resultado", terminado: true };
  }
  const siguiente = estado.indiceActual + 1;
  const cambiaEstacion = siguiente % RETOS_POR_ESTACION === 0;
  return { ...estado, indiceActual: siguiente, pantalla: cambiaEstacion ? "recorrido" : "reto" };
}

export function crearReducer(retos: Reto[]) {
  return function reducer(estado: EstadoJuego, accion: Accion): EstadoJuego {
    switch (accion.tipo) {
      case "SUBIR_AL_TREN":
        if (estado.pantalla !== "entrada") return estado;
        return { ...estado, pantalla: "recorrido", inicio: estado.inicio ?? accion.fecha };

      case "CONFIRMAR": {
        const i = estado.indiceActual;
        // Una respuesta por reto: confirmada, no se puede cambiar.
        if (estado.pantalla !== "reto" || estado.respuestas[i] != null) return estado;
        const acierto = evaluar(retos[i], accion.respuesta);
        const respuestas = estado.respuestas.slice();
        respuestas[i] = { respuesta: accion.respuesta, acierto };
        const pieza = piezaDelReto(i);
        const piezas =
          pieza === null || estado.piezas.includes(pieza)
            ? estado.piezas
            : [...estado.piezas, pieza];
        return {
          ...estado,
          respuestas,
          aciertos: estado.aciertos + (acierto ? 1 : 0),
          piezas,
        };
      }

      case "CONTINUAR":
        switch (estado.pantalla) {
          case "recorrido":
            return { ...estado, pantalla: "intro" };
          case "intro":
            return { ...estado, pantalla: "reto" };
          case "reto":
            if (!retoConfirmado(estado)) return estado;
            return piezaDelReto(estado.indiceActual) === null
              ? avanzar(estado)
              : { ...estado, pantalla: "pieza" };
          case "pieza":
            return avanzar(estado);
          default:
            return estado;
        }

      case "VER_RESPUESTAS":
        return estado.terminado ? { ...estado, pantalla: "revision" } : estado;

      case "VOLVER_AL_RESULTADO":
        return estado.terminado ? { ...estado, pantalla: "resultado" } : estado;

      case "VOLVER_A_VIAJAR":
        return {
          ...estadoInicial(retos.length),
          pantalla: "recorrido",
          inicio: accion.fecha,
        };

      case "RESTAURAR":
        return accion.estado;
    }
  };
}

export const reducerJuego = crearReducer(DATOS.retos);
