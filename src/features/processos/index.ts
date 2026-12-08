/**
 * API pública do slice `processos` (matrícula e rematrícula fora de prazo).
 * Outras camadas importam somente daqui.
 */
export { useAbrirProcesso, useProcessoAction } from "@/features/processos/api/processo.mutations";
export type { ProcessoAction } from "@/features/processos/api/processo.mutations";
export { useProcesso, useProcessos } from "@/features/processos/api/processo.queries";
export {
   CURSOS,
   cursoInfo,
   cursosPorModalidade,
   EQUIPE,
   ETAPAS,
   ORIGEM_LABEL,
   seriesDoCurso,
   SLA_AVA_HORAS,
   SLA_COORDENACAO_HORAS,
   STATUS_ATIVOS,
   STATUS_META,
   STATUS_ORDEM,
   TIPO_COR,
   TIPO_META,
   TIPOS_ORDEM,
   UNIDADES,
} from "@/features/processos/lib/catalogo";
export { etapaDesde, formatHoras, matchBusca, processoVars, slaDoProcesso } from "@/features/processos/lib/processo.utils";
export type { Aluno, Envio, Evento, Origem, Pessoa, Processo, Status, TipoProcesso } from "@/features/processos/types/processo.schema";
export { BuscaProcesso } from "@/features/processos/components/busca-processo";
export { DeclaracaoDocumento } from "@/features/processos/components/declaracao-documento";
export { Notificacoes } from "@/features/processos/components/notificacoes";
export { ProcessoSheet } from "@/features/processos/components/processo-sheet";
export { ProcessoStepper } from "@/features/processos/components/processo-stepper";
export { OrigemLabel, SlaTag, StatusBadge } from "@/features/processos/components/status-badge";
export { useProcessoSheet } from "@/features/processos/hooks/use-processo-sheet";
export { useContadoresMenu, useProcessosVisiveis, visivelPara } from "@/features/processos/hooks/use-processos-visiveis";
export { AprovacoesBoard } from "@/features/processos/components/aprovacoes-board";
export { DeclaracoesBoard } from "@/features/processos/components/declaracoes-board";
export { FilaAva } from "@/features/processos/components/fila-ava";
export { NovoProcessoSheet } from "@/features/processos/components/novo-processo-sheet";
export { ProcessosLista } from "@/features/processos/components/processos-lista";

export { nomeExibicao, textoAcademico } from "./components/apresentacao-processo";
export { statusApresentacao } from "./lib/status-apresentacao";
