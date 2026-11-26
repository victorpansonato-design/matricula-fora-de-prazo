# 02 — Movimento e interação: referências para o "próximo nível"

> Escopo: sistema interno de matrícula/rematrícula fora de prazo (UniAnchieta). Stack: React 19, Tailwind v4, shadcn/ui (Radix), `motion/react` v12, Sonner, react-router 7. Já existe: fade/slide de rota, stagger de lista, sublinhado de aba com `layoutId`, anel pulsante na etapa atual do stepper, `AnimatePresence` entre loading/vazio/erro, sheet deslizando e `<MotionConfig reducedMotion="user">`.
>
> Critério: todo movimento precisa ter uma **função**: orientar (de onde veio, para onde foi), dar **feedback** (a ação foi recebida) ou explicar uma **mudança de estado**. O que não cumpre nenhuma dessas funções fica sem animação.
>
> Todas as páginas foram abertas em 2026-11-26. Quando uma página não pôde ser lida (por exemplo, quando ela é montada só por JavaScript), isso está indicado.

---

## Referências

### 1. Material Design 3: movimento com springs (incl. Expressive, 2025)

- **URLs:**
   - Tokens (fonte legível): https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md (verificado em 2026-11-26)
   - Pesquisa do M3 Expressive: https://design.google/library/expressive-material-design-google-research (verificado em 2026-11-26)
   - https://m3.material.io/styles/motion/overview/how-it-works e https://m3.material.io/blog/m3-expressive-motion-theming: **não verificado** (o site carrega o conteúdo só via JS e o fetch retornou apenas o título)
- **O que observar:** a separação entre springs **espaciais** (posição e tamanho, com damping ratio 0.9 e um leve overshoot) e springs de **efeito** (cor e opacidade, com ratio 1 e sem overshoot), cada uma em três velocidades: _fast_ (1400 / 3800), _default_ (700 / 1600) e _slow_ (300 / 800). Os tokens de easing _emphasized decelerate/accelerate_ também valem a leitura. A pesquisa relata que os elementos-chave da interface foram encontrados até 4× mais rápido com o design expressivo, e que tirar estruturas familiares (como listas e rótulos) piorou a usabilidade.
- **Princípio:** a velocidade da spring é escolhida pelo **tamanho da área que se move**: componente pequeno usa _fast_, uma parte da tela usa _default_ e a tela inteira usa _slow_. Cor e opacidade nunca devem "quicar".
- **Aplicação:** usar o check e o anel do stepper com spring _fast spatial_, o sheet de detalhe com _default spatial_ e as mudanças de cor de `status-badge` com _effects_ (sem overshoot). A tabela de tokens no fim deste documento parte desses valores.

### 2. IBM Carbon: movimento produtivo vs. expressivo

- **URL:** https://carbondesignsystem.com/elements/motion/overview/ (verificado em 2026-11-26)
- **O que observar:** a escala de durações `fast-01` 70ms → `slow-02` 700ms, com um uso indicado para cada passo (por exemplo, 110ms para fades e 240ms para toasts e expansões), e as curvas separadas por entrada, saída e padrão em duas versões: _productive_ e _expressive_.
- **Princípio:** o movimento **produtivo** é a regra em telas de trabalho (tabelas, dropdowns, botões). O **expressivo** fica reservado para momentos raros e importantes. É o modelo que melhor se encaixa num sistema administrativo.
- **Aplicação:** usar movimento produtivo em toda a fila de aprovações e na lista de processos. O expressivo fica com um único momento, a conclusão do fluxo ("acesso liberado"), e talvez com a criação de um processo novo.

### 3. Microsoft Fluent 2: Motion

- **URL:** https://fluent2.microsoft.design/motion (verificado em 2026-11-26; a página não traz valores numéricos de tokens)
- **O que observar:** quatro princípios (funcional, natural, consistente e agradável) e a regra de que elementos maiores e distâncias maiores pedem durações maiores.
- **Princípio:** o movimento **funcional** guia o próximo passo, sinaliza mudanças e celebra conquistas, nessa ordem de prioridade.
- **Aplicação:** usar como critério de revisão em PR. Toda animação nova precisa dizer qual dos três papéis cumpre: guiar, sinalizar ou celebrar.

