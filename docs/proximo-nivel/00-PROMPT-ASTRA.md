# Prompt — Matrícula Fora de Prazo no próximo nível

Feito para um agente de código autônomo de alto nível (Astra 6.2 Ultra Code). Cole tudo entre **INÍCIO DO PROMPT** e **FIM DO PROMPT**.

Antes de colar, veja "Antes de colar" no `README.md` desta pasta (commit da base e servidor de dev).

---

## INÍCIO DO PROMPT

Você vai levar um sistema interno que já funciona bem ao **mais alto nível de UI/UX** que você é capaz de produzir. Não é um retoque: é a criação da próxima geração visual e de interação dos sistemas do Grupo Anchieta. O que você construir aqui vai ser copiado pelos próximos sistemas da instituição: tokens, componentes, animações, padrões de status, e-mails. Trabalhe como um time inteiro de produto (design de produto, design de interação, motion, engenharia de front, acessibilidade, conteúdo e QA) liderado por alguém com gosto apurado e obsessão por detalhe.

Use todo o seu potencial: pesquise, compare alternativas, prototipe, meça, critique o próprio trabalho e refaça o que não estiver excelente. Se o seu ambiente oferece subagentes ou execução paralela, use-os (veja "Como trabalhar em paralelo").

### 1. Leia antes de tocar em qualquer arquivo

Leia nesta ordem. Os arquivos foram preparados para você e contêm evidência, não opinião solta.

1. `docs/proximo-nivel/README.md`: mapa do pacote.
2. `docs/proximo-nivel/01-raio-x-do-sistema.md`: stack, arquitetura, perfis, rotas, tokens atuais e **contratos que não podem quebrar**.
3. `docs/proximo-nivel/02-diagnostico-visual.md`: o que está poluído, com evidência e medidas de partida.
4. `docs/proximo-nivel/03-ambicao-e-ideias.md`: a meta e 12 ideias para avaliar (não é checklist).
5. `docs/proximo-nivel/referencias/01-ui-produto-e-densidade.md`, `02-movimento-e-interacao.md` e `03-email-acessibilidade-dados-e-skills.md`: referências verificadas, com princípios e aplicação em cada tela, tokens de movimento propostos, catálogo de 12 momentos de movimento, checklists de e-mail e de WCAG 2.2.
6. `docs/proximo-nivel/assets/README.md` e **abra as imagens**: `prints-usuario/` (o que incomoda o dono), `prints-sistema/` (estado atual, desktop e celular), `prints-referencias/` (referências) e `marca/` (logo real da UniAnchieta).
7. As skills do projeto: `.agents/skills/anchieta-ui-next/SKILL.md` e `.agents/skills/unianchieta-email-transacional/SKILL.md`. Siga-as; atualize-as quando a sua direção evoluir as regras.
8. `docs/ESPECIFICACAO-TI.md` (regras de negócio) e o código de `src/`.

Se puder navegar na web, aprofunde a pesquisa onde a sua direção exigir: produtos, design systems, artigos e vídeos de interação. Adicione o que encontrar em `docs/proximo-nivel/referencias/04-pesquisa-astra.md`, com URL, data, o que observar e como se aplica. Só registre como verificado o que você realmente abriu. Prints novos vão para `docs/proximo-nivel/assets/prints-referencias/` com a fonte no `assets/README.md`.

### 2. O problema, em uma frase

O dono do produto gosta do sistema, mas as telas estão **abarrotadas e com ar poluído**: tudo fala no mesmo volume (caixa alta, fonte mono, bordas, vermelho, rótulos repetidos), então nada se destaca. Os três prints em `assets/prints-usuario/` são o ponto de partida: os cards de Aprovações, o sheet do processo e o e-mail ao aluno, que ainda usa uma recriação em texto da marca em vez da **logo real da UniAnchieta** (está em `assets/marca/`).

### 3. Liberdade criativa e o que preservar

