/* eslint-disable @next/next/no-img-element -- sitio estático: <img> normal (PLAN §9) */

/**
 * Logos de marca (PLAN §4.1). Se sirven como <img> desde /assets/logos/ sin
 * alterar: no se deforman, recolorean, giran ni llevan sombra. Las medidas
 * vienen del viewBox de cada SVG para reservar espacio y evitar CLS.
 */

type Tono = "color" | "blanco";

interface LogoProps {
  tono?: Tono;
  className?: string;
  /** Carga inmediata para logos en la primera pantalla. */
  prioridad?: boolean;
}

const RUTA = "/assets/logos";

const MEDIDAS = {
  ciudadHorizontal: { w: 1817, h: 393.5 },
  ciudadVertical: { w: 928.5, h: 908.75 },
  alcaldia: { w: 556.92, h: 177.48 },
} as const;

function sufijo(tono: Tono) {
  return tono === "blanco" ? "-blanco" : "";
}

function carga(prioridad?: boolean) {
  return prioridad
    ? ({ loading: "eager", fetchPriority: "high" } as const)
    : ({ loading: "lazy", fetchPriority: "auto" } as const);
}

/** «Bello · Donde crece el talento». Mínimo 120 px de ancho en horizontal. */
export function LogoCiudad({
  variante = "horizontal",
  tono = "color",
  className = "",
  prioridad,
}: LogoProps & { variante?: "horizontal" | "vertical" }) {
  const m = variante === "horizontal" ? MEDIDAS.ciudadHorizontal : MEDIDAS.ciudadVertical;
  return (
    <img
      src={`${RUTA}/bello-marca-ciudad-${variante}${sufijo(tono)}.svg`}
      alt="Bello, donde crece el talento"
      width={Math.round(m.w)}
      height={Math.round(m.h)}
      decoding="async"
      {...carga(prioridad)}
      className={`h-auto ${variante === "horizontal" ? "min-w-[120px]" : ""} ${className}`}
    />
  );
}

/**
 * Escudo + «Alcaldía de Bello». El kit no trae versión blanca del escudo:
 * sobre fondos oscuros debe ir sobre una placa clara.
 */
export function LogoAlcaldia({
  unaTinta = false,
  className = "",
  prioridad,
}: Omit<LogoProps, "tono"> & { unaTinta?: boolean }) {
  return (
    <img
      src={`${RUTA}/alcaldia-bello-escudo${unaTinta ? "-1tinta" : ""}.svg`}
      alt="Alcaldía de Bello"
      width={Math.round(MEDIDAS.alcaldia.w)}
      height={Math.round(MEDIDAS.alcaldia.h)}
      decoding="async"
      {...carga(prioridad)}
      className={`h-auto ${className}`}
    />
  );
}

/**
 * Logo de ciudad + divisor fino + logo de la Alcaldía, siempre juntos
 * (como en las piezas impresas).
 */
export function LogosInstitucionales({
  variante = "horizontal",
  className = "",
}: {
  variante?: "horizontal" | "vertical";
  className?: string;
}) {
  const vertical = variante === "vertical";
  return (
    <div
      className={`flex items-center gap-5 sm:gap-7 ${className}`}
      role="group"
      aria-label="Bello, donde crece el talento · Alcaldía de Bello"
    >
      <LogoCiudad
        variante={variante}
        className={vertical ? "w-[104px]" : "w-[150px] sm:w-[190px]"}
      />
      <span aria-hidden="true" className="h-12 w-px shrink-0 bg-navy/25 sm:h-14" />
      <LogoAlcaldia className={vertical ? "w-[150px]" : "w-[132px] sm:w-[168px]"} />
    </div>
  );
}
