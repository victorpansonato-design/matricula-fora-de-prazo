# Relatório · Expediente

A nova interface coloca o trabalho do perfil antes das métricas. A Coordenação pode comparar a fila ou revisar cada pedido individualmente. O passaporte reúne o contexto e mantém a próxima ação ao alcance. As comunicações usam a logo oficial e antecipam o que o destinatário precisa fazer.

[Direção e imersão](04-direcao.md) · [Sistema de design](05-sistema-de-design.md) · [Pesquisa complementar](referencias/04-pesquisa-astra.md) · [Capturas antes](assets/prints-sistema/) · [Capturas depois](assets/prints-depois/) · [Movimento](assets/movimento/README.md)

## Mudanças por superfície

| Superfície | Mudança e motivo | Captura |
| --- | --- | --- |
| Painel | A primeira região mostra atrasos para CX, efetivações próprias para Captação e Análises e declarações por conferir para a Secretaria. A entrada continua na URL. Indicadores e séries acessíveis por rótulo e valor vêm depois. | [Desktop](assets/prints-depois/desktop-01-painel.png) · [Celular](assets/prints-depois/mobile-01-painel.png) |
| Processos | Uma indicação de posse e prazo por linha, com 24 processos por página. Abas e filtros seguem compartilháveis. A busca global aceita RA, nome, protocolo, destinos por perfil e troca de tema. | [Desktop](assets/prints-depois/desktop-02-processos-lista.png) · [Celular](assets/prints-depois/mobile-02-processos-lista.png) |
| Passaporte | Identidade no alto, atividade por data e ações ao alcance sem atravessar todo o histórico. A leitura direta do protocolo aplica o recorte do perfil. Escape devolve foco à origem. | [Mesmo recorte](assets/prints-depois/02-detalhe-processo-sheet.png) |
| Aprovações | Metadados comuns no grupo da entrada. O card põe aluno, curso, RA e espera perto das ações. A negativa mantém o motivo e o erro associados. O modo individual avança ao próximo pedido. | [Mesmo recorte](assets/prints-depois/01-aprovacoes-cards-poluidos.png) · [Celular](assets/prints-depois/mobile-04-aprovacoes-coordenacao.png) |
| Integração AVA | Fila e checklist distinguem seleção, progresso e registro de liberação. A confirmação só fica disponível após completar a integração. | [Desktop](assets/prints-depois/desktop-05-fila-ava.png) · [Celular](assets/prints-depois/mobile-05-fila-ava.png) |
| Declarações | Separa trabalho por conferir de arquivos concluídos e abre a íntegra em diálogo. A conferência tem confirmação, proteção contra repetição e retorno à fila. | [Desktop](assets/prints-depois/desktop-06-declaracoes.png) |
| Comunicações | Estúdio por destinatário e canal, assunto e preheader, logo oficial e CTA antes da íntegra. A decisão por e-mail mostra progresso, erro com recuperação e recibo depois do registro local. URLs legadas de modelo continuam abrindo o modelo correspondente. | [Mensagem](assets/prints-depois/03-email-declaracao.png) · [Estúdio](assets/prints-depois/desktop-08-emails-e-push.png) |
| Calendário | Datas e marcos acadêmicos são lidos em sequência. O editor mantém o fluxo local com recuperação de falha. | [Desktop](assets/prints-depois/desktop-07-calendario.png) |
| Popups | Área de configuração e prévia se reorganizam na largura disponível. Alterações locais anunciam falha e permitem nova tentativa. | [Desktop](assets/prints-depois/desktop-09-popups.png) |
| Sistemas de origem | Navegação e contêiner se adaptam ao celular. Controles mantêm escala utilizável e a apresentação de cada simulação continua identificável. | [Desktop](assets/prints-depois/desktop-10-sistemas-origem.png) |
| Vínculos | Escolha de execução acessível e indicadores agrupados. O funil apresenta as quantidades por etapa. | [Desktop](assets/prints-depois/desktop-11-vinculos.png) |
| Laboratório | Rotas ADMIN para comparar três protótipos, copiar tokens e código, baixar o CSS e ensaiar estados e movimentos. | [Guia de adoção](05-sistema-de-design.md) |

## Medidas comparadas

