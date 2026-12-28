"use client";

/**
 * Invita a seguir bajando: la portada es más alta que la pantalla. Flota en el
 * borde inferior (sticky) hasta llegar a su sitio, bajo los tipos de viajero.
 * Sin JavaScript es un enlace normal a la bienvenida.
 */
export function FlechaBajar({ destino }: { destino: string }) {
  function bajar(e: React.MouseEvent) {
    const seccion = document.getElementById(destino);
    if (!seccion) return;
    e.preventDefault();
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    seccion.focus({ preventScroll: true });
    seccion.scrollIntoView({ behavior: quieto ? "auto" : "smooth" });
  }

  return (
    <a
      href={`#${destino}`}
      onClick={bajar}
      aria-label="Ver la bienvenida y el juego"
      className="flecha-bajar sticky bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 mt-6 grid size-14 place-items-center rounded-full bg-naranja text-blanco shadow-[0_10px_24px_-8px_rgb(19_40_90/0.55)]"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M12 4v15M5 12.5l7 7 7-7" />
      </svg>
    </a>
  );
}
