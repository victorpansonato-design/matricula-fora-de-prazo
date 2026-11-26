# Referências 01: UI de produto, hierarquia e densidade

**Objetivo:** reunir referências públicas, abertas e conferidas, para levar o sistema de matrícula fora de prazo a uma UI calma e com muito sinal, que outros sistemas internos do Grupo Anchieta possam copiar, sem perder a essência da marca (azul `oklch(39% 0.168 264)` e amarelo).

**Problema que estamos resolvendo:** micro-rótulos em CAIXA ALTA repetidos em todo card, mistura de JetBrains Mono (títulos, datas, RAs) com Inter, caixas com borda dentro de caixas com borda, informação idêntica repetida em todos os itens (entrada/prazo) e borda vermelha na maioria dos cards.

**Método:** cada página foi aberta em 2026-11-26. Descrevemos e linkamos, sem copiar trechos longos.

**Não verificados ou descartados:**

- Apple HIG "Materials": a página é renderizada por JS e não retornou conteúdo. Por isso usamos o anúncio oficial do Newsroom no item 14.
- Blog do M3 em `m3.material.io`: também só retornou o título. Por isso usamos o artigo do Google Design no item 13.
- Refactoring UI no Medium: retornou HTTP 403. Ficou de fora.
- Primer "Progressive disclosure": abriu só em parte e acrescenta pouco aos outros itens. Ficou de fora.

---

## A. Produtos e design systems

### 1. Linear: "A calmer interface for a product in motion" (2026) + "How we redesigned the Linear UI (part II)" (2024)

- **URLs:** https://linear.app/now/behind-the-latest-design-refresh · https://linear.app/now/how-we-redesigned-the-linear-ui
- **Verificado em 2026-11-26.** Os textos são de mar/2026 e mar/2024.
- **O que observar:**
   - No post de 2026, as seções "Don't compete for attention you haven't earned" (sidebar esmaecida, ícones menores, sem fundos coloridos decorativos) e "Structure should be felt not seen" (menos divisores, com contraste suavizado).
   - No post de 2024, a parte sobre a cor: troca de HSL por LCH e tema gerado a partir de três variáveis (base, accent, contraste), com o azul limitado no chrome.
- **Princípio:** a densidade se mantém e o ruído vai embora. A navegação recua e o conteúdo da tarefa avança. A estrutura vem do espaçamento e de contraste sutil, não de bordas.
- **Como aplicar:**
   - **Layout geral (`main-layout`):** sidebar em superfície neutra com texto de contraste médio. O azul da marca fica só no item ativo e no botão primário, não em todo o chrome.
   - **Processos (sheet):** remover as bordas internas entre os blocos de Resumo e separar as seções por espaço (24–32px) e por um título discreto.
   - Já usamos OKLCH, então dá para gerar a paleta neutra a partir do matiz 264 da marca (neutros levemente azulados), como a Linear faz com a base.

### 2. Vercel Geist: Typography e Materials (+ Inter, recursos OpenType)

- **URLs:** https://vercel.com/geist/typography · https://vercel.com/geist/materials · https://rsms.me/inter/
- **Verificado em 2026-11-26.**
- **O que observar:**
   - A escala tipográfica do Geist tem Heading, Label, Copy e Button, com modificadores Strong e Subtle. A variante mono existe **só** em Label 12–14 e Copy 13 (código inline). Nenhum Heading é mono. A página recomenda numerais tabulares para números em Label 13.
   - Em Materials, há duas famílias: _surface_ (base/small/medium/large, raio 6–12px) e _floating_ (tooltip/menu/modal/fullscreen). A elevação é codificada por nível, não por borda.
   - Na página do Inter, os recursos `tnum`, `case` e `cv`/`ss` e o eixo de tamanho óptico (text a display).
- **Princípio:** mono é tipo de _dado técnico_, não de título. A hierarquia vem de uma escala curta e de peso. Os números alinham com `tnum`.
- **Como aplicar:**
   - **Global:** títulos de página e de card voltam para Inter (display/semibold).
   - JetBrains Mono fica restrita a RA, protocolo e IDs copiáveis, em tamanho de label.
   - Datas e KPIs em Inter com `font-variant-numeric: tabular-nums`. No **Painel**, os KPIs ficam alinhados sem precisar de mono.
   - Criar 3–4 tokens de "material" (página, card, popover, sheet) e proibir borda + sombra no mesmo nível.

