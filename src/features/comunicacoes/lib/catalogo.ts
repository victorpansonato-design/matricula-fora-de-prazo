import { COMUNICACAO_IDS, type ComunicacaoId } from "@/features/comunicacoes/types/comunicacao-id";
import type { Bloco, Canal, ComunicacaoModelo, Destinatario, EmailModelo } from "@/features/comunicacoes/types/comunicacao";
import { extrairVariaveis } from "@/features/comunicacoes/lib/render";
import type { VarKey } from "@/features/comunicacoes/types/comunicacao";

/* ------------------------------------------------------------------ */
/* Constantes institucionais                                           */
/* ------------------------------------------------------------------ */

export const INSTITUICAO = "CENTRO UNIVERSITÁRIO PADRE ANCHIETA";

/** Texto da declaração de ciência assinada pelo aluno (não alterar). */
export const DECLARACAO_TEXTO =
   "Eu, {{NOME_ALUNO}}, R.A. Nº {{RA}}, declaro, para os devidos fins, que estou ciente que, por ter sido autorizada e efetuada a minha matrícula fora de prazo no curso de {{CURSO}} tenho conhecimento de que já foram ministrados conteúdos e atividades no âmbito das disciplinas e assumo total responsabilidade no acompanhamento de todo o desenvolvimento dos conteúdos e das atividades que ainda serão ministrados. Declaro, ainda, que tenho ciência de que não será dada qualquer atividade para reposição dos conteúdos ministrados e para compensação de notas ou pontos anteriores à data de deferimento da minha matrícula.";

const APP_URL = "https://app.anchieta.br/matricula-fora-de-prazo";
const PORTAL_URL = "https://portal.anchieta.br";
const AVA_URL = "https://ava.anchieta.br";

const URL_ASSINATURA = `${APP_URL}/assinar/{{PROTOCOLO}}`;
const URL_ACOMPANHAR = `${PORTAL_URL}/solicitacoes/{{PROTOCOLO}}`;
const URL_PROCESSO = `${APP_URL}/processos/{{PROTOCOLO}}`;
const URL_AVA_PAINEL = `${APP_URL}/integracao-ava`;
const URL_ATENDIMENTO = `${PORTAL_URL}/atendimento`;
const URL_REMATRICULA_FDP = `${PORTAL_URL}/rematricula-fora-de-prazo`;
const URL_RETORNO = `${PORTAL_URL}/retorno-aos-estudos`;

const REMETENTE_ALUNO = { remetenteNome: "UniAnchieta", remetenteEmail: "naoresponda@anchieta.br" } as const;
const REMETENTE_SISTEMA = { remetenteNome: "Matrícula Fora de Prazo", remetenteEmail: "matricula.foradeprazo@anchieta.br" } as const;

const PARA_ALUNO = { paraNome: "{{NOME_ALUNO}}", paraEmail: "{{EMAIL_ALUNO}}" } as const;
const PARA_COORD = { paraNome: "{{COORDENADOR}}", paraEmail: "{{EMAIL_COORDENADOR}}" } as const;
const PARA_RESP = { paraNome: "{{RESPONSAVEL}}", paraEmail: "{{EMAIL_RESPONSAVEL}}" } as const;
const PARA_AVA = { paraNome: "Ingrid Macan", paraEmail: "ingrid.macan@anchieta.br" } as const;
const PARA_SECRETARIA = { paraNome: "Secretaria Acadêmica", paraEmail: "secretaria.academica@anchieta.br" } as const;

const ASSINATURA_ALUNO: Bloco = {
   tipo: "assinatura",
   linhas: ["Atenciosamente,", "**Secretaria Acadêmica**", "Centro Universitário Padre Anchieta"],
   nota: "Esta é uma mensagem automática. Em caso de dúvidas, fale com a Central de Atendimento pelo Portal do Aluno.",
};

const ASSINATURA_SISTEMA: Bloco = {
   tipo: "assinatura",
   linhas: ["Atenciosamente,", "**Matrícula Fora de Prazo**", "Grupo Anchieta"],
   nota: "Mensagem automática do sistema de Matrícula Fora de Prazo. Respostas a este e-mail não são monitoradas.",
};

const SAUDACAO_ALUNO: Bloco = { tipo: "paragrafo", texto: "Olá, **{{PRIMEIRO_NOME}}**!" };

const ANEXO_DECLARACAO: Bloco = { tipo: "anexo", nome: "Declaracao_MFP_{{RA}}.pdf", tamanho: "84 KB" };

const CITACAO_DECLARACAO: Bloco = { tipo: "citacao", titulo: INSTITUICAO, texto: DECLARACAO_TEXTO };

const ACOES_COORDENACAO: Bloco = {
   tipo: "acoes",
   aprovarUrl: `${APP_URL}/decisao/{{PROTOCOLO}}?acao=aprovar`,
   negarUrl: `${APP_URL}/decisao/{{PROTOCOLO}}?acao=negar`,
};

const NOTA_DECISAO: Bloco = {
   tipo: "paragrafo",
   texto: "*A decisão é registrada automaticamente no sistema e {{RESPONSAVEL}} ({{SETOR_RESPONSAVEL}}) é notificado(a) para dar sequência. Em caso de negativa, o motivo informado é enviado ao aluno.*",
};

