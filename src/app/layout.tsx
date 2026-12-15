import type { Metadata, Viewport } from "next";
import { Analitica } from "@/components/Analitica";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Descubre lo bello de Bello · El Ferrocarril Bellanita",
    template: "%s · Descubre lo bello de Bello",
  },
  description:
    "Descarga el mapa turístico de Bello y sube al Ferrocarril Bellanita: viaja por 4 estaciones y descubre qué clase de viajero eres.",
  applicationName: "Descubre lo bello de Bello",
  authors: [{ name: "Alcaldía de Bello" }],
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#F4EFE6",
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CO" className={fontVariables}>
      <body className="min-h-dvh">
        <a
          href="#contenido"
          className="sr-only rounded-lg bg-navy px-4 py-3 font-bold text-blanco focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
        >
          Saltar al contenido
        </a>
        {children}
        <Analitica />
      </body>
    </html>
  );
}
