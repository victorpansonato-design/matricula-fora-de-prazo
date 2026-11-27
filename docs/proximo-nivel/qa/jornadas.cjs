const assert = require("node:assert/strict");
const fs = require("node:fs");
const { chromium } = require(process.env.MFP_PLAYWRIGHT_PACKAGE || "playwright");

const baseUrl = process.env.MFP_QA_URL || "http://127.0.0.1:5187/matricula-fora-de-prazo/";
const baseline = process.argv.includes("--base");
const routes = {
   ADMIN: "/painel",
   CAPTACAO: "/painel",
   ANALISES: "/painel",
   SECRETARIA: "/painel",
   COORDENACAO: "/aprovacoes",
   AVA: "/integracao-ava",
   SUPORTE: "/processos",
};

async function newSession(browser, { perfil, largura, tema, movimento, scale = 1 }) {
   const context = await browser.newContext({
      viewport: { width: largura, height: largura <= 768 ? 844 : 900 },
      deviceScaleFactor: scale,
      hasTouch: largura <= 768,
      isMobile: largura < 768,
      locale: "pt-BR",
      colorScheme: tema,
      reducedMotion: movimento,
   });
   await context.addInitScript(({ perfil, tema }) => {
      localStorage.setItem("mfp-perfil", JSON.stringify({ state: { perfil }, version: 0 }));
      localStorage.setItem("app-theme", JSON.stringify({ state: { theme: tema }, version: 0 }));
   }, { perfil, tema });
   const page = await context.newPage();
   page.setDefaultTimeout(5000);
   return { context, page };
}

async function ready(page, route = "") {
   await page.goto(new URL(route, baseUrl).href, { waitUntil: "domcontentloaded", timeout: 20000 });
   await page.locator("main h1").waitFor({ timeout: 12000 });
   await page.evaluate(() => Promise.race([
      document.fonts.ready,
      new Promise(resolve => setTimeout(resolve, 3000)),
   ]).then(() => undefined));
}

async function activate(locator, keyboard) {
   await locator.waitFor();
   await locator.scrollIntoViewIfNeeded();
   if (keyboard) {
      await locator.focus();
      await locator.press("Enter");
   } else {
      await locator.tap();
   }
}

async function navigate(page, to, keyboard) {
   const link = page.locator(`a[href$="/${to}"]:visible`).first();
   if (!(await link.isVisible())) {
      await activate(page.locator("header button[data-sidebar=trigger]").or(page.getByRole("button", { name: /toggle sidebar|menu lateral/i })).first(), keyboard);
   }
   await activate(link, keyboard);
   await page.waitForURL(url => url.pathname.endsWith(`/${to}`));
}

function processDialog(page) {
   return page.locator('[data-slot="sheet-content"][data-state="open"]').last();
}

async function closeProcess(page) {
   await page.keyboard.press("Escape");
   await page.locator('[data-slot="sheet-content"]').last().waitFor({ state: "detached" });
}

async function state(page, processId, predicate) {
   await page.waitForFunction(({ processId, predicate }) => {
      const key = Object.keys(localStorage).find(key => /^mfp:v\d+:processos$/.test(key));
      if (!key) return false;
      const entry = JSON.parse(localStorage.getItem(key)).find(p => p.id === processId);
      return predicate.split(".").reduce((value, field) => value?.[field], entry);
   }, { processId, predicate });
   return page.evaluate(({ processId, predicate }) => {
      const key = Object.keys(localStorage).find(key => /^mfp:v\d+:processos$/.test(key));
      const entry = JSON.parse(localStorage.getItem(key)).find(p => p.id === processId);
      return predicate.split(".").reduce((value, field) => value?.[field], entry);
   }, { processId, predicate });
}

