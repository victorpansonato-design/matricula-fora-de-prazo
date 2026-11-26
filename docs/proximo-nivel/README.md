# Próximo nível — briefing de UI/UX

Pacote de contexto para um agente de código autônomo levar o sistema de Matrícula Fora de Prazo ao próximo nível de interface e experiência, criando a linguagem que os próximos sistemas do Grupo Anchieta vão seguir.

## Ordem de leitura

| #   | Arquivo                                                                                                          | Para quê                                                                                                      |
| --- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 0   | [00-PROMPT-ASTRA.md](./00-PROMPT-ASTRA.md)                                                                       | **O prompt.** Cole no agente                                                                                  |
| 1   | [01-raio-x-do-sistema.md](./01-raio-x-do-sistema.md)                                                             | Stack, arquitetura, perfis, rotas, tokens atuais, contratos intocáveis                                        |
| 2   | [02-diagnostico-visual.md](./02-diagnostico-visual.md)                                                           | O que está poluído, com evidência e medidas de partida                                                        |
| 3   | [03-ambicao-e-ideias.md](./03-ambicao-e-ideias.md)                                                               | A meta, a essência que fica e 12 ideias para avaliar                                                          |
| 4   | [referencias/01-ui-produto-e-densidade.md](./referencias/01-ui-produto-e-densidade.md)                           | Linear, Geist, GOV.UK, Carbon, Atlassian, NN/g, Laws of UX, tendências 2025–26 + 10 regras de desdensificação |
| 5   | [referencias/02-movimento-e-interacao.md](./referencias/02-movimento-e-interacao.md)                             | M3, Carbon, Fluent, Apple, Emil Kowalski, Rauno, Motion, View Transitions + tokens de movimento + 12 momentos |
| 6   | [referencias/03-email-acessibilidade-dados-e-skills.md](./referencias/03-email-acessibilidade-dados-e-skills.md) | E-mail transacional, WCAG 2.2, dataviz operacional, skills de agente + checklists                             |
| 7   | [assets/README.md](./assets/README.md)                                                                           | Prints do dono, do sistema, das referências e a logo real                                                     |
| —   | `../../.agents/skills/`                                                                                          | Skills do projeto: `anchieta-ui-next` e `unianchieta-email-transacional`                                      |

Todas as referências foram abertas e verificadas em 26/11/2026. As que falharam estão marcadas nos próprios arquivos.

## Antes de colar o prompt

1. **Faça um commit do estado atual.** O working tree tem ~25 arquivos alterados por rodadas anteriores de UX, ainda sem commit, além desta pasta e de `.agents/`. O prompt manda o agente parar se encontrar mudanças não commitadas, para não perder nada.
   ```bash
   git add -A && git commit -m "chore: base para a rodada próximo nível (UX + briefing)"
   ```
2. **Rode o agente em um worktree próprio** (no Orca: **+** ao lado do repositório → worktree a partir desse commit). Assim ele não disputa arquivos com outra sessão.
3. Instale as dependências no worktree (`npm install`) e confira se `npm run dev` sobe.
4. Cole o conteúdo entre **INÍCIO DO PROMPT** e **FIM DO PROMPT** de `00-PROMPT-ASTRA.md`.

## O que o agente deve devolver

`04-direcao.md`, `05-sistema-de-design.md`, `06-relatorio-final.md`, prints em `assets/prints-depois/`, a rota `/laboratorio`, `AGENTS.md` na raiz e as skills atualizadas, tudo na branch `ux/proximo-nivel`.
