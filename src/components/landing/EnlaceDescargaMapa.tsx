"use client";

import { SITIO } from "@/config/sitio";
import { track } from "@/lib/track";
import { claseBoton, IconoDescarga, type VarianteBoton } from "@/components/ui/Boton";

/**
 * Descarga directa del PDF del mapa. No se precarga: el archivo solo se pide
 * cuando la persona hace clic (PLAN §9).
 */
export function EnlaceDescargaMapa({
  variante = "secundario",
  texto = "Descargar el mapa",
  className = "",
}: {
  variante?: VarianteBoton;
  texto?: string;
  className?: string;
}) {
  return (
    <a
      href={SITIO.mapaPdf}
      download={SITIO.mapaNombreDescarga}
      type="application/pdf"
      onClick={() => track("descarga_mapa")}
      className={claseBoton(variante, className)}
    >
      <IconoDescarga />
      {texto}
      <span className="sr-only"> (PDF, {SITIO.mapaPeso})</span>
    </a>
  );
}
