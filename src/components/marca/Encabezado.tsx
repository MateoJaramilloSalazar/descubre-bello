import Link from "next/link";
import { LogoCiudad } from "./logos";

/**
 * Encabezado mínimo: logo de ciudad centrado, sin menú (PLAN §6.1).
 * `claro`: logo en blanco, para fondos de color (intro de estación).
 */
export function Encabezado({ claro = false }: { claro?: boolean }) {
  return (
    <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-center px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-2 sm:px-8 sm:pt-6">
      <Link
        href="/"
        className={`-m-2 rounded-md p-2 transition-[filter] duration-700 motion-reduce:transition-none ${
          claro ? "brightness-0 invert" : ""
        }`}
        aria-label="Inicio · Bello, donde crece el talento"
      >
        <LogoCiudad prioridad className="w-[136px] sm:w-[176px]" />
      </Link>
    </header>
  );
}
