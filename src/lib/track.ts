/**
 * Registro de eventos: hoy es un no-op (PLAN §10). No envía nada a ningún
 * servidor. Cuando TI instale una herramienta de analítica, conecte aquí su
 * llamada (p. ej. `window.gtag?.("event", evento, datos)`).
 */
export type EventoAnalitica =
  "descarga_mapa" | "inicio_juego" | "estacion_completada" | "juego_completado" | "volver_a_viajar";

export function track(evento: EventoAnalitica, datos?: Record<string, string | number>): void {
  void evento;
  void datos;
}