### 4. Apple Human Interface Guidelines: Motion

- **URL:** https://developer.apple.com/design/human-interface-guidelines/motion (verificado em 2026-11-26 pela versão JSON da mesma página, porque a versão HTML é renderizada via JS)
- **O que observar:** as seções "Add motion purposefully", "Avoid motion on frequent interactions" e "Let people cancel motion".
- **Princípio:** o feedback deve ser breve e preciso, nunca obrigar a pessoa a esperar uma animação terminar e nunca ser o único canal de uma informação.
- **Aplicação:** os botões "Aprovar" e "Reprovar" do board não devem ter animação bloqueante. A próxima ação fica clicável imediatamente, mesmo com a saída do card ainda em andamento.

### 5. Emil Kowalski: "You Don't Need Animations" + "Great Animations" + animations.dev

- **URLs:**
   - https://emilkowal.ski/ui/you-dont-need-animations (verificado em 2026-11-26)
   - https://emilkowal.ski/ui/great-animations (verificado em 2026-11-26)
   - https://animations.dev/ (verificado em 2026-11-26; o curso está com inscrições fechadas, com reabertura indicada para 2027)
- **O que observar:** ações frequentes e atalhos de teclado **não** devem ser animados, e hover em listas usadas o tempo todo também funciona melhor sem animação. Animações de UI ficam abaixo de 300ms, com `ease-out` como padrão. Interrupção sem "pulo" e uso de `transform`/`opacity` são pontos centrais.
- **Princípio:** **frequência define intensidade.** Quanto mais vezes por dia a pessoa vê uma animação, menor ela deve ser, e às vezes ela nem deve existir.
- **Aplicação:** a secretaria usa a fila dezenas de vezes por dia. Então nada de hover animado nas linhas de `processos-lista`, filtros aplicados sem transição de layout e atalhos de teclado (se houver) com efeito instantâneo.

### 6. Emil Kowalski: "Building a toast component" (Sonner)

- **URL:** https://emilkowal.ski/ui/building-a-toast-component (verificado em 2026-11-26)
- **O que observar:** a escolha de _transitions_ em vez de _keyframes_ (transitions podem ser redirecionadas no meio do caminho, keyframes não), o empilhamento com escala decrescente, o swipe com limiar de **velocidade** e o timer que pausa quando a aba fica oculta.
- **Princípio:** **interrompível acima de tudo.** Se o usuário dispara três ações seguidas, nada pode pular.
- **Aplicação:** o toast após "Efetivar matrícula" deve trazer a próxima ação ("Enviar para AVA") e um "Desfazer" por alguns segundos. Como o Sonner já pausa em aba oculta, o "Desfazer" não expira sem ser visto.

### 7. Rauno Freiberg: "Invisible Details of Interaction Design" + Devouring Details

- **URLs:**
   - https://rauno.me/craft/interaction-design (verificado em 2026-11-26)
   - https://devouringdetails.com/ (verificado em 2026-11-26; manual interativo pago, com 23 capítulos sobre coreografia de movimento, física e gestos)
- **O que observar:** os conceitos de interrupção, **consistência espacial** (as coisas entram e saem pelo lado de onde "moram"), a relação entre frequência e novidade, e Fitts.
- **Princípio:** um bom detalhe de interação tem um **porquê explicável**, mesmo quando ninguém o percebe conscientemente.
- **Aplicação:** o sheet do processo entra pela direita e sai pela direita. O "Próximo processo" dentro do sheet desliza horizontalmente, na mesma direção da ordem da lista, para manter o mapa mental de "fila".

### 8. Josh W. Comeau: springs e CSS transitions

- **URLs:**
   - https://www.joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/ (verificado em 2026-11-26)
   - https://www.joshwcomeau.com/animation/css-transitions/ (verificado em 2026-11-26)