/* ------------------------------------------------------------------ */
/* Modelos                                                             */
/* ------------------------------------------------------------------ */

export const COMUNICACOES: ComunicacaoModelo[] = [
   /* ------------------------------ Aluno ----------------------------- */
   {
      id: "ALUNO_DECLARACAO_ASSINATURA",
      destinatario: "ALUNO",
      nome: "Declaração para assinatura",
      gatilho: "Assim que o processo de matrícula fora de prazo é aberto, com o link para o aluno assinar a declaração de ciência.",
      email: {
         assunto: "Assine a declaração da sua matrícula fora de prazo",
         prioridade: "NORMAL",
         ...REMETENTE_ALUNO,
         ...PARA_ALUNO,
         blocos: [
            SAUDACAO_ALUNO,
            {
               tipo: "paragrafo",
               texto: "Seu pedido de matrícula fora de prazo no curso de **{{CURSO}}** foi aberto. Para que ele siga para a análise da coordenação, falta só um passo: **assinar a declaração de ciência** abaixo.",
            },
            CITACAO_DECLARACAO,
            { tipo: "paragrafo", texto: `**[Ler e assinar a declaração](${URL_ASSINATURA})**` },
            {
               tipo: "dados",
               linhas: [
                  { rotulo: "Protocolo", valor: "{{PROTOCOLO}}" },
                  { rotulo: "Curso", valor: "{{CURSO}}" },
                  { rotulo: "Modalidade", valor: "{{MODALIDADE}}" },
                  { rotulo: "Unidade/Polo", valor: "{{UNIDADE}}" },
                  { rotulo: "Assine até", valor: "{{PRAZO_FINAL}}" },
               ],
            },
            {
               tipo: "paragrafo",
               texto: "A assinatura é eletrônica e leva menos de um minuto. Se ela não for feita até **{{PRAZO_FINAL}}**, o pedido é encerrado automaticamente.",
            },
            ASSINATURA_ALUNO,
         ],
      },
      push: {
         titulo: "Assine sua declaração de matrícula fora de prazo",
         corpo:
            "Seu pedido de matrícula em **{{CURSO}}** só segue para a coordenação depois da sua assinatura. [Clique aqui](" +
            URL_ASSINATURA +
            ") para assinar.",
         detalhe:
            "Seu pedido de matrícula fora de prazo em **{{CURSO}}** foi aberto e aguarda a sua assinatura na **declaração de ciência**.\n\nA assinatura é eletrônica e leva menos de um minuto. Prazo: **{{PRAZO_FINAL}}**.",
         link: { texto: "Clique aqui e assine a declaração.", url: URL_ASSINATURA },
      },
   },
   {
      id: "ALUNO_LEMBRETE_ASSINATURA",
      destinatario: "ALUNO",
      nome: "Lembrete de assinatura",
      gatilho: "Quando a declaração continua sem assinatura 48 h após o envio, ou quando a equipe reenvia pelo sistema.",
      email: {
         assunto: "Lembrete: sua declaração de matrícula fora de prazo ainda não foi assinada",
         prioridade: "ALTA",
         ...REMETENTE_ALUNO,
         ...PARA_ALUNO,
         blocos: [
            SAUDACAO_ALUNO,
            {
               tipo: "paragrafo",
               texto: "Seu pedido de matrícula fora de prazo em **{{CURSO}}** ainda aguarda a sua assinatura. Sem ela, a coordenação não consegue analisar a solicitação.",
            },
            { tipo: "paragrafo", texto: `**[Assinar a declaração agora](${URL_ASSINATURA})**` },
            {
               tipo: "dados",
               linhas: [
                  { rotulo: "Protocolo", valor: "{{PROTOCOLO}}" },
                  { rotulo: "Prazo final", valor: "{{PRAZO_FINAL}}" },
               ],
            },
            {
               tipo: "paragrafo",
               texto: "Depois de **{{PRAZO_FINAL}}**, o pedido é encerrado automaticamente e não será possível concluir a matrícula neste período.",
            },
            { tipo: "paragrafo", texto: "Se você já assinou, desconsidere esta mensagem." },
            ASSINATURA_ALUNO,
         ],
      },
      push: {
         titulo: "Falta sua assinatura para seguir com a matrícula",
         corpo:
            "Seu pedido em **{{CURSO}}** ainda aguarda a assinatura da declaração. Prazo: **{{PRAZO_FINAL}}**. [Clique aqui](" +
            URL_ASSINATURA +
            ") para assinar.",
         detalhe:
            "Seu pedido de matrícula fora de prazo em **{{CURSO}}** ainda aguarda a assinatura da declaração de ciência.\n\nSem ela, a coordenação não consegue analisar a solicitação. Depois de **{{PRAZO_FINAL}}**, o pedido é encerrado automaticamente.",
         link: { texto: "Clique aqui e assine a declaração.", url: URL_ASSINATURA },
      },
   },
   {
      id: "ALUNO_SOLICITACAO_RECEBIDA",
      destinatario: "ALUNO",
      nome: "Solicitação recebida",
      gatilho:
         "Quando o aluno pede a rematrícula fora de prazo pelo Portal ou pelo app (aviso de vínculo encerrado), antes do envio da declaração.",
      email: {
         assunto: "Recebemos sua solicitação de rematrícula fora de prazo",
         prioridade: "NORMAL",
         ...REMETENTE_ALUNO,
         ...PARA_ALUNO,
         blocos: [
            SAUDACAO_ALUNO,
            {
               tipo: "paragrafo",
               texto: "Recebemos sua solicitação de rematrícula fora de prazo no curso de **{{CURSO}}**. Guarde o número do protocolo para acompanhar o andamento.",
            },
            {
               tipo: "dados",
               linhas: [
                  { rotulo: "Protocolo", valor: "{{PROTOCOLO}}" },
                  { rotulo: "Curso", valor: "{{CURSO}}" },
                  { rotulo: "Série", valor: "{{SERIE}}" },
                  { rotulo: "Modalidade", valor: "{{MODALIDADE}}" },
                  { rotulo: "Unidade/Polo", valor: "{{UNIDADE}}" },
                  { rotulo: "Solicitado em", valor: "{{DATA_SOLICITACAO}}" },
               ],
            },
            { tipo: "paragrafo", texto: "**Próximos passos**" },
            {
               tipo: "lista",
               itens: [
                  "Em instantes você recebe, por e-mail e no app, a **declaração de ciência** para assinar.",
                  "Depois da assinatura, a coordenação do curso analisa o pedido.",
                  "Se aprovado, sua rematrícula é efetivada e as disciplinas são liberadas no AVA. Avisamos você em cada etapa.",
               ],
            },
            { tipo: "paragrafo", texto: "O prazo final para concluir a rematrícula fora de prazo é **{{PRAZO_FINAL}}**." },
            ASSINATURA_ALUNO,
         ],
      },
   },
   {
      id: "ALUNO_APROVADO",
      destinatario: "ALUNO",
      nome: "Matrícula aprovada",
      gatilho: "Quando a coordenação aprova a solicitação, pelo botão do e-mail ou pelo sistema.",
      email: {
         assunto: "Sua matrícula fora de prazo foi aprovada",
         prioridade: "NORMAL",
         ...REMETENTE_ALUNO,
         ...PARA_ALUNO,
         blocos: [
            SAUDACAO_ALUNO,
            { tipo: "paragrafo", texto: "Boa notícia: a coordenação do curso de **{{CURSO}}** aprovou sua matrícula fora de prazo." },
            {
               tipo: "dados",
               linhas: [
                  { rotulo: "Protocolo", valor: "{{PROTOCOLO}}" },
                  { rotulo: "Aprovada em", valor: "{{DATA_DECISAO}}" },
               ],
            },
            { tipo: "paragrafo", texto: "**O que acontece agora**" },
            {
               tipo: "lista",
               itens: [
                  "A equipe de {{SETOR_RESPONSAVEL}} efetiva sua matrícula.",
                  "Em seguida, suas disciplinas são incluídas no AVA.",
                  "Você recebe um novo aviso, por e-mail e no app, assim que o acesso for liberado. Não é preciso fazer nada por enquanto.",
               ],
            },
            {
               tipo: "paragrafo",
               texto: "Lembre-se: conforme a declaração que você assinou, os conteúdos e atividades já ministrados não terão reposição. Planeje-se para acompanhar a turma desde o primeiro acesso.",
            },
            { tipo: "paragrafo", texto: `[Acompanhar minha solicitação](${URL_ACOMPANHAR})` },
            ASSINATURA_ALUNO,
         ],
      },
      push: {
         titulo: "Matrícula fora de prazo aprovada!",
         corpo:
            "A coordenação aprovou sua matrícula em **{{CURSO}}**. Avisaremos assim que suas disciplinas forem liberadas no AVA. [Clique aqui](" +
            URL_ACOMPANHAR +
            ") para acompanhar.",
         detalhe:
            "Boa notícia: a coordenação aprovou sua matrícula fora de prazo em **{{CURSO}}**.\n\nAgora a equipe de {{SETOR_RESPONSAVEL}} efetiva sua matrícula e, em seguida, suas disciplinas são liberadas no AVA. **Você receberá um novo aviso** assim que o acesso estiver disponível.",
         link: { texto: "Clique aqui e acompanhe sua solicitação.", url: URL_ACOMPANHAR },
      },
   },
   {
      id: "ALUNO_NEGADO",
      destinatario: "ALUNO",
      nome: "Matrícula negada",
      gatilho: "Quando a coordenação nega a solicitação. O motivo informado pela coordenação é enviado ao aluno.",
      email: {
         assunto: "Atualização sobre sua solicitação de matrícula fora de prazo",
         prioridade: "NORMAL",
         ...REMETENTE_ALUNO,
         ...PARA_ALUNO,
         blocos: [
            SAUDACAO_ALUNO,
            {
               tipo: "paragrafo",
               texto: "Analisamos sua solicitação de matrícula fora de prazo no curso de **{{CURSO}}** e, neste momento, ela não pôde ser aprovada.",
            },
            {
               tipo: "dados",
               linhas: [
                  { rotulo: "Protocolo", valor: "{{PROTOCOLO}}" },
                  { rotulo: "Analisada em", valor: "{{DATA_DECISAO}}" },
               ],
            },
            { tipo: "paragrafo", texto: "**Motivo informado pela coordenação:**" },
            { tipo: "citacao", texto: "{{MOTIVO}}" },
            {
               tipo: "paragrafo",
               texto: `Você pode se candidatar à próxima entrada ou conversar com a nossa equipe para conhecer outras opções de ingresso. [Falar com a Central de Atendimento](${URL_ATENDIMENTO})`,
            },
            ASSINATURA_ALUNO,
         ],
      },
      push: {
         titulo: "Atualização sobre sua matrícula fora de prazo",
         corpo:
            "Sua solicitação em **{{CURSO}}** não pôde ser aprovada neste período. [Clique aqui](" +
            URL_ACOMPANHAR +
            ") para ver o motivo e as próximas opções.",
         detalhe:
            "Analisamos sua solicitação de matrícula fora de prazo em **{{CURSO}}** e, neste momento, ela não pôde ser aprovada.\n\n**Motivo:** {{MOTIVO}}\n\nVocê pode se candidatar à próxima entrada ou falar com a Central de Atendimento para conhecer outras opções.",
         link: { texto: "Clique aqui e fale com a Central de Atendimento.", url: URL_ATENDIMENTO },
      },
   },
   {
      id: "ALUNO_ACESSO_LIBERADO",
      destinatario: "ALUNO",
      nome: "Acesso às disciplinas liberado",
      gatilho: "Quando a Integração AVA conclui a inclusão das disciplinas e dá o aceite no sistema.",
      email: {
         assunto: "Acesso às disciplinas liberado",
         prioridade: "NORMAL",
         ...REMETENTE_ALUNO,
         ...PARA_ALUNO,
         blocos: [
            SAUDACAO_ALUNO,
            {
               tipo: "paragrafo",
               texto: "Tudo pronto: sua matrícula em **{{CURSO}}** foi efetivada e o **acesso às disciplinas está liberado** no AVA.",
            },
            { tipo: "lista", itens: ["{{DISCIPLINAS}}"] },
            { tipo: "paragrafo", texto: `**[Clique aqui para acessar o AVA](${AVA_URL})**` },
            { tipo: "paragrafo", texto: "Seu login é o seu RA (**{{RA}}**) e a senha é a mesma do Portal do Aluno." },
            {
               tipo: "paragrafo",
               texto: "Como as aulas já começaram, comece pelas atividades com prazo mais próximo e acompanhe os avisos de cada disciplina. Bons estudos!",
            },
            ASSINATURA_ALUNO,
         ],
      },
      push: {
         titulo: "Acesso às disciplinas liberado",
         corpo: "Suas disciplinas de **{{CURSO}}** já estão disponíveis no AVA. [Clique aqui](" + AVA_URL + ") para acessar.",
         detalhe:
            "Tudo pronto! Sua matrícula foi efetivada e o **acesso às disciplinas** de **{{CURSO}}** está liberado no AVA.\n\nComo as aulas já começaram, comece pelas atividades com prazo mais próximo. Bons estudos!",
         link: { texto: "Clique aqui e acesse o AVA.", url: AVA_URL },
      },
   },
   {
      id: "ALUNO_VINCULO_ENCERRADO_PRAZO",
      destinatario: "ALUNO",
      nome: "Vínculo encerrado · prazo de rematrícula",
      gatilho:
         "No dia seguinte ao fim do prazo regular de rematrícula, quando a rotina remove as pré-matrículas não confirmadas e os boletos em aberto.",
      email: {
         assunto: "Vínculo encerrado — o prazo de rematrícula acabou",
         prioridade: "ALTA",
         ...REMETENTE_ALUNO,
         ...PARA_ALUNO,
         blocos: [
            SAUDACAO_ALUNO,
            {
               tipo: "paragrafo",
               texto: "O prazo de rematrícula terminou e não identificamos a confirmação da sua rematrícula em **{{CURSO}}**. Por isso, em **{{DATA_LIMPEZA}}**, sua pré-matrícula e os boletos em aberto foram cancelados e o seu vínculo foi encerrado.",
            },
            {
               tipo: "dados",
               linhas: [
                  { rotulo: "Curso", valor: "{{CURSO}}" },
                  { rotulo: "Pré-matrícula", valor: "cancelada em {{DATA_LIMPEZA}}" },
                  { rotulo: "Boletos cancelados", valor: "{{PARCELAS}}" },
                  { rotulo: "Rematrícula fora de prazo", valor: "até {{PRAZO_FINAL}}" },
               ],
            },
            {
               tipo: "paragrafo",
               texto: "**Ainda dá tempo de continuar.** Você pode solicitar a rematrícula fora de prazo até **{{PRAZO_FINAL}}**.",
            },
            { tipo: "paragrafo", texto: `**[Quero seguir com minha rematrícula](${URL_REMATRICULA_FDP})**` },
            {
               tipo: "paragrafo",
               texto: "Os boletos cancelados não devem ser pagos. Se a rematrícula for aprovada, novos boletos serão emitidos.",
            },
            ASSINATURA_ALUNO,
         ],
      },
      push: {
         titulo: "Vínculo encerrado — o prazo de rematrícula acabou",
         corpo:
            "Sua pré-matrícula foi cancelada, mas você ainda pode pedir a rematrícula fora de prazo até **{{PRAZO_FINAL}}**. [Clique aqui](" +
            URL_REMATRICULA_FDP +
            ") para solicitar.",
         detalhe:
            "O prazo de rematrícula terminou e não identificamos a confirmação da sua rematrícula em **{{CURSO}}**. Sua pré-matrícula e os boletos em aberto foram cancelados.\n\n**Ainda dá tempo:** você pode solicitar a rematrícula fora de prazo até **{{PRAZO_FINAL}}**.",
         link: { texto: "Clique aqui e solicite sua rematrícula.", url: URL_REMATRICULA_FDP },
      },
   },
   {
      id: "ALUNO_VINCULO_ENCERRADO_NAO_RENOVACAO",
      destinatario: "ALUNO",
      nome: "Vínculo encerrado · não renovação",
      gatilho: "No dia seguinte ao prazo final da rematrícula fora de prazo, para quem não renovou a matrícula.",
      email: {
         assunto: "Vínculo encerrado devido a não renovação da matrícula",
         prioridade: "NORMAL",
         ...REMETENTE_ALUNO,
         ...PARA_ALUNO,
         blocos: [
            SAUDACAO_ALUNO,
            {
               tipo: "paragrafo",
               texto: "O prazo para rematrícula, inclusive fora de prazo, terminou em **{{PRAZO_FINAL}}** e não identificamos a renovação da sua matrícula em **{{CURSO}}**. Por isso, seu vínculo com o Centro Universitário Padre Anchieta foi encerrado neste período letivo.",
            },
            {
               tipo: "paragrafo",
               texto: "Seu histórico acadêmico continua registrado. Se quiser retomar os estudos, você pode solicitar o **retorno no próximo período**.",
            },
            { tipo: "paragrafo", texto: `**[Quero voltar a estudar no próximo período](${URL_RETORNO})**` },
            { tipo: "paragrafo", texto: "Estaremos aqui quando você decidir voltar." },
            ASSINATURA_ALUNO,
         ],
      },
      push: {
         titulo: "Vínculo encerrado devido a não renovação da matrícula",
         corpo:
            "O prazo para renovar sua matrícula em **{{CURSO}}** terminou em **{{PRAZO_FINAL}}**. Você pode pedir o retorno no próximo período. [Clique aqui](" +
            URL_RETORNO +
            ") para saber como.",
         detalhe:
            "O prazo de rematrícula terminou em **{{PRAZO_FINAL}}** e não identificamos a renovação da sua matrícula em **{{CURSO}}**. Seu vínculo foi encerrado neste período letivo.\n\nSeu histórico continua registrado e você pode solicitar o **retorno no próximo período**.",
         link: { texto: "Clique aqui e solicite seu retorno.", url: URL_RETORNO },
      },
   },

   /* --------------------------- Coordenação -------------------------- */
   {
      id: "COORD_SOLICITACAO",
      destinatario: "COORDENACAO",
      nome: "Solicitação para decisão",
      gatilho: "Assim que o aluno assina a declaração de ciência. E-mail urgente com os botões Aprovar e Negar.",
      email: {
         assunto: "{{RA}} - MATRÍCULA FORA DE PRAZO",
         prioridade: "ALTA",
         ...REMETENTE_SISTEMA,
         ...PARA_COORD,
         blocos: [
            { tipo: "paragrafo", texto: "Prezado(a) {{COORDENADOR}}," },
            {
               tipo: "paragrafo",
               texto: "O(a) aluno(a) abaixo deseja realizar uma matrícula fora de prazo e já assinou a declaração de ciência.",
            },
            {
               tipo: "dados",
               linhas: [
                  { rotulo: "Nome", valor: "{{NOME_ALUNO}}" },
                  { rotulo: "RA", valor: "{{RA}}" },
                  { rotulo: "Curso", valor: "{{CURSO}}" },
                  { rotulo: "Série", valor: "{{SERIE}}" },
                  { rotulo: "Modalidade", valor: "{{MODALIDADE}}" },
                  { rotulo: "Unidade/Polo", valor: "{{UNIDADE}}" },
                  { rotulo: "Entrada", valor: "{{ENTRADA}}" },
                  { rotulo: "Tipo", valor: "{{TIPO}}" },
                  { rotulo: "Origem", valor: "{{ORIGEM}}" },
                  { rotulo: "Responsável", valor: "{{RESPONSAVEL}} ({{SETOR_RESPONSAVEL}})" },
                  { rotulo: "Solicitado em", valor: "{{DATA_SOLICITACAO}}" },
                  { rotulo: "Assinado em", valor: "{{DATA_ASSINATURA}}" },
                  { rotulo: "Prazo final do fora de prazo", valor: "{{PRAZO_FINAL}}" },
               ],
            },
            { tipo: "paragrafo", texto: "A declaração assinada segue anexa. Por favor, registre sua decisão:" },
            ANEXO_DECLARACAO,
            ACOES_COORDENACAO,
            NOTA_DECISAO,
            ASSINATURA_SISTEMA,
         ],
      },
   },
   {
      id: "COORD_LEMBRETE",
      destinatario: "COORDENACAO",
      nome: "Lembrete de decisão",
      gatilho: "Quando a solicitação passa de 24 h sem decisão da coordenação, ou quando a equipe reenvia pelo sistema.",
      email: {
         assunto: "[LEMBRETE] {{RA}} - MATRÍCULA FORA DE PRAZO",
         prioridade: "ALTA",
         ...REMETENTE_SISTEMA,
         ...PARA_COORD,
         blocos: [
            { tipo: "paragrafo", texto: "Prezado(a) {{COORDENADOR}}," },
            {
               tipo: "paragrafo",
               texto: "A solicitação de matrícula fora de prazo abaixo aguarda a sua decisão há **{{HORAS_AGUARDANDO}} h**. O(a) aluno(a) só pode iniciar as aulas depois da aprovação.",
            },
            {
               tipo: "dados",
               linhas: [
                  { rotulo: "Nome", valor: "{{NOME_ALUNO}}" },
                  { rotulo: "RA", valor: "{{RA}}" },
                  { rotulo: "Curso", valor: "{{CURSO}}" },
                  { rotulo: "Série", valor: "{{SERIE}}" },
                  { rotulo: "Modalidade", valor: "{{MODALIDADE}}" },
                  { rotulo: "Unidade/Polo", valor: "{{UNIDADE}}" },
                  { rotulo: "Assinado em", valor: "{{DATA_ASSINATURA}}" },
                  { rotulo: "Prazo final do fora de prazo", valor: "{{PRAZO_FINAL}}" },
               ],
            },
            ANEXO_DECLARACAO,
            ACOES_COORDENACAO,
            NOTA_DECISAO,
            ASSINATURA_SISTEMA,
         ],
      },
   },

   /* --------------------------- Responsável -------------------------- */
   {
      id: "RESP_APROVADO",
      destinatario: "RESPONSAVEL",
      nome: "Aprovada · efetivar matrícula",
      gatilho: "Quando a coordenação aprova. O responsável (Captação, Análises ou Secretaria) efetiva a matrícula no sistema de origem.",
      email: {
         assunto: "{{RA}} - MATRÍCULA FORA DE PRAZO APROVADA",
         prioridade: "ALTA",
         ...REMETENTE_SISTEMA,
         ...PARA_RESP,
         blocos: [
            { tipo: "paragrafo", texto: "Olá, {{RESPONSAVEL}}," },
            {
               tipo: "paragrafo",
               texto: "A coordenação **aprovou** a matrícula fora de prazo abaixo. Efetive a matrícula no **{{SISTEMA_EFETIVACAO}}** para que as disciplinas sejam liberadas no AVA.",
            },
            {
               tipo: "dados",
               linhas: [
                  { rotulo: "Nome", valor: "{{NOME_ALUNO}}" },
                  { rotulo: "RA", valor: "{{RA}}" },
                  { rotulo: "Curso", valor: "{{CURSO}}" },
                  { rotulo: "Série", valor: "{{SERIE}}" },
                  { rotulo: "Modalidade", valor: "{{MODALIDADE}}" },
                  { rotulo: "Unidade/Polo", valor: "{{UNIDADE}}" },
                  { rotulo: "Entrada", valor: "{{ENTRADA}}" },
                  { rotulo: "Tipo", valor: "{{TIPO}}" },
                  { rotulo: "Aprovado por", valor: "{{COORDENADOR}}" },
                  { rotulo: "Aprovado em", valor: "{{DATA_DECISAO}}" },
                  { rotulo: "Prazo final do fora de prazo", valor: "{{PRAZO_FINAL}}" },
               ],
            },
            { tipo: "paragrafo", texto: "**Para concluir**" },
            {
               tipo: "lista",
               itens: [
                  "Efetive a matrícula no {{SISTEMA_EFETIVACAO}}.",
                  `Marque a etapa como concluída no [processo {{PROTOCOLO}}](${URL_PROCESSO}).`,
                  "A Integração AVA é acionada automaticamente e o(a) aluno(a) é avisado(a) quando o acesso for liberado.",
               ],
            },
            ANEXO_DECLARACAO,
            ASSINATURA_SISTEMA,
         ],
      },
   },
   {
      id: "RESP_NEGADO",
      destinatario: "RESPONSAVEL",
      nome: "Negada · processo encerrado",
      gatilho: "Quando a coordenação nega. Informativo: nenhuma ação é necessária no sistema de origem.",
      email: {
         assunto: "{{RA}} - MATRÍCULA FORA DE PRAZO NEGADA",
         prioridade: "NORMAL",
         ...REMETENTE_SISTEMA,
         ...PARA_RESP,
         blocos: [
            { tipo: "paragrafo", texto: "Olá, {{RESPONSAVEL}}," },
            {
               tipo: "paragrafo",
               texto: "A coordenação **negou** a matrícula fora de prazo abaixo. O processo foi encerrado e nenhuma ação é necessária no {{SISTEMA_EFETIVACAO}}.",
            },
            {
               tipo: "dados",
               linhas: [
                  { rotulo: "Nome", valor: "{{NOME_ALUNO}}" },
                  { rotulo: "RA", valor: "{{RA}}" },
                  { rotulo: "Curso", valor: "{{CURSO}}" },
                  { rotulo: "Modalidade", valor: "{{MODALIDADE}}" },
                  { rotulo: "Unidade/Polo", valor: "{{UNIDADE}}" },
                  { rotulo: "Tipo", valor: "{{TIPO}}" },
                  { rotulo: "Negado por", valor: "{{COORDENADOR}}" },
                  { rotulo: "Negado em", valor: "{{DATA_DECISAO}}" },
               ],
            },
            { tipo: "paragrafo", texto: "**Motivo informado:**" },
            { tipo: "citacao", texto: "{{MOTIVO}}" },
            {
               tipo: "paragrafo",
               texto: "O(a) aluno(a) já recebeu o motivo por e-mail e no app. Se entrar em contato, oriente-o(a) sobre a próxima entrada.",
            },
            ASSINATURA_SISTEMA,
         ],
      },
   },

   /* -------------------------- Integração AVA ------------------------ */
   {
      id: "AVA_NOVA_INTEGRACAO",
      destinatario: "AVA",
      nome: "Incluir disciplinas no AVA",
      gatilho: "Quando o responsável marca a matrícula como efetivada no sistema de origem.",
      email: {
         assunto: "{{RA}} - INCLUSÃO DE DISCIPLINAS NO AVA",
         prioridade: "ALTA",
         ...REMETENTE_SISTEMA,
         ...PARA_AVA,
         blocos: [
            { tipo: "paragrafo", texto: "Olá, Ingrid," },
            {
               tipo: "paragrafo",
               texto: "A matrícula fora de prazo abaixo foi efetivada por {{RESPONSAVEL}} ({{SETOR_RESPONSAVEL}}) e está pronta para a inclusão no AVA.",
            },
            {
               tipo: "dados",
               linhas: [
                  { rotulo: "Nome", valor: "{{NOME_ALUNO}}" },
                  { rotulo: "RA", valor: "{{RA}}" },
                  { rotulo: "Curso", valor: "{{CURSO}}" },
                  { rotulo: "Série", valor: "{{SERIE}}" },
                  { rotulo: "Modalidade", valor: "{{MODALIDADE}}" },
                  { rotulo: "Unidade/Polo", valor: "{{UNIDADE}}" },
                  { rotulo: "Entrada", valor: "{{ENTRADA}}" },
               ],
            },
            { tipo: "paragrafo", texto: "**Disciplinas para incluir**" },
            { tipo: "lista", itens: ["{{DISCIPLINAS}}"] },
            {
               tipo: "paragrafo",
               texto: `Depois de incluir o(a) aluno(a) em todas as disciplinas, clique em **Aceitar** no [painel de Integração AVA](${URL_AVA_PAINEL}). O(a) aluno(a) recebe na hora o e-mail e o aviso no app com o acesso liberado.`,
            },
            ASSINATURA_SISTEMA,
         ],
      },
   },
   {
      id: "AVA_RESUMO_DIARIO",
      destinatario: "AVA",
      nome: "Resumo diário de pendências",
      gatilho: "Todo dia útil às 8h, enquanto houver inclusões no AVA pendentes. Uma linha por aluno, da mais antiga para a mais recente.",
      email: {
         assunto: "Resumo diário · Inclusões pendentes no AVA",
         prioridade: "NORMAL",
         ...REMETENTE_SISTEMA,
         ...PARA_AVA,
         blocos: [
            { tipo: "paragrafo", texto: "Olá, Ingrid," },
            {
               tipo: "paragrafo",
               texto: "Estas matrículas fora de prazo já foram efetivadas e aguardam a inclusão das disciplinas no AVA:",
            },
            { tipo: "lista", itens: ["**{{RA}}** · {{NOME_ALUNO}} · {{CURSO}} · aguardando há {{HORAS_AGUARDANDO}} h"] },
            {
               tipo: "paragrafo",
               texto: "O(a) aluno(a) só tem acesso às aulas depois do seu aceite. Pendências acima de 24 h aparecem em destaque no painel.",
            },
            { tipo: "paragrafo", texto: `**[Abrir o painel de Integração AVA](${URL_AVA_PAINEL})**` },
            ASSINATURA_SISTEMA,
         ],
      },
   },

   /* ----------------------- Secretaria Acadêmica --------------------- */
   {
      id: "SECRETARIA_DECLARACAO_ASSINADA",
      destinatario: "SECRETARIA",
      nome: "Declaração assinada",
      gatilho: "Assim que o aluno assina a declaração, para conferência e arquivo na pasta do aluno.",
      email: {
         assunto: "{{RA}} - DECLARAÇÃO DE MATRÍCULA FORA DE PRAZO ASSINADA",
         prioridade: "NORMAL",
         ...REMETENTE_SISTEMA,
         ...PARA_SECRETARIA,
         blocos: [
            { tipo: "paragrafo", texto: "Prezada equipe da Secretaria Acadêmica," },
            {
               tipo: "paragrafo",
               texto: "A declaração de ciência de matrícula fora de prazo abaixo foi assinada e segue anexa para arquivo na pasta do(a) aluno(a).",
            },
            {
               tipo: "dados",
               linhas: [
                  { rotulo: "Nome", valor: "{{NOME_ALUNO}}" },
                  { rotulo: "RA", valor: "{{RA}}" },
                  { rotulo: "Curso", valor: "{{CURSO}}" },
                  { rotulo: "Série", valor: "{{SERIE}}" },
                  { rotulo: "Modalidade", valor: "{{MODALIDADE}}" },
                  { rotulo: "Unidade/Polo", valor: "{{UNIDADE}}" },
                  { rotulo: "Protocolo", valor: "{{PROTOCOLO}}" },
                  { rotulo: "Assinado em", valor: "{{DATA_ASSINATURA}}" },
               ],
            },
            CITACAO_DECLARACAO,
            ANEXO_DECLARACAO,
            { tipo: "paragrafo", texto: `Após conferir, marque a declaração como arquivada no [processo {{PROTOCOLO}}](${URL_PROCESSO}).` },
            ASSINATURA_SISTEMA,
         ],
      },
   },
   {
      id: "SECRETARIA_RELATORIO_LIMPEZA",
      destinatario: "SECRETARIA",
      nome: "Relatório de limpeza de pré-matrículas",
      gatilho:
         "No dia seguinte ao fim do prazo regular de rematrícula, logo após a rotina que remove pré-matrículas não confirmadas e boletos.",
      email: {
         assunto: "Relatório de limpeza de pré-matrículas · {{DATA_LIMPEZA}}",
         prioridade: "NORMAL",
         ...REMETENTE_SISTEMA,
         ...PARA_SECRETARIA,
         blocos: [
            { tipo: "paragrafo", texto: "Prezada equipe da Secretaria Acadêmica," },
            {
               tipo: "paragrafo",
               texto: "A rotina de encerramento do prazo regular de rematrícula foi executada em **{{DATA_LIMPEZA}}**. Segue o resumo:",
            },
            {
               tipo: "dados",
               linhas: [
                  { rotulo: "Pré-matrículas removidas", valor: "{{QTD_ALUNOS}}" },
                  { rotulo: "Boletos cancelados", valor: "{{QTD_BOLETOS}}" },
                  { rotulo: "Parcelas", valor: "{{PARCELAS}}" },
                  { rotulo: "Prazo final do fora de prazo", valor: "{{PRAZO_FINAL}}" },
               ],
            },
            {
               tipo: "lista",
               itens: [
                  "Todos os alunos afetados receberam o e-mail e o aviso no app **Vínculo encerrado — o prazo de rematrícula acabou**.",
                  "Eles podem solicitar a rematrícula fora de prazo até **{{PRAZO_FINAL}}**.",
                  "A lista completa, com RA, curso e boletos cancelados, segue anexa.",
               ],
            },
            { tipo: "anexo", nome: "Relatorio_Limpeza_Rematricula.xlsx", tamanho: "46 KB" },
            ASSINATURA_SISTEMA,
         ],
      },
   },
];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export const DESTINATARIO_LABEL: Record<Destinatario, string> = {
   ALUNO: "Aluno",
   COORDENACAO: "Coordenação",
   RESPONSAVEL: "Responsável pelo processo",
   AVA: "Integração AVA",
   SECRETARIA: "Secretaria Acadêmica",
};

