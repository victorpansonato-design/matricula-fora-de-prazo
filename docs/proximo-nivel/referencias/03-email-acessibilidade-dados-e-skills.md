# 03 — E-mail transacional, acessibilidade, dados e skills de agente

Referências para o redesign das prévias de e-mail/push, do painel (KPIs, gráfico por etapa, SLA) e das instruções para agentes de código. Todas as URLs foram abertas em 2026-11-26. O conteúdo foi resumido com nossas palavras, sem citações longas.

Legenda: **OK** = aberta e conteúdo conferido · **PARCIAL** = abriu, mas sem o detalhe esperado · **FALHA** = 404 ou sem conteúdo.

---

## A) Design de e-mail transacional

### A1. Really Good Emails — Transacional

- URL: https://reallygoodemails.com/categories/transactional — **OK, verificado em 2026-11-26**
- Observar: galeria com cerca de 600 e-mails transacionais, filtráveis por tipo (Confirmation, Notification, Password Reset).
- Princípio: assunto claro, um bloco de contexto, uma ação e a marca discreta no topo.
- Aplicação: benchmark para "Assine a declaração…", "RA – MATRÍCULA FORA DE PRAZO" e "Acesso às disciplinas liberado".

### A2. Litmus — Dark mode para e-mail

- URL: https://www.litmus.com/blog/the-ultimate-guide-to-dark-mode-for-email-marketers — **OK, verificado em 2026-11-26**
- Observar: clientes sem mudança, com inversão parcial (Outlook.com, apps Office) ou com inversão total sem override (Outlook 2021/Office 365 Windows, Gmail iOS). Para logos: PNG transparente, contorno/brilho para texto escuro, variantes claro/escuro via `prefers-color-scheme` com `.light-img`/`.dark-img` (e `[data-ogsc]` para Outlook Android), e as meta tags `color-scheme`/`supported-color-schemes`.
- Princípio: o logo precisa funcionar em fundo claro e escuro **sem depender da troca por CSS**.
- Aplicação: exportar o wordmark como **PNG transparente** (não "sobre branco"). O contorno branco ajuda no dark mode, mas sobre o header azul o wordmark azul perde contraste (ver checklist).

### A3. Can I Email

- URLs: https://www.caniemail.com/ — **OK**; https://www.caniemail.com/features/css-at-media-prefers-color-scheme/ — **OK** (~42%, último teste em 2023); https://www.caniemail.com/features/html-svg/ — **OK** (~40%). Verificado em 2026-11-26.
- Princípio: decidir recursos pela tabela de suporte, não pelo navegador. SVG e `prefers-color-scheme` são só aprimoramento.
- Aplicação: logo em PNG. A prévia do sistema não deve usar CSS que o Outlook real ignora, senão a prévia "mente".

### A4. Litmus — Botões bulletproof

- URL: https://www.litmus.com/blog/a-guide-to-bulletproof-buttons-in-email-design — **OK, verificado em 2026-11-26**
- Observar: três técnicas (padding em célula, borda no link, VML) com seus trade-offs, mais o truque de fundo RGBA para a inversão do Office 365. Recomenda nunca usar botão-imagem, rótulo de 1 a 5 palavras e altura de toque de ~42–72 px.
- Aplicação: "Aprovar matrícula" (primário) e "Negar matrícula" (secundário, contorno) como botões de tabela/padding. Cantos retos no Outlook são aceitáveis.

### A5. Litmus — E-mails acessíveis

- URL: https://www.litmus.com/blog/ultimate-guide-accessible-emails — **OK, verificado em 2026-11-26**
- Observar: corpo com ≥ 14 px (16 px no mobile), entrelinha de ~1,5, **alinhado à esquerda (justificado atrapalha)**, frases curtas, `lang`, `role="presentation"`, `h1`–`h3` reais, `alt` adequado, links descritivos.
- Aplicação: a declaração jurídica hoje está justificada. Passar para alinhada à esquerda, 16 px e entrelinha 1,5. Usar `lang="pt-BR"`.

### A6. Litmus — Preview text / preheader

- URL: https://www.litmus.com/blog/the-ultimate-guide-to-preview-text-support — **OK, verificado em 2026-11-26**
- Observar: menos de 90 caracteres, o essencial no início, complementar o assunto (não repetir). Resumos por IA podem substituir o preview.
- Aplicação: um preheader por modelo ("Prazo: até 28/11. Leva 2 minutos."). A prévia deve mostrar assunto + preheader como na lista do Outlook.

### A7. Litmus — Imagens retina

