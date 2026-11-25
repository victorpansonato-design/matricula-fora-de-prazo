import { z } from "zod";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida");

/** Popups do Aluno Online/App mantidos por este sistema. */
export const PopupIdSchema = z.enum(["VINCULO_ENCERRADO", "VINCULO_NAO_RENOVADO"]);
export type PopupId = z.infer<typeof PopupIdSchema>;

/** Cores do construtor de popups do portal (bolinhas abaixo do ícone). */
export const PopupTemaSchema = z.enum(["ATENCAO", "INFORMATIVO", "AVISO", "IMPORTANTE"]);
export type PopupTema = z.infer<typeof PopupTemaSchema>;

export const OndeApareceSchema = z.enum(["PORTAL", "APP", "PORTAL_E_APP"]);
export type OndeAparece = z.infer<typeof OndeApareceSchema>;

export const FrequenciaSchema = z.enum(["UMA_VEZ", "UMA_VEZ_POR_DIA", "A_CADA_ACESSO", "A_CADA_ACESSO_ATE_RESPONDER"]);
export type Frequencia = z.infer<typeof FrequenciaSchema>;

export const CondicaoSchema = z.enum(["SEM_CONDICAO", "PRE_MATRICULA_REMOVIDA", "VINCULO_NAO_RENOVADO"]);
export type Condicao = z.infer<typeof CondicaoSchema>;

/** Resposta reconhecida pelo sistema quando o aluno clica em um botão. */
export const AcaoBotaoSchema = z.enum(["SOLICITAR_FORA_DE_PRAZO", "SOLICITAR_RETORNO", "APENAS_NAVEGAR"]);
export type AcaoBotao = z.infer<typeof AcaoBotaoSchema>;

export const PopupBotaoSchema = z.object({
   acao: AcaoBotaoSchema,
   rotulo: z.string().trim().min(3, "Escreva o texto do botão").max(60),
   /** Linha de apoio abaixo do rótulo (opcional). */
   apoio: z.string().max(60).optional(),
   estilo: z.enum(["PRIMARIO", "SECUNDARIO"]),
});
export type PopupBotao = z.infer<typeof PopupBotaoSchema>;

export const PopupRegrasSchema = z.object({
   ondeAparece: OndeApareceSchema,
   frequencia: FrequenciaSchema.nullable(),
   condicao: CondicaoSchema,
   /** `null` = acompanha o calendário da entrada vigente (feature `prazos`). */
   dataInicio: isoDate.nullable(),
   dataFim: isoDate.nullable(),
   faculdades: z.array(z.string()),
   cursos: z.array(z.string()),
   situacoes: z.array(z.string()),
});
export type PopupRegras = z.infer<typeof PopupRegrasSchema>;

export const PopupSchema = z.object({
   id: PopupIdSchema,
   nome: z.string(),
   tema: PopupTemaSchema,
   titulo: z.string().max(120),
   /** Aceita variáveis da entrada: {{fimForaDePrazo}}, {{limpezaEm}}, {{encerramentoVinculoEm}}, {{entrada}}. */
   mensagem: z.string().max(1000),
   botoes: z.array(PopupBotaoSchema).min(1).max(3),
   regras: PopupRegrasSchema,
   atualizadoPor: z.string(),
   atualizadoEm: z.string(),
});
export type Popup = z.infer<typeof PopupSchema>;
export const PopupListSchema = z.array(PopupSchema);

/** O que o construtor salva (edição de título, mensagem, cor, botões e regras). */
export const PopupFormSchema = PopupSchema.pick({ id: true, tema: true, titulo: true, mensagem: true, botoes: true, regras: true })
   .extend({
      titulo: z.string().trim().min(3, "Escreva o título").max(120),
      mensagem: z.string().trim().min(10, "Escreva a mensagem").max(1000),
   })
   .refine(v => !v.regras.dataInicio || !v.regras.dataFim || v.regras.dataFim >= v.regras.dataInicio, {
      message: "A data fim precisa ser igual ou posterior à data início",
      path: ["regras", "dataFim"],
   })
   .refine(v => v.regras.frequencia !== null, { message: "Selecione a frequência", path: ["regras", "frequencia"] });
export type PopupForm = z.infer<typeof PopupFormSchema>;
