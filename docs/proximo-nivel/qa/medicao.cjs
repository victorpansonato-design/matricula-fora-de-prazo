const fs = require("node:fs");
const { chromium } = require(process.env.MFP_PLAYWRIGHT_PACKAGE || "playwright");
const { newSession, ready, processDialog } = require("./jornadas.cjs");

const cpuRate = Number(process.env.MFP_QA_CPU_RATE || 4);

const vistas = [
   ["painel", "ADMIN"],
   ["processos", "SUPORTE"],
   ["processos?id=MFP-26-104192", "ADMIN"],
   ["aprovacoes", "COORDENACAO"],
   ["integracao-ava", "AVA"],
   ["documentos", "SECRETARIA"],
   ["comunicacoes", "ADMIN"],
];

async function audit(browser) {
   const axe = require.resolve(process.env.MFP_AXE_PACKAGE || "axe-core/axe.min.js");
   const rows = [];
   const selecionadas = process.env.MFP_QA_VIEW ? vistas.filter(([url]) => url === process.env.MFP_QA_VIEW) : vistas;
   for (const largura of [390, 1440]) {
      for (const tema of ["light", "dark"]) {
         for (const [url, perfil] of selecionadas) {
            const { context, page } = await newSession(browser, { perfil, largura, tema, movimento: "reduce" });
            try {
               await ready(page, url);
               if (url.includes("?id=")) await processDialog(page).getByRole("heading", { name: /beatriz almeida rocha/i }).waitFor();
               await page.locator('[data-slot="skeleton"]:visible').first().waitFor({ state: "hidden" });
               await page.addScriptTag({ path: axe });
               const result = await page.evaluate(async () => {
                  const report = await axe.run({
                     runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
                  });
                  function format(checks) {
                     return checks.map(({ id, impact, nodes }) => ({
                        id, impact, count: nodes.length,
                        examples: nodes.slice(0, 4).map(n => ({
                           target: n.target,
                           details: n.failureSummary?.split("\n").slice(1).join(" ").slice(0, 240),
                        })),
                     }));
                  }
                  return { axe: report.testEngine.version, violations: format(report.violations), revisarManualmente: format(report.incomplete) };
               });
               rows.push({ url, largura, tema, ...result });
            } catch (error) {
               rows.push({ url, largura, tema, error: error.message.slice(0, 220) });
            } finally {
               await context.close();
            }
            if (process.env.MFP_QA_REPORT) fs.writeFileSync(process.env.MFP_QA_REPORT, JSON.stringify(rows, null, 2) + "\n");
         }
      }
   }
   return rows;
}

async function samplePerformance(browser, seed) {
   const { context, page } = await newSession(browser, { perfil: "ADMIN", largura: 1440, tema: "light", movimento: "no-preference" });
   try {
      await context.addInitScript(({ key, data }) => {
         const registros = JSON.parse(data);
         const extra = Array.from({ length: 300 - registros.length }, (_, index) => {
            const original = registros[index % registros.length];
            return {
               ...original,
               id: `MFP-26-${900000 + index}`,
               aluno: { ...original.aluno, ra: String(9000000 + index) },
            };
         });
         localStorage.setItem(key, JSON.stringify([...registros, ...extra]));
         window.mfpMeasure = { longTasks: [], cls: 0 };
         new PerformanceObserver(list => {
            window.mfpMeasure.longTasks.push(...list.getEntries().map(entry => Math.round(entry.duration)));
         }).observe({ type: "longtask", buffered: true });
         new PerformanceObserver(list => {
            for (const entry of list.getEntries()) {
               if (!entry.hadRecentInput) window.mfpMeasure.cls += entry.value;
            }
         }).observe({ type: "layout-shift", buffered: true });
      }, seed);
      const client = await context.newCDPSession(page);
      await client.send("Emulation.setCPUThrottlingRate", { rate: cpuRate });
      await ready(page, "processos?status=TODOS");
      const search = page.getByRole("searchbox", { name: /buscar processos/i });
      await page.locator("tbody button").first().waitFor({ timeout: 15000 });
      const items = await page.getByRole("button", { name: /abrir processo de/i }).count();
      await page.evaluate(() => {
         window.mfpMeasure.listReady = performance.now();
         performance.mark("mfp-search-start");
      });
      await search.fill("2645668");
      try {
         await page.waitForFunction(() => {
            const buttons = Array.from(document.querySelectorAll('tbody button[aria-haspopup="dialog"]'));
            return buttons.length === 1 && buttons[0].textContent.includes("2645668");
         }, undefined, { timeout: 15000 });
      } catch (error) {
         const measure = await page.evaluate(() => ({
            busca: document.querySelector("#busca-processos")?.value,
            params: location.search,
            resultados: document.querySelectorAll('tbody button[aria-haspopup="dialog"]').length,
            taskCount: window.mfpMeasure.longTasks.length,
         }));
         return { items, erro: error.message.split("\n")[0], ...measure };
      }
      const dados = await page.evaluate(items => ({
         items,
         colecao: 300,
         listaMs: Math.round(window.mfpMeasure.listReady),
         buscaMs: Math.round(performance.now() - performance.getEntriesByName("mfp-search-start")[0].startTime),
         longTasks: window.mfpMeasure.longTasks,
         cls: +window.mfpMeasure.cls.toFixed(4),
         familia: getComputedStyle(document.querySelector("h1")).fontFamily,
      }), items);
      return { ...dados, cpuRate };
   } finally {
      await context.close();
   }
}

async function medirPerformance(browser) {
   const { context, page } = await newSession(browser, { perfil: "ADMIN", largura: 1440, tema: "light", movimento: "reduce" });
   let seed;
   try {
      await ready(page, "processos");
      seed = await page.evaluate(() => {
         const key = Object.keys(localStorage).find(key => /^mfp:v\d+:processos$/.test(key));
         return { key, data: localStorage.getItem(key) };
      });
   } finally {
      await context.close();
   }
   const samples = [];
   for (let i = 0; i < 3; i++) samples.push(await samplePerformance(browser, seed));
   return samples;
}

async function main() {
   const browser = await chromium.launch({ executablePath: process.env.MFP_CHROMIUM_PATH || undefined });
   try {
      const result = await (process.argv.includes("--performance") ? medirPerformance : audit)(browser);
      console.log(JSON.stringify(result, null, 2));
      if (process.env.MFP_QA_REPORT) fs.writeFileSync(process.env.MFP_QA_REPORT, JSON.stringify(result, null, 2) + "\n");
   } finally {
      await browser.close();
   }
}

main().catch(error => {
   console.error(error);
   process.exitCode = 1;
});
