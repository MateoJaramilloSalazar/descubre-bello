import { useGSAP } from "@gsap/react";
import gsap from "gsap";

/*
 * Base de animación del sitio (GSAP). Cada componente registra solo los
 * plugins que usa, así la landing y el juego cargan únicamente lo suyo.
 * Todo corre en el cliente, dentro de useGSAP (limpieza automática).
 */
gsap.registerPlugin(useGSAP);

/** Curvas del sitio: entradas que frenan como un vagón, salidas que arrancan. */
export const CURVA = {
  entra: "expo.out",
  sale: "power2.in",
  viaje: "power2.inOut",
  rebote: "back.out(1.8)",
} as const;

/** ¿La persona pidió reducir el movimiento? (solo en el cliente). */
export function sinMovimiento() {
  return (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export { gsap, useGSAP };
