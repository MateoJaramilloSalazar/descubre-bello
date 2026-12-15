"use client";

import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useRef } from "react";
import { CURVA, gsap, useGSAP } from "@/lib/animacion";

gsap.registerPlugin(DrawSVGPlugin, ScrollTrigger, SplitText);

/**
 * Entrada al universo de Bello (GSAP), en una sola línea de tiempo:
 *  1. Portal: anillos de la paleta nacen en el centro y crecen hacia afuera,
 *     como un túnel. El túnel sigue un poco al puntero.
 *  2. Una cinta de marca con volumen cruza la pantalla, da una vuelta y se
 *     zambulle en el centro del portal.
 *  3. El portal se abre desde el centro: detrás está el hero. El logo se
 *     acerca, «Descubre» sube letra por letra y los stickers de los
 *     atractivos salen volando desde el centro hasta su órbita.
 *  4. Las cintas del divisor se dibujan y quedan ondulando.
 * Después queda la vida del universo: stickers que flotan y reaccionan al
 * puntero por profundidad (y se inclinan al pasar el mouse), nubes, aves que
 * aletean y planean, destellos, y cintas que se agitan con el movimiento.
 * Un clic o una tecla adelanta la intro. Sin JavaScript el hero se ve
 * completo; con «reducir movimiento» no hay intro ni movimiento ambiental.
 */

const ANILLOS = [
  "var(--azul)",
  "var(--teal)",
  "var(--amarillo)",
  "var(--naranja)",
  "var(--verde)",
  "var(--menta)",
  "var(--azul)",
  "var(--teal)",
];
const PERIODO_TUNEL = 2.6;

// Cinta que entra por arriba a la izquierda, da una vuelta y acaba en el centro.
const CINTA =
  "M-220,140 C120,40 430,120 610,290 C770,440 730,650 545,655 C375,660 345,470 465,440 C545,420 565,505 500,500";

// Si el JavaScript llega tarde (red lenta), no se hace esperar: sin intro.
const LIMITE_INTRO_MS = 2200;

