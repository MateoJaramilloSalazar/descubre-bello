import type { Metadata } from "next";
import { Juego } from "@/components/juego/Juego";
import { PieDePagina } from "@/components/marca/PieDePagina";
import datos from "@/data/ferrocarril.json";
import "./juego.css";

export const metadata: Metadata = {
  title: datos.titulo,
  description: datos.entrada,
};

/** Juego «El Ferrocarril Bellanita» (PLAN §6.2). Los plugins de GSAP del juego (Flip, Draggable) solo se cargan aquí. */
export default function Ferrocarril() {
  return (
    <>
      <Juego />
      <PieDePagina />
    </>
  );
}
