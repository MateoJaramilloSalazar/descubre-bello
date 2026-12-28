import { AccionesViaje } from "@/components/landing/AccionesViaje";
import { ColeccionEstampillas } from "@/components/landing/ColeccionEstampillas";
import { EnlaceDescargaMapa } from "@/components/landing/EnlaceDescargaMapa";
import { Hero } from "@/components/landing/Hero";
import { RevelarAlScroll } from "@/components/landing/RevelarAlScroll";
import { TarjetaAccion } from "@/components/landing/TarjetaAccion";
import { PieDePagina } from "@/components/marca/PieDePagina";
import { SITIO } from "@/config/sitio";
import type { Viewport } from "next";
import "./landing.css";

// La barra del navegador móvil toma el blanco del hero.
export const viewport: Viewport = { themeColor: "#FFFFFF" };

/** Landing «Descubre Bello» (PLAN §6.1). */
export default function Inicio() {
  return (
    <>
      <Hero />

      <main id="contenido">
        {/* Bienvenida (texto propuesto, editable) */}
        <section
          id="bienvenida"
          tabIndex={-1}
          aria-labelledby="titulo-bienvenida"
          className="mx-auto max-w-6xl px-5 pt-10 sm:px-8 sm:pt-14 focus:outline-none"
        >
          <div data-revelar className="mx-auto max-w-[60ch] text-center">
            <h2 id="titulo-bienvenida" className="titulo-display text-[2.25rem] sm:text-[2.75rem]">
              ¡Bienvenido a Bello!
            </h2>
            <p className="mt-4 text-lg leading-relaxed sm:text-xl">
              Escaneaste una pieza de la colección <em>Descubre lo bello de Bello</em>. Aquí empieza
              un viaje por la ciudad de los talleres del ferrocarril, los telares de Fabricato, los
              cerros, las cascadas y las fiestas que la hacen única.
            </p>
          </div>
        </section>

        {/* Dos acciones */}
        <div className="mx-auto mt-10 grid max-w-6xl gap-5 px-5 sm:px-8 lg:mt-14 lg:grid-cols-2 lg:gap-7">
          <TarjetaAccion
            id="accion-juego"
            etiqueta="Juego · 4 estaciones"
            titulo="¿Qué tanto conoces Bello?"
            texto="Sube al Ferrocarril Bellanita, viaja por 4 estaciones y descubre qué clase de viajero eres."
          >
            <AccionesViaje />
          </TarjetaAccion>

          <TarjetaAccion
            id="accion-mapa"
            etiqueta={`PDF · ${SITIO.mapaPeso}`}
            titulo="Descarga el mapa turístico"
            texto={`Todos los atractivos de Bello en un solo mapa (PDF, ${SITIO.mapaPeso}).`}
          >
            <EnlaceDescargaMapa className="w-full sm:w-auto" />
          </TarjetaAccion>
        </div>

        <ColeccionEstampillas />
        <RevelarAlScroll />
      </main>

      <PieDePagina />
    </>
  );
}
