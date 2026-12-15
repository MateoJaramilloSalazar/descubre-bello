import { describe, expect, it } from "vitest";
import { DATOS, TOTAL_RETOS } from "./datos";
import { evaluar, respuestaCompleta } from "./evaluar";
import { nivelPorAciertos, porcentaje } from "./niveles";
import { cargarPartida, guardarPartida } from "./persistencia";
import { resumirPartida } from "./partida-guardada";
import { estadoInicial, piezaDelReto, reducerJuego } from "./reducer";
import type { Accion, EstadoJuego, Respuesta, Reto } from "./tipos";

const reto = (tipo: Reto["tipo"]) => DATOS.retos.find((r) => r.tipo === tipo)!;

describe("datos del guion", () => {
  it("trae 32 retos en orden, 8 por estación", () => {
    expect(DATOS.retos).toHaveLength(TOTAL_RETOS);
    DATOS.retos.forEach((r, i) => {
      expect(r.id).toBe(i + 1);
      expect(r.estacion).toBe(Math.floor(i / 8) + 1);
    });
  });

  it("cada clave apunta a opciones que existen", () => {
    for (const r of DATOS.retos) {
      const ids = r.opciones.map((o) => o.id);
      if (typeof r.clave === "string") expect(ids).toContain(r.clave);
      else if (Array.isArray(r.clave)) expect([...r.clave].sort()).toEqual([...ids].sort());
      else {
        expect(Object.keys(r.clave).sort()).toEqual(r.elementos!.map((e) => e.id).sort());
        expect(Object.values(r.clave).sort()).toEqual([...ids].sort());
      }
    }
  });
});

describe("evaluar", () => {
  it("selección: solo la clave es correcta", () => {
    const r = reto("seleccion");
    for (const o of r.opciones) expect(evaluar(r, o.id)).toBe(o.id === r.clave);
  });

  it("verdadero o falso", () => {
    const r = reto("verdadero_falso");
    expect(evaluar(r, r.clave as string)).toBe(true);
    expect(evaluar(r, r.clave === "V" ? "F" : "V")).toBe(false);
  });

  it("ordenar: exige el orden completo", () => {
    const r = reto("ordenar");
    const clave = r.clave as string[];
    expect(evaluar(r, [...clave])).toBe(true);
    expect(evaluar(r, [...clave].reverse())).toBe(false);
    expect(evaluar(r, clave.slice(0, 2))).toBe(false);
    expect(evaluar(r, clave[0])).toBe(false);
  });

  it("emparejar: todos los pares deben estar bien", () => {
    const r = reto("emparejar");
    const clave = r.clave as Record<string, string>;
    expect(evaluar(r, { ...clave })).toBe(true);
    const [e1, e2] = Object.keys(clave);
    expect(evaluar(r, { ...clave, [e1]: clave[e2], [e2]: clave[e1] })).toBe(false);
    const incompleta: Record<string, string> = { ...clave };
    delete incompleta[e1];
    expect(evaluar(r, incompleta)).toBe(false);
  });

  it("respuesta completa según el tipo", () => {
    expect(respuestaCompleta(reto("seleccion"), null)).toBe(false);
    expect(respuestaCompleta(reto("seleccion"), "A")).toBe(true);
    expect(respuestaCompleta(reto("seleccion"), "Z")).toBe(false);
    expect(respuestaCompleta(reto("ordenar"), ["A", "B", "C"])).toBe(true);
    expect(respuestaCompleta(reto("emparejar"), { e1: "A" })).toBe(false);
    expect(respuestaCompleta(reto("emparejar"), { e1: "A", e2: "B", e3: "C" })).toBe(true);
  });
});

describe("niveles y porcentaje", () => {
  const n = (a: number) => nivelPorAciertos(a, DATOS.niveles).insignia;
  it.each([
    [0, "Curioso de Bello"],
    [9, "Curioso de Bello"],
    [10, "Explorador de Bello"],
    [19, "Explorador de Bello"],
    [20, "Buen viajero"],
    [25, "Buen viajero"],
    [26, "Viajero Bellanita"],
    [32, "Viajero Bellanita"],
  ])("%i aciertos → %s", (a, insignia) => expect(n(a)).toBe(insignia));

  it("fuera de rango lanza error", () => {
    expect(() => nivelPorAciertos(33, DATOS.niveles)).toThrow();
  });

  it("porcentaje con un decimal en es-CO", () => {
    expect(porcentaje(21)).toBe("65,6 %");
    expect(porcentaje(32)).toBe("100,0 %");
    expect(porcentaje(0)).toBe("0,0 %");
    expect(porcentaje(1)).toBe("3,1 %");
  });
});

/** Respuesta correcta o incorrecta para cualquier reto. */
function responder(r: Reto, bien: boolean): Respuesta {
  if (bien) return structuredClone(r.clave) as Respuesta;
  if (typeof r.clave === "string") return r.opciones.find((o) => o.id !== r.clave)!.id;
  if (Array.isArray(r.clave)) return [...r.clave].reverse();
  const [a, b, ...resto] = Object.keys(r.clave);
  return {
    [a]: r.clave[b],
    [b]: r.clave[a],
    ...Object.fromEntries(resto.map((k) => [k, (r.clave as Record<string, string>)[k]])),
  };
}

function jugar(estado: EstadoJuego, acciones: Accion[]) {
  return acciones.reduce(reducerJuego, estado);
}