- URL: https://www.litmus.com/blog/understanding-retina-images-in-html-email/ — **OK, verificado em 2026-11-26** (o artigo avisa que tem mais de 2 anos)
- Observar: exportar em 2x e declarar o tamanho de exibição em `width`/`height`. Para o Outlook, que às vezes ignora os atributos, usar `max-width` inline.
- Aplicação: arquivo de 320×80 exibido em 160×40.
- Falha: artigo de retina da Email on Acid (`/how-to-code-emails-for-retina-displays/`) — **FALHA 404**.

### A8. Email Markup Consortium — Relatórios de acessibilidade

- URL: https://emailmarkup.org/en/reports/accessibility/ — **PARCIAL, verificado em 2026-11-26** (o índice lista 2022–2026; `/reports/accessibility-2024/` deu **FALHA 404**)
- Observar: auditoria anual em larga escala. Segundo cobertura secundária, quase todos os e-mails têm falhas graves, a maioria por atributos ausentes. A página avisa que ferramentas de envio alteram o HTML.
- Aplicação: testar o HTML **que sai do motor de envio**, porque o markdown limitado pode remover atributos.

### A9. GOV.UK Notify — Formatação

- URL: https://www.notifications.service.gov.uk/using-notify/guidance/edit-and-format-messages — **OK, verificado em 2026-11-26**
- Observar: markdown deliberadamente limitado (títulos, listas, passos numerados, linha horizontal, "inset text" com `^`), **sem negrito nem itálico**. Listas levam frase introdutória e títulos usam caixa de frase.
- Princípio: estrutura vale mais que estilo tipográfico.
- Aplicação: é o modelo para o nosso motor de markdown limitado. Usar só título, parágrafo curto, passos e um bloco de destaque para prazo/SLA.
- Relacionados: `.../guidance/email-branding` — **PARCIAL** (permite trocar logo e cor, sem especificar formato). O guia de escrita do GOV.UK redireciona para https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/writing-guidelines/ — **PARCIAL** (só o índice).

### Regras concretas (síntese)

- Container de **600 px** no máximo, com padding lateral de 24 px.
- Corpo com 16 px e entrelinha 1,5, título com 22–24 px e texto auxiliar com ≥ 14 px. Fontes do sistema (Segoe UI, Arial).
- Linha de ~60–75 caracteres (a largura de 600 px com 16 px já entrega isso).
- **Um CTA primário** por e-mail.
- **Texto jurídico longo:** e-mail não tem recolhível confiável. Usar resumo de 2 ou 3 frases + botão "Ler e assinar a declaração" que abre o texto integral no sistema. Se for no corpo, alinhado à esquerda, em parágrafos curtos e numerados. **Nunca justificar.**
- Preheader com menos de 90 caracteres e assunto começando pela ação.

---

## B) Acessibilidade

### B1. W3C — What's new in WCAG 2.2

- URL: https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/ — **OK, verificado em 2026-11-26**
- Observar: 9 critérios novos. No nível A/AA: 2.4.11 Focus Not Obscured (Minimum), 2.5.7 Dragging Movements, 2.5.8 Target Size (Minimum), 3.2.6 Consistent Help, 3.3.7 Redundant Entry e 3.3.8 Accessible Authentication (Minimum). O 4.1.1 Parsing foi removido.
- Aplicação: header fixo e sheets cobrindo o foco (2.4.11), ícones de tabela e chips (2.5.8), arrastar no board (2.5.7) e redigitação de RA/curso (3.3.7).

### B2. Understanding 2.5.8 Target Size (Minimum)

- URL: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html — **OK, verificado em 2026-11-26**
- Observar: 24×24 px CSS ou espaçamento equivalente (teste do círculo de 24 px). Exceções: inline, controle equivalente, user agent e caso essencial.
- Aplicação: botões de ícone com ≥ 24 px (o ideal é 32 px).

### B3. Understanding 2.4.11 Focus Not Obscured (Minimum)

- URL: https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html — **OK, verificado em 2026-11-26**
- Observar: falhas com header/footer fixos e banners. Técnica C43: `scroll-padding`.
- Aplicação: `scroll-padding-top` igual à altura do header do `main-layout`.

### B4. Understanding 1.4.1 Use of Color

- URL: https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html — **OK, verificado em 2026-11-26**
- Aplicação: SLA e badges de etapa com texto + ícone/forma, nunca só com cor.

### B5. WAI-ARIA APG — Padrões

