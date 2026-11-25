import { ModalidadeSchema } from "@/features/prazos";
import type { Status } from "@/features/processos";
import { z } from "zod";

export const TipoExecucaoSchema = z.enum(["LIMPEZA_PRE_MATRICULA", "ENCERRAMENTO_NAO_RENOVACAO"]);
export type TipoExecucao = z.infer<typeof TipoExecucaoSchema>;

/** O que o aluno fez com o popup exibido no portal depois da execução. */
export const SituacaoAlunoSchema = z.enum([
   "SEM_ACESSO",
   "VISUALIZOU",
   "SOLICITOU_FORA_DE_PRAZO",
   "APENAS_NAVEGAR",
   "RETORNO_PROXIMO_PERIODO",
]);
export type SituacaoAluno = z.infer<typeof SituacaoAlunoSchema>;

export const AlunoImpactadoSchema = z.object({
   ra: z.string().regex(/^\d{7}$/),
   nome: z.string(),
   curso: z.string(),
   serie: z.string(),
   modalidade: ModalidadeSchema,
   unidade: z.string(),
   boletosRemovidos: z.number().int().nonnegative(),
   situacao: SituacaoAlunoSchema,
   respondidoEm: z.string().nullable(),
   /** Protocolo do processo de rematrícula fora de prazo (quando pediu). */
   protocolo: z.string().nullable(),
});
export type AlunoImpactado = z.infer<typeof AlunoImpactadoSchema>;

/** Execução de um job automático do calendário (limpeza D+1 ou encerramento D+1). */
export const ExecucaoSchema = z.object({
   id: z.string(),
   tipo: TipoExecucaoSchema,
   entradaId: z.string(),
   entradaCodigo: z.string(),
   entradaNome: z.string(),
   /** Data/hora da execução (00:00 do dia). */
   executadaEm: z.string(),
   /** Competências dos boletos removidos (MM/AAAA). Vazio no encerramento. */
   parcelas: z.array(z.string()),
   alunos: z.array(AlunoImpactadoSchema),
});
export type Execucao = z.infer<typeof ExecucaoSchema>;
export const ExecucaoListSchema = z.array(ExecucaoSchema);

/** Aluno com o status atual do processo de fora de prazo (quando houver). */
export type AlunoVinculo = AlunoImpactado & { processoStatus: Status | null };

/** Execução com os pedidos de fora de prazo reais (slice `processos`) já incorporados. */
export type ExecucaoDetalhada = Omit<Execucao, "alunos"> & { alunos: AlunoVinculo[] };

export type FiltroSituacao = SituacaoAluno | "TODAS";
