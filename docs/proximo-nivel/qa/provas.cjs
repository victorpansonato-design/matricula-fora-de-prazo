const assert = require("node:assert/strict");
const fs = require("node:fs");
const { chromium } = require(process.env.MFP_PLAYWRIGHT_PACKAGE || "playwright");
const { newSession, ready, processDialog, viewportHealth } = require("./jornadas.cjs");

const small = { largura: 390, tema: "light", movimento: "reduce" };
const large = { largura: 1440, tema: "light", movimento: "no-preference" };

async function usePage(browser, scenario, fn) {
   const { context, page } = await newSession(browser, scenario);
   try {
      return await fn(page, context);
   } finally {
      await context.close();
   }
}

async function collection(page) {
   return page.evaluate(() => {
      const key = Object.keys(localStorage).find(key => /^mfp:v\d+:processos$/.test(key));
      return { key, data: localStorage.getItem(key) };
   });
}

async function failAndRetry(browser) {
   const seed = await usePage(browser, { ...small, perfil: "SUPORTE" }, async page => {
      await ready(page);
      return collection(page);
   });
   assert.ok(seed.key && seed.data);
   return usePage(browser, { ...small, perfil: "SUPORTE" }, async (page, context) => {
      await context.addInitScript(key => localStorage.setItem(key, "[{}]"), seed.key);
      await ready(page);
      const retry = page.getByRole("button", { name: /tentar novamente/i });
      await retry.waitFor({ timeout: 16000 });
      await page.getByText(/não foi possível carregar/i).first().waitFor();
      await page.evaluate(({ key, data }) => localStorage.setItem(key, data), seed);
      await retry.click();
      await page.getByRole("button", { name: /abrir processo.*2645668/i }).waitFor();
      assert.equal(await retry.count(), 0);
      return "Falha na coleção de teste exibiu nova tentativa. Restaurar a coleção e tentar novamente recuperou a lista sem recarregar.";
   });
}

async function directProtocol(browser) {
   return usePage(browser, { ...small, perfil: "ADMIN" }, async page => {
      await ready(page, "processos?id=MFP-26-999999");
      const sheet = processDialog(page);
      await sheet.getByText(/processo não encontrado|não localizamos|não foi possível abrir o processo/i).first().waitFor({ timeout: 12000 });
      await page.keyboard.press("Escape");
      await sheet.waitFor({ state: "hidden" });
      assert.equal(new URL(page.url()).searchParams.get("id"), null);
      const opener = page.getByRole("button", { name: /abrir processo.*2645668/i });
      await opener.press("Enter");
      await sheet.getByRole("heading", { name: /felipe cardoso lopes/i }).waitFor();
      await page.keyboard.press("Escape");
      await sheet.waitFor({ state: "hidden" });
      assert.ok(await opener.evaluate(el => el === document.activeElement));
      return "Protocolo inválido exibiu recuperação. Escape removeu o protocolo. O processo válido abriu por Enter e devolveu o foco ao fechar.";
   });
}

async function duplicateEffect(browser) {
   return usePage(browser, { ...small, perfil: "CAPTACAO" }, async page => {
      const id = "MFP-26-104219";
      await ready(page, `processos?id=${id}`);
      const sheet = processDialog(page);
      const confirm = sheet.getByRole("button", { name: /confirmar efetivação|registrar efetivação|registrar matrícula efetivada/i });
      const initial = JSON.parse((await collection(page)).data).find(p => p.id === id);
      assert.equal(initial.status, "AGUARDANDO_EFETIVACAO");
      await confirm.dblclick();
      await page.getByText(/matrícula efetivada/i).last().waitFor();
      await page.waitForTimeout(850);
      const { data } = await collection(page);
      const processo = JSON.parse(data).find(p => p.id === id);
      assert.equal(processo.status, "AGUARDANDO_AVA");
      assert.equal(processo.eventos.filter(e => e.tipo === "EFETIVADO").length - initial.eventos.filter(e => e.tipo === "EFETIVADO").length, 1);
      return "Dois cliques na efetivação produziram um único evento e uma mudança para a fila AVA.";
   });
}