export function IntroPortal() {
  const capa = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const portal = capa.current;
      const hero = portal?.parentElement;
      if (!portal || !hero) return;
      const q = <T extends Element>(sel: string) => gsap.utils.toArray<T>(sel, hero);

      const anillos = q<SVGCircleElement>("[data-anillo]");
      const tunel = portal.querySelector("[data-tunel]");
      const cintas = q<SVGPathElement>("[data-cinta-portal]");
      const divisor = q<SVGPathElement>("[data-cinta]");
      const svgDivisor = hero.querySelector("[data-divisor]");
      const relleno = hero.querySelector<SVGPathElement>("[data-relleno]");
      const descubre = hero.querySelector<HTMLElement>('[data-hero="descubre"]');
      const logo = hero.querySelector('[data-hero="logo"]');
      const textos = q<HTMLElement>('[data-hero="texto"]');
      const parallax = q<HTMLElement>("[data-parallax]");
      const stickers = q<HTMLElement>("[data-sticker]");
      const flotantes = q<HTMLElement>("[data-flota]");
      const nubes = q<SVGElement>("[data-nube]");
      const aves = q<SVGElement>("[data-ave]");
      const destellos = q<SVGElement>("[data-destello]");
      const universo = hero.querySelector<HTMLElement>("[data-universo]");

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(portal, { display: "none" });
      });

      mm.add("(prefers-reduced-motion: no-preference)", (contexto) => {
        const conIntro = performance.now() < LIMITE_INTRO_MS;
        gsap.set(portal, { animation: "none" });

        // ── 1–3. Intro ──
        const tl = gsap.timeline({ defaults: { ease: CURVA.entra } });

        if (conIntro) {
          // El túnel corre en bucle mientras dura la intro (cada anillo
          // arranca desfasado para que el túnel ya esté lleno).
          const bucles = anillos.map((anillo, i) =>
            gsap
              .fromTo(
                anillo,
                { attr: { r: 2, "stroke-width": 1 } },
                {
                  attr: { r: 780, "stroke-width": 300 },
                  duration: PERIODO_TUNEL,
                  ease: "power3.in",
                  repeat: -1,
                },
              )
              .totalTime((i / anillos.length) * PERIODO_TUNEL),
          );

          // El centro del túnel sigue al puntero (suave).
          const tunelX = gsap.quickTo(tunel, "x", { duration: 0.8, ease: "power3.out" });
          const tunelY = gsap.quickTo(tunel, "y", { duration: 0.8, ease: "power3.out" });
          const seguir = (e: PointerEvent) => {
            tunelX(((e.clientX / innerWidth) * 2 - 1) * 60);
            tunelY(((e.clientY / innerHeight) * 2 - 1) * 60);
          };
          window.addEventListener("pointermove", seguir);

          // Un clic o una tecla adelanta la intro.
          const adelantar = () => tl.timeScale(3.5);
          window.addEventListener("pointerdown", adelantar, { once: true });
          window.addEventListener("keydown", adelantar, { once: true });

          const letras = descubre
            ? SplitText.create(descubre, { type: "chars", mask: "chars", tag: "span" })
            : null;

          // Estado de partida de lo que está detrás del portal.
          gsap.set(stickers, { autoAlpha: 0 });

          tl.set(cintas, { drawSVG: "0% 0%", opacity: 1 })
            // 2. La cinta entra (cabeza) y se zambulle (cola).
            .to(cintas, { drawSVG: "0% 100%", duration: 1.15, ease: "power2.inOut" }, 0.15)
            .to(cintas, { drawSVG: "100% 100%", duration: 0.95, ease: "power3.in" }, 0.75)
            .to(tunel, { scale: 1.35, svgOrigin: "500 500", duration: 1.7, ease: "power2.in" }, 0)
            .addLabel("abre", 1.55)
            // 3. El portal se abre desde el centro.
            .fromTo(
              portal,
              { "--hueco": "0vmax" },
              { "--hueco": "120vmax", duration: 1.2, ease: "power3.inOut" },
              "abre",
            )
            .set(portal, { display: "none" })
            .add(() => {
              bucles.forEach((b) => b.kill());
              window.removeEventListener("pointermove", seguir);
              window.removeEventListener("pointerdown", adelantar);
              window.removeEventListener("keydown", adelantar);
            })
            .from(logo, { scale: 0.55, y: 40, duration: 1.6, ease: "expo.out" }, "abre")
            .from(
              letras?.chars ?? [],
              {
                yPercent: 115,
                duration: 1,
                stagger: 0.035,
                onComplete: () => letras?.revert(),
              },
              "abre+=0.35",
            )
            .from(textos, { y: 30, duration: 1, stagger: 0.1 }, "abre+=0.6");

          // Los stickers salen del centro del logo hacia su órbita, en arco
          // (x e y con curvas distintas) y girando como papel al aire.
          const centro = (logo ?? hero).getBoundingClientRect();
          const cx = centro.left + centro.width / 2;
          const cy = centro.top + centro.height / 2;
          stickers.forEach((sticker, i) => {
            const r = sticker.getBoundingClientRect();
            const dx = cx - (r.left + r.width / 2);
            const dy = cy - (r.top + r.height / 2);
            const al = `abre+=${0.25 + i * 0.07}`;
            tl.set(sticker, { autoAlpha: 1 }, al)
              .fromTo(sticker, { x: dx }, { x: 0, duration: 1.5, ease: "power3.out" }, al)
              .fromTo(sticker, { y: dy }, { y: 0, duration: 1.5, ease: "back.out(1.15)" }, al)
              .fromTo(
                sticker,
                {
                  scale: 0.15,
                  rotation: gsap.utils.random(-70, 70),
                  rotationY: gsap.utils.random(-80, 80),
                  transformPerspective: 700,
                },
                {
                  scale: 1,
                  rotation: 0,
                  rotationY: 0,
                  duration: 1.7,
                  ease: "elastic.out(1, 0.75)",
                },
                al,
              );
          });
          tl.addLabel("divisor", "abre+=0.7");
        } else {
          gsap.set(portal, { display: "none" });
          tl.addLabel("divisor", 0);
        }

        // ── 4. Divisor: se dibuja desde el borde izquierdo y ondula ──
        divisor.forEach((cinta, i) => {
          const visible = `${Number(cinta.dataset.visible) * 100}%`;
          const periodo = Number(cinta.dataset.periodo);
          const duracion = Number(cinta.dataset.duracion);
          tl.fromTo(
            cinta,
            { drawSVG: `${visible} ${visible}` },
            {
              drawSVG: `${visible} 100%`,
              duration: 1.5,
              ease: "power2.out",
              // (contexto.add: lo creado después de la intro también se limpia).
              onComplete: () =>
                contexto.add(() => {
                  gsap.set(cinta, { drawSVG: "0% 100%" });
                  // El borde blanco/crema ondula junto con la última cinta (misma onda).
                  const objetivos = i === divisor.length - 1 && relleno ? [cinta, relleno] : cinta;
                  gsap.to(objetivos, { x: periodo, duration: duracion, ease: "none", repeat: -1 });
                }),
            },
            `divisor+=${i * 0.08}`,
          );
        });

        // ── Vida del universo ──
        tl.add(() => contexto.add(vida), conIntro ? "abre+=1.6" : 0);

        function vida() {
          // Flotación: cada sticker a su ritmo (duraciones distintas, sin sincronía).
          flotantes.forEach((f) => {
            gsap.to(f, {
              y: gsap.utils.random(-12, -6),
              rotation: gsap.utils.random(-2, 2),
              duration: gsap.utils.random(3.2, 5.4),
              ease: "sine.inOut",
              yoyo: true,
              repeat: -1,
            });
          });

          // Nubes que cruzan muy despacio y vuelven a entrar.
          const ancho = universo?.clientWidth ?? innerWidth;
          [...nubes, ...aves].forEach((el, i) => {
            const esAve = el.hasAttribute("data-ave");
            const desde = -(el.getBoundingClientRect().left + 80);
            const hasta = ancho - el.getBoundingClientRect().left + 80;
            gsap
              .fromTo(
                el,
                { x: desde },
                {
                  x: hasta,
                  duration: esAve ? gsap.utils.random(18, 26) : gsap.utils.random(70, 100),
                  ease: "none",
                  repeat: -1,
                },
              )
              .progress(esAve ? 0.35 + i * 0.05 : 0.5);
          });

          // Aves: aletean en rachas y planean, subiendo al aletear.
          aves.forEach((ave, i) => {
            const izq = ave.querySelector('[data-ala="izq"]');
            const der = ave.querySelector('[data-ala="der"]');
            const vuelo = gsap.timeline({ repeat: -1, delay: i * 0.4 });
            vuelo
              .to(
                izq,
                {
                  rotation: 38,
                  svgOrigin: "0 0",
                  duration: 0.16,
                  ease: "sine.inOut",
                  yoyo: true,
                  repeat: 7,
                },
                0,
              )
              .to(
                der,
                {
                  rotation: -38,
                  svgOrigin: "0 0",
                  duration: 0.16,
                  ease: "sine.inOut",
                  yoyo: true,
                  repeat: 7,
                },
                0,
              )
              .to(ave, { y: -8, duration: 1.28, ease: "sine.out" }, 0)
              // Planeo: alas un poco arriba, desciende despacio.
              .to([izq, der], { rotation: 0, duration: 0.3, ease: "sine.out" })
              .to(ave, { y: 0, duration: gsap.utils.random(1.4, 2.2), ease: "sine.inOut" }, "<");
          });

          // Destellos que titilan a destiempo.
          destellos.forEach((d) => {
            const mitad = gsap.utils.random(0.6, 0.9);
            gsap
              .timeline({
                repeat: -1,
                repeatDelay: gsap.utils.random(1, 3.5),
                delay: gsap.utils.random(0, 2),
              })
              .fromTo(
                d,
                { scale: 0, rotation: 0, transformOrigin: "50% 50%" },
                { scale: 1, rotation: 45, duration: mitad, ease: "sine.out" },
              )
              .to(d, { scale: 0, rotation: 90, duration: mitad, ease: "sine.in" });
          });

          // Profundidad al hacer scroll: lo del fondo sube más lento.
          parallax.forEach((p) => {
            const prof = Number(p.dataset.profundidad);
            gsap.to(p, {
              yPercent: -40 - prof * 80,
              ease: "none",
              scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
            });
          });

          // Solo con mouse: parallax por profundidad, inclinación al pasar
          // sobre un sticker y cintas que se agitan con el movimiento.
          mm.add("(hover: hover) and (pointer: fine)", () => {
            const movs = parallax.map((p) => {
              const prof = Number(p.dataset.profundidad);
              return {
                prof,
                x: gsap.quickTo(p, "x", { duration: 0.9, ease: "power3.out" }),
                y: gsap.quickTo(p, "y", { duration: 0.9, ease: "power3.out" }),
              };
            });
            const logoX = gsap.quickTo(logo, "x", { duration: 1.1, ease: "power3.out" });
            const logoY = gsap.quickTo(logo, "y", { duration: 1.1, ease: "power3.out" });
            const agitar = gsap.quickTo(svgDivisor, "scaleY", {
              duration: 0.6,
              ease: "power2.out",
            });
            gsap.set(svgDivisor, { transformOrigin: "50% 50%" });

            let ultimo = { x: 0, y: 0, t: 0 };
            let calma: ReturnType<typeof setTimeout> | undefined;
            const mover = (e: PointerEvent) => {
              const nx = (e.clientX / innerWidth) * 2 - 1;
              const ny = (e.clientY / innerHeight) * 2 - 1;
              movs.forEach((m) => {
                m.x(nx * 28 * m.prof);
                m.y(ny * 20 * m.prof);
              });
              logoX(nx * -6);
              logoY(ny * -4);
              const dt = Math.max(16, e.timeStamp - ultimo.t);
              const v = Math.hypot(e.clientX - ultimo.x, e.clientY - ultimo.y) / dt;
              ultimo = { x: e.clientX, y: e.clientY, t: e.timeStamp };
              agitar(1 + Math.min(v * 0.18, 0.45));
              clearTimeout(calma);
              calma = setTimeout(() => agitar(1), 140);
            };
            window.addEventListener("pointermove", mover);

            const salidas = stickers.map((s) => {
              const rx = gsap.quickTo(s, "rotationX", { duration: 0.5, ease: "power3.out" });
              const ry = gsap.quickTo(s, "rotationY", { duration: 0.5, ease: "power3.out" });
              const encima = (e: PointerEvent) => {
                const r = s.getBoundingClientRect();
                const px = (e.clientX - r.left) / r.width - 0.5;
                const py = (e.clientY - r.top) / r.height - 0.5;
                rx(py * -22);
                ry(px * 22);
              };
              const entra = () =>
                gsap.to(s, {
                  scale: 1.08,
                  duration: 0.35,
                  ease: "power2.out",
                  transformPerspective: 600,
                });
              const sale = () => {
                rx(0);
                ry(0);
                gsap.to(s, { scale: 1, duration: 0.8, ease: "elastic.out(1, 0.5)" });
              };
              s.addEventListener("pointermove", encima);
              s.addEventListener("pointerenter", entra);
              s.addEventListener("pointerleave", sale);
              return () => {
                s.removeEventListener("pointermove", encima);
                s.removeEventListener("pointerenter", entra);
                s.removeEventListener("pointerleave", sale);
              };
            });

            return () => {
              window.removeEventListener("pointermove", mover);
              clearTimeout(calma);
              salidas.forEach((f) => f());
            };
          });
        }
      });
    },
    { scope: capa },
  );

  return (
    <div ref={capa} aria-hidden="true" className="intro-portal">
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        focusable="false"
      >
        <defs>
          <linearGradient id="cinta-portal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--azul)" />
            <stop offset="0.55" stopColor="var(--teal)" />
            <stop offset="1" stopColor="var(--menta)" />
          </linearGradient>
        </defs>
        <g data-tunel>
          {ANILLOS.map((color, i) => (
            <circle
              key={i}
              data-anillo
              cx="500"
              cy="500"
              r="2"
              fill="none"
              stroke={color}
              strokeWidth="1"
            />
          ))}
        </g>
        {/* Cinta con volumen: cuerpo en degradado + brillo fino encima. */}
        <path
          data-cinta-portal
          d={CINTA}
          fill="none"
          stroke="url(#cinta-portal)"
          strokeWidth="84"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          data-cinta-portal
          d={CINTA}
          fill="none"
          stroke="var(--blanco)"
          strokeOpacity=".4"
          strokeWidth="14"
          strokeLinecap="round"
          strokeLinejoin="round"
          transform="translate(-14 -16)"
        />
      </svg>
    </div>
  );
}
