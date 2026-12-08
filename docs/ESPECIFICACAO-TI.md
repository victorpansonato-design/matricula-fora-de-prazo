# Matrícula Fora de Prazo — especificação para o TI

Front-end completo do sistema de controle de **matrícula e rematrícula fora de prazo** do Grupo Anchieta, construído sobre o template corporativo (React 19 + Vite + Tailwind v4 + shadcn/ui + TanStack Query + Zod + Zustand + Motion).

Todo o comportamento está implementado no front. O que falta é **trocar a camada de dados local pela API** e ligar as integrações listadas abaixo. Nenhum componente, hook ou tela precisa mudar: cada `*.service.ts` já tem o comentário `Endpoint:` com a rota esperada.

---

## 1. Como rodar

```bash
npm install
npm run dev        # http://localhost:5173/matricula-fora-de-prazo/
npm test           # máquina de estados do processo
npm run typecheck && npm run lint && npm run build
```

O seletor **Acessar como** (menu do usuário, rodapé da barra lateral) alterna entre os perfis para validar cada visão. Em produção os perfis vêm do SSO (`/funcionarios/me` → `perfis[]`).

---

## 2. Perfis e o que cada um faz

| Perfil               | Quem                                         | Tela inicial   | Pode                                                                            |
| -------------------- | -------------------------------------------- | -------------- | ------------------------------------------------------------------------------- |
| CX · Gestão          | CX / Experiência do Aluno                    | Painel         | Tudo, prazos, popups e comunicações                                             |
| Captação             | consultores de matrícula                     | Painel         | Ver/abrir processos de calouros, reenviar, efetivar os seus                     |
| Análises             | Retorno, Portador de diploma, Transferências | Painel         | Idem para os 4 tipos de análise                                                 |
| Secretaria Acadêmica | controle documental                          | Painel         | Conferir declarações, registrar assinatura presencial, rematrículas, calendário |
| Integração AVA       | Ingrid Macan                                 | Integração AVA | Integrar disciplinas e dar o aceite que libera o acesso                         |
| Suporte ao Aluno     | atendimento                                  | Processos      | Somente consulta                                                                |

Permissões: `src/config/perfis.ts`. Menu por perfil: `src/config/navigation.ts`.

A **coordenação não acessa o sistema**: aprova ou nega só pelos botões do e-mail urgente no Outlook (`POST /processos/:id/decisao`). Na ficha do processo, a equipe acompanha a etapa e pode abrir o e-mail enviado.

---

## 3. Fluxo e máquina de estados

```
Sistema de origem ──"Sim, iniciar processo"──► AGUARDANDO_ASSINATURA
   (Matrículas / Central acadêmica / Portal / App / Secretaria)
        │  aluno assina a declaração (eletrônica) ou Secretaria registra assinatura presencial
        ▼
AGUARDANDO_COORDENACAO ──► e-mail URGENTE "RA - MATRÍCULA FORA DE PRAZO" com Aprovar / Negar
        │ Aprovar (botão do e-mail ou tela)            │ Negar (motivo obrigatório)
        ▼                                              ▼
AGUARDANDO_EFETIVACAO ──► responsável notificado     NEGADO (aluno e responsável avisados)
        │  responsável efetiva no sistema de origem → POST /processos/:id/efetivacao
        ▼
AGUARDANDO_AVA ──► Ingrid Macan integra disciplina por disciplina
        │  aceite
        ▼
CONCLUIDO ──► e-mail + push ao aluno: "Acesso às disciplinas liberado"

CANCELADO: a qualquer momento antes do fim, com motivo.
```

Implementação pura (sem efeitos colaterais) em `src/features/processos/lib/transicoes.ts`, coberta por `tests/unit/features/processos/transicoes.test.ts`. **Recomendo replicar estas regras no backend** — cada transição já define os eventos de histórico e as comunicações disparadas.

### Regras de negócio

