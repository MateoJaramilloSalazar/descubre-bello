import { TiposDeViajero } from "@/components/juego/TiposDeViajero";
import { LogoCiudad } from "@/components/marca/logos";
import { FlechaBajar } from "./FlechaBajar";
import { IntroPortal } from "./IntroPortal";
import { Universo } from "./Universo";

/**
 * Hero según la pieza impresa «Descubre»: fondo blanco, «Descubre» sobre el
 * logo vertical a color, entradilla centrada y las cintas de marca abajo.
 * Alrededor del logo, el universo de Bello (Universo). El marcado es
 * estático (se ve completo sin JavaScript); IntroPortal lo coreografía con
 * GSAP a través de los atributos data-*.
 */
export function Hero() {
  return (
    <header className="relative overflow-clip">
      {/* Fondo blanco del hero. Termina a media altura de las cintas: de ahí
          para abajo el blanco lo pone la onda del divisor (data-relleno) y
          bajo la última cinta se ve el papel crema de la página. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 bg-blanco"
        style={{ bottom: "calc(max(150px, 22.2222vw) * 0.6)" }}
      />
      <Universo />
      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-5 pt-[max(2.5rem,env(safe-area-inset-top))] text-center sm:px-8 sm:pt-14 lg:pt-16">
        {/* Nombre accesible del h1: «Descubre Bello, donde crece el talento». */}
        <h1 className="flex flex-col items-center">
          <span
            data-hero="descubre"
            className="text-[clamp(3rem,13vw,5.5rem)] leading-none font-bold tracking-[-0.01em] text-teal"
          >
            Descubre
          </span>
          <span data-hero="logo" className="mt-6 block sm:mt-8">
            <LogoCiudad
              variante="vertical"
              prioridad
              className="w-[min(62vw,250px)] sm:w-[280px] lg:w-[300px]"
            />
          </span>
        </h1>

        <p
          data-hero="texto"
          className="mt-10 max-w-[56ch] text-[1.0625rem] leading-relaxed text-navy/80 sm:mt-12 sm:text-lg"
        >
          Del ferrocarril a la montaña, Bello te espera con experiencias que conectan la naturaleza,
          la cultura y las tradiciones. Disfruta de vuelos en parapente, café de origen, recorridos
          patrimoniales, de naturaleza y sabores del campo.
        </p>
        <p
          data-hero="texto"
          className="mt-5 max-w-[44ch] text-[1.0625rem] leading-snug font-bold text-azul sm:text-lg"
        >
          Explora el mapa y descubre lugares para vivir y disfrutar de Bello a tu propio ritmo.
        </p>
        <div data-hero="texto" className="mt-8 w-full max-w-2xl sm:mt-10">
          <TiposDeViajero />
        </div>
        <FlechaBajar destino="bienvenida" />
      </div>

      <CintasMarca />
      <IntroPortal />
    </header>
  );
}

/* ── Cintas de marca ── */

// Las ondas ocupan y ≈ 47…307 (línea base ± amplitud ± medio grosor): el
// viewBox deja margen arriba y abajo para que ninguna cinta se corte.
const ANCHO = 1440;
const Y0 = 20;
const ALTO = 320;

interface Cinta {
  color: string;
  /** Línea base, amplitud y periodo de la onda (unidades del viewBox). */
  y: number;
  a: number;
  p: number;
  /** Desfase inicial (fracción del periodo) y duración de un ciclo, en segundos. */
  fase: number;
  dur: number;
  inversa?: boolean;
}

// Orden y colores de la pieza impresa: azul, amarillo, teal, verde, naranja, menta.
const CINTAS: Cinta[] = [
  { color: "var(--azul)", y: 92, a: 30, p: 1440, fase: 0, dur: 42 },
  { color: "var(--amarillo)", y: 118, a: 46, p: 1440, fase: 0.5, dur: 34, inversa: true },
  { color: "var(--teal)", y: 156, a: 26, p: 960, fase: 0.2, dur: 30 },
  { color: "var(--verde)", y: 196, a: 34, p: 1440, fase: 0.7, dur: 38, inversa: true },
  { color: "var(--naranja)", y: 226, a: 38, p: 1200, fase: 0.35, dur: 32 },
  { color: "var(--menta)", y: 264, a: 28, p: 960, fase: 0.85, dur: 46, inversa: true },
];

const ULTIMA = CINTAS[CINTAS.length - 1];

/**
 * Onda periódica que sobra dos periodos por cada lado (curvas Q/T
 * encadenadas). `visible` es la fracción del trazo donde empieza la pantalla
 * (x = 0): desde ahí se dibuja la cinta al entrar.
 */
function onda({ y, a, p, fase }: Cinta) {
  const inicio = -2 * p - fase * p;
  const fin = ANCHO + 2 * p;
  let d = `M${inicio},${y} Q${inicio + p / 4},${y - 2 * a} ${inicio + p / 2},${y}`;
  let ultimo = inicio + p / 2;
  for (let x = inicio + p; x <= fin + p / 2; x += p / 2) {
    d += ` T${x},${y}`;
    ultimo = x;
  }
  return { d, visible: -inicio / (ultimo - inicio) };
}

function CintasMarca() {
  return (
    // Alto proporcional al ancho (nunca recorta en vertical); en pantallas
    // angostas manda el mínimo y el recorte es solo lateral.
    <div
      aria-hidden="true"
      className="relative mt-10 aspect-[1440/320] min-h-[150px] w-full sm:mt-14"
    >
      <svg
        data-divisor
        viewBox={`0 ${Y0} ${ANCHO} ${ALTO}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full overflow-visible"
        focusable="false"
      >
        {/* Blanco hasta la última cinta, con su misma onda: debajo empieza el
            papel crema de la página, sin línea recta entre secciones. */}
        <path
          data-relleno
          d={`${onda(ULTIMA).d} L${ANCHO + 2 * ULTIMA.p},${Y0 - 4} L${-3 * ULTIMA.p},${Y0 - 4} Z`}
          fill="var(--blanco)"
        />
        {CINTAS.map((c) => {
          const { d, visible } = onda(c);
          return (
            <path
              key={c.color}
              d={d}
              fill="none"
              stroke={c.color}
              strokeWidth={30}
              data-cinta=""
              data-visible={visible.toFixed(4)}
              data-periodo={c.inversa ? -c.p : c.p}
              data-duracion={c.dur}
            />
          );
        })}
      </svg>
    </div>
  );
}
