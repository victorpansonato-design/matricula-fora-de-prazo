import { z } from "zod";

export const ModalidadeSchema = z.enum(["PRESENCIAL", "HIBRIDO", "EAD"]);
export type Modalidade = z.infer<typeof ModalidadeSchema>;

export const MODALIDADE_LABEL: Record<Modalidade, string> = {
   PRESENCIAL: "Presencial",
   HIBRIDO: "Híbrido",
   EAD: "EAD",
};

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida");

/**
 * Entrada (período de ingresso). Presencial: 2 entradas semestrais (fev/ago).
 * Híbrido e EAD: 4 entradas bimestrais (jan/abr/jul/out), compartilhando calendário.
 */
export const EntradaSchema = z.object({
   id: z.string(),
   codigo: z.string(),
   nome: z.string(),
   modalidades: z.array(ModalidadeSchema).min(1),
   periodicidade: z.enum(["SEMESTRAL", "BIMESTRAL"]),
   inicioAulas: isoDate,
   /** Último dia de matrícula regular (calouros, análises). */
   fimMatriculaRegular: isoDate,
   /** Último dia de rematrícula regular (veteranos). */
   fimRematriculaRegular: isoDate,
   /** D+1 do fim da rematrícula: remove pré-matrículas não confirmadas e boletos. */
   limpezaEm: isoDate,
   /** Último dia para matrícula/rematrícula fora de prazo. */
   fimForaDePrazo: isoDate,
   /** D+1 do fim do fora de prazo: vínculo encerrado por não renovação. */
   encerramentoVinculoEm: isoDate,
   /** Competências das mensalidades removidas na limpeza (MM/AAAA). */
   parcelasRemovidas: z.array(z.string()),
   atualizadoPor: z.string(),
   atualizadoEm: z.string(),
});
export type Entrada = z.infer<typeof EntradaSchema>;
export const EntradaListSchema = z.array(EntradaSchema);

export const FaseEntradaSchema = z.enum(["REGULAR", "FORA_DE_PRAZO", "ENCERRADO"]);
export type FaseEntrada = z.infer<typeof FaseEntradaSchema>;

export const FASE_LABEL: Record<FaseEntrada, string> = {
   REGULAR: "Prazo regular",
   FORA_DE_PRAZO: "Fora de prazo aberto",
   ENCERRADO: "Encerrado",
};

/** Formulário de cadastro/edição de entrada (datas obrigatórias e em ordem). */
export const EntradaFormSchema = z
   .object({
      codigo: z.string().min(4, "Informe o código (ex.: 2027/1)"),
      nome: z.string().min(3, "Informe o nome da entrada"),
      modalidades: z.array(ModalidadeSchema).min(1, "Selecione ao menos uma modalidade"),
      periodicidade: z.enum(["SEMESTRAL", "BIMESTRAL"]),
      inicioAulas: isoDate,
      fimMatriculaRegular: isoDate,
      fimRematriculaRegular: isoDate,
      fimForaDePrazo: isoDate,
      parcelasRemovidas: z.array(z.string()),
   })
   .refine(v => v.fimForaDePrazo > v.fimMatriculaRegular && v.fimForaDePrazo > v.fimRematriculaRegular, {
      message: "O fim do fora de prazo precisa ser depois dos prazos regulares",
      path: ["fimForaDePrazo"],
   });
export type EntradaForm = z.infer<typeof EntradaFormSchema>;