- https://www.w3.org/WAI/ARIA/apg/patterns/ — **OK** (30 padrões).
- Tabs: https://www.w3.org/WAI/ARIA/apg/patterns/tabs/ — **OK**. Navegação por setas, `aria-selected`, ativação automática só se o painel for instantâneo. Aplicar no `processo-sheet`.
- Dialog: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ — **OK**. Foco preso, Esc fecha e o foco volta ao gatilho. Em ação destrutiva, o foco inicial vai para a opção menos destrutiva. Aplicar no `decisao-dialog` ("Negar" abre com foco em "Cancelar").
- Disclosure: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/ — **OK**. Botão com `aria-expanded`. Aplicar em "Ver declaração completa" e no checklist de disciplinas.
- Table vs Grid: usar Table na lista de processos.
- Todos verificados em 2026-11-26.

### B6. Inclusive Components (Heydon Pickering)

- https://inclusive-components.design/ — **OK**. https://inclusive-components.design/data-tables/ — **OK** (`caption`, `th scope`, botão de ordenação + `aria-sort`, `tabindex="0"` no container só com overflow). https://inclusive-components.design/notifications/ — **OK** (`role="status"`, não roubar foco, prefixo textual do tipo, notificação rastreável). Verificados em 2026-11-26.
- Aplicação: `processos-lista.tsx` e `notificacoes.tsx`. O autor prefere auto-dismiss, mas avisos críticos do nosso fluxo devem persistir.

---

## C) Visualização de dados operacional

### C1. NN/g — Dashboards e atributos pré-atentivos

- URL: https://www.nngroup.com/articles/dashboards-preattentive/ — **OK, verificado em 2026-11-26**
- Observar: comprimento e posição são as codificações mais precisas. Evitar pizza, gauge e 3D, e não usar cor como magnitude.
- Aplicação: **barras horizontais por etapa na ordem do fluxo**, com valor rotulado na barra. SLA como barra contra a meta, não como gauge.

### C2. Carbon — Dashboards

- URL: https://carbondesignsystem.com/data-visualization/dashboards/ — **OK, verificado em 2026-11-26**
- Observar: o mais importante fica no topo com mais contraste, poucas métricas e a mesma cor para o mesmo dado em todo o painel.
- Aplicação: 4 ou 5 KPI tiles ("Aguardando coordenador", "Vencendo hoje", "Vencidos", "Concluídos no mês"). Cada etapa com cor fixa, a mesma no gráfico, nos badges e no stepper.

### C3. Carbon — Status indicators

- URL: https://carbondesignsystem.com/patterns/status-indicator-pattern/ — **OK, verificado em 2026-11-26**
- Observar: combinar forma, cor, símbolo e texto (3 dos 4), contraste de ≥ 3:1 e três níveis de severidade. Não sinalizar o que não exige ação.
- Aplicação: SLA com ícone + rótulo + cor ("No prazo", "Vence em 6 h", "Vencido há 2 d").

### C4. Datawrapper — Cores em style guides

- URL: https://www.datawrapper.de/blog/colors-for-data-vis-style-guides — **OK, verificado em 2026-11-26**
- Observar: cinza como padrão, um destaque, paleta pequena, teste de daltonismo e cuidado com vermelho/verde.
- Aplicação: barras neutras, com destaque só na etapa gargalo ou com SLA vencido.
- Falha: artigo da Academy sobre gráfico de barras — **FALHA 404**.

### C5. Stephen Few — Common Pitfalls in Dashboard Design

- URL: https://www.perceptualedge.com/articles/Whitepapers/Common_Pitfalls.pdf — **PARCIAL** (o PDF baixou, mas o texto não foi extraído). Por busca, foram confirmados: exceder uma tela, abusar da cor e depender da memória.
- Aplicação: KPIs + gráfico cabendo em 1366×768, com a meta exibida ao lado de cada número.

### C6. Material Design M2 — Data visualization

- URL: https://m2.material.io/design/communication/data-visualization.html — **FALHA** (sem conteúdo). Não usar.

---

## D) Skills e instruções para agentes

### D1. AGENTS.md

- URL: https://agents.md/ — **OK, verificado em 2026-11-26**
- Observar: Markdown livre, um "README para agentes". Seções sugeridas: visão geral, build/test, estilo, testes e segurança. O arquivo mais próximo prevalece, e o prompt do usuário prevalece sobre tudo. Suportado por Codex, Cursor, Copilot e outros.
- Adaptação: `AGENTS.md` na raiz com stack, comandos e convenções de `src/features/*`, apontando para as skills. Opcionalmente, `src/features/processos/AGENTS.md` com regras de etapas e SLA.

