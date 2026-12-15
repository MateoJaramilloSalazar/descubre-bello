import { ESTAMPILLAS } from "@/data/estampillas";
import type { Respuesta, Reto } from "./tipos";

/**
 * Fondo de cada estación (PLAN §6.2): paja, ladrillo, mundo textil y cielo.
 * Son tonos claros: el texto navy conserva contraste AA sobre todos.
 */
export const FONDO_ESTACION: Record<number, string> = {
  1: "#f2e7cc", // tierra y paja
  2: "#f3ddd2", // ladrillo y óxido suave
  3: "#d9eee8", // teal y menta
  4: "#dcebf6", // cielo
};

/**
 * Fondo de la bienvenida a cada estación: un color del logo de Bello, con
 * texto, logo y botón en blanco. Naranja y teal van un punto más profundos
 * para que el blanco conserve contraste AA (≥ 4,5:1) también en el texto.
 */
export const COLOR_BIENVENIDA: Record<number, string> = {
  1: "#057a64", // verde · 5,3:1
  2: "#c9480c", // naranja profundo · 4,8:1
  3: "#1a7d83", // teal profundo · 4,9:1
  4: "#324d9b", // azul · 7,9:1
};

export const ACENTO_ESTACION: Record<number, string> = {
  1: "var(--amarillo)",
  2: "var(--naranja)",
  3: "var(--teal)",
  4: "var(--azul)",
};

/** Nombre y número de la estampilla impresa que corresponde a la ilustración del reto. */
export function estampillaDeReto(reto: Reto) {
  const archivo = reto.ilustracion.split("/").pop() ?? "";
  const impresa = ESTAMPILLAS.find((e) => e.src.endsWith(`/${archivo}`));
  const src480 = `/assets/web/ilustraciones-480/${archivo}`;
  return {
    nombre: impresa?.nombre ?? nombreDeArchivo(archivo),
    numero: impresa?.numero,
    src: src480,
    srcSet: `${src480} 480w, ${reto.ilustracion} 897w`,
  };
}

// «29-fabricato.webp» → «Fabricato»
function nombreDeArchivo(archivo: string) {
  const base = archivo
    .replace(/^\d+-/, "")
    .replace(/\.webp$/, "")
    .replace(/-/g, " ");
  return base.charAt(0).toUpperCase() + base.slice(1);
}

/** Texto legible de una respuesta (para la retroalimentación y la revisión). */
export function textoRespuesta(reto: Reto, respuesta: Respuesta): string[] {
  const texto = (id: string) => reto.opciones.find((o) => o.id === id)?.texto ?? id;
  if (typeof respuesta === "string") return [texto(respuesta)];
  if (Array.isArray(respuesta)) return respuesta.map(texto);
  return (reto.elementos ?? []).map((e) => `${e.texto}: ${texto(respuesta[e.id] ?? "")}`);
}
