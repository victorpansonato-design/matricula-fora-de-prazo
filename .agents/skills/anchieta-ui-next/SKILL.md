---
name: anchieta-ui-next
description: Linguagem visual e de interação da próxima geração dos sistemas internos do Grupo Anchieta (UniAnchieta), começando pelo sistema de Matrícula Fora de Prazo. Use ao criar ou alterar qualquer tela, componente, token, status, animação ou estado (vazio, carregando, erro) neste repositório. Não use para e-mails transacionais (veja unianchieta-email-transacional).
license: Proprietary
metadata:
   owner: unianchieta-cx
   version: "1.0"
---

# Anchieta UI — próxima geração

Briefing completo: `docs/proximo-nivel/README.md`. Esta skill resume as regras que valem em toda edição.

## Direção adotada · Expediente

Use a fila para comparar pessoas e a mesa para decidir uma solicitação por vez. No painel, posicione o primeiro processo do perfil antes dos indicadores. No passaporte, separe a identidade, os dados acadêmicos e a atividade. Preserve a origem do foco e os filtros ao fechar.

A fonte dos tokens é `public/anchieta-tokens.css`, importada por `src/index.css`. Use o tema semântico nos componentes e `src/lib/motion.ts` para transições novas. Consulte o Laboratório como ADMIN, em `/laboratorio`. A opção de exportação entrega o mesmo CSS consumido pela aplicação. Consulte exemplos e critérios em `docs/proximo-nivel/05-sistema-de-design.md`.

## Princípios

1. **Calma antes de densidade.** Cada tela responde em 3 s: onde estou, o que é meu, o que faço agora.
2. **Um ponto expressivo por tela.** A ação principal recebe cor de marca, tamanho e movimento. Todo o resto recua.
3. **Marca como sinal, não pintura.** Azul no ativo, no foco e no CTA primário. Amarelo como assinatura (filete) e para "aguardando". Vermelho só para atraso ou erro que pede ação.
4. **Movimento com função:** orientar, confirmar ou explicar uma mudança de estado. Nunca decorar.

## 10 regras de desdensificação

1. Dado igual em todos os itens sobe para o cabeçalho do grupo/página. Nunca se repete por item.
2. Rótulo só quando o valor não se explica. "Administração · 3º sem · EAD" dispensa CURSO/SÉRIE/MODALIDADE.
3. Sem CAIXA ALTA em rótulos e status. Sentence case; diferencie por peso e cor secundária.
4. Uma família de texto. Mono só para RA, protocolo e IDs, em tamanho de label. Números com `tabular-nums`.
5. Uma borda por nível, no máximo. Agrupe por espaço → fundo → borda, nessa ordem.
6. Vermelho é raro e sempre acompanhado de ícone + texto.
7. Lista para itens homogêneos (processos, pedidos, fila). Card para heterogêneos (painel, prévias).
8. Dois níveis de revelação: item (aluno, curso, status, próxima ação, prazo relativo) → detalhe (o resto).
9. Descrição sob título só se acrescentar algo que a tela não mostra.
10.   Status = ponto + ícone + texto curto de posse ("Com a coordenação · decidir").

## Movimento

Tokens e catálogo de 12 momentos: `docs/proximo-nivel/referencias/02-movimento-e-interacao.md`. Centralize os valores num único módulo (ex.: `src/lib/motion.ts`) e consuma só dali.

- Anime só `transform` e `opacity`. Nunca `transition: all`.
- Entrada ≤ 280 ms, saída mais curta que a entrada, micro ~120 ms.
- Nada em loop infinito. Pulsos param depois de 2–3 ciclos.
- Toda animação tem versão reduzida: `MotionConfig reducedMotion="user"` já existe; para CSS, use `motion-reduce:`; para `scrollTo`/`scrollIntoView`, `behavior: "auto"` quando reduzido.
- Nenhuma animação bloqueia o próximo clique ou tecla.

## Acessibilidade (WCAG 2.2 AA)

- Tudo que abre algo é `button` ou `a` de verdade. Linhas clicáveis usam botão no nome do aluno.
- Alvos ≥ 24×24 px (ações primárias no celular ≥ 44 px).
- Foco visível e não escondido pelo header fixo (2.4.11).
- Status nunca só por cor (1.4.1). Contraste de texto ≥ 4,5:1.
- Abas expõem o estado selecionado; diálogos e sheets têm título; erros ligados ao campo (`aria-invalid` + `aria-describedby`).
- Resultados assíncronos relevantes em região `role="status"`.
- Checklist completo: `docs/proximo-nivel/referencias/03-email-acessibilidade-dados-e-skills.md` (seção 2).

## Contratos intocáveis

Schemas Zod, assinaturas e comentários `Endpoint:` dos services, `processos/lib/transicoes.ts` e testes, permissões por perfil, URL state (`?id=`, filtros), textos jurídicos da declaração. Detalhes: `docs/proximo-nivel/01-raio-x-do-sistema.md`.

## Antes de dar uma tela por pronta

- [ ] 360/390 px e 1280/1440 px, tema claro e escuro, sem rolagem horizontal.
- [ ] Teclado do começo ao fim; foco visível.
- [ ] `prefers-reduced-motion` ativo: funciona sem deslocamento.
- [ ] Vazio, carregando, erro (com "Tentar novamente") e sucesso revisados.
- [ ] Print antes/depois salvo em `docs/proximo-nivel/assets/`.
- [ ] `npm run typecheck && npm run lint && npm test && npm run build`.
