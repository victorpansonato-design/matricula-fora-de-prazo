const assert = require("node:assert/strict");
const fs = require("node:fs");
const { chromium } = require(process.env.MFP_PLAYWRIGHT_PACKAGE || "playwright");
const { newSession, ready, viewportHealth } = require("./jornadas.cjs");

async function verificar(page) {
   const logs = [];

   await ready(page, "calendario");
   await page.getByRole("button", { name: "Nova entrada", exact: true }).press("Enter");
   const entrada = page.getByRole("dialog");
   await entrada.getByRole("textbox", { name: /código/i }).fill("QA 2026");
   await page.keyboard.press("Escape");
   await entrada.waitFor({ state: "hidden" });
   logs.push("Calendário abriu editor, aceitou digitação e voltou à lista por Escape.");

   await ready(page, "popups");
   const popup = page.getByLabel("Modo do construtor");
   const modo = popup.locator("button").last();
   await modo.press("Enter");
   assert.equal(await modo.getAttribute("data-state"), "on");
   assert.ok(Object.values(await viewportHealth(page)).every(value => !value));
   logs.push("Popups alternou o modo de trabalho por teclado sem rolagem horizontal.");

   await ready(page, "sistemas-origem");
   for (const [nome, host] of [[/sistema de matrículas/i, /matriculas\.anchieta/], [/central acadêmica/i, /central\.anchieta/]]) {
      const aba = page.getByRole("tab", { name: nome });
      await aba.press("Enter");
      assert.equal(await aba.getAttribute("aria-selected"), "true");
      await page.getByRole("region", { name: host }).waitFor();
      assert.ok(Object.values(await viewportHealth(page)).every(value => !value));
   }
   const abrir = page.getByRole("button", { name: /efetivar matrícula/i }).first();
   await abrir.press("Enter");
   const origem = page.getByRole("dialog");
   await origem.waitFor();
   await page.keyboard.press("Escape");
   await origem.waitFor({ state: "hidden" });
   logs.push("Origens alternou duas simulações e abriu e fechou a efetivação pelo teclado.");

   await ready(page, "vinculos");
   const execucao = page.getByRole("combobox").first();
   await execucao.waitFor();
   const antes = await execucao.inputValue();
   const opcoes = await execucao.locator("option").evaluateAll(list => list.map(option => option.value));
   const outra = opcoes.find(id => id !== antes);
   assert.ok(outra, "A coleção tem duas execuções");
   await execucao.selectOption(outra);
   await page.waitForURL(url => url.searchParams.get("execucao") === outra);
   await page.waitForFunction(id => document.querySelector("main select")?.value === id, outra);
   assert.ok(Object.values(await viewportHealth(page)).every(value => !value));
   logs.push("Vínculos selecionou outra execução e manteve os indicadores em uma coluna utilizável.");

   await ready(page, "laboratorio");
   const response = await page.request.get(new URL("anchieta-tokens.css", page.url()).href);
   assert.ok(response.ok());
   assert.match(await response.text(), /--brand-blue:/);
   await page.getByRole("button", { name: "Copiar --primary", exact: true }).click();
   assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "var(--primary)");
   await page.getByRole("link", { name: "Explorar direções" }).press("Enter");
   await page.getByRole("heading", { name: "Direções de interface" }).waitFor();
   assert.equal(await page.getByRole("heading", { level: 2 }).count(), 3);
   logs.push("Laboratório baixou o CSS, copiou um token e abriu a comparação das três direções.");
   return logs;
}

async function main() {
   const browser = await chromium.launch({ executablePath: process.env.MFP_CHROMIUM_PATH || undefined });
   const report = [];
   try {
      for (const tema of ["light", "dark"]) {
         const { context, page } = await newSession(browser, { perfil: "ADMIN", largura: 390, tema, movimento: "reduce" });
         try {
            await context.grantPermissions(["clipboard-read", "clipboard-write"]);
            report.push({ tema, largura: 390, testes: await verificar(page) });
         } catch (error) {
            report.push({ tema, largura: 390, erro: error.message.slice(0, 500), url: page.url() });
            process.exitCode = 1;
         } finally {
            await context.close();
         }
      }
      console.log(JSON.stringify(report, null, 2));
      if (process.env.MFP_QA_REPORT) fs.writeFileSync(process.env.MFP_QA_REPORT, JSON.stringify(report, null, 2) + "\n");
   } finally {
      await browser.close();
   }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
