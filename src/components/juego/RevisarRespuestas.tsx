import { claseBoton } from "@/components/ui/Boton";
import { DATOS } from "@/lib/juego/datos";
import { textoRespuesta } from "@/lib/juego/presentacion";
import type { RespuestaGuardada } from "@/lib/juego/tipos";
import { IconoBien, IconoMal } from "./Iconos";

/**
 * «Ver mis respuestas»: los 32 retos con la respuesta del jugador, la
 * correcta y la explicación. Solo lectura: no cambia el puntaje.
 */
export function RevisarRespuestas({
  respuestas,
  alVolver,
}: {
  respuestas: (RespuestaGuardada | null)[];
  alVolver: () => void;
}) {
  return (
    <div className="mx-auto max-w-3xl px-5 pb-20 sm:px-8">
      <h1
        tabIndex={-1}
        data-foco-pantalla
        className="titulo-display text-center text-[clamp(2rem,8vw,3.25rem)] leading-[1.05] outline-none"
      >
        Tus respuestas
      </h1>
      <div className="mt-6 flex justify-center">
        <button type="button" onClick={alVolver} className={claseBoton("secundario")}>
          Volver al resultado
        </button>
      </div>

      {DATOS.estaciones.map((e) => (
        <section key={e.id} aria-labelledby={`revision-${e.id}`} className="mt-10">
          <h2 id={`revision-${e.id}`} className="titulo-display text-[1.75rem] leading-tight">
            <span className="etiqueta block text-[0.8125rem] text-azul">Estación {e.id}</span>
            {e.nombre}
          </h2>
          <ol className="mt-4 grid gap-4">
            {DATOS.retos
              .filter((r) => r.estacion === e.id)
              .map((reto) => {
                const g = respuestas[reto.id - 1];
                return (
                  <li
                    key={reto.id}
                    className={`rounded-2xl border-2 bg-blanco p-4 sm:p-5 ${
                      g?.acierto ? "border-verde" : "border-naranja"
                    }`}
                  >
                    <p className="etiqueta text-[0.8125rem] text-azul">
                      Reto {reto.id} · {reto.atractivo}
                    </p>
                    <p className="mt-1 text-[1.0625rem] leading-snug font-bold sm:text-lg">
                      {reto.pregunta}
                    </p>
                    <div className="mt-3 grid gap-2 text-base sm:text-[1.0625rem]">
                      <p
                        className={`flex items-start gap-2 ${g?.acierto ? "text-verde" : "text-naranja"}`}
                      >
                        {g?.acierto ? (
                          <IconoBien className="mt-0.5 size-5 shrink-0" />
                        ) : (
                          <IconoMal className="mt-0.5 size-5 shrink-0" />
                        )}
                        <span className="font-bold">
                          {g?.acierto ? "Acertaste" : "No acertaste"}
                        </span>
                      </p>
                      {g && (
                        <div>
                          <span className="font-bold">Tu respuesta: </span>
                          {textoRespuesta(reto, g.respuesta).join(" · ")}
                        </div>
                      )}
                      {!g?.acierto && (
                        <div>
                          <span className="font-bold">Respuesta correcta: </span>
                          {textoRespuesta(reto, reto.clave).join(" · ")}
                        </div>
                      )}
                      <p className="text-navy/85">{reto.explicacion}</p>
                    </div>
                  </li>
                );
              })}
          </ol>
        </section>
      ))}

      <div className="mt-10 flex justify-center">
        <button type="button" onClick={alVolver} className={claseBoton("secundario")}>
          Volver al resultado
        </button>
      </div>
    </div>
  );
}