### 3. Stripe: "Designing accessible color systems"

- **URL:** https://stripe.com/blog/accessible-color-systems
- **Verificado em 2026-11-26.** O post é de out/2019 e continua sendo a melhor explicação do método.
- **O que observar:** a curva de luminosidade igual para todos os matizes (o nível N tem o mesmo contraste em qualquer cor), a regra de "5 níveis de distância = contraste para texto pequeno" e o exemplo dos badges.
- **Princípio:** uma paleta perceptualmente uniforme permite cor de status vívida _e_ acessível, e mantém o amarelo da marca utilizável como texto e ícone.
- **Como aplicar:**
   - **`status-badge`:** gerar as escalas azul, amarelo, verde, vermelho e cinza em OKLCH com a mesma lightness por nível.
   - O badge usa o nível 1–2 como fundo e o 7–8 como texto. Assim o amarelo da marca vira o estado "aguardando" sem perder contraste.

### 4. GOV.UK Design System: Summary list, Check answers e Task list

- **URLs:** https://design-system.service.gov.uk/components/summary-list/ · https://design-system.service.gov.uk/patterns/check-answers/ · https://design-system.service.gov.uk/components/task-list/
- **Verificado em 2026-11-26.**
- **O que observar:**
   - **Summary list:** linhas chave/valor/ação em `<dl>`. As variantes sem borda e os _summary cards_ (com o aviso de não usar card para pouca informação).
   - **Check answers:** respostas agrupadas por subtítulo, valores reescritos de forma compacta (endereço em um bloco só), "Não informado" para o que ficou vazio e um botão final com verbo específico.
   - **Task list:** status em _sentence case_, porque caixa alta lê pior. "Concluído" aparece como texto preto sem fundo, e só o que exige ação ganha tag colorida.
- **Princípio:** o rótulo é a chave de uma lista, não um enfeite em cada card. A cor é reservada para o que pede ação.
- **Como aplicar:**
   - **Processos, aba Resumo:** trocar o grid de caixinhas por uma _summary list_: Curso, Série/Modalidade, Tipo, Entrada, Prazo final, Responsável, com ação "Alterar" inline quando houver permissão.
   - **Stepper/Disciplinas:** etapas concluídas em texto neutro com ✓ e badge colorido só na etapa atual ou bloqueada.
   - **Novo processo:** etapa final "Conferir dados" no padrão check answers, com o botão "Criar processo e enviar para assinatura".

### 5. IBM Carbon: Status indicator pattern + Data table (+ Carbon for AI)

- **URLs:** https://carbondesignsystem.com/patterns/status-indicator-pattern/ · https://carbondesignsystem.com/components/data-table/usage/ · https://carbondesignsystem.com/guidelines/carbon-for-ai/
- **Verificado em 2026-11-26.** A página Carbon for AI foi atualizada em ago/2026.
- **O que observar:**
   - **Status:** os tipos de indicador (ícone, forma, badge, diferencial) e os três níveis de severidade. A orientação de usar _texto simples_ quando não há ação, o alerta de que mais de 5–6 indicadores sobrecarregam e a regra de combinar cor com forma/símbolo e texto.
   - **Data table:** cinco alturas de linha (24/32/40/48/64px), toolbar com até 5 ações, barra de ações em lote ao selecionar e linha expansível, ou painel lateral quando o conteúdo é grande.
   - **Carbon for AI:** um rótulo de IA com popover de explicação, um "reverter para IA" e o aviso de não usar o estilo de IA como decoração.
- **Princípio:** a atenção é um orçamento. O vermelho é para "ação imediata", não para "existe".
- **Como aplicar:**
   - **Aprovações e Processos:** acabar com a borda vermelha nos cards. Usar um _shape indicator_ (ponto + texto) e reservar o vermelho para o SLA estourado, que aparece também no grupo "Precisa de atenção" do Painel.
   - **Processos (lista):** usar a densidade `sm`/`md` como padrão e adicionar barra de lote ("Reenviar e-mail", "Atribuir responsável").
   - Se surgir resumo ou sugestão por IA (por exemplo, na justificativa de negação), marcar com um rótulo discreto e uma explicação sob demanda.

### 6. Atlassian Design System: Lozenge

