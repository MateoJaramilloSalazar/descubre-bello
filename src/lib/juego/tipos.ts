/** Tipos del juego (PLAN §6.2). Los datos vienen de src/data/ferrocarril.json. */

export type TipoReto = "seleccion" | "verdadero_falso" | "ordenar" | "emparejar";

export interface Opcion {
  id: string;
  texto: string;
}

export type Clave = string | string[] | Record<string, string>;

export interface Reto {
  id: number;
  estacion: number;
  atractivo: string;
  ilustracion: string;
  tipo: TipoReto;
  contexto?: string;
  pregunta: string;
  opciones: Opcion[];
  elementos?: Opcion[];
  clave: Clave;
  explicacion: string;
}

export interface Estacion {
  id: number;
  nombre: string;
  etapa: string;
  coleccion: string;
  pieza: string;
  intro: string;
}

export interface Nivel {
  min: number;
  max: number;
  insignia: string;
  mensaje: string;
}

export interface DatosJuego {
  titulo: string;
  entrada: string;
  boton_entrada: string;
  estaciones: Estacion[];
  retos: Reto[];
  niveles: Nivel[];
}

/** Respuesta del jugador: id elegido, orden de ids o pares elemento → opción. */
export type Respuesta = string | string[] | Record<string, string>;

export interface RespuestaGuardada {
  respuesta: Respuesta;
  acierto: boolean;
}

export type Pantalla =
  "entrada" | "recorrido" | "intro" | "reto" | "pieza" | "resultado" | "revision";

export interface EstadoJuego {
  pantalla: Pantalla;
  /** Índice del reto en curso, 0–31 (contrato con la landing). */
  indiceActual: number;
  /** Una entrada por reto; null mientras no se ha confirmado. */
  respuestas: (RespuestaGuardada | null)[];
  aciertos: number;
  /** Piezas desbloqueadas, 0–15: estación × 4 + variante. */
  piezas: number[];
  /** Fecha ISO de inicio del boleto. */
  inicio: string | null;
  terminado: boolean;
}

export type Accion =
  | { tipo: "SUBIR_AL_TREN"; fecha: string }
  | { tipo: "CONFIRMAR"; respuesta: Respuesta }
  | { tipo: "CONTINUAR" }
  | { tipo: "VER_RESPUESTAS" }
  | { tipo: "VOLVER_AL_RESULTADO" }
  | { tipo: "VOLVER_A_VIAJAR"; fecha: string }
  | { tipo: "RESTAURAR"; estado: EstadoJuego };
