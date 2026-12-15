import type { CSSProperties } from "react";
import { Estampilla } from "@/components/ui/Estampilla";
import { estampillaPorNumero } from "@/data/estampillas";

/**
 * El «universo de Bello» alrededor del logo: estampillas de sus atractivos,
 * nubes, aves y destellos. Es marcado estático (sin JavaScript se ve
 * quieto y completo); IntroPortal lo anima a través de los atributos data-*:
 *  - data-sticker: entra volando desde el centro, flota y reacciona al puntero
 *    según su profundidad (data-profundidad, 0 = fondo, 1 = frente).
 *  - data-nube, data-ave, data-destello: vida ambiental.
 * Todo es decorativo (aria-hidden) y queda detrás del texto.
 */

interface Sticker {
  /** Número de la estampilla impresa (src/data/estampillas.ts). */
  numero: number;
  profundidad: number;
  giro: number;
  /** Posición y tamaño por tamaño de pantalla (clases de Tailwind). */
  clase: string;
}

/* Las imágenes son copias de 280 px (scripts/optimizar-imagenes.py). */
const STICKERS: Sticker[] = [
  {
    numero: 9,
    profundidad: 0.9,
    giro: -8,
    clase:
      "top-[10px] -left-[34px] w-[100px] sm:top-[40px] sm:left-[2%] sm:w-[130px] lg:top-[40px] lg:left-[7%] lg:w-[150px]",
  },
  {
    numero: 4,
    profundidad: 0.75,
    giro: 7,
    clase:
      "top-[6px] -right-[34px] w-[100px] sm:top-[40px] sm:right-[2%] sm:w-[130px] lg:top-[40px] lg:right-[7%] lg:w-[150px]",
  },
  {
    numero: 7,
    profundidad: 0.5,
    giro: 5,
    clase:
      "hidden sm:block sm:top-[300px] sm:left-[3%] sm:w-[110px] lg:top-[280px] lg:left-[15%] lg:w-[130px]",
  },
  {
    numero: 19,
    profundidad: 0.6,
    giro: -6,
    clase:
      "hidden sm:block sm:top-[300px] sm:right-[3%] sm:w-[110px] lg:top-[280px] lg:right-[15%] lg:w-[130px]",
  },
  {
    numero: 20,
    profundidad: 0.35,
    giro: -4,
    clase: "hidden lg:block lg:top-[500px] lg:left-[4%] lg:w-[135px]",
  },
  {
    numero: 22,
    profundidad: 0.4,
    giro: 6,
    clase: "hidden lg:block lg:top-[500px] lg:right-[4%] lg:w-[135px]",
  },
];

const NUBES = [
  "top-[52px] left-[18%] w-[90px] sm:w-[120px] opacity-90",
  "top-[250px] right-[20%] w-[70px] sm:w-[100px] opacity-80 hidden sm:block",
  "top-[430px] left-[26%] w-[80px] opacity-70 hidden lg:block",
];

const AVES = [
  "top-[70px] left-[30%] w-[26px]",
  "top-[96px] left-[34%] w-[18px]",
  "top-[200px] right-[30%] w-[22px] hidden sm:block",
];

const DESTELLOS: { clase: string; color: string }[] = [
  { clase: "top-[40px] left-[40%] w-[16px]", color: "var(--amarillo)" },
  { clase: "top-[270px] left-[24%] w-[12px] hidden sm:block", color: "var(--teal)" },
  { clase: "top-[180px] right-[24%] w-[14px]", color: "var(--amarillo)" },
  { clase: "top-[470px] right-[30%] w-[10px] hidden sm:block", color: "var(--naranja)" },
  { clase: "top-[420px] left-[8%] w-[12px] hidden lg:block", color: "var(--amarillo)" },
];

export function Universo() {
  return (
    <div
      aria-hidden="true"
      data-universo
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[720px] overflow-hidden lg:h-[760px]"
    >
      {NUBES.map((clase, i) => (
        <svg
          key={`nube-${i}`}
          data-nube
          viewBox="-5.4 -3.9 10.7 5.1"
          className={`absolute ${clase}`}
          focusable="false"
        >
          <path
            d="M-5,1 Q-5.4,-1.4 -3,-1.4 Q-2.4,-3.6 0,-3 Q1.6,-4.4 3,-2.4 Q5.4,-2.4 5,1Z"
            fill="var(--menta)"
            fillOpacity=".35"
          />
        </svg>
      ))}

      {AVES.map((clase, i) => (
        <svg
          key={`ave-${i}`}
          data-ave
          viewBox="-20 -12 40 20"
          className={`absolute overflow-visible ${clase}`}
          focusable="false"
        >
          {/* Dos alas que giran desde el hombro; el cuerpo es un punto. */}
          <path
            data-ala="izq"
            d="M0,0 Q-8,-9 -18,-2"
            fill="none"
            stroke="var(--navy)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            data-ala="der"
            d="M0,0 Q8,-9 18,-2"
            fill="none"
            stroke="var(--navy)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle r="1.8" fill="var(--navy)" />
        </svg>
      ))}

      {DESTELLOS.map(({ clase, color }, i) => (
        <svg
          key={`destello-${i}`}
          data-destello
          viewBox="-10 -10 20 20"
          className={`absolute ${clase}`}
          focusable="false"
        >
          <path
            d="M0,-10 C1,-2 2,-1 10,0 C2,1 1,2 0,10 C-1,2 -2,1 -10,0 C-2,-1 -1,-2 0,-10Z"
            fill={color}
          />
        </svg>
      ))}

      {STICKERS.map((s) => {
        const e = estampillaPorNumero(s.numero);
        if (!e) return null;
        return (
          <div
            key={s.numero}
            data-parallax
            data-profundidad={s.profundidad}
            className={`absolute ${s.clase}`}
            style={{ zIndex: Math.round(s.profundidad * 10) } as CSSProperties}
          >
            <div data-flota>
              <div data-sticker className="sticker" style={{ rotate: `${s.giro}deg` }}>
                <Estampilla
                  src={e.src.replace(/^.*\//, "/assets/web/universo/")}
                  ancho={280}
                  alto={375}
                  nombre={e.nombre}
                  numero={e.numero}
                  alt=""
                  prioridad
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
