/**
 * Lectura mínima de la partida guardada, para que la landing pueda ofrecer
 * «Continuar mi viaje» (PLAN §6.1) sin cargar el motor del juego.
 *
 * CONTRATO con la persistencia del juego (fase 3, src/lib/juego/):
 * la clave es `ferrocarril-bellanita:v1` y el JSON guardado incluye
 * `indiceActual` (0–31: índice del reto en curso) y `terminado` (boolean).
 */
export const CLAVE_PARTIDA = "ferrocarril-bellanita:v1";

const RETOS_POR_ESTACION = 8;
const TOTAL_RETOS = 32;

export interface ResumenPartida {
  /** Estación en curso, 1–4. */
  estacion: number;
}

/** Lee localStorage de forma tolerante: modo privado, JSON roto, etc. */
export function leerPartidaCruda(): string | null {
  try {
    return window.localStorage.getItem(CLAVE_PARTIDA);
  } catch {
    return null;
  }
}

export function resumirPartida(cruda: string | null): ResumenPartida | null {
  if (!cruda) return null;
  try {
    const datos: unknown = JSON.parse(cruda);
    if (typeof datos !== "object" || datos === null) return null;
    const { indiceActual, terminado } = datos as { indiceActual?: unknown; terminado?: unknown };
    if (terminado === true) return null;
    if (typeof indiceActual !== "number" || !Number.isInteger(indiceActual)) return null;
    if (indiceActual < 0 || indiceActual >= TOTAL_RETOS) return null;
    return { estacion: Math.floor(indiceActual / RETOS_POR_ESTACION) + 1 };
  } catch {
    return null;
  }
}

export function borrarPartida(): void {
  try {
    window.localStorage.removeItem(CLAVE_PARTIDA);
  } catch {
    // Sin localStorage no hay nada que borrar.
  }
}
