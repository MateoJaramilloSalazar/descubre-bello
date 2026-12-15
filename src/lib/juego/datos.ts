import json from "@/data/ferrocarril.json";
import type { DatosJuego } from "./tipos";

/** El guion oficial, tipado. Los textos se muestran tal cual (no se reescriben). */
export const DATOS = json as DatosJuego;

export const TOTAL_RETOS = 32;
export const RETOS_POR_ESTACION = 8;
export const PIEZAS_POR_ESTACION = 4;