| Medida do diagnóstico | Base | Expediente |
| --- | --- | --- |
| Aprovação, linhas de texto antes das ações | 9 | 3 no pedido observado em desktop, 4 a 390 px |
| Aprovação, rótulos em caixa alta | 5 | 0 no mesmo pedido |
| Aprovação, famílias tipográficas | 2 | Sans no texto, mono restrita ao RA |
| Aprovação, níveis de borda | 3 | 1 nível para o grupo e divisórias entre pedidos |
| Sheet, campos rotulados e etapas | 9 campos no resumo e 10 legendas do stepper | 13 rótulos em Dados, etapa atual com cinco nomes de etapa e uma ação ancorada |
| Sheet, blocos com contorno no resumo | 5 | 0 dos cinco contornos originais. Há divisórias entre campos e o traço do histórico. |
| E-mail, posição do CTA | Após cerca de 12 linhas de texto jurídico justificado | Antes da íntegra, que agora é alinhada à esquerda |
| Painel, elementos antes da primeira pendência | 5 KPIs e 2 banners. y=2106 a 390 × 844 e y=700 a 1440 × 900. | 0 KPIs ou banners. y=336 e y=331 nas mesmas larguras. |

Os recortes de Aprovações, Passaporte e E-mail têm os mesmos nomes dos originais. A tabela combina leitura visual e medidas de DOM em Chromium, com amostras e método em [roteiros de QA](qa/).

## Mapa do passaporte

| Campo da interface anterior | Local no passaporte |
| --- | --- |
| Nome, RA, protocolo, estado e tipo | Cabeçalho, com RA copiável |
| Curso, série, modalidade, unidade, entrada e origem | Cabeçalho para curso e Dados para o conjunto completo |
| Abertura, prazo e sistema de efetivação | Dados |
| Aluno, responsável e coordenação | Contatos em Dados, com setor, e-mails e telefone quando disponíveis |
| Declaração enviada, assinatura, data, hora, IP e conferência | Declaração |
| Cada evento, ator, setor, detalhe e horário | Atividade |
| Registros de comunicação, canal, destinatário, entrega e prévia | Atividade, agrupados pelo momento do envio |
| Disciplinas, nomes, códigos, aceite e horário | Disciplinas |
| Próxima ação, prazos operacionais e mudança de etapa | Ação ancorada e fluxo de etapas. Atividade guarda o desfecho e o motivo. |

## Ideias avaliadas

- **1–6** · Mesa opcional, status por posse, trabalho do dia, passaporte, foco restaurado entre lista e detalhe e paleta de comandos. A transição entre lista e detalhe usa o contexto e a posição do foco. Identificar a mesma pessoa na origem e no destino teve prioridade sobre animar a linha até o cabeçalho.
- **7** · Densidade ajustada por superfície e viewport. Um seletor de densidade acrescentaria configuração e novos estados para validar em todos os recortes.
- **8–11** · Estúdio, Laboratório, confirmação de avanço e estados de fila com próximo passo. A contagem do fluxo permanece legível durante o reagrupamento. Foram escolhidas entradas, saídas e confirmações com função operacional.
- **12** · Linha do rio fora da implementação. A leitura por barras e valores atende ao recorte do painel atual e pode ser comparada e inspecionada por teclado. Uma visualização de fluxo exige validar perguntas gerenciais e dados de transição.

## Dependências e contratos

Nenhuma dependência de aplicação adicionada. A pilha local de fontes evita downloads e o protótipo reaproveita React, Radix, shadcn, Motion e cmdk. Playwright e axe-core foram instalados apenas no diretório temporário de QA. Os schemas e serviços, a máquina de transições e seus testes, as permissões, a íntegra jurídica e a simulação local permanecem como referência do sistema.

## Verificação em 27 de novembro de 2026

Chromium 158, simulação local em contextos isolados. A matriz principal, a sanidade, as capturas e o perfil de lista a 4× foram colhidos do build `d39f747`. A série de teclado móvel partiu de `5dbad12`. O build `5789d73` inclui os ajustes finais de movimento e contraste. Nele foram reexecutadas as provas de robustez, a auditoria do Painel e os exercícios das superfícies secundárias.

| Jornada | 390 claro | 390 escuro | 1440 claro | 1440 escuro | Resultado observado |
| --- | --- | --- | --- | --- | --- |
| CX | 2/2 | 2/2 | 2/2 | 2/2 | Abriu pendência acima da dobra e devolveu foco. |
| Captação | 2/2 | 2/2 | 2/2 | 2/2 | Efetivou processo e confirmou envio à fila AVA. |
| Análises | 2/2 | 2/2 | 2/2 | 2/2 | Efetivou processo do setor e confirmou destino. |
| Secretaria | 2/2 | 2/2 | 2/2 | 2/2 | Conferiu declaração e encontrou o registro em Arquivadas. |
| Coordenação | 2/2 | 2/2 | 2/2 | 2/2 | Corrigiu motivo inválido e registrou a negativa. |
| AVA | 2/2 | 2/2 | 2/2 | 2/2 | Marcou cinco disciplinas, confirmou 100% e liberou acesso. |
| Suporte | 2/2 | 2/2 | 2/2 | 2/2 | Recuperou busca vazia, consultou o detalhe e preservou filtro e foco. |