async function decisionFocus(browser) {
   return usePage(browser, { ...small, perfil: "COORDENACAO" }, async page => {
      await ready(page);
      await page.getByRole("button", { name: /revisar um por vez/i }).press("Enter");
      await page.getByText(/pedido 1 de 4/i).waitFor();
      await page.getByRole("button", { name: "Próximo" }).press("Enter");
      await page.getByText(/pedido 2 de 4/i).waitFor();
      const declaration = page.getByRole("button", { name: /ver declaração assinada/i });
      await declaration.waitFor();
      await declaration.focus();
      await declaration.press("Enter");
      await page.getByRole("dialog", { name: /declaração de ciência/i }).waitFor();
      await page.keyboard.press("Escape");
      await page.getByRole("dialog", { name: /declaração de ciência/i }).waitFor({ state: "hidden" });
      assert.ok(await declaration.evaluate(el => el === document.activeElement));
      await page.getByRole("button", { name: /aprovar larissa freitas/i }).press("Enter");
      await page.getByRole("dialog", { name: /aprovar matrícula/i }).getByRole("button", { name: /aprovar/i }).press("Enter");
      await page.getByText(/matrícula fora de prazo aprovada/i).waitFor();
      await page.getByText(/pedido 2 de 3/i).waitFor();
      const { data } = await collection(page);
      assert.equal(JSON.parse(data).find(p => p.id === "MFP-26-104198").status, "AGUARDANDO_EFETIVACAO");
      return "Modo de revisão alternou pedidos por teclado, abriu a declaração, restaurou o foco e avançou na fila após a aprovação.";
   });
}

async function communicationSelection(browser) {
   return usePage(browser, { ...large, perfil: "ADMIN" }, async page => {
      await ready(page, "comunicacoes");
      const menu = page.getByRole("navigation", { name: /comunicações/i });
      const other = menu.getByRole("button").nth(1);
      await other.click();
      await page.waitForURL(url => url.searchParams.has("modelo") || url.searchParams.has("id"));
      await page.getByRole("article", { name: /prévia do e-mail/i }).waitFor();
      assert.equal(await processDialog(page).count(), 0, "O ID do modelo de e-mail não abre um Passaporte");
      await ready(page, "comunicacoes?id=ALUNO_DECLARACAO_ASSINATURA");
      await page.waitForURL(url => url.searchParams.get("modelo") === "ALUNO_DECLARACAO_ASSINATURA");
      assert.equal(await processDialog(page).count(), 0);
      return "Modelo de comunicação trocado sem abrir o Passaporte. URL de compartilhamento legada migrou para modelo.";
   });
}

async function paginacao(browser) {
   return usePage(browser, { ...large, perfil: "ADMIN" }, async page => {
      await ready(page, "processos?status=TODOS");
      const lista = page.getByRole("region", { name: "Resultados de processos" });
      const pagina1 = await lista.getByRole("row").nth(1).innerText();
      await page.getByRole("button", { name: "Próxima", exact: true }).press("Enter");
      await page.waitForURL(url => url.searchParams.get("pagina") === "2");
      assert.equal(new URL(page.url()).searchParams.get("status"), "TODOS");
      await page.getByText("Página 2 de 2", { exact: true }).waitFor();
      assert.notEqual(await lista.getByRole("row").nth(1).innerText(), pagina1);
      await page.reload();
      await page.getByText("Página 2 de 2", { exact: true }).waitFor();
      await page.getByRole("searchbox", { name: /buscar processos/i }).fill("2645668");
      await page.getByRole("button", { name: /abrir processo.*2645668/i }).waitFor();
      assert.equal(new URL(page.url()).searchParams.has("pagina"), false);
      return "A paginação preservou o filtro e o recarregamento. A busca percorreu toda a coleção e retomou a primeira página.";
   });
}

async function motionSamples(browser) {
   const samples = [];
   for (const preference of ["no-preference", "reduce"]) {
      await usePage(browser, { ...large, perfil: "ADMIN", movimento: preference }, async page => {
         await ready(page, "laboratorio");
         const demo = page.getByRole("heading", { name: "Abrir o detalhe", exact: true }).locator("xpath=ancestor::section[1]");
         for (const control of ["Normal", "Reduzido"]) {
            const sample = await demo.getByRole("button", { name: control, exact: true }).evaluate(button => {
               const section = button.closest("section");
               let maxTranslation = 0;
               const start = performance.now();
               button.click();
               return new Promise(resolve => {
                  function next() {
                     const preview = section.querySelector(".bg-canvas");
                     const transform = getComputedStyle(preview).transform;
                     if (transform !== "none") {
                        const matrix = new DOMMatrixReadOnly(transform);
                        maxTranslation = Math.max(maxTranslation, Math.abs(matrix.m41));
                     }
                     if (performance.now() - start < 340) requestAnimationFrame(next);
                     else resolve({ maxTranslation, elapsedMs: Math.round(performance.now() - start) });
                  }
                  requestAnimationFrame(next);
               });
            });
            const moved = preference === "no-preference" && control === "Normal";
            assert.equal(sample.maxTranslation > 0.5, moved);
            samples.push({ preference, control, ...sample });
         }
      });
   }
   return samples;
}