### D2. OpenAI Codex — AGENTS.md

- URL: https://developers.openai.com/codex/guides/agents-md → redireciona (308) para https://learn.chatgpt.com/docs/agent-configuration/agents-md — **OK, verificado em 2026-11-26**
- Observar: escopo global `~/.codex` (`AGENTS.override.md` tem prioridade), depois da raiz do repo até o diretório atual, com um arquivo por diretório concatenado. Limite `project_doc_max_bytes` de **32 KiB** por padrão.
- Adaptação: AGENTS.md enxuto, com o conteúdo pesado em skills (carregadas sob demanda).

### D3. OpenAI Codex — Skills

- URL: https://developers.openai.com/codex/skills → redireciona (308) para https://learn.chatgpt.com/docs/build-skills — **OK, verificado em 2026-11-26**
- Observar: pasta com `SKILL.md` (`name` e `description` obrigatórios) e as opcionais `scripts/`, `references/`, `assets/` e `agents/openai.yaml` (interface, `policy.allow_implicit_invocation`, dependências MCP). Locais: `.agents/skills` do diretório atual até a raiz do repo, `$HOME/.agents/skills` e `/etc/codex/skills`. Invocação com `/skills`, `$nome` ou implícita pela `description`. Aceita symlinks.
- Adaptação: skills do projeto em **`.agents/skills/`**.

### D4. Especificação Agent Skills

- URL: https://agentskills.io/specification — **OK, verificado em 2026-11-26**
- Observar: `name` com até 64 caracteres, minúsculas/números/hífen, **igual ao nome da pasta**. `description` com até 1024 caracteres (o que faz e quando usar). Opcionais: `license`, `compatibility`, `metadata`, `allowed-tools` (experimental). SKILL.md com menos de 500 linhas e referências a um nível de profundidade. Validador: `skills-ref validate`.
- Adaptação: seguir a especificação mantém a pasta portável entre agentes.

### D5. Anthropic — anthropics/skills (frontend-design)

- URLs: https://github.com/anthropics/skills — **OK**; https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md — **OK**. Verificado em 2026-11-26.
- Observar: repo com `skills/`, `spec/` e `template/`. O frontend-design pede para partir do domínio e do público, definir uma paleta nomeada de 4 a 6 cores e uma escala tipográfica, manter linhas com menos de ~80 caracteres, garantir um piso de qualidade (foco, reduced-motion, contraste) e fazer autocrítica com screenshots. Também lista "tells" genéricos de IA. O README diz que as skills são demonstrativas e que a licença varia por skill.
- Adaptação: reescrever o **processo** (tokens → revisão contra o brief → build → crítica com screenshot) numa skill própria, com direção "institucional, densa, legível". Não copiar o texto.

### D6. shadcn/ui — Skills e MCP

- https://ui.shadcn.com/docs/skills — **OK**. Instalação com `pnpm dlx skills add shadcn/ui`. Ativa quando há `components.json` e usa `shadcn info --json`.
- https://ui.shadcn.com/docs/mcp — **OK**. Para o Codex, bloco `[mcp_servers.shadcn]` (`npx shadcn@latest mcp`) em `~/.codex/config.toml`, adicionado à mão. Aceita registries privados.
- Verificados em 2026-11-26.
- Adaptação: as skills locais referenciam a skill do shadcn em vez de duplicá-la, e o `openai.yaml` declara o MCP como dependência.

### D7. Vercel — web-design-guidelines

- https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md — **OK**; regras em https://github.com/vercel-labs/web-interface-guidelines — **OK** (MIT). Verificados em 2026-11-26.
- Observar: a skill audita contra um **snapshot fixado** das regras (sem rede durante a revisão) e devolve os achados como `arquivo:linha`.
- Adaptação: usar o mesmo modelo na skill `unianchieta-a11y-review`.

---

## 1. Checklist do e-mail transacional UniAnchieta

