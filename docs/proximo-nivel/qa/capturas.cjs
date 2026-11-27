const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require(process.env.MFP_PLAYWRIGHT_PACKAGE || "playwright");
const { newSession, ready, viewportHealth, processDialog } = require("./jornadas.cjs");

const assets = path.resolve(__dirname, "../assets");
const outDir = process.env.MFP_QA_PRINT_DIR || path.join(assets, "prints-depois");

const lista = [
   ["01-painel", "painel", "ADMIN"],
   ["02-processos-lista", "processos", "ADMIN"],
   ["03-processo-detalhe", "processos?id=MFP-26-104192", "ADMIN"],
   ["04-aprovacoes-coordenacao", "aprovacoes", "COORDENACAO"],
   ["05-fila-ava", "integracao-ava", "AVA"],
   ["06-declaracoes", "documentos", "SECRETARIA"],
   ["07-calendario", "calendario", "ADMIN"],
   ["08-emails-e-push", "comunicacoes", "ADMIN"],
   ["09-popups", "popups", "ADMIN"],
   ["10-sistemas-origem", "sistemas-origem", "ADMIN"],
   ["11-vinculos", "vinculos", "ADMIN"],
];

async function stable(page, route) {
   await ready(page, route);
   if (route.includes("?id=MFP")) {
      await processDialog(page).getByRole("heading", { name: /beatriz almeida rocha/i }).waitFor();
   }
   const skeleton = page.locator('[data-slot="skeleton"]:visible').first();
   await skeleton.waitFor({ state: "hidden" });
   await page.evaluate(() => document.fonts.ready.then(() => undefined));
   await page.waitForTimeout(500);
}

function imageSize(file) {
   const png = fs.readFileSync(file);
   return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}

async function captured(browser, name, route, perfil, compareDir, crop) {
   const viewport = imageSize(path.join(assets, compareDir, name));
   const { context, page } = await newSession(browser, {
      perfil,
      largura: crop ? 1573 : viewport.width,
      tema: "light",
      movimento: "no-preference",
   });
   try {
      if (viewport.height !== 844) {
         await page.setViewportSize({ width: crop ? 1573 : viewport.width, height: Math.max(viewport.height, crop ? 1100 : 0) });
      }
      await stable(page, route);
      const file = path.join(outDir, name);
      const options = { path: file, animations: "disabled", scale: "css" };
      if (crop === "sheet") {
         const { width, height } = viewport;
         await page.screenshot({ ...options, clip: { x: 1573 - width, y: 0, width, height } });
      } else if (crop === "aprovacoes") {
         const target = page.getByRole("heading", { name: /aguardando (a coordenação|sua decisão)/i });
         const box = await target.boundingBox();
         await page.screenshot({
            ...options,
            clip: { x: 0, y: Math.min(Math.max(0, Math.floor(box.y) - 18), 1100 - viewport.height), ...viewport },
         });
      } else if (crop === "email") {
         const preview = page.getByRole("article", { name: /prévia do e-mail/i });
         await preview.scrollIntoViewIfNeeded();
         const box = await preview.boundingBox();
         await page.screenshot({
            ...options,
            clip: {
               x: Math.min(Math.max(0, Math.floor(box.x + (box.width - viewport.width) / 2)), 1573 - viewport.width),
               y: Math.min(Math.max(0, Math.floor(box.y) - 2), 1100 - viewport.height),
               ...viewport,
            },
         });
      } else {
         await page.screenshot(options);
      }
      console.log(name, await viewportHealth(page));
   } finally {
      await context.close();
   }
}

async function sanity(browser) {
   const output = [];
   const cases = [];
   for (const largura of [360, 768, 1280]) {
      for (const tema of ["light", "dark"]) {
         for (const [title, route, perfil] of lista) {
            cases.push({ title, route, perfil, largura, tema });
         }
      }
   }
   async function inspect(scenario) {
      const { context, page } = await newSession(browser, { ...scenario, movimento: "reduce" });
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      try {
         await stable(page, scenario.route);
         return { ...scenario, ...(await viewportHealth(page)), errors };
      } catch (error) {
         return { ...scenario, error: error.message.slice(0, 280), errors };
      } finally {
         await context.close();
      }
   }
   while (cases.length) {
      output.push(...await Promise.all(cases.splice(0, 4).map(inspect)));
      if (process.env.MFP_QA_REPORT) fs.writeFileSync(process.env.MFP_QA_REPORT, JSON.stringify(output, null, 2) + "\n");
   }
   return output;
}

async function main() {
   const browser = await chromium.launch({ executablePath: process.env.MFP_CHROMIUM_PATH || undefined });
   try {
      if (process.argv.includes("--sanidade")) {
         const report = await sanity(browser);
         const falhas = report.filter(r => r.error || r.errors.length || r.pagina || r.canvas || r.panel);
         console.log(JSON.stringify({ total: report.length, falhas }, null, 2));
         if (falhas.length) process.exitCode = 1;
         return;
      }

      fs.mkdirSync(outDir, { recursive: true });
      for (const [title, route, perfil] of lista) {
         await captured(browser, `desktop-${title}.png`, route, perfil, "prints-sistema");
      }
      for (const [title, route, perfil] of lista.slice(0, 5)) {
         await captured(browser, `mobile-${title}.png`, route, perfil, "prints-sistema");
      }
      await captured(browser, "01-aprovacoes-cards-poluidos.png", "aprovacoes", "ADMIN", "prints-usuario", "aprovacoes");
      await captured(browser, "02-detalhe-processo-sheet.png", "processos?id=MFP-26-104192", "ADMIN", "prints-usuario", "sheet");
      await captured(browser, "03-email-declaracao.png", "comunicacoes", "ADMIN", "prints-usuario", "email");
   } finally {
      await browser.close();
   }
}

main().catch(error => {
   console.error(error);
   process.exitCode = 1;
});
