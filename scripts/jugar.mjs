// Juega la partida completa (32 retos, 4 dinámicas) y toma capturas.
// Uso: node scripts/jugar.mjs [url] [carpeta]   (con `out/` servido)
// Acierta los retos cuyo id no es múltiplo de 3.
import { chromium } from "@playwright/test";
import { readFileSync, mkdirSync } from "node:fs";

const base = process.argv[2] ?? "http://localhost:3001";
const dir = process.argv[3] ?? "capturas/fase-3";
mkdirSync(dir, { recursive: true });
const datos = JSON.parse(readFileSync("src/data/ferrocarril.json", "utf8"));
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const CAPTURAR = new Set([1, 2, 9, 13, 17, 29]);

async function jugar(nombre, viewport, escala, capturarTodo) {
  const b = await chromium.launch({ channel: "chrome" });
  const p = await b.newPage({ viewport, deviceScaleFactor: escala });
  const errores = [];
  p.on("pageerror", (e) => errores.push(e.message));
  p.on("console", (m) => m.type() === "error" && errores.push(m.text()));
  let paso = "entrada";
  p.on("close", () => {});
  const fallo = async (e) => {
    await p.screenshot({ path: `${dir}/${nombre}-FALLO.png` }).catch(() => {});
    throw new Error(`${nombre}: falló en ${paso}: ${e.message.split("\n")[0]}`);
  };
  const foto = async (n) => {
    await p.waitForTimeout(700);
    await p.screenshot({ path: `${dir}/${nombre}-${n}.png` });
  };

  try {
    await p.goto(`${base}/ferrocarril/`);
    await p.evaluate(() => localStorage.clear());
    await p.reload();
    await foto("01-entrada");
    // Sin botón: el tren carga (~8 s) y el viaje empieza solo.
    await p.getByRole("status").filter({ hasText: "Preparando tu viaje" }).waitFor();

    let aciertos = 0;
    for (let i = 0; i < 32; i++) {
      const r = datos.retos[i];
      paso = `reto ${r.id} (${r.tipo})`;
      const bien = r.id % 3 !== 0;
      if (i % 8 === 0) {
        if (i === 0) {
          // Estación 1: el recorrido avisa y pasa solo a la estación.
          await p.getByText("Prepárate, el viaje está por iniciar").waitFor({ timeout: 20000 });
          if (capturarTodo) await foto("recorrido-1");
        } else {
          await p.getByRole("button", { name: /Ir a la estación/ }).waitFor();
          if (capturarTodo || i === 8) await foto(`recorrido-${i / 8 + 1}`);
          await p.getByRole("button", { name: /Ir a la estación/ }).click();
        }
        await p.getByRole("button", { name: "Continuar" }).waitFor();
        if (capturarTodo && i === 0) await foto("intro-1");
        await p.getByRole("button", { name: "Continuar" }).click();
      }
      await p.getByRole("button", { name: "Confirmar" }).waitFor();
      const cap = capturarTodo && CAPTURAR.has(r.id);

      if (r.tipo === "seleccion" || r.tipo === "verdadero_falso") {
        const id = bien ? r.clave : r.opciones.find((o) => o.id !== r.clave).id;
        const texto = r.opciones.find((o) => o.id === id).texto;
        await p.getByRole("radio", { name: new RegExp(esc(texto)) }).click();
      } else if (r.tipo === "ordenar") {
        const meta = bien ? r.clave : [...r.clave].reverse();
        const t = (id) => r.opciones.find((o) => o.id === id).texto;
        // Lleva cada elemento a su lugar con «Subir».
        for (let k = 0; k < meta.length; k++) {
          for (;;) {
            const orden = await p.$$eval("[data-orden-id]", (els) =>
              els.map((e) => e.dataset.ordenId),
            );
            const pos = orden.indexOf(meta[k]);
            if (pos <= k) break;
            await p.getByRole("button", { name: `Subir: ${t(meta[k])}` }).click();
            await p.waitForTimeout(120);
          }
        }
      } else {
        const pares = { ...r.clave };
        if (!bien) {
          const [a, c] = Object.keys(pares);
          [pares[a], pares[c]] = [pares[c], pares[a]];
        }
        for (const e of r.elementos) {
          await p.getByRole("button", { name: new RegExp("^" + esc(e.texto)) }).click();
          const op = r.opciones.find((o) => o.id === pares[e.id]).texto;
          await p.getByRole("button", { name: new RegExp("^" + esc(op)) }).click();
        }
      }
      if (cap) await foto(`reto-${r.id}-antes`);
      await p.getByRole("button", { name: "Confirmar" }).click();
      // En el último reto de la estación el botón invita a finalizarla.
      const etiqueta = i % 8 === 7 ? "Finalizar estación" : "Continuar";
      const seguir = p.getByRole("button", { name: etiqueta, exact: true });
      await seguir.waitFor();
      if (bien) aciertos++;
      if (cap) await foto(`reto-${r.id}-despues`);
      await seguir.click();
      if (r.id % 2 === 0) {
        const dialogo = p.getByRole("dialog");
        await dialogo.waitFor();
        if (capturarTodo && r.id === 2) await foto("pieza");
        await dialogo.getByRole("button", { name: "Recibir premio" }).click();
      }
    }

    await p.getByRole("button", { name: "Ver mis respuestas" }).waitFor();
    paso = "resultado";
    const texto = await p.locator("main").innerText();
    const esperado = `${aciertos} de 32 aciertos`;
    console.log(nombre, texto.includes(esperado) ? `✓ ${esperado}` : `✕ no aparece «${esperado}»`);
    await foto("resultado");
    await p.screenshot({ path: `${dir}/${nombre}-resultado-completa.png`, fullPage: true });

    const guardado = await p.evaluate(() =>
      JSON.parse(localStorage.getItem("ferrocarril-bellanita:v1")),
    );
    console.log(
      nombre,
      "guardado:",
      guardado.terminado,
      guardado.aciertos,
      guardado.piezas.length,
      "piezas",
    );

    if (capturarTodo) {
      await p.getByRole("button", { name: "Ver mis respuestas" }).click();
      await foto("revision");
      await p.getByRole("button", { name: "Volver al resultado" }).first().click();
      await p.getByRole("button", { name: "Volver a viajar" }).click();
      await p.getByText("Prepárate, el viaje está por iniciar").waitFor();
      console.log(nombre, "✓ Volver a viajar reinicia el recorrido");
    }
  } catch (e) {
    await fallo(e);
  }
  console.log(
    nombre,
    errores.length ? `✕ errores: ${errores.join(" | ")}` : "✓ sin errores en consola",
  );
  await b.close();
}

await jugar("movil", { width: 390, height: 844 }, 2, true);
await jugar("escritorio", { width: 1440, height: 900 }, 1, true);