1. Container de 600 px no máximo, com tabelas de layout marcadas com `role="presentation"`.
2. `<html lang="pt-BR">` + meta `color-scheme`/`supported-color-schemes` "light dark".
3. **Logo real em PNG transparente, nunca texto nem SVG.** No header azul, o wordmark azul some. Saídas: (a) **chip branco** (padding de 8–12 px, cantos levemente arredondados) dentro do header; (b) **pedir ao marketing a versão negativa/branca oficial**. Usar (a) até receber (b).
4. `<img>` com `width`/`height` explícitos (ex.: 160×40), arquivo em 2x, `style="display:block;max-width:160px;height:auto;border:0"`.
5. `alt="UniAnchieta"`.
6. Em produção, `src` com **URL absoluta HTTPS hospedada**. Asset local só na prévia.
7. O header funciona com imagens bloqueadas: fundo via HTML e `alt` legível.
8. Preheader com menos de 90 caracteres, e assunto começando pela ação.
9. Um CTA primário, em botão HTML bulletproof, com ≥ 44 px de altura e rótulo-verbo. "Negar" como secundário.
10.   Corpo com 16 px, entrelinha 1,5, alinhado à esquerda, parágrafos curtos e `h1`/`h2` reais.
11.   Declaração jurídica: resumo + link para o texto integral. **Nunca justificar.**
12.   Prazo e SLA com texto explícito ("Prazo: 28/11/2026, 23h59"), não só cor.
13.   Links descritivos, nunca "clique aqui".
14.   Rodapé fixo com remetente, motivo do envio e canal de ajuda.
15.   Testar a saída real do motor no Outlook Windows (dark), no Outlook web e no Gmail, com imagens ligadas e desligadas.

## 2. Checklist de acessibilidade WCAG 2.2 AA para este sistema

1. Foco visível e nunca coberto pelo header ou por barras fixas (2.4.11, `scroll-padding`).
2. Alvos com ≥ 24×24 px ou espaçamento equivalente (2.5.8).
3. Arrastar sempre com alternativa por clique (2.5.7).
4. Sem redigitar dados já informados (3.3.7).
5. Ajuda no mesmo lugar em todas as telas (3.2.6).
6. Status com texto + forma, não só cor (1.4.1), e contraste de indicadores ≥ 3:1 (1.4.11).
7. Contraste de texto ≥ 4.5:1, inclusive sobre o azul institucional (1.4.3).
8. Abas no padrão APG Tabs. Disclosure com `aria-expanded`.
9. Diálogo de decisão no padrão APG Dialog, com foco inicial em "Cancelar" quando a ação é negar.
10.   Lista como `<table>` com `caption`, `th scope` e `aria-sort`.
11.   Notificações em `role="status"`, sem roubar foco, com prefixo textual. As críticas persistem.
12.   Gráfico com alternativa textual (tabela ou resumo) e valores rotulados.

## 3. Formato recomendado de skill local

Baseado só no verificado: o Codex lê `.agents/skills`; a especificação exige `name` igual ao nome da pasta e `description`; `agents/openai.yaml` é opcional.

```
AGENTS.md                              # visão geral, comandos, convenções, aponta p/ skills
.agents/skills/
  unianchieta-email-transacional/
    SKILL.md                           # < 500 linhas
    references/regras-email.md         # checklist 1
    references/modelos-texto.md        # assunto, preheader, corpo
    assets/email-base.html             # esqueleto 600px + chip do logo
    assets/logo-unianchieta@2x.png     # versão oficial do marketing
    agents/openai.yaml                 # opcional
  unianchieta-a11y-review/
    SKILL.md                           # auditoria; saída arquivo:linha
    references/wcag22-aa.md            # snapshot fixado (checklist 2)
    references/apg-padroes.md
  unianchieta-dashboard/
    SKILL.md
    references/dataviz-regras.md       # KPIs, barras por etapa, SLA
```

```yaml
---
name: unianchieta-email-transacional
description: Cria e revisa e-mails transacionais e prévias estilo Outlook do sistema de matrícula fora de prazo da UniAnchieta. Use ao editar templates, push, preheaders, botões de aprovação ou o header com logo. Não use para telas do painel.
license: Proprietary
metadata:
   owner: unianchieta-ti
   version: "0.1"
---
```

```yaml
# agents/openai.yaml (opcional, Codex)
interface:
   display_name: "E-mail transacional UniAnchieta"
   short_description: "Templates de e-mail acessíveis e compatíveis com Outlook"
policy:
   allow_implicit_invocation: true
```

Validar com `skills-ref validate`. Os caminhos de skills de outros agentes não foram verificados aqui. Se forem necessários, usar symlink para `.agents/skills/`.

## 4. Páginas recomendadas para print

1. https://www.litmus.com/blog/the-ultimate-guide-to-dark-mode-for-email-marketers
2. https://www.litmus.com/blog/a-guide-to-bulletproof-buttons-in-email-design
3. https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/
4. https://carbondesignsystem.com/patterns/status-indicator-pattern/
5. https://learn.chatgpt.com/docs/build-skills
6. https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md
