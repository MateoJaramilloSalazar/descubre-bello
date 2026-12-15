import { CLAVE_PARTIDA } from "./partida-guardada";
import type { EstadoJuego, Pantalla, RespuestaGuardada } from "./tipos";

/**
 * Guarda y recupera el boleto en localStorage (`ferrocarril-bellanita:v1`).
 * Si localStorage no está disponible (modo privado, cuota llena) el juego
 * sigue funcionando: simplemente no guarda.
 *
 * Se guarda: índice del reto actual, respuestas, aciertos, piezas, fecha de
 * inicio, si terminó y la pantalla, para volver exactamente al mismo punto.
 */

const PANTALLAS: Pantalla[] = [
  "entrada",
  "recorrido",
  "intro",
  "reto",
  "pieza",
  "resultado",
  "revision",
];

export function guardarPartida(estado: EstadoJuego, almacen = almacenSeguro()): void {
  if (!almacen || estado.pantalla === "entrada") return;
  try {
    almacen.setItem(CLAVE_PARTIDA, JSON.stringify(estado));
  } catch {
    // Sin espacio o sin permiso: se juega sin guardar.
  }
}

/** Lee y valida la partida. Cualquier dato raro → null (se empieza de cero). */
export function cargarPartida(cruda: string | null, total: number): EstadoJuego | null {
  if (!cruda) return null;
  try {
    const d: unknown = JSON.parse(cruda);
    return validar(d, total);
  } catch {
    return null;
  }
}

function validar(d: unknown, total: number): EstadoJuego | null {
  if (typeof d !== "object" || d === null) return null;
  const e = d as Record<string, unknown>;

  const { indiceActual, aciertos, terminado, inicio, pantalla } = e;
  if (typeof indiceActual !== "number" || !Number.isInteger(indiceActual)) return null;
  if (indiceActual < 0 || indiceActual >= total) return null;
  if (typeof terminado !== "boolean") return null;
  if (typeof pantalla !== "string" || !PANTALLAS.includes(pantalla as Pantalla)) return null;
  if (inicio !== null && typeof inicio !== "string") return null;

  if (!Array.isArray(e.respuestas) || e.respuestas.length !== total) return null;
  const respuestas = e.respuestas as unknown[];
  if (!respuestas.every(esRespuestaGuardada)) return null;
  const conteo = respuestas.filter((r) => (r as RespuestaGuardada | null)?.acierto).length;
  if (aciertos !== conteo) return null;

  if (!Array.isArray(e.piezas) || !e.piezas.every((p) => Number.isInteger(p) && p >= 0 && p < 16))
    return null;

  return {
    pantalla: pantalla === "entrada" ? "recorrido" : (pantalla as Pantalla),
    indiceActual,
    respuestas: respuestas as (RespuestaGuardada | null)[],
    aciertos: conteo,
    piezas: e.piezas as number[],
    inicio: inicio as string | null,
    terminado,
  };
}

function esRespuestaGuardada(r: unknown): boolean {
  if (r === null) return true;
  if (typeof r !== "object") return false;
  const { respuesta, acierto } = r as Record<string, unknown>;
  return typeof acierto === "boolean" && respuesta !== undefined && respuesta !== null;
}

function almacenSeguro(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}
