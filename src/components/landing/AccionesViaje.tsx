"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useSyncExternalStore } from "react";
import { claseBoton, IconoFlecha } from "@/components/ui/Boton";
import { borrarPartida, leerPartidaCruda, resumirPartida } from "@/lib/juego/partida-guardada";

// localStorage no emite eventos en la misma pestaña; basta con escuchar
// cambios hechos desde otras pestañas.
function suscribir(aviso: () => void) {
  window.addEventListener("storage", aviso);
  return () => window.removeEventListener("storage", aviso);
}

/**
 * Botones de la tarjeta del juego. En el servidor (y si no hay partida)
 * muestra «Subir al tren». Si hay un viaje guardado, ofrece continuarlo o
 * empezar de nuevo (PLAN §6.1).
 */
export function AccionesViaje() {
  const router = useRouter();
  const cruda = useSyncExternalStore(suscribir, leerPartidaCruda, () => null);
  const partida = useMemo(() => resumirPartida(cruda), [cruda]);

  if (!partida) {
    return (
      <Link href="/ferrocarril/" className={claseBoton("principal", "w-full sm:w-auto")}>
        Subir al tren
        <IconoFlecha />
      </Link>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-2 sm:w-auto sm:flex-row sm:justify-center sm:gap-4">
      <Link href="/ferrocarril/?continuar" className={claseBoton("principal", "w-full sm:w-auto")}>
        Continuar mi viaje · Estación {partida.estacion}
        <IconoFlecha />
      </Link>
      <button
        type="button"
        className={claseBoton("texto")}
        onClick={() => {
          borrarPartida();
          router.push("/ferrocarril/");
        }}
      >
        Empezar de nuevo
      </button>
    </div>
  );
}