- **URL:** https://atlassian.design/components/lozenge/usage
- **Verificado em 2026-11-26.** A página atual não descreve as variantes subtle/bold citadas em versões antigas.
- **O que observar:** a distinção entre _lozenge_, _tag_ e _badge_. O lozenge é para status e prioridade que mudam a ação; a tag é para metadado que só classifica; o badge é para contagem. O conteúdo vai em _sentence case_, nunca em caixa alta, com no máximo ~200px.
- **Princípio:** cada tipo de rótulo tem um papel, e metadado descritivo não ganha cor semântica.
- **Como aplicar:**
   - **Cards de Aprovação/Processos:** só o status do processo vira lozenge colorido. Modalidade e tipo (Matrícula/Rematrícula) viram texto secundário ou uma tag neutra.
   - Os contadores do menu (Aprovações 12, Fila AVA 3) viram badge.
   - Tirar a caixa alta de `status-badge`.

---

## B. Princípios de hierarquia e densidade

### 7. NN/g: "Visual Hierarchy in UX: Definition" (Kelley Gordon, 2021)

- **URL:** https://www.nngroup.com/articles/visual-hierarchy-ux-definition/
- **Verificado em 2026-11-26.**
- **O que observar:** as três alavancas (cor/contraste, escala, agrupamento). Os limites práticos: até 3 tamanhos, no máximo 2 elementos grandes e até 3 variações de contraste. O _squint test_. Os erros citados, como bordas e fundos em excesso, que poluem.
- **Princípio:** quando tudo é enfatizado, nada é. A hierarquia nasce do contraste relativo.
- **Como aplicar:**
   - Fazer o squint test em **Aprovações** e no **Painel** antes e depois.
   - Por card, um único elemento forte (nome do aluno + curso), um médio (status/prazo relativo) e o resto em texto secundário.
   - Limitar a UI a 3 tamanhos de texto por tela.

### 8. NN/g: "Progressive Disclosure" (Jakob Nielsen, 2006)

- **URL:** https://www.nngroup.com/articles/progressive-disclosure/
- **Verificado em 2026-11-26.**
- **O que observar:** a divisão entre o que é inicial e o que é secundário, decidida por frequência de uso e observação. O limite prático de **dois níveis**. A diferença entre _progressive_ (hierárquico) e _staged_ disclosure (wizard). O gatilho tem que ser óbvio.
- **Princípio:** o que aparece primeiro comunica o que importa. O resto fica a um clique, nunca a três.
- **Como aplicar:**
   - **Card de processo:** mostrar aluno, curso, status, próximo passo e prazo relativo ("vence em 2 dias"). Responsável, série, modalidade e histórico ficam no sheet.
   - **Sheet:** a aba Resumo responde "o que fazer agora". Histórico, E-mails e Disciplinas são o segundo nível. Nada de acordeão dentro de aba.

### 9. NN/g: "Cards: UI-Component Definition" (2016) + "Data Tables: Four Major User Tasks" (2022)

- **URLs:** https://www.nngroup.com/articles/cards-component/ · https://www.nngroup.com/articles/data-tables/
- **Verificado em 2026-11-26.**
- **O que observar:**
   - **Cards:** servem para conteúdo _heterogêneo_ e navegação exploratória. Para itens homogêneos que se comparam, a lista vence: posições fixas, mais itens na tela e menos memória de curto prazo.
   - **Tabelas:** as quatro tarefas (encontrar, comparar, ver/editar uma linha, agir). Edição profunda vai num painel não modal. Ações em lote ficam com checkbox. Bordas leves e hover ajudam a manter o lugar na linha.
- **Princípio:** processo é dado homogêneo, então pede lista ou tabela, não mosaico de cards.
- **Como aplicar:**
   - **Aprovações e Fila AVA:** trocar a grade de cards por uma lista densa com linhas de ~56px. Aprovar/Negar ficam visíveis no hover/foco e sempre visíveis no mobile.
   - O sheet lateral atual já é o "painel não modal" recomendado. Manter.
   - **Aprovações:** subir ENTRADA · PRAZO FINAL para o cabeçalho do grupo ("Entrada 2027/1 · prazo 14/02"), porque é igual em todos os itens.

### 10. NN/g: "Dashboards: Making Charts and Graphs Easier to Understand" (Page Laubheimer, 2017)

