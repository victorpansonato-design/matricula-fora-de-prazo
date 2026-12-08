import { ModalidadeSchema } from "@/features/prazos";
import { z } from "zod";

/* ------------------------------------------------------------------ */
/* Enums de domínio                                                    */
/* ------------------------------------------------------------------ */

export const TipoProcessoSchema = z.enum([
   "MATRICULA_CALOURO",
   "RETORNO_AO_CURSO",
   "PORTADOR_DE_DIPLOMA",
   "TRANSFERENCIA_EXTERNA",
   "TRANSFERENCIA_INTERNA",
   "REMATRICULA",
   "NEGOCIACAO_ONLINE",
]);
export type TipoProcesso = z.infer<typeof TipoProcessoSchema>;

export const OrigemSchema = z.enum(["SISTEMA_MATRICULAS", "SISTEMA_ANALISES", "PORTAL_ALUNO", "APP_ALUNO", "SECRETARIA"]);
export type Origem = z.infer<typeof OrigemSchema>;

export const StatusSchema = z.enum([
   "AGUARDANDO_ASSINATURA",
   "AGUARDANDO_COORDENACAO",
   "AGUARDANDO_EFETIVACAO",
   "AGUARDANDO_AVA",
   "CONCLUIDO",
   "NEGADO",
   "CANCELADO",
]);
export type Status = z.infer<typeof StatusSchema>;

export const CanalSchema = z.enum(["EMAIL", "PUSH"]);
export type Canal = z.infer<typeof CanalSchema>;

export const EventoTipoSchema = z.enum([
   "ABERTURA",
   "DECLARACAO_ENVIADA",
   "DECLARACAO_REENVIADA",
   "DECLARACAO_ASSINADA",
   "DOCUMENTO_CONFERIDO",
   "COORDENACAO_NOTIFICADA",
   "COORDENACAO_LEMBRETE",
   "APROVADO",
   "NEGADO",
   "RESPONSAVEL_NOTIFICADO",
   "EFETIVADO",
   "AVA_RECEBIDO",
   "AVA_DISCIPLINA",
   "AVA_CONCLUIDO",
   "ALUNO_NOTIFICADO",
   "CANCELADO",
]);
export type EventoTipo = z.infer<typeof EventoTipoSchema>;

/* ------------------------------------------------------------------ */
/* Entidades                                                           */
/* ------------------------------------------------------------------ */

export const PessoaSchema = z.object({
   nome: z.string(),
   email: z.string(),
   setor: z.string(),
});
export type Pessoa = z.infer<typeof PessoaSchema>;

export const AlunoSchema = z.object({
   ra: z.string().regex(/^\d{7}$/),
   nome: z.string(),
   email: z.string(),
   celular: z.string(),
});
export type Aluno = z.infer<typeof AlunoSchema>;

export const DisciplinaSchema = z.object({
   codigo: z.string(),
   nome: z.string(),
   integrada: z.boolean(),
   integradaEm: z.string().nullable(),
});
export type Disciplina = z.infer<typeof DisciplinaSchema>;

export const EventoSchema = z.object({
   id: z.string(),
   tipo: EventoTipoSchema,
   em: z.string(),
   ator: z.string(),
   setor: z.string(),
   descricao: z.string(),
   detalhe: z.string().optional(),
});
export type Evento = z.infer<typeof EventoSchema>;

export const EnvioSchema = z.object({
   id: z.string(),
   /** Id do modelo de comunicação (feature `comunicacoes`). */
   templateId: z.string(),
   canal: CanalSchema,
   para: z.string(),
   em: z.string(),
   situacao: z.enum(["ENVIADO", "ENTREGUE", "LIDO"]),
});
export type Envio = z.infer<typeof EnvioSchema>;

export const ProcessoSchema = z.object({
   /** Protocolo do processo: número de 7 dígitos (ex.: 1404195). */
   id: z.string(),
   aluno: AlunoSchema,
   curso: z.string(),
   serie: z.string(),
   modalidade: ModalidadeSchema,
   unidade: z.string(),
   entradaId: z.string(),
   entradaCodigo: z.string(),
   /** Último dia do fora de prazo da entrada. */
   prazoFinal: z.string(),
   tipo: TipoProcessoSchema,
   origem: OrigemSchema,
   status: StatusSchema,
   /** Colaborador(a) dono(a) do processo. Fixo: vinculado à comissão. */
   responsavel: PessoaSchema,
   coordenador: PessoaSchema,
   abertoEm: z.string(),
   atualizadoEm: z.string(),
   declaracao: z.object({
      enviadaEm: z.string(),
      reenvios: z.number(),
      assinadaEm: z.string().nullable(),
      assinatura: z.enum(["DIGITAL", "PRESENCIAL"]).nullable(),
      ip: z.string().nullable(),
      conferidaEm: z.string().nullable(),
      conferidaPor: z.string().nullable(),
   }),
   coordenacao: z.object({
      notificadoEm: z.string().nullable(),
      lembretes: z.number(),
      decisao: z.enum(["APROVADO", "NEGADO"]).nullable(),
      decididoEm: z.string().nullable(),
      decididoPor: z.string().nullable(),
      canal: z.enum(["EMAIL", "SISTEMA"]).nullable(),
      motivo: z.string().nullable(),
   }),
   efetivacao: z.object({ em: z.string(), por: z.string() }).nullable(),
   ava: z.object({
      recebidoEm: z.string().nullable(),
      concluidoEm: z.string().nullable(),
      por: z.string().nullable(),
   }),
   disciplinas: z.array(DisciplinaSchema),
   eventos: z.array(EventoSchema),
   envios: z.array(EnvioSchema),
   cancelamento: z.object({ em: z.string(), por: z.string(), motivo: z.string() }).nullable(),
});
export type Processo = z.infer<typeof ProcessoSchema>;
export const ProcessoListSchema = z.array(ProcessoSchema);

/* ------------------------------------------------------------------ */
/* Formulários                                                         */
/* ------------------------------------------------------------------ */

export const NovoProcessoSchema = z.object({
   ra: z.string().regex(/^\d{7}$/, "O RA tem 7 dígitos"),
   nome: z.string().min(5, "Informe o nome completo"),
   email: z.email("E-mail inválido").or(z.literal("")),
   celular: z.string().min(10, "Informe o celular com DDD"),
   curso: z.string().min(1, "Selecione o curso"),
   modalidade: ModalidadeSchema,
   serie: z.string().min(1, "Selecione a série"),
   unidade: z.string().min(1, "Selecione a unidade ou polo"),
   tipo: TipoProcessoSchema,
   origem: OrigemSchema,
});
export type NovoProcesso = z.infer<typeof NovoProcessoSchema>;

export const DecisaoSchema = z
   .object({
      decisao: z.enum(["APROVADO", "NEGADO"]),
      motivo: z.string().trim(),
   })
   .refine(v => v.decisao === "APROVADO" || v.motivo.length >= 10, {
      message: "Explique o motivo da negativa (mín. 10 caracteres). O aluno e o responsável recebem este texto.",
      path: ["motivo"],
   });
export type Decisao = z.infer<typeof DecisaoSchema>;

/* ------------------------------------------------------------------ */
/* Filtros (URL state)                                                 */
/* ------------------------------------------------------------------ */

export interface ProcessoFiltros {
   busca: string;
   status: Status | "ATIVOS" | "TODOS" | "ENCERRADOS";
   tipo: TipoProcesso | "TODOS";
   modalidade: z.infer<typeof ModalidadeSchema> | "TODAS";
   entrada: string | "TODAS";
   meus: boolean;
}
