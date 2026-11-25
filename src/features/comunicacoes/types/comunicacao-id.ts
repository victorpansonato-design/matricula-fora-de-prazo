/**
 * Ids estáveis de cada modelo de comunicação (e-mail e/ou push).
 * Contrato compartilhado: o slice `processos` grava estes ids no histórico de
 * envios; o slice `comunicacoes` sabe renderizar cada um.
 */
export const COMUNICACAO_IDS = [
   // Aluno
   "ALUNO_DECLARACAO_ASSINATURA",
   "ALUNO_LEMBRETE_ASSINATURA",
   "ALUNO_SOLICITACAO_RECEBIDA",
   "ALUNO_APROVADO",
   "ALUNO_NEGADO",
   "ALUNO_ACESSO_LIBERADO",
   "ALUNO_VINCULO_ENCERRADO_PRAZO",
   "ALUNO_VINCULO_ENCERRADO_NAO_RENOVACAO",
   // Coordenação
   "COORD_SOLICITACAO",
   "COORD_LEMBRETE",
   // Responsável (Captação / Análises / Secretaria)
   "RESP_APROVADO",
   "RESP_NEGADO",
   // Integração AVA
   "AVA_NOVA_INTEGRACAO",
   "AVA_RESUMO_DIARIO",
   // Secretaria Acadêmica
   "SECRETARIA_DECLARACAO_ASSINADA",
   "SECRETARIA_RELATORIO_LIMPEZA",
] as const;

export type ComunicacaoId = (typeof COMUNICACAO_IDS)[number];

/**
 * Variáveis disponíveis nos modelos. Valores vêm do processo (ou do relatório
 * de limpeza) e são interpoladas como {{CHAVE}}.
 */
export type ComunicacaoVars = Partial<
   Record<
      | "NOME_ALUNO"
      | "PRIMEIRO_NOME"
      | "RA"
      | "EMAIL_ALUNO"
      | "CURSO"
      | "SERIE"
      | "MODALIDADE"
      | "UNIDADE"
      | "ENTRADA"
      | "TIPO"
      | "ORIGEM"
      | "PROTOCOLO"
      | "COORDENADOR"
      | "EMAIL_COORDENADOR"
      | "RESPONSAVEL"
      | "EMAIL_RESPONSAVEL"
      | "SETOR_RESPONSAVEL"
      | "SISTEMA_EFETIVACAO"
      | "DATA_SOLICITACAO"
      | "DATA_ASSINATURA"
      | "DATA_DECISAO"
      | "PRAZO_FINAL"
      | "MOTIVO"
      | "DISCIPLINAS"
      | "HORAS_AGUARDANDO"
      | "QTD_ALUNOS"
      | "QTD_BOLETOS"
      | "PARCELAS"
      | "DATA_LIMPEZA"
      | "DATA_ENVIO",
      string
   >
>;