- **O que observar:** os demos interativos de massa, tensão e atrito, o fato de que a maioria das springs boas **não quica**, a assimetria entre entrada e saída (`ease-out` para entrar e um `ease-in` mais curto para sair) e o uso de `will-change` com parcimônia.
- **Princípio:** usar spring para **movimento** e curva/duração para **cor e opacidade**. A saída é mais rápida que a entrada.
- **Aplicação:** o dialog de decisão (`decisao-dialog`) entra em 280ms com desaceleração e sai em 160ms com aceleração. O badge muda de cor com uma transição CSS simples, sem spring.

### 9. Motion (motion.dev): layout, layoutId, AnimatePresence, acessibilidade e performance

- **URLs:**
   - https://motion.dev/docs/react-layout-animations (verificado em 2026-11-26)
   - https://motion.dev/docs/react-animate-presence (verificado em 2026-11-26)
   - https://motion.dev/docs/react-accessibility (verificado em 2026-11-26)
   - https://motion.dev/docs/performance (verificado em 2026-11-26)
- **O que observar:**
   - `layout` anima por `transform`, e filhos com `layout` evitam distorção. Use `layout="position"` para texto.
   - `borderRadius` e `boxShadow` devem ir via `style`, e bordas finas não escalam bem.
   - O `mode="popLayout"` do `AnimatePresence` tira o item que sai do fluxo, para os vizinhos subirem na hora.
   - Com `reducedMotion="user"`, a biblioteca **desliga transform e layout, mas mantém opacidade e cor**.
   - Animar uma CSS variable não é acelerado por hardware.
- **Princípio:** só `transform` e `opacity` são seguros. Layout animado vale só para elementos isolados.
- **Aplicação:** os cards do `aprovacoes-board` ficam numa lista com `layout` + `AnimatePresence mode="popLayout"`. Para isso, as `key` precisam ser os IDs de processo, nunca o índice.

### 10. View Transitions API (MDN, Chrome for Developers, React)

- **URLs:**
   - https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API (verificado em 2026-11-26)
   - https://developer.chrome.com/docs/web-platform/view-transitions/same-document (verificado em 2026-11-26)
   - https://developer.chrome.com/blog/view-transitions-in-2025 (verificado em 2026-11-26)
   - https://react.dev/reference/react/ViewTransition (verificado em 2026-11-26)
- **O que observar:**
   - As transições na mesma página (same-document) funcionam no Chrome/Edge 111+ e no Safari 18. No Firefox chegaram na versão 144 (outubro de 2025), já como Baseline, mas os _types_ só estão no Chrome 125+, Safari 18 e Firefox 144.
   - `view-transition-name` precisa ser **único**, senão a transição é pulada.
   - A página fica congelada durante o callback, então os dados precisam ser buscados **antes**.
   - No React, `<ViewTransition>` só é ativado por `startTransition`, `useDeferredValue` ou Suspense, e o shared element é feito via `name`. Os exemplos da documentação usam builds _canary_ de 19.3, então trate como **ainda não estável** e confirme nas release notes antes de adotar.
- **Princípio:** é uma _progressive enhancement_. A atualização do DOM tem que funcionar mesmo se a animação falhar.
- **Aplicação:** transições entre rotas (painel ↔ processos ↔ fila AVA) com crossfade nativo e cabeçalho fixo nomeado (`view-transition-name: page-header`), para que ele não pisque. Dentro da rota, os shared elements continuam com `layoutId` do Motion até o `<ViewTransition>` do React ficar estável.

### 11. CSS moderno: `@starting-style` e animações por scroll

- **URLs:**
   - https://developer.mozilla.org/en-US/docs/Web/CSS/@starting-style (verificado em 2026-11-26)
   - https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll-driven_animations (verificado em 2026-11-26)
- **O que observar:**
   - `@starting-style` + `transition-behavior: allow-discrete` permitem entrada e saída de popover/dialog **sem JS**. A regra precisa vir depois do estado aberto.
   - `animation-timeline: scroll()` / `view()` com `linear`, e `@supports` como fallback.
