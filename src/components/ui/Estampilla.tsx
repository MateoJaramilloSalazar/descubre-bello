/* eslint-disable @next/next/no-img-element -- sitio estático: <img> normal (PLAN §9) */
import type { ReactNode } from "react";

/**
 * Formato «estampilla» (PLAN §5.2), igual a las estampillas impresas:
 * - tarjeta vertical 3:4 con borde perforado (máscara CSS de círculos);
 * - ilustración en una ventana con esquinas apenas redondeadas;
 * - nombre del lugar en Palmtick a dos líneas;
 * - «BELLO · ANTIOQUIA» en Ageo gris;
 * - número en naranja, alineado a la derecha.
 *
 * Todas las medidas internas están en unidades de contenedor (cqi), así la
 * misma estampilla se ve proporcionada en un carrusel o a tamaño completo en
 * un reto. El ancho lo decide quien la usa (className).
 */
export interface EstampillaProps {
  /** Ruta de la ilustración, p. ej. /assets/ilustraciones/04-….webp */
  src: string;
  /** Nombre del lugar. Usa «\n» para forzar el corte de línea. */
  nombre: string;
  /** Número de la estampilla (1–24). Opcional para ilustraciones extra. */
  numero?: number;
  /** Fuentes alternativas por ancho y tamaño mostrado (srcset/sizes). */
  srcSet?: string;
  sizes?: string;
  /** Texto alternativo. Por defecto, el nombre del atractivo. */
  alt?: string;
  /** Medidas intrínsecas de la imagen, para evitar CLS. */
  ancho?: number;
  alto?: number;
  /** Carga inmediata (solo para la imagen principal de la vista). */
  prioridad?: boolean;
  /** Contenido superpuesto sobre la ilustración (p. ej. el sello). */
  children?: ReactNode;
  className?: string;
}

export function Estampilla({
  src,
  srcSet,
  sizes,
  nombre,
  numero,
  alt,
  ancho = 897,
  alto = 1200,
  prioridad = false,
  children,
  className = "",
}: EstampillaProps) {
  const nombreAccesible = nombre.replace(/\n/g, " ");
  return (
    <figure className={`estampilla @container ${className}`}>
      <div className="estampilla-perforada aspect-[3/4] bg-blanco">
        <div className="flex h-full flex-col px-[3.2cqi] pt-[3.2cqi] pb-[4.2cqi]">
          <div className="relative min-h-0 flex-1 overflow-hidden rounded-[0.6cqi] bg-menta/40">
            <img
              src={src}
              srcSet={srcSet}
              sizes={sizes}
              alt={alt ?? nombreAccesible}
              width={ancho}
              height={alto}
              decoding="async"
              loading={prioridad ? "eager" : "lazy"}
              fetchPriority={prioridad ? "high" : "auto"}
              className="absolute inset-0 size-full object-cover"
            />
            {children}
          </div>

          {/* Nombre a todo el ancho; el número comparte fila con la etiqueta. */}
          <figcaption className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-[3cqi] pt-[4cqi]">
            <p className="titulo-display col-span-2 line-clamp-2 min-h-[2lh] whitespace-pre-line text-[max(0.75rem,7.4cqi)] leading-[1.02] text-navy">
              {nombre}
            </p>
            <p
              aria-hidden="true"
              className="etiqueta mt-[1.6cqi] text-[max(0.625rem,3.4cqi)] leading-none text-tinta-2"
            >
              Bello · Antioquia
            </p>
            {numero !== undefined && (
              <p className="titulo-display text-[max(1.5rem,12cqi)] leading-[0.8] text-naranja tabular-nums">
                <span className="sr-only">Estampilla número {numero}</span>
                <span aria-hidden="true">{String(numero).padStart(2, "0")}</span>
              </p>
            )}
          </figcaption>
        </div>
      </div>
    </figure>
  );
}
