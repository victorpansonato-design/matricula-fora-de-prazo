# 01 — Raio-x do sistema

Levantado em 26/11/2026 sobre o commit `f8b6aa8`, com mudanças ainda não commitadas de duas sessões anteriores de UX (ver "Estado do Git"). Confirme tudo no código antes de agir: este arquivo é um mapa, não a fonte da verdade.

## O que o sistema faz

Controle interno das **matrículas e rematrículas fora de prazo** do Grupo Anchieta (UniAnchieta). Um processo nasce num sistema de origem e percorre:

```
Sistema de origem ──"Sim, iniciar processo"──► AGUARDANDO_ASSINATURA  (aluno assina a declaração de ciência)
      ▼
AGUARDANDO_COORDENACAO ──► e-mail urgente com Aprovar / Negar (SLA 24 h)
      │ aprovar                                  │ negar (motivo ≥ 10 caracteres)
      ▼                                          ▼
AGUARDANDO_EFETIVACAO (responsável efetiva)    NEGADO
      ▼
AGUARDANDO_AVA (Ingrid Macan integra disciplina por disciplina)
      ▼
CONCLUIDO ──► e-mail + push "Acesso às disciplinas liberado"
CANCELADO: a qualquer momento, com motivo.
```

SLA por etapa: assinatura 48 h, coordenação 24 h, efetivação 24 h, AVA 24 h. Regra de negócio completa em `docs/ESPECIFICACAO-TI.md`. **Máquina de estados pura** em `src/features/processos/lib/transicoes.ts`, coberta por `tests/unit/features/processos/transicoes.test.ts`. Não altere o comportamento dela.

## Stack

| Área        | Tecnologia                                                                                                                                          |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Build       | Vite 8, base `/matricula-fora-de-prazo/`, dev em `http://localhost:5173/matricula-fora-de-prazo/`                                                   |
| UI          | React 19, TypeScript 6                                                                                                                              |
| Estilo      | Tailwind CSS v4 (tokens em `src/index.css`, `@theme inline`), `tw-animate-css`                                                                      |
| Componentes | shadcn/ui versionado em `src/components/ui/` (44 arquivos, ~4,5 mil linhas) sobre Radix                                                             |
| Movimento   | Motion (`motion/react` v12). `<MotionConfig reducedMotion="user">` em `src/main.tsx`                                                                |
| Dados       | TanStack Query 5 + Zod 4 (schemas = contrato) + Axios. Hoje a persistência é **local** (`src/services/local-db/local-db.ts`), com latência simulada |
| Estado      | Zustand (perfil ativo, tema, notificações)                                                                                                          |
| Formulários | React Hook Form + zodResolver                                                                                                                       |
| Outros      | Sonner (toasts), cmdk (busca), react-day-picker, react-virtuoso, date-fns, lucide-react                                                             |
| Qualidade   | ESLint 10 com `eslint-plugin-boundaries` (camadas app → feature → shared), Prettier, Vitest + Testing Library                                       |

Comandos: `npm run dev`, `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.

## Arquitetura (Bulletproof React)

```
src/
  routes/        app.routes.tsx (rotas + Guard por perfil), private-route.tsx
  layout/        main-layout.tsx (shell: sidebar + canvas flutuante), app-sidebar.tsx, nav-title.tsx, system-logo.tsx
  pages/protected/  uma página fina por rota, compõe features
  features/      (~15 mil linhas)
    processos/     ~5.000 linhas: lista, sheet de detalhe, stepper, próxima ação, aprovações, fila AVA, declarações, notificações, busca
    comunicacoes/  ~2.600: catálogo e previews de e-mail (Outlook) e push (app), landing da decisão por e-mail
    origens/       ~2.100: simulação dos sistemas de origem (Sistema de Matrículas e Central acadêmica) com o aviso de fora de prazo
    popups/        ~1.900: construtor e palco dos popups do Portal do Aluno
    vinculos/      ~1.600: execuções de limpeza/encerramento de vínculo, funil de respostas
    prazos/        ~1.500: calendário de entradas, linha do tempo de marcos
    painel/        ~540: visão da entrada, KPIs, barras por etapa, SLA
  components/ui/ shadcn + componentes próprios (page-header, section-heading, empty-state, async-state, callout, badge…)
  config/        perfis.ts (perfis, personas, permissões), navigation.ts (menu por perfil), env.ts
  stores/        perfil.store.ts (perfil ativo em localStorage "mfp-perfil"), theme.store.ts ("app-theme")
  services/      api.ts, auth.service.ts (sessão simulada), local-db/
