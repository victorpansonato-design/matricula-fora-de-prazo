# 03 — Ambição: o sistema que os outros vão copiar

## A meta

Todos os sistemas internos do Grupo Anchieta seguem hoje o mesmo template visual, e este sistema também. A meta é **inaugurar a próxima geração**: um produto calmo, rápido e com movimento intencional, cuja linguagem (tokens, componentes, padrões de interação, movimento) seja **extraível** e vire referência para os próximos sistemas.

"Próximo nível" aqui significa:

1. **Menos coisa na tela, mais clareza.** Cada tela responde em 3 segundos: _onde estou, o que é meu, o que faço agora_.
2. **Cada perfil sente que a tela foi feita para ele.** Coordenação decide em segundos no celular; Ingrid integra em fluxo; Captação acompanha os seus; CX vê o todo.
3. **Movimento como linguagem**, não decoração: continuidade espacial, confirmação, causa e efeito.
4. **Um design system vivo** que outros times copiam sem pedir licença.

## Essência que fica

- Azul e amarelo Anchieta, neutros tintados no azul.
- O **filete amarelo** como assinatura. Pode evoluir (ex.: virar o indicador de foco, de progresso ou de "você está aqui"), mas deve continuar reconhecível.
- Sidebar + canvas flutuante como estrutura (pode ser refinada).
- Tom institucional, direto, em português claro.
- Tudo que já funciona: contratos, regras, permissões, acessibilidade conquistada.

## O que pode (e deve) mudar

Tipografia (inclusive o mono como display), escala, densidade, cores semânticas, raios, sombras, materiais, iconografia, composição de cada tela, componentes, linguagem de status, microcopy, e-mails, movimento. Rotas podem ganhar modos novos, desde que as URLs atuais continuem funcionando.

## Ideias para avaliar (não é checklist; escolha, combine, supere)

Para cada ideia: hipótese → como saber se funcionou. Ideias reprovadas são descartadas sem dó; registre o porquê.

### 1. Mesa de decisão (Coordenação)

Modo foco que mostra **um pedido por vez**: identidade do aluno, curso, há quanto tempo espera, resumo da declaração assinada, e **Aprovar / Negar** grandes. Teclado (`A`, `N`, `→`), gesto de deslizar no celular (com botões equivalentes, nunca só gesto), "Desfazer" por 5 s, progresso "3 de 7", tela final "Fila zerada" com um único momento expressivo.
_Hipótese:_ reduz o tempo por decisão e os toques no celular. _Prova:_ contar passos e toques antes/depois para decidir 4 pedidos a 390 px.

### 2. "Com quem está a bola" como linguagem de status

Trocar status técnicos ("AGUARDANDO_EFETIVACAO") por posse + ação: **Com o aluno · assinar**, **Com a coordenação · decidir**, **Com você · efetivar**, **Com a Integração AVA · incluir disciplinas**. Um ponto de cor + ícone + texto curto, sempre os três sinais com papel diferente.
_Prova:_ um usuário novo identifica o próximo responsável em qualquer tela sem legenda.

### 3. Hoje, para mim (home por perfil)

O Painel atual mostra o que existe. A home operacional deveria mostrar **o que eu preciso fazer**, agrupado por urgência: _Atrasado · Vence hoje · Em dia · Aguardando outros_. KPIs viram contexto secundário. CX mantém a visão gerencial.
_Prova:_ o primeiro item acionável aparece acima da dobra em 1440×900 e 390×844.

### 4. Passaporte do processo (sheet de detalhe)

Identidade compacta numa linha, **uma linha do tempo viva** (fundindo stepper + histórico + e-mails enviados), próxima ação ancorada no rodapé do sheet, dados de referência numa summary list sóbria (sem caixa alta), contatos como ações (copiar e-mail, ligar).
_Prova:_ metade dos blocos com borda, e nenhuma informação perdida (mapa antes/depois campo a campo).

### 5. Continuidade espacial lista → detalhe

O nome do aluno e o status "viajam" da linha para o cabeçalho do sheet (`layoutId` ou View Transitions). Ao aprovar, o card sai, os vizinhos sobem e o contador do menu rola o dígito.
_Prova:_ com `prefers-reduced-motion`, tudo funciona sem deslocamento; com movimento, nenhuma animação passa de ~300 ms nem bloqueia o próximo clique.

### 6. Paleta de comando com ações (⌘K / Ctrl K)

A busca atual vira paleta: ir para tela, abrir processo por RA/nome, **executar ação** ("reenviar declaração 2647403", "aprovar…", só se o perfil permite), trocar perfil, alternar tema e densidade.
_Prova:_ todas as tarefas principais possíveis sem mouse.

### 7. Densidade ajustável

Alternância _Confortável / Compacta_, persistida por usuário, implementada por tokens (espaçamento, altura de linha, tamanho de controle). Ingrid e CX trabalham em volume; Coordenação no celular.

### 8. Estúdio de comunicações

A tela de E-mails e push vira um estúdio: prévia lado a lado em claro/escuro e celular/desktop, variáveis destacadas, a **logo real**, checagem automática (preheader presente, 1 CTA principal, texto alternativo, contraste, largura 600 px) e o momento exato de envio na linha do tempo do processo.

### 9. Laboratório (design system vivo)

Rota interna (ex.: `/laboratorio`, só ADMIN) que mostra tokens (cor, tipo, espaço, raio, elevação, movimento), componentes com estados, o catálogo de movimentos **tocável** (botão "reproduzir" + versão reduzida) e "copiar código/token". Exportar `anchieta-tokens.css` e uma página de documentação. É esta peça que transforma o sistema em referência para os outros.

### 10. Microinterações que contam história

Check que se desenha ao integrar disciplina; barra de progresso que cresce; sino com pulso único; contador que rola; skeleton que só aparece depois de 150 ms; toast com "Desfazer". Catálogo completo em `referencias/02-movimento-e-interacao.md`.

### 11. Estados vazios e de conclusão com personalidade

"Fila zerada", "Nenhum pedido pendente", "Acesso liberado": ilustração leve em SVG/CSS com a linguagem da marca (formas do filete, azul/amarelo), sem banco de imagens e sem confete.

### 12. Linha do rio (visualização ousada para CX)

Uma visualização de fluxo: etapas como faixas, processos como pontos que envelhecem (tamanho/opacidade pelo tempo na etapa), aura sutil quando o SLA estoura, clique filtra a lista. Sempre com tabela equivalente acessível.
_Risco:_ virar enfeite. Só fica se responder melhor que as barras a pergunta "onde está travando?".

## Fora de escopo

- IA de mentira: nada de "insights gerados por IA" sem backend real.
- Dados inventados apresentados como reais; o sistema continua com a camada local identificada como simulação.
- Mudar regras de negócio, textos jurídicos, contratos de API ou permissões.
- Dependências pesadas sem ganho concreto (bibliotecas de gráfico 3D, animação via canvas/WebGL para UI comum).
