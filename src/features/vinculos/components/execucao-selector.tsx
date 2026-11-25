import { entradaRotulo, TIPO_EXECUCAO_LABEL } from "@/features/vinculos/lib/execucao.utils";
import type { ExecucaoDetalhada } from "@/features/vinculos/types/execucao.schema";
import { formatDate, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Trash2, UserX } from "lucide-react";
import { motion } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;

interface ExecucaoSelectorProps {
   execucoes: ExecucaoDetalhada[];
   selecionada: string;
   onSelect: (id: string) => void;
}

/** Cartões das execuções (mais recente primeiro). */
export function ExecucaoSelector({ execucoes, selecionada, onSelect }: ExecucaoSelectorProps) {
   return (
      <div role="tablist" aria-label="Execuções" className="-mx-1 flex gap-2.5 overflow-x-auto px-1 pt-1 pb-2">
         {execucoes.map((ex, i) => {
            const ativa = ex.id === selecionada;
            const limpeza = ex.tipo === "LIMPEZA_PRE_MATRICULA";
            const Icon = limpeza ? Trash2 : UserX;
            return (
               <motion.button
                  key={ex.id}
                  type="button"
                  role="tab"
                  aria-selected={ativa}
                  onClick={() => onSelect(ex.id)}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: i * 0.04, ease: EASE }}
                  className={cn(
                     "relative min-w-[210px] flex-1 cursor-pointer rounded-lg border p-3.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                     ativa ? "border-transparent" : "border-border bg-card hover:border-border-strong hover:bg-surface",
                  )}
               >
                  {ativa ? (
                     <motion.span
                        layoutId="execucao-ativa"
                        className="absolute inset-0 rounded-lg border-2 border-primary bg-primary-soft/60"
                        transition={{ duration: 0.3, ease: EASE }}
                        aria-hidden
                     />
                  ) : null}
                  <span className="relative block">
                     <span
                        className={cn(
                           "flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em]",
                           ativa ? "text-primary" : "text-muted-foreground",
                        )}
                     >
                        <Icon className="size-3.5" aria-hidden />
                        {TIPO_EXECUCAO_LABEL[ex.tipo]}
                     </span>
                     <span className="mt-2 flex items-baseline justify-between gap-3">
                        <span className="font-display text-[15px] font-medium tabular text-foreground">{formatDate(ex.executadaEm)}</span>
                        <span className="text-xs text-muted-foreground tabular">
                           <span className="font-medium text-foreground">{formatNumber(ex.alunos.length)}</span> alunos
                        </span>
                     </span>
                     <span className="mt-0.5 block truncate text-xs text-muted-foreground">{entradaRotulo(ex)}</span>
                  </span>
               </motion.button>
            );
         })}
      </div>
   );
}
