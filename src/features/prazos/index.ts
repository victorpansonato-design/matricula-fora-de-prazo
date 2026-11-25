/** API pública do slice `prazos` (calendário de entradas e prazos). */
export { CalendarioEntradas } from "@/features/prazos/components/calendario-entradas";
export { EntradaFormSheet } from "@/features/prazos/components/entrada-form-sheet";
export { EntradaTimeline } from "@/features/prazos/components/entrada-timeline";
export { useSaveEntrada } from "@/features/prazos/api/entrada.mutations";
export { useEntradas } from "@/features/prazos/api/entrada.queries";
export { entradaVigente, getFaseEntrada, modalidadesLabel, nextDay } from "@/features/prazos/lib/entrada.utils";
export { EntradaFormSchema, FASE_LABEL, MODALIDADE_LABEL, ModalidadeSchema } from "@/features/prazos/types/entrada.schema";
export type { Entrada, EntradaForm, FaseEntrada, Modalidade } from "@/features/prazos/types/entrada.schema";