**Mantenha a essência:** azul e amarelo Anchieta, neutros tintados de azul, o filete amarelo como assinatura (pode evoluir, mas deve continuar reconhecível), estrutura sidebar + área de conteúdo, tom institucional claro em português, tema claro e escuro.

**Não se restrinja no resto:** tipografia (inclusive substituir o JetBrains Mono como fonte de display), escala, densidade, paleta semântica, raios, sombras, materiais, ícones, composição de cada tela, componentes, linguagem de status, microcopy, e-mails, movimento, modos novos de uso (ex.: modo foco de decisão, paleta de comandos, laboratório de design system). O template corporativo é ponto de partida, não teto.

**Intocável** (detalhes no raio-x):

- Schemas Zod (`src/features/*/types/*.schema.ts`), assinaturas e comentários `Endpoint:` dos services.
- `src/features/processos/lib/transicoes.ts` e os testes existentes.
- Permissões e recorte por perfil (`config/perfis.ts`, `config/navigation.ts`, `use-processos-visiveis.ts`).
- URLs atuais e URL state (`?id=` abre o processo; filtros na URL). Pode **acrescentar** rotas e modos.
- Conteúdo jurídico da declaração de ciência e dos e-mails (mude a apresentação, nunca o texto legal).
- Camada de dados local identificada como simulação. Nada de dados ou "IA" fingindo ser real.

Dependências novas: permitidas quando o ganho é concreto e explicado no relatório (ex.: uma fonte variável auto-hospedada). Evite bibliotecas pesadas para resolver o que CSS, Motion ou Radix já resolvem.

### 4. Git e ambiente

1. Rode `git status`. Se houver mudanças não commitadas, **não descarte nem sobrescreva nada**. Se elas não estiverem num commit, pare e peça ao usuário para commitá-las antes de seguir.
2. Crie a branch `ux/proximo-nivel` a partir do HEAD atual (ou trabalhe no worktree que o usuário indicar).
3. Commits locais por fase são **autorizados**, com mensagens claras. Push, deploy, credenciais e serviços externos **não**.
4. Rode com `npm run dev` (base `/matricula-fora-de-prazo/`). Se a porta 5173 estiver ocupada, use outra.
5. Troque de perfil pelo menu "Acessar como" ou por `localStorage['mfp-perfil'] = '{"state":{"perfil":"COORDENACAO"},"version":0}'`; tema em `localStorage['app-theme']`.

### 5. Como trabalhar (fases com entregáveis)

Não pare para pedir aprovação entre fases. Decida com os critérios da seção 6, documente o porquê e mantenha reversível o que for experimental. Só pergunte quando a resposta mudar uma regra de negócio, um contrato ou o escopo.

**Fase 0 — Imersão.** Rode o app e percorra a jornada principal de **cada perfil** (CX, Captação, Análises, Secretaria, Coordenação, AVA, Suporte) a 390 px e a 1440 px. Escreva em `docs/proximo-nivel/04-direcao.md` um mapa _chegada → entendimento → ação → confirmação → próximo passo_ por perfil, com os pontos de atrito priorizados (P0 impede a tarefa, P1 erro/atraso/dúvida recorrente, P2 refinamento).

**Fase 1 — Direção.** Crie **três direções** visuais e de interação realmente diferentes (não variações de cor). Para cada uma: nome, ideia central, tipografia, paleta, densidade, linguagem de status, linguagem de movimento, e como ficam o card de Aprovação e o cabeçalho do sheet. Implemente as três como protótipos lado a lado numa rota interna (ex.: `/laboratorio/direcoes`, só ADMIN). Escolha uma por clareza para cada perfil, esforço da tarefa, acessibilidade, consistência, potencial de virar padrão para outros sistemas e custo técnico. Registre a decisão e o que vai aproveitar das outras em `04-direcao.md`. Seja ousado em pelo menos uma direção.

**Fase 2 — Fundação.** Implemente a direção escolhida como sistema:

