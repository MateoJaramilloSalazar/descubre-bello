/**
 * Datos editables del sitio (PLAN §15). El dominio está confirmado; la
 * política de tratamiento de datos sigue pendiente con el cliente.
 */
export const SITIO = {
  /** URL final del subdominio, confirmada (va en los QR impresos). */
  url: "https://gamificacion.bellotravel.co",

  /** Texto del pie: dependencia responsable. */
  dependencia: "Alcaldía de Bello · Secretaría de Innovación y Desarrollo Económico",

  /**
   * Política de tratamiento de datos de la Alcaldía. Mientras esté vacía, el
   * pie muestra el texto sin enlace.
   */
  politicaDatosUrl: "",

  /** PDF del mapa turístico y nombre con el que se descarga. */
  mapaPdf: "/assets/mapa-turistico-bello.pdf",
  mapaNombreDescarga: "Mapa turistico de Bello.pdf",
  mapaPeso: "4,7 MB",
} as const;