async function viewportHealth(page) {
   return page.evaluate(() => {
      const main = document.querySelector("main");
      const canvas = main?.querySelector('[class*="overflow-y-auto"]');
      const dialog = document.querySelector('[data-slot="sheet-content"][data-state="open"]');
      return {
         pagina: Math.max(0, document.documentElement.scrollWidth - innerWidth),
         canvas: canvas ? Math.max(0, canvas.scrollWidth - canvas.clientWidth) : null,
         panel: dialog ? Math.max(0, dialog.scrollWidth - dialog.clientWidth) : null,
      };
   });
}

async function runJourney(page, perfil, keyboard, result) {
   await ready(page);
   assert.ok(new URL(page.url()).pathname.endsWith(routes[perfil]), "Rota inicial do perfil");
   if (perfil === "ADMIN") {
      result.etapa = "Localizar uma pendência no Painel";
      const item = page
         .locator('section[aria-labelledby="titulo-pauta"] li button')
         .or(page.getByRole("button", { name: /BEATRIZ ALMEIDA ROCHA/i }))
         .first();
      await item.waitFor();
      const nome = (await item.innerText()).split("\n")[0].trim();
      result.primeiraPendenciaY = Math.round((await item.boundingBox()).y);
      await activate(item, keyboard);
      const sheet = processDialog(page);
      await sheet.getByRole("heading", { name: nome, exact: true }).waitFor();
      result.estouro = await viewportHealth(page);
      await closeProcess(page);
      result.focoRestaurado = await item.evaluate(el => document.activeElement === el);
      result.confirmacao = "Pendência aberta, responsável identificado e retorno ao Painel";
      return;
   }
   if (perfil === "CAPTACAO" || perfil === "ANALISES") {
      const processId = perfil === "CAPTACAO" ? "MFP-26-104219" : "MFP-26-104222";
      result.etapa = "Painel → Processos → aprovado do próprio setor";
      await navigate(page, "processos", keyboard);
      const search = page.getByRole("searchbox", { name: /buscar processos/i });
      await search.fill(processId);
      const resultButton = page.getByRole("button", { name: new RegExp(`Abrir processo.*${processId}`, "i") });
      await activate(resultButton, keyboard);
      assert.equal(new URL(page.url()).searchParams.get("busca"), processId);
      assert.equal(new URL(page.url()).searchParams.get("id"), processId);
      const sheet = processDialog(page);
      result.etapa = "Confirmar efetivação e observar o destino AVA";
      const confirm = sheet.getByRole("button", { name: /confirmar efetivação|registrar efetivação|registrar matrícula efetivada/i });
      await confirm.waitFor();
      result.estouro = await viewportHealth(page);
      result.alturaAcao = (await confirm.boundingBox())?.height ?? null;
      await activate(confirm, keyboard);
      await page.getByText(/matrícula efetivada/i).last().waitFor();
      assert.equal(await state(page, processId, "status"), "AGUARDANDO_AVA");
      await sheet.getByText(/integração manual das disciplinas no AVA|integração de disciplinas|integração no AVA|com a equipe do AVA|fila da integração ava/i).first().waitFor();
      result.confirmacao = "Efetivado na simulação e encaminhado para a fila AVA";
      return;
   }
   if (perfil === "SECRETARIA") {
      result.etapa = "Painel → Declarações → conferir e arquivar";
      await navigate(page, "documentos", keyboard);
      await page.getByRole("heading", { level: 1, name: /declarações/i }).waitFor();
      const target = page.getByRole("button", { name: /^FELIPE CARDOSO LOPES(?:$|\s+RA\b)/i });
      await target.waitFor();
      const row = target.locator("xpath=ancestor::*[self::tr or self::li or self::article][1]");
      const confirm = row.getByRole("button", { name: /conferir e arquivar/i });
      result.estouro = await viewportHealth(page);
      result.alturaAcao = (await confirm.boundingBox())?.height ?? null;
      await activate(confirm, keyboard);
      await page.getByText("Declaração conferida", { exact: true }).waitFor();
      await state(page, "MFP-26-104243", "declaracao.conferidaEm");
      await activate(page.getByRole("tab", { name: /arquivadas/i }).or(page.getByRole("button", { name: /arquivadas/i })).first(), keyboard);
      await target.waitFor();
      result.confirmacao = "Declaração migrou para Arquivadas";
      return;
   }
   if (perfil === "COORDENACAO") {
      result.etapa = "Aprovações → negar → validar motivo → recuperar";
      const aluno = "JOÃO PEDRO CORREIA FREITAS";
      const deny = page.getByRole("button", { name: new RegExp(`^Negar.*${aluno}`, "i") }).or(
         page.locator("article").filter({ hasText: aluno }).getByRole("button", { name: "Negar", exact: true }),
      ).first();
      await deny.waitFor();
      result.alturaAcao = (await deny.boundingBox())?.height ?? null;
      result.estouro = await viewportHealth(page);
      await activate(deny, keyboard);
      const dialog = page.getByRole("dialog", { name: /negar matrícula fora de prazo|negar pedido/i });
      const submit = dialog.getByRole("button", { name: /negar pedido|confirmar negativa/i });
      await activate(submit, keyboard);
      const reason = dialog.getByRole("textbox", { name: /motivo/i });
      await dialog.getByText(/explique o motivo da negativa/i).waitFor();
      result.erroLigado = await reason.getAttribute("aria-invalid") === "true" && !!(await reason.getAttribute("aria-describedby"));
      await reason.fill("A etapa pedagógica já ultrapassou o prazo desta entrada.");
      await activate(submit, keyboard);
      await dialog.waitFor({ state: "hidden" });
      await page.getByText("Pedido negado", { exact: true }).first().waitFor();
      assert.equal(await state(page, "MFP-26-104195", "status"), "NEGADO");
      result.confirmacao = "Validação impediu negativa sem motivo, pedido negado após correção";
      return;
   }
   if (perfil === "AVA") {
      result.etapa = "Fila AVA → selecionar → marcar disciplinas → liberar";
      const target = page.getByRole("button", { name: /GABRIEL OLIVEIRA SANTOS/i }).first();
      const fila = page.getByRole("button", { name: /ver fila de alunos/i });
      await target.or(fila).first().waitFor();
      if (!(await target.isVisible()) && (await fila.isVisible())) await activate(fila, keyboard);
      await activate(target, keyboard);
      const accept = page.getByRole("button", { name: /dar aceite e liberar acesso/i });
      await accept.waitFor();
      assert.ok(await accept.isDisabled(), "Aceite indisponível com disciplinas pendentes");
      result.estouro = await viewportHealth(page);
      result.alturaAcao = (await accept.boundingBox())?.height ?? null;
      const checkboxes = page.getByRole("checkbox");
      const total = await checkboxes.count();
      assert.ok(total > 0, "Existe ao menos uma disciplina");
      for (let i = 0; i < total; i++) {
         const check = checkboxes.nth(i);
         if (await check.isChecked()) continue;
         if (keyboard) await check.press("Space");
         else await check.tap();
         await page.waitForFunction(index => document.querySelectorAll('[role="checkbox"]')[index]?.getAttribute("aria-checked") === "true", i);
      }
      const progress = page.getByRole("progressbar").last();
      result.progressoAria = await progress.getAttribute("aria-valuenow");
      await activate(accept, keyboard);
      await activate(page.getByRole("alertdialog").getByRole("button", { name: "Liberar acesso", exact: true }), keyboard);
      await page.getByText("Acesso liberado", { exact: true }).waitFor();
      assert.equal(await processStatusByName(page, "GABRIEL OLIVEIRA SANTOS"), "CONCLUIDO");
      await page.getByRole("heading", { name: /GABRIEL OLIVEIRA SANTOS/i }).waitFor({ state: "hidden" });
      result.confirmacao = `${total} disciplinas integradas, acesso liberado, aluno saiu da fila`;
      return;
   }
   result.etapa = "Processos → busca sem resultado → recuperar → consultar";
   const search = page.getByRole("searchbox", { name: /buscar processos/i });
   await page.getByRole("button", { name: /Abrir processo.*2645668/i }).waitFor();
   await search.fill("0000000");
   await page.waitForURL(url => url.searchParams.get("busca") === "0000000");
   await page.getByText(/nenhum processo com esses filtros|nenhum processo encontrado/i).first().waitFor();
   await search.fill("2645668");
   const item = page.getByRole("button", { name: /Abrir processo.*2645668/i });
   await activate(item, keyboard);
   const sheet = processDialog(page);
   await sheet.getByRole("heading", { name: /FELIPE CARDOSO LOPES/i }).waitFor();
   assert.equal(await sheet.getByRole("button", { name: /cancelar processo|integrar disciplinas|confirmar efetivação/i }).count(), 0);
   result.estouro = await viewportHealth(page);
   await closeProcess(page);
   result.focoRestaurado = await item.evaluate(el => document.activeElement === el);
   assert.equal(new URL(page.url()).searchParams.get("busca"), "2645668");
   result.confirmacao = "Busca recuperada, etapa consultada sem ação de edição e filtro preservado";
}