export const DESTINATARIO_ORDEM: Destinatario[] = ["ALUNO", "COORDENACAO", "RESPONSAVEL", "AVA", "SECRETARIA"];

const POR_ID = new Map(COMUNICACOES.map(c => [c.id, c]));

export function isComunicacaoId(value: unknown): value is ComunicacaoId {
   return typeof value === "string" && (COMUNICACAO_IDS as readonly string[]).includes(value);
}

/**
 * Modelo de uma comunicação pelo id. Todo id do contrato tem modelo; com uma
 * string qualquer (ex.: vinda do histórico), o retorno pode ser `undefined`.
 */
export function getComunicacao(id: ComunicacaoId): ComunicacaoModelo;
export function getComunicacao(id: string): ComunicacaoModelo | undefined;
export function getComunicacao(id: string): ComunicacaoModelo | undefined {
   return POR_ID.get(id as ComunicacaoId);
}

/** Canais disponíveis para o modelo, na ordem E-mail, Push. */
export function canaisDe(id: ComunicacaoId): Canal[] {
   const modelo = getComunicacao(id);
   return [...(modelo.email ? (["EMAIL"] as const) : []), ...(modelo.push ? (["PUSH"] as const) : [])];
}

function textosDoBloco(bloco: Bloco): string[] {
   switch (bloco.tipo) {
      case "paragrafo":
         return [bloco.texto];
      case "lista":
         return bloco.itens;
      case "dados":
         return bloco.linhas.map(l => l.valor);
      case "citacao":
         return [bloco.titulo ?? "", bloco.texto];
      case "acoes":
         return [];
      case "anexo":
         return [bloco.nome];
      case "assinatura":
         return [...bloco.linhas, bloco.nota ?? ""];
   }
}

function textosDoEmail(email: EmailModelo): string[] {
   return [email.assunto, email.paraNome, email.paraEmail, ...email.blocos.flatMap(textosDoBloco), "{{DATA_ENVIO}}"];
}

/** Variáveis usadas pelo modelo no canal informado, na ordem em que aparecem. */
export function variaveisDoModelo(id: ComunicacaoId, canal: Canal): VarKey[] {
   const modelo = getComunicacao(id);
   if (canal === "PUSH" && modelo.push) {
      const { titulo, corpo, detalhe, link } = modelo.push;
      return extrairVariaveis(titulo, corpo, "{{PRIMEIRO_NOME}}", detalhe, link.texto, "{{DATA_ENVIO}}");
   }
   return modelo.email ? extrairVariaveis(...textosDoEmail(modelo.email)) : [];
}
