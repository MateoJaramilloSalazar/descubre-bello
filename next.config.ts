import type { NextConfig } from "next";

/**
 * Sitio 100 % estático (ver PLAN §3): se exporta a `out/` y TI lo sube a
 * Apache en la raíz del subdominio. Nada de API routes, Server Actions,
 * proxy/middleware, ISR ni optimización de imágenes en servidor.
 *
 * `cacheComponents` y `partialPrefetching` (activos por defecto en el
 * scaffold de Next 16.5) no son compatibles con `output: 'export'`.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
