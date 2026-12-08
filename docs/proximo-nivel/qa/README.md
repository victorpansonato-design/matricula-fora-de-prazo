# Reprodução da verificação

A base (b6d7551) foi servida em 5187. A versão integrada (d39f747) foi compilada e servida em 5193, no mesmo base path `/matricula-fora-de-prazo/`. Os testes iniciam contextos de navegador independentes, com dados locais descartados ao sair.

Instale Playwright e axe-core em uma pasta temporária. Defina `MFP_PLAYWRIGHT_PACKAGE` com o caminho absoluto do pacote Playwright instalado e `MFP_AXE_PACKAGE` com o caminho de `axe.min.js`. Use `MFP_CHROMIUM_PATH` se precisar apontar a um Chromium já instalado. Defina `MFP_QA_URL` para o endereço da versão a testar. O ajuste de contraste foi auditado no build 5789d73, servido em 5194. Os scripts escrevem JSON no caminho indicado por `MFP_QA_REPORT` e capturas em `MFP_QA_PRINT_DIR` quando informado.

| Comando | Prova |
| --- | --- |
| `node docs/proximo-nivel/qa/jornadas.cjs` | 7 perfis × 390 e 1440 px × 2 temas × 2 preferências de movimento |
| `node docs/proximo-nivel/qa/jornadas.cjs --base` | Base a 390 e 1440 px, tema claro, movimento normal |
| `node docs/proximo-nivel/qa/jornadas.cjs --teclado` com `MFP_QA_WIDTH=390` | 28 jornadas de 390 px acionadas pelo teclado |
| `node docs/proximo-nivel/qa/superficies.cjs` | Controles de Calendário, Popups (aba de Vínculos), Origens, Vínculos e tokens publicados |
| `node docs/proximo-nivel/qa/provas.cjs` | Recuperação de erro, protocolo inválido, repetição, mesa de decisão, URLs de comunicação e paginação |
| `node docs/proximo-nivel/qa/capturas.cjs --sanidade` | 11 superfícies × 360, 768 e 1280 px × 2 temas |
| `node docs/proximo-nivel/qa/capturas.cjs` | 19 capturas com os nomes dos originais |
| `node docs/proximo-nivel/qa/medicao.cjs` | Axe WCAG 2.x em sete vistas, dois temas e dois tamanhos |
| `node docs/proximo-nivel/qa/medicao.cjs --performance` | Três amostras de lista no Chromium, 300 processos e CPU limitada a 4× |

Use `MFP_QA_CPU_RATE=1` para a amostra sem limitação de CPU. O script de jornadas aceita `MFP_QA_PROFILE` e `MFP_QA_WIDTH` para repetir um recorte. Os nomes de fixtures e protocolos são do simulador. A instrumentação de foco em desktop usa Enter/Escape e cliques onde o roteiro pede. A auditoria automatizada cobre a regra e o estado executados e deve ser acompanhada por verificação manual de leitores de tela e contraste contextual.
