import { TOTAL_RETOS } from "./datos";
import type { Nivel } from "./tipos";

/** Insignia según el número de aciertos (tabla `niveles` del JSON). */
export function nivelPorAciertos(aciertos: number, niveles: Nivel[]): Nivel {
  const nivel = niveles.find((n) => aciertos >= n.min && aciertos <= n.max);
  if (!nivel) throw new RangeError(`Sin nivel para ${aciertos} aciertos`);
  return nivel;
}

const FORMATO = new Intl.NumberFormat("es-CO", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** aciertos ÷ 32 × 100 con un decimal, en formato colombiano: «65,6 %». */
export function porcentaje(aciertos: number, total = TOTAL_RETOS): string {
  return `${FORMATO.format((aciertos / total) * 100)} %`;
}
