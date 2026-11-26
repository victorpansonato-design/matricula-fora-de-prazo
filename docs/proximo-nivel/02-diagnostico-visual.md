# 02 — Diagnóstico visual (olhar humano + evidência)

> "Me agrada, mas as informações estão muito abarrotadas e deixam um ar de poluído." — dono do produto, 26/11/2026

O sistema é funcional, coerente e acessível na maior parte. O problema não é falta de qualidade: é **excesso de sinal com o mesmo peso**. Quase tudo grita no mesmo volume (caixa alta, mono, borda, cor), então nada se destaca.

## Os três prints do dono do produto

### 1. Aprovações (coordenação), `assets/prints-usuario/01-aprovacoes-cards-poluidos.png`

O coordenador abre esta tela para decidir rápido, muitas vezes no celular.

| Ruído                                  | Evidência                                                                       | Efeito                                           |
| -------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------ |
| Repetição idêntica em todo card        | "MATRÍCULA FORA DE PRAZO" em mono azul; "2026/4 · 05/12/2026" igual nos 4 cards | 2 das 9 linhas de cada card não diferenciam nada |
| 5 micro-rótulos em CAIXA ALTA por card | CURSO, SÉRIE · MODALIDADE, TIPO, ENTRADA · PRAZO FINAL, RESPONSÁVEL             | ritmo de formulário, leitura em zigue-zague      |
| Alarme em tudo                         | 3 de 4 cards com borda vermelha + "SLA vencido"                                 | fadiga de alarme: o vermelho perde o significado |
| Duas famílias disputando               | mono (RA, título, datas, SLA) e Inter misturados na mesma linha                 | textura irregular                                |
| Ações com o mesmo peso                 | link "Declaração assinada em…" + botão largo "Ver processo" (ou Aprovar/Negar)  | não fica claro qual é a ação principal           |
| Caixa dentro de caixa                  | card com borda > divisor > botão com borda                                      | peso visual sem informação                       |

**O que o coordenador realmente precisa:** quem (nome + RA discreto), o quê (curso · série · tipo numa linha), há quanto tempo espera, a declaração assinada (1 toque) e **Aprovar / Negar**. O resto é progressive disclosure.

### 2. Detalhe do processo (sheet), `assets/prints-usuario/02-detalhe-processo-sheet.png`

| Ruído                              | Evidência                                                                                              |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Cabeçalho com 4 camadas            | protocolo + badge + tipo / NOME / RA + curso / série · modalidade · campus · entrada                   |
| Stepper com legenda dupla          | 5 rótulos + 5 dicas em mono ("Aprova por e-mail", "Responsável efetiva"…) repetidas em todo processo   |
| Próximo passo bom, mas denso       | "Enviada por e-mail e push há 3 dias · 1 lembrete(s)" + linha de SLA em mono vermelho + 2 botões       |
| Grade "Resumo" de 9 campos         | rótulos em CAIXA ALTA, valores alternando Inter e mono, e-mail truncado ("coord.educacaofisica@anch…") |
| Contatos em mais 2 cards com borda | e uma nota de rodapé explicativa que se repete em todo processo                                        |
| Abas + "…"                         | 5 abas, das quais Histórico e E-mails contam a mesma história (o que aconteceu)                        |

**Oportunidade:** o sheet pode virar o "passaporte do processo": identidade compacta, **uma** linha do tempo viva (stepper + histórico + e-mails fundidos) e a próxima ação ancorada. Os dados de referência ficam numa summary list sóbria.

### 3. E-mail ao aluno, `assets/prints-usuario/03-email-declaracao.png`

- O banner **recria** a marca como texto SVG (`UniAnchietaWordmark`). Use a **logo real** (`assets/marca/unianchieta-logo-transparente.png`; prévia em `preview-sobre-azul.png`: o contorno branco garante contraste no azul).
- A declaração jurídica vem como bloco **justificado**, longo, antes do botão de assinar. Texto justificado em e-mail cria "rios" e piora a leitura. A ação ("Assinar declaração") deve vir antes, com resumo de 1–2 linhas. A íntegra fica abaixo ou na página de assinatura, **sem alterar o texto legal**.
- O balão "Grupo Anchieta: tradição e inovação!" compete com a logo no mesmo banner de 105 px.

## Padrões de ruído no sistema inteiro (prints em `assets/prints-sistema/`)

1. **Mono como display.** JetBrains Mono em H1/H2, KPIs, datas, horas e RAs. Bonito isolado, cansativo em volume.
2. **Rótulos em CAIXA ALTA com tracking** em quase todo bloco (eyebrows, dt, seções da sidebar, catálogo de e-mails).
3. **Borda como única ferramenta de agrupamento.** Cards com borda contendo blocos com borda contendo chips com borda.
4. **Tudo é card.** Itens homogêneos (processos, pedidos, fila) viram cards, quando listas seriam mais calmas e escaneáveis.
5. **Status com 3 sinais ao mesmo tempo** (cor de fundo + ponto + texto + às vezes borda).
6. **Painel genérico.** O painel mostra o que existe, não o que **eu** preciso fazer agora. Cinco KPIs com ícones coloridos competem com "Precisa de atenção", que é o que importa.
7. **Descrições longas sob cada título** de página e seção, que repetem o que a tela já mostra.
8. **Movimento disperso:** stagger em listas, pulso infinito no stepper, fade em toda rota. Nada é ruim isoladamente; falta uma linguagem.

## Pendências de acessibilidade e estado (auditoria de 25/11/2026)

Abertas (confirme no código; algumas podem ter sido resolvidas por outra sessão):

- `processo-sheet.tsx`: as 5 abas quebram em grade de 2 colunas a 390 px. Sem `SheetTitle` enquanto carrega.
- `novo-processo-sheet.tsx`: `Field` sem `htmlFor`/`id`; erros sem `aria-describedby`; botão desabilitado sem explicar por quê quando não há entrada vigente.
- `decisao-dialog.tsx`: textarea do motivo sem `aria-invalid`/`aria-describedby`.
- `declaracoes-board.tsx`: clique duplo por linha durante mutação; abas sem estado selecionado exposto.
- `main-layout.tsx`: `scrollTo({behavior:"smooth"})` ignora `prefers-reduced-motion`.
- `email-preview.tsx`: "Aprovar" mostra a tela de sucesso antes de a ação terminar.
- Nenhum `aria-live` para resultados assíncronos, além dos toasts.
- Stepper em resolução estreita: rótulos truncados ("Declara…", "Coorde…").

## Medidas de partida (para comparar no fim)

Medidas feitas à mão sobre os prints. Recalcule com o mesmo método depois da mudança.

| Tela                        | Medida antes                                                                                                                                 |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Card de aprovação (desktop) | 9 linhas de texto antes das ações; 5 rótulos em caixa alta; 2 famílias tipográficas; 3 níveis de borda                                       |
| Sheet do processo           | 9 campos rotulados no Resumo + 10 legendas no stepper acima da dobra (805×917); 5 blocos com borda (próximo passo, abas, resumo, 2 contatos) |
| E-mail de declaração        | ação "Assinar" só aparece depois de ~12 linhas de texto legal justificado                                                                    |
| Painel (1440×900)           | 5 KPIs + 2 banners de entrada antes do primeiro item acionável                                                                               |