async function approvalMeasurement(browser) {
   return usePage(browser, { ...large, perfil: "COORDENACAO" }, async page => {
      await ready(page);
      const decision = page.getByRole("button", { name: /^aprovar joão pedro correia/i }).first();
      await decision.waitFor();
      return decision.evaluate(button => {
         const row = button.closest("article,li");
         const text = row.matches("li") ? row.querySelector(":scope>div>div:first-child") : row;
         const families = new Set();
         const centers = [];
         const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
         let node;
         while ((node = walker.nextNode())) {
            const parent = node.parentElement;
            if (!node.textContent.trim() || parent.closest(".sr-only,[aria-hidden=true]")) continue;
            const action = parent.closest("button");
            if (action === button || action?.textContent.trim() === "Negar") continue;
            const range = document.createRange();
            range.selectNodeContents(node);
            const boxes = [...range.getClientRects()].filter(box => box.width > 2 && box.height > 2);
            if (boxes.length) families.add(getComputedStyle(parent).fontFamily.split(",")[0]);
            for (const box of boxes) {
               const center = box.top + box.height / 2;
               if (!centers.some(previous => Math.abs(center - previous) < 7)) centers.push(center);
            }
         }
         const labels = [...row.querySelectorAll("dt")].filter(dt => getComputedStyle(dt).textTransform === "uppercase").length;
         return { linhasVisuais: centers.length, rotulosCaixaAlta: labels, familias: Array.from(families), altura: Math.round(row.getBoundingClientRect().height) };
      });
   });
}

async function emailMeasurement(browser) {
   return usePage(browser, { ...large, perfil: "ADMIN" }, async page => {
      await ready(page, "comunicacoes");
      const subject = page.getByRole("heading", { name: /assine a declaração da sua matrícula fora de prazo/i });
      await subject.waitFor();
      return subject.evaluate(heading => {
         const wrapper = heading.closest("article") || heading.parentElement.parentElement.parentElement;
         const link = wrapper.querySelector('a[href*="/assinar/"]');
         const legal = wrapper.querySelector("blockquote p:last-child");
         const img = wrapper.querySelector('img[alt="UniAnchieta"]');
         return {
            acaoAntesDoLegal: Boolean(legal && link && (link.compareDocumentPosition(legal) & Node.DOCUMENT_POSITION_FOLLOWING)),
            alinhamentoLegal: legal && getComputedStyle(legal).textAlign,
            logoReal: Boolean(img?.complete && img.naturalWidth > 0),
            textoAcao: link?.textContent.trim(),
            larguraLogo: img?.width,
         };
      });
   });
}

async function sheetMeasurement(browser) {
   return usePage(browser, { ...large, perfil: "ADMIN" }, async page => {
      await ready(page, "processos?id=MFP-26-104192");
      const sheet = processDialog(page);
      await sheet.getByRole("heading", { name: /beatriz almeida rocha/i }).waitFor();
      const rotulosAbas = await sheet.getByRole("tab").allTextContents();
      const statusAtual = await sheet.locator('[aria-current="step"]').allTextContents();
      const bordasAtividade = await borders(sheet);
      await sheet.getByRole("tab", { name: /dados|resumo/i }).click();
      return {
         ...(await viewportHealth(page)),
         camposResumo: await sheet.locator('[role="tabpanel"]:visible dt, [data-slot="summary-list"]:visible dt').allTextContents(),
         rotulosAbas,
         statusAtual,
         bordasAtividade,
         bordasDados: await borders(sheet),
      };
   });
}

async function borders(sheet) {
   return sheet.evaluate(el =>
      Array.from(el.querySelectorAll("[class~=border]")).filter(node => node.getClientRects().length).map(node => ({
         tipo: node.tagName.toLowerCase(),
         largura: Math.round(node.getBoundingClientRect().width),
         altura: Math.round(node.getBoundingClientRect().height),
         inicio: (node.innerText || "").trim().split("\n")[0]?.slice(0, 65),
      })),
   );
}

async function main() {
   const browser = await chromium.launch({ executablePath: process.env.MFP_CHROMIUM_PATH || undefined });
   const result = {};
   const checks = process.argv.includes("--medidas")
      ? [approvalMeasurement, emailMeasurement, sheetMeasurement]
      : [failAndRetry, directProtocol, duplicateEffect, decisionFocus, communicationSelection, paginacao, motionSamples];
   try {
      for (const check of checks) {
         if (process.env.MFP_QA_CHECK && check.name !== process.env.MFP_QA_CHECK) continue;
         try {
            result[check.name] = await check(browser);
         } catch (error) {
            result[check.name] = { erro: error.message.slice(0, 400) };
            process.exitCode = 1;
         }
         if (process.env.MFP_QA_REPORT) fs.writeFileSync(process.env.MFP_QA_REPORT, JSON.stringify(result, null, 2) + "\n");
      }
      console.log(JSON.stringify(result, null, 2));
   } finally {
      await browser.close();
   }
}

main().catch(error => {
   console.error(error);
   process.exitCode = 1;
});