- **Princípio:** tirar animações simples do main thread. CSS primeiro, depois WAAPI, depois JS (a mesma ordem é recomendada pelas diretrizes da Vercel, ref. 13).
- **Aplicação:** tooltips e popovers do shadcn com entrada via `@starting-style`. Uma barra fina de progresso de leitura no histórico longo do `processo-sheet` com `scroll()`, desligada em reduced motion. Nada de parallax.

### 12. `prefers-reduced-motion` (MDN) + WCAG 2.3.3

- **URLs:**
   - https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion (verificado em 2026-11-26)
   - https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html (verificado em 2026-11-26)
- **O que observar:** a orientação é **remover, reduzir ou substituir** movimento, e não necessariamente zerar tudo. A troca típica é escala ou deslocamento por fade. O 2.3.3 é nível AAA, com as técnicas C39 (CSS) e SCR40 (JS).
- **Princípio:** reduced motion não significa "sem feedback". A **mudança de estado continua visível**, mas sem deslocamento.
- **Aplicação:** cada token e cada momento abaixo tem um fallback definido. Opcionalmente, adicionar um toggle "Reduzir animações" no perfil, que mudaria o `MotionConfig` para `"always"`.

### 13. Vercel Web Interface Guidelines: seção Animations

- **URL:** https://vercel.com/design/guidelines (verificado em 2026-11-26)
- **O que observar:** um checklist enxuto que serve como regra de code review:
   - sempre ter variante para reduced motion;
   - animar só `transform` e `opacity`;
   - animação interrompível pelo usuário;
   - `transform-origin` no ponto de origem físico;
   - **nunca usar `transition: all`**;
   - não usar autoplay.
- **Princípio:** animar só para mostrar **causa e efeito** ou para um encanto deliberado.
- **Aplicação:** transformar a lista em uma regra de lint/checklist no PR template do repositório. O dropdown de ações abre com `transform-origin` no botão que o disparou (o Radix expõe `--radix-dropdown-menu-content-transform-origin`).

### 14. A List Apart: "Motion with Meaning: Semantic Animation in Interface Design" (2016)

- **URL:** https://alistapart.com/article/motion-with-meaning-semantic-animation-in-interface-design (verificado em 2026-11-26)
- **O que observar:** a ideia de que, com transições, as telas deixam de ser páginas isoladas e viram **um espaço contínuo** de componentes com identidade própria. O artigo também propõe evitar "duplicatas" do mesmo elemento sem uma ligação visível.
- **Princípio:** o mesmo objeto (o processo) deve ser reconhecível em todos os lugares em que aparece.
- **Aplicação:** o nome do aluno, o RA e o status do processo são a "identidade" do objeto. Ao abrir o sheet, eles **se movem** da linha da lista para o cabeçalho do sheet, em vez de surgirem duplicados.

### Vídeos

| Vídeo                                                         | URL                                                     | Verificação                                  | O que estudar                                                                                                                                                                  |
| ------------------------------------------------------------- | ------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Apple WWDC18: _Designing Fluid Interfaces_                    | https://developer.apple.com/videos/play/wwdc2018/803/   | verificado em 2026-11-26                     | resposta de baixa latência, redirecionamento e interrupção, consistência espacial, "comportamento em vez de animação com tempo fixo", springs descritas por damping + response |
| Apple WWDC23: _Animate with springs_                          | https://developer.apple.com/videos/play/wwdc2023/10158/ | verificado em 2026-11-26                     | springs parametrizadas por **duração perceptual + bounce**; bounce 0 como padrão e cautela acima de ~0.4                                                                       |
| Google I/O 2025: _Web animations today and tomorrow_ (Bramus) | https://www.youtube.com/watch?v=UcXWY057YuQ             | verificado em 2026-11-26 (título confirmado) | durações e easings, `@starting-style`, animação para `height: auto`, scroll-driven animations e View Transitions                                                               |

---

## Proposta de tokens de movimento

As springs estão no formato de `motion/react` (`type: "spring"`, `mass: 1`). O damping foi convertido do _damping ratio_ do M3 pela fórmula `damping = 2 · ratio · √stiffness`.