async function processStatusByName(page, name) {
   return page.evaluate(name => {
      const key = Object.keys(localStorage).find(key => /^mfp:v\d+:processos$/.test(key));
      return JSON.parse(localStorage.getItem(key)).find(p => p.aluno.nome === name)?.status;
   }, name);
}

async function runCase(browser, scenario) {
   const { context, page } = await newSession(browser, scenario);
   const errors = [];
   page.on("pageerror", error => errors.push(error.message));
   page.on("console", message => {
      if (message.type() === "error") errors.push(message.text());
   });
   const result = { ...scenario, navegador: browser.version(), console: errors };
   try {
      await runJourney(page, scenario.perfil, scenario.largura >= 768 || process.argv.includes("--teclado"), result);
      if (!baseline) {
         assert.ok(Object.values(result.estouro ?? {}).every(value => !value), "Sem rolagem horizontal nos pontos verificados");
         if (result.alturaAcao !== null && result.alturaAcao !== undefined && scenario.largura === 390) {
            assert.ok(result.alturaAcao >= 44, "Ação principal móvel de pelo menos 44 px");
         }
         if (result.focoRestaurado !== undefined) assert.ok(result.focoRestaurado, "Foco devolvido ao acionador");
      }
      result.resultado = "passou";
   } catch (error) {
      result.resultado = "falhou";
      result.erro = error.message.slice(0, 750);
      result.url = page.url();
      result.estado = (await page.locator("main").innerText().catch(() => "")).slice(0, 400);
   } finally {
      await context.close();
   }
   return result;
}