- **Responsável fixo**: quem inicia a matrícula fica como responsável até o fim (comissão). Não há distribuição aleatória. Rematrículas vindas do portal ficam com a Secretaria Acadêmica.
- **Coordenador**: definido pelo curso (`CURSOS[].coordenador` em `processos/lib/catalogo.ts`). A decisão pelo botão do e-mail é sempre atribuída ao coordenador destinatário.
- **Duplicidade**: não abre dois processos ativos para o mesmo RA na mesma entrada.
- **SLA por etapa** (horas corridas): assinatura 48 h (lembrete automático), coordenação 24 h (lembrete), efetivação 24 h, AVA 24 h. Processos acima do SLA aparecem em “Precisa de atenção”.
- **Disciplinas**: carregadas a partir do curso/série na abertura (no backend: grade do aluno no ERP).

---

## 4. Calendário de entradas (o que cada data dispara)

| Campo                         | Efeito                                                                                                                                                                                                                 |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fimMatriculaRegular`         | Depois dela, o botão de finalizar matrícula nos sistemas de origem abre o aviso de **matrícula fora de prazo**                                                                                                         |
| `fimRematriculaRegular`       | Último dia da rematrícula comum                                                                                                                                                                                        |
| `limpezaEm` (D+1)             | **Job**: remove pré-matrículas não confirmadas e as mensalidades `parcelasRemovidas`; registra a execução; ativa o popup “Vínculo encerrado” (o aviso ao aluno é só o popup, sem e-mail); envia relatório à Secretaria |
| `fimForaDePrazo`              | Último dia para matrícula/rematrícula fora de prazo                                                                                                                                                                    |
| `encerramentoVinculoEm` (D+1) | **Job**: encerra vínculo de quem não renovou; troca o popup para “Vínculo encerrado por não renovação”                                                                                                                 |

Presencial: 2 entradas semestrais. Híbrido e EAD: 4 entradas bimestrais compartilhadas (jan/abr/jul/out).

---

## 5. Endpoints esperados

Envelope padrão do template: `ApiResponse<T> = { success, data, message? }`. Os schemas Zod em `src/features/*/types/*.schema.ts` são o contrato (o front faz `parse` de toda resposta).

| Método       | Rota                                    | Uso                                                                                              |
| ------------ | --------------------------------------- | ------------------------------------------------------------------------------------------------ |
| GET          | `/funcionarios/me`                      | Sessão + `perfis[]`                                                                              |
| GET          | `/processos`                            | Lista (o front recorta por perfil; o backend deve filtrar também)                                |
| GET          | `/processos/:id`                        | Detalhe com `eventos[]`, `envios[]`, `disciplinas[]`                                             |
| POST         | `/processos`                            | Abertura — chamado pelos sistemas de origem e pelo portal                                        |
| POST         | `/processos/:id/declaracao/reenvio`     | Reenviar declaração                                                                              |
| POST         | `/processos/:id/declaracao/assinatura`  | Webhook da assinatura eletrônica ou registro presencial                                          |
| POST         | `/processos/:id/declaracao/conferencia` | Secretaria confere e arquiva                                                                     |
| POST         | `/processos/:id/coordenacao/lembrete`   | Lembrete à coordenação                                                                           |
| POST         | `/processos/:id/decisao`                | Aprovar/negar (`{ decisao, canal, motivo }`) — também alvo do link assinado dos botões do e-mail |
| POST         | `/processos/:id/efetivacao`             | Sinal do sistema de origem quando a matrícula é efetivada                                        |
| PATCH        | `/processos/:id/disciplinas/:codigo`    | Marca disciplina integrada no AVA                                                                |
| POST         | `/processos/:id/ava/aceite`             | Aceite da Integração AVA → dispara e-mail + push ao aluno                                        |
| POST         | `/processos/:id/cancelamento`           | Cancelamento com motivo                                                                          |
| GET/POST/PUT | `/entradas`                             | Calendário de entradas                                                                           |
| GET          | `/vinculos/execucoes`                   | Execuções da limpeza e do encerramento, com alunos impactados e resposta ao popup                |
| GET/PUT      | `/popups`                               | Texto e regras dos popups do portal                                                              |

Camada a substituir: `src/services/local-db/local-db.ts` (persistência local) usada pelos `*.service.ts` de cada feature.

---

## 6. Integrações

1. **Sistema de Matrículas (Captação)** e **Central acadêmica (Análises)**: no clique de finalizar/efetivar matrícula, se `hoje > fimMatriculaRegular` da entrada do curso, exibir o aviso “Matrícula fora de prazo — Deseja dar início ao processo?” (Sim/Não). Sim → `POST /processos`. Ver tela **Sistemas de origem**.
2. **Portal do Aluno / App**: popups da tela **Popups do portal**. “Desejo seguir com minha rematrícula fora de prazo → Sim” → `POST /processos` com `tipo=REMATRICULA`, `origem=PORTAL_ALUNO|APP_ALUNO`.
3. **Outlook (coordenação)**: e-mail com prioridade alta, assunto `RA - MATRÍCULA FORA DE PRAZO`, declaração assinada em anexo e dois links assinados (token de uso único, expiração no `fimForaDePrazo`) para `POST /processos/:id/decisao`. Página de confirmação após o clique também está desenhada.
4. **Assinatura eletrônica da declaração**: webhook → `POST /processos/:id/declaracao/assinatura` com data/hora e IP.
5. **E-mail e push ao aluno**: todos os modelos estão em **E-mails e push** (`src/features/comunicacoes`), com as variáveis `{{...}}` e respeitando as limitações de markdown do motor de envio.
6. **ERP / AVA**: grade de disciplinas do aluno na abertura; a integração no AVA é manual (Ingrid), o sistema só registra.

---

## 7. Pontas soltas para decidir com as áreas

1. **Conferência da Secretaria bloqueia o e-mail à coordenação?** Hoje não bloqueia (o e-mail sai na assinatura e a conferência corre em paralelo).
2. **Prazo de resposta da coordenação**: 24 h é suficiente? Quem assume se o coordenador estiver de férias (coordenador substituto por curso)?
3. **Rematrícula de EAD/Híbrido**: segue o calendário bimestral da entrada ou o semestre do aluno?
4. **Quem efetiva a rematrícula fora de prazo** depois da aprovação: Secretaria reabre a rematrícula no portal ou efetiva direto?
5. **Boletos removidos na limpeza**: são regerados automaticamente na efetivação ou o responsável precisa solicitar ao Financeiro?
6. **Negativa**: o aluno pode pedir de novo na mesma entrada? (Hoje sim, se não houver processo ativo.)
7. **Limite pedagógico**: existe um percentual do período já ministrado a partir do qual nem se abre o processo?
8. **Retorno ao curso no próximo período** (popup pós-encerramento): vira protocolo automático na Análises ou só uma lista de contato?
9. **Remetentes e links dos e-mails**: hoje `naoresponda@anchieta.br` (aluno) e `matricula.foradeprazo@anchieta.br` (equipe), e os links de assinatura, AVA, portal e decisão seguem um padrão provisório. Confirmar os endereços e URLs reais.
10.   **Popup “retorno no próximo período”**: o “Sim” só registra a intenção (não abre processo fora de prazo). Definir se gera protocolo de Retorno ao Curso para a próxima entrada.

---

## 8. Mapa das telas

| Rota                                 | Tela                                                                                                         |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| `/painel`                            | Visão da entrada: prazos abertos, KPIs, etapas, tempo médio, SLA vencido, atividade                          |
| `/processos` (`?id=` abre o detalhe) | Lista por etapa com filtros; detalhe com próxima ação, declaração, histórico, e-mails enviados e disciplinas |
| `/aprovacoes`                        | CX: acompanhamento dos pedidos aguardando a coordenação (decisão pelo e-mail) e decisões recentes            |
| `/integracao-ava`                    | Fila da Ingrid Macan com checklist de disciplinas e aceite                                                   |
| `/documentos`                        | Secretaria: conferência e arquivo das declarações                                                            |
| `/vinculos`                          | Execuções da limpeza e do encerramento, respostas ao popup                                                   |
| `/calendario`                        | Cadastro das entradas e linha do tempo dos prazos                                                            |
| `/comunicacoes`                      | Todos os e-mails (Outlook) e pushes (App) com variáveis                                                      |
| `/popups`                            | Construtor e visão do aluno dos dois popups do portal                                                        |
| `/sistemas-origem`                   | Sistema de Matrículas (Captação) e Central acadêmica (Análises) com o aviso de fora de prazo                 |
