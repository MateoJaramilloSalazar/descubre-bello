import { SITIO } from "@/config/sitio";
import { LogoAlcaldia, LogoCiudad } from "./logos";

/**
 * Pie: logo de ciudad + divisor + logo de la Alcaldía (vertical en móvil,
 * horizontal desde 640 px), dependencia y política de datos (PLAN §6.1).
 */
export function PieDePagina() {
  return (
    <footer className="border-t border-navy/10 bg-blanco">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 pt-10 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div
          className="flex items-center gap-5 sm:gap-7"
          role="group"
          aria-label="Bello, donde crece el talento · Alcaldía de Bello"
        >
          <LogoCiudad variante="vertical" className="w-[92px] sm:hidden" />
          <LogoCiudad className="hidden w-[180px] sm:block" />
          <span aria-hidden="true" className="h-14 w-px shrink-0 bg-navy/25" />
          <LogoAlcaldia className="w-[150px] sm:w-[168px]" />
        </div>

        <div className="text-[0.9375rem] text-navy/80 sm:text-right">
          <p>{SITIO.dependencia}</p>
          {SITIO.politicaDatosUrl ? (
            <a
              href={SITIO.politicaDatosUrl}
              className="mt-2 inline-block min-h-11 py-2 underline decoration-navy/40 underline-offset-4 hover:text-navy hover:decoration-navy"
              rel="noopener"
            >
              Política de tratamiento de datos
            </a>
          ) : (
            <p className="mt-2">Política de tratamiento de datos (enlace por confirmar)</p>
          )}
          <p className="mt-2 text-sm text-navy/75">
            Este sitio no recoge datos personales ni usa cookies.
          </p>
        </div>
      </div>
    </footer>
  );
}