```

Regra de camadas validada pelo lint: `app → feature → shared`. Features não importam umas das outras fora do `index.ts` público.

## Perfis e telas

O seletor **Acessar como**, no menu do usuário no rodapé da sidebar, troca o perfil. Para trocar via código, use `localStorage['mfp-perfil'] = {"state":{"perfil":"COORDENACAO"},"version":0}`.

| Perfil              | Persona                   | Home            | Vê                                                               |
| ------------------- | ------------------------- | --------------- | ---------------------------------------------------------------- |
| ADMIN (CX · Gestão) | Victor Pansonato          | /painel         | tudo                                                             |
| CAPTACAO            | Juliana Ferreira          | /painel         | calouros                                                         |
| ANALISES            | Patrícia Lopes            | /painel         | retorno, portador de diploma, transferências                     |
| SECRETARIA          | Renata Campos             | /painel         | declarações, rematrículas, vínculos, calendário                  |
| COORDENACAO         | Prof. Me. Marcelo Antunes | /aprovacoes     | só os cursos dele; decide pelo **celular/e-mail** com frequência |
| AVA                 | Ingrid Macan              | /integracao-ava | fila de integração manual                                        |
| SUPORTE             | atendimento               | /processos      | só consulta                                                      |

| Rota                               | Tela                                                                                                                        | Print atual                                                           |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `/painel`                          | entrada vigente, 5 KPIs, barras por etapa, tempo médio por etapa, "Precisa de atenção", por tipo, atividade                 | `assets/prints-sistema/desktop-01-painel.png`, `mobile-01-painel.png` |
| `/processos` (`?id=` abre o sheet) | lista com abas por etapa e filtros; sheet com stepper, próximo passo e abas Resumo/Declaração/Histórico/E-mails/Disciplinas | `desktop-02…`, `desktop-03…`, `mobile-02…`, `mobile-03…`              |
| `/aprovacoes`                      | cards Aprovar/Negar + decididos recentemente                                                                                | `desktop-04…`, `mobile-04…`                                           |
| `/integracao-ava`                  | fila + checklist de disciplinas + aceite                                                                                    | `desktop-05…`, `mobile-05…`                                           |
| `/documentos`                      | conferência das declarações                                                                                                 | `desktop-06…`                                                         |
| `/calendario`                      | entradas e marcos                                                                                                           | `desktop-07…`                                                         |
| `/comunicacoes`                    | catálogo de 16 e-mails e push com prévia Outlook/app                                                                        | `desktop-08…`                                                         |
| `/popups`                          | construtor dos popups do portal                                                                                             | `desktop-09…`                                                         |
| `/sistemas-origem`                 | simulação dos sistemas de origem                                                                                            | `desktop-10…`                                                         |
| `/vinculos`                        | execuções de limpeza/encerramento                                                                                           | `desktop-11…`                                                         |

## Identidade visual atual (tokens em `src/index.css`)

- **Marca:** azul `--brand-blue: oklch(39.341% 0.16812 263.91)` (≈ #1f3f99), amarelo `--brand-yellow: oklch(82% 0.165 86)`. Neutros tintados no matiz 264. Tema claro e escuro.
- **Superfícies:** `shell` (moldura, sidebar) + `canvas` (janela flutuante do conteúdo) + `card` + `surface`.
- **Tipografia:** Inter (texto) e **JetBrains Mono como fonte de display** (títulos H1/H2, KPIs, datas, RAs). O mono nos títulos é a assinatura atual, mas também a principal fonte de ruído visual.
- **Assinatura Anchieta:** filete amarelo de 48 px sob o título da página (`PageHeader`) e barra amarela à esquerda do item ativo da sidebar.
- **Sombras:** tintadas de azul, sutis. Raio padrão 0,5 rem.
- **Logo:** `src/layout/system-logo.tsx` usa `icone_header.png`. O e-mail **recria** a marca "UNIAnchieta" como texto SVG (`UniAnchietaWordmark` em `src/features/comunicacoes/components/email-banner.tsx`), que não é a logo real. A logo real está em `assets/marca/`.

Onde a marca aparece recriada ou como imagem (revisar todos): `email-banner.tsx`, `email-preview.tsx`, `decisao-landing.tsx`, `popup-stage.tsx`, `captacao-matricula.tsx`, `central-academica.tsx`, `layout/system-logo.tsx`.

## Contratos que não podem quebrar

1. **Schemas Zod** em `src/features/*/types/*.schema.ts`: são o contrato com o backend futuro. O front faz `parse` de toda resposta.
2. **Serviços** `src/features/*/api/*.service.ts`: cada método tem o comentário `Endpoint:` com a rota esperada. Mantenha assinaturas e comentários.
3. **Máquina de estados** `processos/lib/transicoes.ts` e seus testes.
4. **Permissões e recorte por perfil**: `config/perfis.ts`, `config/navigation.ts`, `processos/hooks/use-processos-visiveis.ts`.
5. **URL state**: `?id=` abre o processo; os filtros da lista vivem na URL (`use-processo-filtros.ts`).
6. **Textos legais**: a declaração de ciência (`processos/components/declaracao-documento.tsx` e os templates de comunicação) tem valor jurídico. Mude a apresentação, nunca o conteúdo.
7. **Limitações do motor de e-mail:** markdown limitado (ver `comunicacoes/lib/render.ts` e `rich-text.tsx`).

## O que já foi feito em rodadas anteriores (não desfazer)

- `AsyncState` ganhou erro padrão com "Tentar novamente" (`onRetry`), usado nas filas.
- `SlaTag` mostra ícone de alerta além da cor quando o SLA vence; texto para leitor de tela.
- Stepper com texto para leitor de tela e `aria-current="step"`; pulso desliga com movimento reduzido.
- Lista de processos com nome como botão (teclado), layout próprio no celular e filtros recolhíveis.
- Fila AVA rola até o detalhe no celular; correção de transbordo horizontal.
- Notificações com popover que cabe em 360 px e contagem no rótulo.
- Auditoria de acessibilidade com 15 achados. Os pendentes estão em `02-diagnostico-visual.md`.

## Estado do Git

Branch `main`, um único commit (`f8b6aa8`) e ~25 arquivos alterados **sem commit**, vindos de duas sessões anteriores. Antes de começar, rode `git status` e `git diff --stat`. Trate essas mudanças como trabalho do usuário: nunca descarte nem sobrescreva sem ler.