- **URL:** https://www.nngroup.com/articles/dashboards-preattentive/
- **Verificado em 2026-11-26.**
- **O que observar:** o dashboard _operacional_ serve para decisão rápida. Comprimento e posição 2D são lidos de forma pré-atentiva; área, ângulo e cor, não. Barras ordenadas e sem decoração. Cor não deve codificar magnitude.
- **Princípio:** o Painel responde "onde está o gargalo?" num relance.
- **Como aplicar:**
   - **Painel:** barras horizontais por etapa, ordenadas pelo fluxo, com uma só cor neutra. A etapa com SLA estourado ganha a cor de alerta e um rótulo.
   - Nada de donut.
   - No máximo 4 KPIs no topo, com número grande em `tabular-nums` e variação diferencial (▲/▼).

### 11. Laws of UX: Common Region, Proximity, Similarity, Von Restorff, Hick, Tesler

- **URL:** https://lawsofux.com/ (as leis estão em `/law-of-common-region/`, `/law-of-proximity/` etc.)
- **Verificado em 2026-11-26.** O índice lista 30 leis, todas as citadas aqui presentes.
- **O que observar:**
   - Common Region: a borda cria grupo, por isso borda dentro de borda cria grupos aninhados confusos.
   - Proximity: o espaço já agrupa.
   - Von Restorff: o diferente se destaca, mas só se for raro.
   - Hick: mais opções, decisão mais lenta.
   - Tesler: a complexidade irredutível precisa morar em algum lugar.
- **Princípio:** agrupar por espaço primeiro e por região (fundo) depois. A borda é o último recurso.
- **Como aplicar:**
   - **Fila AVA:** a checklist dentro do item vira uma lista simples sem caixa.
   - O vermelho em todo card anula o efeito Von Restorff. Ele precisa ser raro.
   - Pela lei de Tesler, o sistema absorve a complexidade: calcular "vence em 2 dias" em vez de mostrar duas datas para o usuário comparar.

---

## C. Sinais de tendência 2025–2026 (com juízo crítico)

### 12. Superhuman: "How to build a remarkable command palette" (2021)

- **URL:** https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/
- **Verificado em 2026-11-26.**
- **O que observar:** um atalho único e global, comandos centralizados, a palette que _ensina_ o atalho de cada ação, busca tolerante (fuzzy e sinônimos) e ranking por contexto.
- **Princípio:** a palette tira ações raras da tela sem escondê-las. É _declutter_ sem perda de poder.
- **Como aplicar:**
   - `⌘K`/`Ctrl+K` (shadcn `Command`) com "Ir para processo pelo RA", "Aprovar pendentes", "Abrir Fila AVA" e "Novo processo".
   - Com isso, botões secundários das toolbars de **Processos** e **Declarações** podem sair da tela.
   - Sinônimos: "rematrícula" e "renovação"; "AVA" e "Moodle", se for o caso.

### 13. Google Design: "Expressive Design: Google's UX Research" (Material 3 Expressive, I/O 2025)

- **URL:** https://design.google/library/expressive-material-design-google-research
- **Verificado em 2026-11-26.** A página não tem data explícita; os links indicam a campanha do I/O 2025.
- **O que observar:** a pesquisa (46 estudos, mais de 18 mil participantes) e o achado de que o elemento-chave foi localizado até 4× mais rápido quando maior e contrastado. Também as **cautelas**: o contexto importa (banco ≠ player de música), quebrar padrões familiares piorou a usabilidade e uma minoria relevante prefere telas calmas.
- **Princípio:** expressividade como _ênfase dirigida_ a uma ação por tela, não como estilo geral.
- **Como aplicar:**
   - **Aprovações (mobile, coordenador):** "Aprovar" grande, com cor da marca e mola sutil (Motion) na confirmação. "Negar" secundário.
   - **Próxima ação:** o callout do sheet é o único elemento "expressivo" da tela, por exemplo com um fundo amarelo-marca bem claro.
   - Fora desses pontos, a UI continua calma.

### 14. Apple Newsroom: Liquid Glass (jun/2025)

