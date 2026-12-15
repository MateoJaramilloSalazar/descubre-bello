import type { Respuesta, Reto } from "./tipos";

/**
 * ¿La respuesta es correcta? Funciones puras, una por tipo de reto.
 * - seleccion / verdadero_falso: el id elegido es la clave.
 * - ordenar: el orden completo coincide con la clave.
 * - emparejar: todos los pares coinciden (no hay puntos parciales).
 */
export function evaluar(reto: Reto, respuesta: Respuesta): boolean {
  switch (reto.tipo) {
    case "seleccion":
    case "verdadero_falso":
      return typeof respuesta === "string" && respuesta === reto.clave;
    case "ordenar":
      return mismoOrden(reto.clave, respuesta);
    case "emparejar":
      return mismosPares(reto.clave, respuesta);
  }
}

function mismoOrden(clave: unknown, respuesta: Respuesta): boolean {
  if (!Array.isArray(clave) || !Array.isArray(respuesta)) return false;
  return clave.length === respuesta.length && clave.every((id, i) => respuesta[i] === id);
}

function mismosPares(clave: unknown, respuesta: Respuesta): boolean {
  if (!esPares(clave) || !esPares(respuesta)) return false;
  const llaves = Object.keys(clave);
  return (
    llaves.length === Object.keys(respuesta).length &&
    llaves.every((e) => respuesta[e] === clave[e])
  );
}

function esPares(x: unknown): x is Record<string, string> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

/** ¿La respuesta está completa y se puede confirmar? */
export function respuestaCompleta(reto: Reto, respuesta: Respuesta | null): boolean {
  if (respuesta === null) return false;
  switch (reto.tipo) {
    case "seleccion":
    case "verdadero_falso":
      return typeof respuesta === "string" && reto.opciones.some((o) => o.id === respuesta);
    case "ordenar":
      return Array.isArray(respuesta) && respuesta.length === reto.opciones.length;
    case "emparejar":
      return (
        esPares(respuesta) &&
        (reto.elementos ?? []).every((e) => typeof respuesta[e.id] === "string")
      );
  }
}