Cada célula inclui movimento normal e reduzido. As 56 jornadas passaram. A série adicional de 28 jornadas móveis usou Enter, Espaço e Escape nas ações verificadas. Os CTAs móveis examinados em Captação, Análises, Coordenação, AVA e Secretaria mediram 44 px. As 66 combinações complementares de 11 vistas × 360, 768 e 1280 px × 2 temas renderizaram sem exceção e sem extrapolar a largura do canvas.

Os testes adversos confirmaram recuperação de falha de leitura, protocolo inválido, bloqueio de registro duplicado, avanço da mesa de decisão, paginação com busca global na coleção e convivência entre parâmetro de modelo e protocolo. O ensaio de movimento encontrou cerca de 12 px de deslocamento na abertura de demonstração normal e 0 px em cada reprodução reduzida. Os tempos do ensaio incluem a amostragem e a orquestração do navegador. As durações configuradas estão no módulo de movimento.

[Matriz principal](qa/matriz.json) · [Base](qa/matriz-base.json) · [Teclado móvel](qa/teclado-movel.json) · [Sanidade](qa/sanidade.json) · [Robustez](qa/robustez.json) · [Medidas](qa/medidas.json)

### Acessibilidade e desempenho

Axe-core 4.14.1 examinou 28 combinações de sete vistas, dois temas e duas larguras. O resultado final registrou zero violações automáticas nas regras WCAG 2.x selecionadas. A auditoria deixou revisão manual dos sentinelas de foco do Radix, de conteúdo encoberto pelo diálogo e de glifos decorativos. Os testes de teclado exercitaram Escape e retorno ao acionador.

| Coleção de 300 processos · Chromium com CPU limitada a 4× | Base | Expediente |
| --- | --- | --- |
| Linhas montadas inicialmente | 300 | 24 |
| Tempo entre entrada do RA e resultado único | 7,19 s em uma amostra. Duas excederam 15 s. | 658–860 ms em três amostras |
| Layout shift cumulativo observado | 0,0867 na amostra concluída | 0,1095–0,1105 |
| Fonte do título | JetBrains Mono | Segoe UI local, sem download de webfont |

A paginação preservou a URL e o recarregamento. O filtro percorreu a coleção inteira e retornou à primeira página. O perfil de estresse incluiu tarefas longas na inicialização, variou com a carga do equipamento e mostra espaço para melhorar o carregamento inicial e o deslocamento de layout. Com CPU sem limitação, o filtro terminou em 41–89 ms nas três amostras do build final e a primeira lista apareceu em 793–1.393 ms.

[Axe](qa/acessibilidade.json) · [Desempenho base](qa/performance-base.json) · [Desempenho depois](qa/performance.json) · [CPU sem limitação](qa/performance-cpu-natural.json) · [Interações secundárias](qa/superficies.json)

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | Passou |
| `npx --no-install tsc -p tsconfig.app.json --noEmit` | Passou com os arquivos de aplicação |
| `npm run lint` | 0 erros, seis avisos de Fast Refresh nos primitivos existentes |
| `npm test` | 22 testes passaram em 8 arquivos |
| `npm run build` | Passou. O aviso de chunk acima de 500 kB continua. O principal tem 629,45 kB minificado e 178,94 kB gzip. |

## Revisão crítica

- A lista de Processos perdeu o stepper redundante. Ainda há cursos longos em duas ou mais linhas no celular. O aluno e o status continuam recuperáveis sem abrir o processo, e os dados completos ficam no passaporte.
- As simulações de sistemas externos preservam o vocabulário e a estrutura reconhecíveis. A legibilidade em uma única coluna foi corrigida em 360 px. O acesso de produção e o comportamento do sistema terceiro dependem do ambiente real.
- A leitura em três segundos ainda precisa de uma sessão de observação com pessoas da instituição. Os scripts verificam presença acima da dobra, resultado e estado. A verificação de leitor de tela nativo e renderização em clientes de e-mail reais também exige o ambiente institucional.

## Perguntas para as áreas

- **CX e Secretaria.** Na virada da entrada, a conferência deve começar por tudo que está pendente ou pelo recorte acadêmico selecionado?
- **Coordenação.** Qual dado complementar é determinante para decidir quando há divergência entre a declaração e a etapa informada?
- **TI e Comunicação.** Qual será a URL institucional do ativo oficial, e quais versões do Outlook e do app devem entrar na homologação dos templates?