| Token            | Valor                                                                             | Uso                                                                 | Por quê                                                                 | Fallback reduced motion                |
| ---------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------- | -------------------------------------- |
| `motion.micro`   | 120ms, `cubic-bezier(0.2, 0, 0, 1)`                                               | press, toggle, cor de hover em botão                                | Carbon usa 110ms para fades; abaixo de ~100ms a mudança não é percebida | mantém (é só cor/opacidade)            |
| `motion.padrao`  | 200ms, `cubic-bezier(0.2, 0, 0, 1)` (M3 _standard_)                               | dropdown, tooltip, troca de conteúdo de aba                         | fica abaixo do teto de 300ms do Emil e responde rápido                  | só opacidade, 120ms                    |
| `motion.entrada` | 280ms, `cubic-bezier(0.05, 0.7, 0.1, 1)` (M3 _emphasized decelerate_)             | sheet, dialog, toast                                                | chega rápido e assenta suave; área maior pede mais tempo (Fluent)       | fade 150ms, sem deslocamento           |
| `motion.saida`   | 160ms, `cubic-bezier(0.3, 0, 0.8, 0.15)` (M3 _emphasized accelerate_)             | fechar sheet/dialog, item saindo                                    | a saída deve ser mais curta que a entrada (Comeau)                      | fade 100ms                             |
| `spring.rapida`  | `{ stiffness: 1400, damping: 67 }` (ratio 0.9)                                    | indicador do stepper, `layoutId` de aba, check                      | M3 _fast spatial_, para componentes pequenos                            | sem transform: troca instantânea + cor |
| `spring.padrao`  | `{ stiffness: 700, damping: 48 }` (ratio 0.9)                                     | reflow de lista (`layout`), card saindo, shared element lista→sheet | M3 _default spatial_, para uma parte da tela                            | crossfade de opacidade 150ms           |
| `spring.lenta`   | `{ stiffness: 300, damping: 31 }` (ratio 0.9)                                     | **só** o momento expressivo "acesso liberado"                       | M3 _slow spatial_; raro de propósito (Carbon _expressive_)              | ícone estático + texto                 |
| `spring.efeito`  | `{ stiffness: 1600, damping: 80 }` (ratio 1, sem overshoot)                       | opacidade e cor animadas via Motion                                 | M3 _default effects_: cor nunca quica                                   | mantém                                 |
| `stagger`        | 30ms por item, no máximo 6 itens (≤180ms no total)                                | primeira carga de listas                                            | revela a estrutura sem atrasar o trabalho                               | 0ms (tudo junto)                       |
| `delay.loading`  | mostrar skeleton só após 150ms; depois de aparecer, mantê-lo por pelo menos 300ms | estados de carregamento                                             | evita o skeleton piscar em respostas rápidas                            | igual (não é movimento)                |

Regras: animar só `transform`/`opacity`; não usar `transition: all`; não animar ações de teclado nem hover de linhas de lista; nenhuma animação bloqueia o clique seguinte.

---

## Catálogo de 12 momentos de movimento