- Tokens em `src/index.css`: cor (escalas OKLCH, semânticas, claro/escuro), tipografia (escala com nome e uso; mono só para RA/protocolo/IDs; `tabular-nums`), espaço, raio, elevação/materiais e **densidade** (confortável/compacta, se adotar).
- Movimento centralizado num único módulo (ex.: `src/lib/motion.ts`) a partir dos tokens propostos em `referencias/02-movimento-e-interacao.md`, sempre com versão reduzida.
- Primitivos novos ou revistos: status (ponto + ícone + texto de posse), summary list, lista densa, cabeçalho de grupo, linha do tempo, ação ancorada, estados vazio/carregando/erro/sucesso. Atualize os shadcn existentes em vez de duplicar.
- A logo real no shell e nas comunicações.

**Fase 3 — Jornadas**, nesta ordem de impacto:

1. **Coordenação / Aprovações** (decide pelo celular): rever a lista e avaliar o modo foco "mesa de decisão" (ideia 1).
2. **Detalhe do processo** (o sheet): "passaporte" com linha do tempo viva e próxima ação ancorada (ideia 4).
3. **Processos** (lista) e **busca**: continuidade lista → detalhe (ideia 5), linguagem de posse (ideia 2).
4. **Home por perfil / Painel**: o que eu preciso fazer hoje (ideia 3); visão gerencial para CX com dados acessíveis.
5. **Fila AVA** e **Declarações**: fluxo de trabalho em volume, teclado, progresso.
6. **E-mails e push**: logo real, ação antes do texto legal, regras da skill de e-mail; avaliar o "estúdio" (ideia 8). Inclua a landing da decisão por e-mail (`decisao-landing.tsx`).
7. **Calendário, Popups, Sistemas de origem, Vínculos**: aplicar a nova linguagem com o mesmo cuidado. As simulações de sistemas de terceiros (Sistema de Matrículas, Central acadêmica, Portal do Aluno) devem continuar parecendo **esses** sistemas.

Para cada tela: conclua a interação inteira (todos os estados), não só o visual de repouso.

**Fase 4 — Assinatura.** O que faz este sistema virar referência:

- **Laboratório** (`/laboratorio`, ADMIN): tokens, componentes com estados, catálogo de movimentos tocável (reproduzir normal e reduzido) e "copiar token/código". Exportar `anchieta-tokens.css` e documentar como outro sistema adota.
- Os momentos de movimento do catálogo que fizerem sentido na sua direção (continuidade espacial, saída de item com reflow, contador que rola, check que se desenha, conclusão "acesso liberado").
- Paleta de comandos com ações (ideia 6), se a sua avaliação confirmar o valor.
- Atualizar as skills em `.agents/skills/` e criar um `AGENTS.md` na raiz (comandos, arquitetura, regras, onde estão as skills e este briefing).

**Fase 5 — Prova.** Ver seção 7.

### 6. Critérios de qualidade (a régua)

Clareza e calma:

- Cada tela responde em 3 s: onde estou, o que é meu, o que faço agora. Um único ponto expressivo por tela.
- Nenhum dado idêntico repetido em itens de uma mesma lista; nenhum rótulo em CAIXA ALTA para dado autoexplicativo; no máximo um nível de borda por bloco.
- Vermelho só para atraso/erro acionável, sempre com ícone + texto.
- Card de aprovação: ≤ 5 linhas de texto antes das ações (hoje são 9), sem perder informação necessária à decisão.
- Sheet do processo: metade dos blocos com borda (hoje são 5) e mapa campo a campo comprovando que nada se perdeu.
- E-mail: ação principal visível antes do texto legal; logo real; nada justificado.
- Home/Painel: o primeiro item acionável aparece acima da dobra em 1440×900 e em 390×844.

Movimento:

- Todo movimento tem função (orientar, confirmar, explicar). Entrada ≤ 280 ms, saída mais curta, nada em loop infinito, nada bloqueia o próximo clique.
- Só `transform`/`opacity`. Com `prefers-reduced-motion`, tudo funciona sem deslocamento.
- Sem queda perceptível de fluidez: verifique no navegador (ex.: perfil de performance numa lista grande) e registre.

Acessibilidade (WCAG 2.2 AA):

- Teclado do começo ao fim em todas as jornadas, foco visível e não escondido pelo header fixo.
- Alvos ≥ 24×24 px; ações primárias no celular ≥ 44 px.
- Contraste ≥ 4,5:1 em texto, nos dois temas. Status nunca só por cor.
- Títulos em diálogos/sheets; abas com estado; erros ligados aos campos; resultados assíncronos em `role="status"`.

Robustez:

- 360, 390, 768, 1280 e 1440 px nos dois temas, sem rolagem horizontal.
- Vazio, carregando (skeleton só após ~150 ms), erro com recuperação, sucesso, desabilitado com motivo, ação repetida (sem duplo envio).
- Fontes sem salto de layout perceptível (`font-display`, pré-carregamento ou métricas de fallback).
- `npm run typecheck`, `npm run lint`, `npm test` e `npm run build` passando. Diferencie problemas pré-existentes de regressões. Acrescente testes onde criar lógica nova (ex.: módulo de movimento, formatação de status, regras de densidade).

### 7. Prova: verificação e evidência

1. Execute no navegador a jornada principal de cada perfil, do começo ao fim, a 390 px e 1440 px, nos dois temas, com e sem movimento reduzido. Inclua pelo menos um estado adverso e a recuperação.
2. Salve prints **depois** em `docs/proximo-nivel/assets/prints-depois/` com os **mesmos nomes** de `prints-sistema/` e dos três `prints-usuario/`, para comparação direta.
3. Grave ou descreva os momentos de movimento (se puder gerar GIF/vídeo curto, salve em `assets/movimento/`).
4. Recalcule as medidas de partida da tabela no fim de `02-diagnostico-visual.md` e compare.
5. Faça uma revisão crítica final como um designer exigente que vê o sistema pela primeira vez: liste o que ainda não está excelente e corrija o que couber.

### 8. Como trabalhar em paralelo (se o ambiente permitir)

Use subagentes para análises independentes com escopo claro e **sem edição concorrente do mesmo arquivo**. Sugestão: um auditor de acessibilidade, um QA visual/responsivo que percorre as rotas e devolve prints com problemas, um pesquisador de referências e um revisor de conteúdo/microcopy. Só o coordenador consolida e edita os arquivos compartilhados (tokens, `index.css`, componentes de `src/components/ui/`, layout). Componentes isolados de uma feature podem ser delegados a quem tiver o escopo exclusivo.

### 9. Entregáveis

- Branch `ux/proximo-nivel` com commits por fase.
- `docs/proximo-nivel/04-direcao.md`: jornadas, as três direções, decisão e racional.
- `docs/proximo-nivel/05-sistema-de-design.md`: tokens, tipografia, cores, densidade, movimento, componentes, padrões de status e como outro sistema adota (incluindo `anchieta-tokens.css`).
- `docs/proximo-nivel/06-relatorio-final.md`: o que mudou por tela e por quê; antes/depois (links para os prints); medidas comparadas; matriz de verificação (cenário × viewport × tema × resultado); comandos rodados e resultados; dependências adicionadas e por quê; ideias avaliadas e descartadas (com motivo); pendências e riscos; perguntas para as áreas de negócio.
- Rota `/laboratorio` e as telas transformadas.
- `AGENTS.md` na raiz e skills atualizadas em `.agents/skills/`.

Não dê o trabalho por concluído enquanto a régua da seção 6 não estiver comprovada pela evidência da seção 7. Se algo não puder ser verificado no seu ambiente, diga exatamente o quê e por quê.

## FIM DO PROMPT