describe("reducer", () => {
  const fecha = "2026-12-14T00:00:00.000Z";

  it("piezas en los retos 2, 4, 6 y 8 de cada estación", () => {
    const conPieza = Array.from({ length: 32 }, (_, i) => piezaDelReto(i)).flatMap((p, i) =>
      p === null ? [] : [[i + 1, p]],
    );
    expect(conPieza.map(([n]) => n)).toEqual([
      2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32,
    ]);
    expect(conPieza.map(([, p]) => p)).toEqual(Array.from({ length: 16 }, (_, i) => i));
  });

  it("recorre el flujo completo y cuenta aciertos, sellos y piezas", () => {
    let e = jugar(estadoInicial(), [{ tipo: "SUBIR_AL_TREN", fecha }]);
    expect(e.pantalla).toBe("recorrido");
    expect(e.inicio).toBe(fecha);

    const pantallas: string[] = [];
    for (let i = 0; i < 32; i++) {
      if (i % 8 === 0) {
        expect(e.pantalla).toBe("recorrido");
        e = jugar(e, [{ tipo: "CONTINUAR" }]);
        expect(e.pantalla).toBe("intro");
        e = jugar(e, [{ tipo: "CONTINUAR" }]);
      }
      expect(e.pantalla).toBe("reto");
      expect(e.indiceActual).toBe(i);
      // Acierta los pares (ids 2, 4, …), falla los impares.
      e = jugar(e, [{ tipo: "CONFIRMAR", respuesta: responder(DATOS.retos[i], i % 2 === 1) }]);
      // No se puede cambiar la respuesta una vez confirmada.
      const otra = jugar(e, [{ tipo: "CONFIRMAR", respuesta: responder(DATOS.retos[i], true) }]);
      expect(otra).toBe(e);
      e = jugar(e, [{ tipo: "CONTINUAR" }]);
      pantallas.push(e.pantalla);
      if (e.pantalla === "pieza") e = jugar(e, [{ tipo: "CONTINUAR" }]);
    }

    expect(pantallas.filter((p) => p === "pieza")).toHaveLength(16);
    expect(e.pantalla).toBe("resultado");
    expect(e.terminado).toBe(true);
    expect(e.aciertos).toBe(16);
    expect(e.respuestas.every((r) => r !== null)).toBe(true);
    expect(e.piezas).toHaveLength(16);

    e = jugar(e, [{ tipo: "VER_RESPUESTAS" }]);
    expect(e.pantalla).toBe("revision");
    expect(e.aciertos).toBe(16);
    e = jugar(e, [{ tipo: "VOLVER_AL_RESULTADO" }]);
    expect(e.pantalla).toBe("resultado");

    e = jugar(e, [{ tipo: "VOLVER_A_VIAJAR", fecha }]);
    expect(e).toMatchObject({
      pantalla: "recorrido",
      indiceActual: 0,
      aciertos: 0,
      piezas: [],
      terminado: false,
    });
    expect(e.respuestas.every((r) => r === null)).toBe(true);
  });

  it("no avanza sin confirmar", () => {
    const e = jugar(estadoInicial(), [
      { tipo: "SUBIR_AL_TREN", fecha },
      { tipo: "CONTINUAR" },
      { tipo: "CONTINUAR" },
    ]);
    expect(jugar(e, [{ tipo: "CONTINUAR" }])).toBe(e);
  });
});

describe("persistencia", () => {
  function memoria(): Storage {
    const m = new Map<string, string>();
    return {
      getItem: (k) => m.get(k) ?? null,
      setItem: (k, v) => void m.set(k, v),
      removeItem: (k) => void m.delete(k),
      clear: () => m.clear(),
      key: () => null,
      get length() {
        return m.size;
      },
    };
  }

  it("guarda y recupera el mismo estado, y la landing lo entiende", () => {
    const almacen = memoria();
    const e = jugar(estadoInicial(), [
      { tipo: "SUBIR_AL_TREN", fecha: "2026-12-14T00:00:00.000Z" },
      { tipo: "CONTINUAR" },
      { tipo: "CONTINUAR" },
      { tipo: "CONFIRMAR", respuesta: DATOS.retos[0].clave as string },
    ]);
    guardarPartida(e, almacen);
    const cruda = almacen.getItem("ferrocarril-bellanita:v1");
    expect(cargarPartida(cruda, 32)).toEqual(e);
    expect(resumirPartida(cruda)).toEqual({ estacion: 1 });
  });

  it("no guarda en la pantalla de entrada", () => {
    const almacen = memoria();
    guardarPartida(estadoInicial(), almacen);
    expect(almacen.length).toBe(0);
  });

  it("tolera almacenes que fallan", () => {
    const roto = {
      ...memoria(),
      setItem: () => {
        throw new Error("cuota");
      },
    } as Storage;
    expect(() => guardarPartida({ ...estadoInicial(), pantalla: "recorrido" }, roto)).not.toThrow();
    expect(() => guardarPartida({ ...estadoInicial(), pantalla: "recorrido" }, null)).not.toThrow();
  });

  it.each([
    ["JSON roto", "{"],
    [
      "índice fuera de rango",
      JSON.stringify({ ...estadoInicial(), pantalla: "reto", indiceActual: 40 }),
    ],
    ["aciertos inflados", JSON.stringify({ ...estadoInicial(), pantalla: "reto", aciertos: 5 })],
    [
      "respuestas incompletas",
      JSON.stringify({ ...estadoInicial(), pantalla: "reto", respuestas: [] }),
    ],
    ["pantalla desconocida", JSON.stringify({ ...estadoInicial(), pantalla: "x" })],
  ])("descarta datos inválidos: %s", (_, cruda) => {
    expect(cargarPartida(cruda, 32)).toBeNull();
  });
});
