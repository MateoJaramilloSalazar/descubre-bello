import Link from "next/link";
import { Encabezado } from "@/components/marca/Encabezado";
import { claseBoton } from "@/components/ui/Boton";

/** Página no encontrada (se exporta como /404.html para Apache). */
export default function NoEncontrada() {
  return (
    <>
      <Encabezado />
      <main id="contenido" className="mx-auto max-w-3xl px-5 pt-16 pb-24 sm:px-8 sm:pt-24">
        <p className="etiqueta text-sm text-naranja">Error 404</p>
        <h1 className="titulo-display mt-3 text-[clamp(2.5rem,10vw,4rem)]">
          Esta estación no existe
        </h1>
        <p className="mt-5 max-w-[46ch] text-lg text-navy/85">
          Parece que el tren tomó un desvío. Vuelve al inicio para seguir descubriendo Bello.
        </p>
        <Link href="/" className={claseBoton("principal", "mt-8")}>
          Volver al inicio
        </Link>
      </main>
    </>
  );
}
