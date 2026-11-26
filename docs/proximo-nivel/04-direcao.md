# Direção de produto · Expediente

## Imersão em 26 de novembro de 2026

Base `b6d7551`, simulador local, Chromium, 390 × 844 e 1440 × 900. As 14 jornadas foram executadas em contextos independentes. O roteiro reproduzível está em [qa/jornadas.cjs](qa/jornadas.cjs).

| Perfil e chegada | Entendimento | Ação | Confirmação | Próximo passo | Atrito observado |
| --- | --- | --- | --- | --- | --- |
| CX · Painel | Localizar uma pendência com prazo excedido | Abrir Beatriz e conferir a etapa | O detalhe identifica o processo | Voltar à lista, com foco na origem | P1. Primeira pendência em y=2106 no celular e y=700 no desktop. O canvas do detalhe excedeu a largura em 99 px no celular. |
| Captação · Painel | Identificar um calouro sob sua responsabilidade | Registrar a efetivação | A etapa muda para integração | Acompanhar o envio à fila AVA | P1. Botão móvel de 36 px e indicadores antes do trabalho próprio. |
| Análises · Painel | Distinguir o processo próprio entre os retornos e transferências | Registrar efetivação | O AVA recebe a próxima ação | Voltar ao recorte de Análises | P1. Mesmo alvo de 36 px. O painel exige procurar entre indicadores genéricos. |
| Secretaria · Painel | Localizar declaração assinada | Conferir Felipe Cardoso Lopes | Mensagem de sucesso | Encontrar a declaração em Arquivadas | P1. A fila fica em outra rota e o botão móvel mede 36 px. |
| Coordenação · Aprovações | Reconhecer aluno, curso e tempo de espera | Negar, corrigindo primeiro um motivo inválido | Confirmação da decisão | Seguir ao próximo aluno | P1. Card inicial de nove linhas antes das ações. Botões de 36 px. |
| AVA · Integração AVA | Identificar aluno e disciplinas restantes | Marcar cinco disciplinas e liberar acesso | Progresso chega a 100% e o item sai da fila | Atender outro aluno | P1. Alvo de liberação com 36 px. P2. A prioridade compete com rótulos repetidos. |
| Suporte · Processos | Identificar protocolo ou RA no atendimento | Buscar um RA, recuperar uma busca vazia e abrir detalhe | Conferir a etapa em modo de consulta | Escape devolve foco e preserva o filtro | P2. A lista repete etapa e posse em várias colunas. |

O ensaio da base confirmou os fluxos dos sete perfis. Nenhum impedimento P0 foi observado nesses roteiros. A referência fotográfica e a contagem manual de linhas e bordas estão no [diagnóstico](02-diagnostico-visual.md).

## Três protótipos

As três propostas usam os mesmos pedidos fictícios na [rota interna de comparação](../../src/pages/protected/direcoes.tsx).

| Decisão | Expediente | Mesa de decisão | Trilha de prazos |
| --- | --- | --- | --- |
| Estrutura | Fila editorial, leitura por linhas e grupos; oferece comparação simultânea. | Um único pedido ocupa a mesa; próximo/anterior preservam o contexto. | A espera organiza uma sequência cronológica; escolha começa pelo evento. |
| Tipografia e paleta | Sans do sistema, nome em semibold, branco e papel azul, filete amarelo curto. | Nome maior, fundo azul sólido, controles claros. | Horas tabulares, eixo amarelo, texto em cinza azulado. |
| Densidade e status | Compacta em filas; posse e verbo ficam juntos. | Confortável; um pedido e uma decisão por vez. | Densa em histórico; a data ancora cada mudança de posse. |
| Movimento | Entrada curta e reposicionamento de linhas após confirmação. | Troca individual do pedido e foco restaurado. | Revelação da etapa e retorno ao ponto consultado. |
| Aprovação e cabeçalho | Nome e curso na linha; no detalhe, identidade e posse em primeiro plano. | Pedido em destaque; a decisão domina o cabeçalho. | Tempo antes do nome; a última etapa inicia o cabeçalho. |

## Decisão

**Expediente** atende tanto quem compara dezenas de pedidos quanto quem consulta apenas um protocolo. A ordem de leitura se mantém com teclado, zoom, tela estreita e movimento reduzido. Compartilhar uma estrutura de linha e uma lista de campos custa menos do que manter sete painéis independentes.

A **Mesa** reduz o esforço de decisão no celular, mas exige atravessar itens em consultas comparativas. Aproveitamos a leitura de um pedido por vez como modo opcional da Coordenação. A **Trilha** esclarece o histórico e a mudança de posse, mas ordenar toda a aplicação por tempo dificultaria a busca por aluno. Levamos a sequência cronológica ao passaporte do processo.

A hipótese de compreensão em três segundos exige observação com usuários da instituição. Os ensaios automatizados medem posição, alvos, acesso, estado e execução das tarefas.