async function main() {
   const browser = await chromium.launch({ executablePath: process.env.MFP_CHROMIUM_PATH || undefined });
   const scenarios = [];
   for (const perfil of Object.keys(routes)) {
      for (const largura of [390, 1440]) {
         for (const tema of baseline ? ["light"] : ["light", "dark"]) {
            for (const movimento of baseline ? ["no-preference"] : ["no-preference", "reduce"]) {
               if ((!process.env.MFP_QA_PROFILE || perfil === process.env.MFP_QA_PROFILE) &&
                   (!process.env.MFP_QA_WIDTH || largura === Number(process.env.MFP_QA_WIDTH))) {
                  scenarios.push({ perfil, largura, tema, movimento });
               }
            }
         }
      }
   }
   const report = [];
   try {
      while (scenarios.length) {
         for (const result of await Promise.all(scenarios.splice(0, 4).map(scenario => runCase(browser, scenario)))) {
            report.push(result);
            console.log(JSON.stringify(result));
         }
         if (process.env.MFP_QA_REPORT) fs.writeFileSync(process.env.MFP_QA_REPORT, JSON.stringify(report, null, 2) + "\n");
      }
      if (report.some(result => result.resultado !== "passou")) process.exitCode = 1;
   } finally {
      await browser.close();
   }
}

if (require.main === module) {
   main().catch(error => {
      console.error(error);
      process.exitCode = 1;
   });
}

module.exports = { newSession, ready, viewportHealth, processDialog };
