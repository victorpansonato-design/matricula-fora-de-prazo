/** API pública do slice `vinculos` (limpeza de pré-matrícula e encerramento por não renovação). */
export { useExecucoes } from "@/features/vinculos/api/execucao.queries";
export { VinculosEncerrados } from "@/features/vinculos/components/vinculos-encerrados";
export { useVinculosFiltros } from "@/features/vinculos/hooks/use-vinculos-filtros";
export {
   contarSituacoes,
   entradaRotulo,
   proximaExecucao,
   semPedido,
   SITUACAO_META,
   SITUACOES_ORDEM,
   TIPO_EXECUCAO_LABEL,
} from "@/features/vinculos/lib/execucao.utils";
export type { ProximaExecucao } from "@/features/vinculos/lib/execucao.utils";
export { AlunoImpactadoSchema, ExecucaoSchema, SituacaoAlunoSchema, TipoExecucaoSchema } from "@/features/vinculos/types/execucao.schema";
export type {
   AlunoImpactado,
   AlunoVinculo,
   Execucao,
   ExecucaoDetalhada,
   FiltroSituacao,
   SituacaoAluno,
   TipoExecucao,
} from "@/features/vinculos/types/execucao.schema";