| #   | Gatilho                                             | Animação                                                                                                                                                                                                                | Propósito                                               | Reduced motion                                                     |
| --- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------ |
| 1   | Clicar num processo na lista                        | Nome do aluno e status-badge fazem um shared element (`layoutId`) da linha para o cabeçalho do sheet (`spring.padrao`); o sheet entra pela direita (`motion.entrada`)                                                   | Orientação: é o **mesmo** processo                      | O sheet aparece com fade; nada se move entre os containers         |
| 2   | Processo avança de etapa                            | No stepper, o check se desenha (`pathLength`), o conector preenche (`scaleX`) e o anel "atual" migra por `layoutId` para a próxima etapa (`spring.rapida`); em seguida, um toast com a próxima ação ("Enviar para AVA") | Mudança de estado + próximo passo                       | A cor da etapa muda instantaneamente; o toast aparece só com fade  |
| 3   | Aprovar/reprovar no board                           | O card sai com `AnimatePresence mode="popLayout"` (opacidade + `y: -8` em `motion.saida`) e os vizinhos sobem com `layout` (`spring.padrao`)                                                                            | Feedback: o item saiu da minha fila                     | O card desaparece com fade e os vizinhos reposicionam sem animação |
| 4   | Contador do menu/aba muda (ex.: aprovações 12→11)   | O dígito rola verticalmente (o antigo sai para cima, o novo entra por baixo, 200ms)                                                                                                                                     | Liga a ação local ao total global                       | O número é trocado direto, com um breve destaque de cor            |
| 5   | Trocar aba ou filtro de etapa                       | O sublinhado desliza via `layoutId` (`spring.rapida`) e a lista faz crossfade (120ms), sem stagger                                                                                                                      | Orientação de contexto                                  | O sublinhado salta para a nova aba; a lista é trocada direto       |
| 6   | Ação concluída com "Desfazer"                       | Toast do Sonner entra de baixo (transition interrompível); o "Desfazer" devolve o card à posição original com `layout`                                                                                                  | Feedback + reversibilidade                              | Toast só com opacidade; o card reaparece com fade                  |
| 7   | Erro de validação no "Novo processo"                | A mensagem expande abaixo do campo (`height: auto` via Motion, 200ms) e o foco vai para o primeiro campo inválido                                                                                                       | Explicar o que corrigir                                 | A mensagem aparece sem expandir; o foco continua indo para o campo |
| 8   | Carregamento → vazio/erro/conteúdo                  | `AnimatePresence mode="wait"` com crossfade de 150ms; skeleton só após `delay.loading`                                                                                                                                  | Continuidade sem piscar                                 | Igual (é só opacidade)                                             |
| 9   | Navegar entre rotas (Painel ↔ Processos ↔ Fila AVA) | View Transition same-document com crossfade de 200ms e o `page-header` nomeado para não piscar; navegadores sem suporte usam o fade atual                                                                               | Orientação de lugar                                     | Troca instantânea                                                  |
| 10  | Marcar disciplina no checklist                      | O check faz um "pop" de escala de 0.8 para 1 (`spring.rapida`) e a barra `Progress` avança via `scaleX` com origem à esquerda                                                                                           | Feedback + progresso acumulado                          | O check aparece e a barra pula para o novo valor                   |
| 11  | Nova notificação chega                              | O item entra no topo da lista com `layout` e fica com fundo destacado que esmaece em 1,2s; o badge do sino dá um único pulso de escala                                                                                  | Chamar atenção sem interromper                          | Só o fundo destacado (cor), sem pulso                              |
| 12  | Processo chega a "Acesso liberado"                  | Único momento **expressivo**: o ícone de conclusão cresce com `spring.lenta` (bounce leve) e o anel se completa uma vez; sem loop e sem confete                                                                         | Celebrar o fim do fluxo (Fluent: "celebrar conquistas") | Ícone estático + texto "Acesso liberado" em destaque               |

**Não animar (de propósito):** hover nas linhas da lista, abertura de menus por atalho de teclado, ordenação de colunas e o anel pulsante em loop infinito. Este último deve pulsar no máximo 2 ou 3 vezes e depois ficar estático, para não competir com o conteúdo.

---

## Páginas/vídeos recomendados para print ou estudo

1. https://rauno.me/craft/interaction-design: o essay inteiro funciona como o "porquê" do catálogo acima.
2. https://emilkowal.ski/ui/great-animations: easing, interrupção e performance com demos.
3. https://motion.dev/docs/react-layout-animations: a base técnica dos momentos 1, 3 e 5.
4. https://developer.chrome.com/docs/web-platform/view-transitions/same-document: suporte, nomes únicos e _types_ para o momento 9.
5. https://carbondesignsystem.com/elements/motion/overview/: a tabela de durações e a divisão entre produtivo e expressivo (bom para print).
6. https://developer.apple.com/videos/play/wwdc2018/803/: _Designing Fluid Interfaces_, para estudo em equipe.