- **URL:** https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/
- **Verificado em 2026-11-26.** A HIG "Materials" (https://developer.apple.com/design/human-interface-guidelines/materials) **não foi verificada**, porque é renderizada por JS.
- **O que observar:** os controles formam uma "camada funcional" que flutua acima do conteúdo e recua ao rolar. As formas são concêntricas aos cantos. A cor se adapta ao conteúdo.
- **Princípio:** a profundidade separa _chrome_ de _conteúdo_. É material translúcido só na camada de controle, nunca nos dados.
- **Como aplicar (com moderação, porque é web e há custo de legibilidade):**
   - Header fixo de **Processos** e barra de ações em lote com `backdrop-blur` leve e fundo semitransparente ao rolar.
   - Sheet e popover usam o material "floating".
   - Cards e linhas de dados ficam opacos.
   - Raios concêntricos: se o sheet tem 16px de raio, os blocos internos têm 12px.

> **Bento layout:** não encontramos fonte primária séria que o recomende para ferramentas operacionais. Em telas de trabalho, ele tende a recriar o problema de cards heterogêneos (item 9). Se for usado, que seja só no **Painel**, com no máximo 4–6 blocos de tamanhos que reflitam importância.

---

## Síntese: 10 regras de desdensificação para este sistema

1. **Fatorar o que se repete.** Um dado igual em todos os itens (entrada, prazo final, ciclo) sobe para o cabeçalho do grupo ou da página. Nunca se repete por card.
2. **Rótulo só quando o valor não se explica.** "Engenharia Civil · 3º sem · EAD" dispensa CURSO/SÉRIE/MODALIDADE. Rótulos explícitos ficam só no Resumo, em formato de summary list.
3. **Sem caixa alta em rótulos e status.** Usar _sentence case_, com peso e cor secundária para diferenciar (GOV.UK, Atlassian).
4. **Uma família de texto, mono só para dado técnico.** Títulos, datas e KPIs em Inter com `tabular-nums`. JetBrains Mono apenas para RA, protocolo e IDs, em tamanho de label (Geist).
5. **Uma borda por nível, no máximo.** Agrupar por espaço, depois por fundo, e só então por borda. Proibido caixa com borda dentro de caixa com borda (Linear, Laws of UX).
6. **Vermelho é raro.** Só para SLA estourado ou erro que pede ação imediata, sempre com ícone e texto. O resto usa um ponto de status neutro ou semântico suave (Carbon).
7. **Lista para o homogêneo, card para o heterogêneo.** Processos, Aprovações e Fila AVA viram listas densas. Cards ficam para o Painel e para previews de e-mail/popup (NN/g).
8. **Dois níveis de revelação.** O item mostra aluno, curso, status, próximo passo e prazo relativo. O sheet mostra o resto. Nada além disso (NN/g).
9. **Um ponto expressivo por tela.** A ação principal (Aprovar, Liberar acesso, "Próximo passo") recebe tamanho, cor da marca e motion. Todo o resto recua (M3 Expressive, Linear).
10.   **Marca como sinal, não como pintura.** O azul fica no item ativo, no foco e no CTA primário; o amarelo, no estado "aguardando" ou em destaques pontuais. As escalas são geradas em OKLCH com lightness uniforme, e os neutros puxados para o matiz 264 (Stripe, Linear).

---

## Páginas recomendadas para print

1. **Linear, "A calmer interface…"**: https://linear.app/now/behind-the-latest-design-refresh. Capturar as imagens de antes/depois da sidebar e dos divisores nas seções "Don't compete for attention you haven't earned" e "Structure should be felt not seen".
2. **GOV.UK, Summary list**: https://design-system.service.gov.uk/components/summary-list/. Capturar o exemplo padrão (chave/valor/"Change") e o exemplo de _summary card_, que serão o modelo da aba Resumo.
3. **GOV.UK, Task list**: https://design-system.service.gov.uk/components/task-list/. Capturar o exemplo principal, com "Completed" em texto simples e tags só nos pendentes, que serão o modelo do stepper e das Disciplinas.
4. **IBM Carbon, Status indicator**: https://carbondesignsystem.com/patterns/status-indicator-pattern/. Capturar as tabelas visuais de _icon indicators_ e _shape indicators_, com cor, forma e rótulo.
5. **Atlassian, Lozenge**: https://atlassian.design/components/lozenge/usage. Capturar os exemplos de aparência e o quadro do-and-don't de conteúdo (sentence case e comprimento).
6. **Vercel Geist, Typography**: https://vercel.com/geist/typography. Capturar a tabela de Label e Copy com as variantes mono e a nota sobre tabular nums, que serão a referência da escala tipográfica.
