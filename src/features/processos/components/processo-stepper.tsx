import { ETAPAS, STATUS_META } from "@/features/processos/lib/catalogo";
import type { Processo } from "@/features/processos/types/processo.schema";
import { formatDayMonth } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Check, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

function dataDaEtapa(p: Processo, index: number): string | null {
   switch (index) {
      case 0:
         return p.declaracao.assinadaEm;
      case 1:
         return p.coordenacao.decididoEm;
      case 2:
         return p.efetivacao?.em ?? null;
      case 3:
         return p.ava.concluidoEm;
      case 4:
         return p.ava.concluidoEm;
      default:
         return null;
   }
}

/** Etapa onde o processo parou (para negados/cancelados). */
function etapaInterrompida(p: Processo): number {
   if (p.status === "NEGADO") return 1;
   if (!p.declaracao.assinadaEm) return 0;
   if (!p.coordenacao.decididoEm) return 1;
   if (!p.efetivacao) return 2;
   return 3;
}

export function ProcessoStepper({ processo, dense = false }: { processo: Processo; dense?: boolean }) {
   const meta = STATUS_META[processo.status];
   const interrompido = meta.etapa === -1;
   const atual = interrompido ? etapaInterrompida(processo) : meta.etapa;
   const concluido = processo.status === "CONCLUIDO";
   const reduzir = useReducedMotion();

   return (
      <ol className="grid grid-cols-5 gap-1" aria-label="Etapas do processo">
         {ETAPAS.map((etapa, i) => {
            const feita = concluido || i < atual;
            const corrente = !concluido && i === atual;
            const falhou = interrompido && i === atual;
            const data = feita ? dataDaEtapa(processo, i) : null;

            const estado = feita
               ? "concluída"
               : falhou
                 ? processo.status === "NEGADO"
                    ? "negada"
                    : "interrompida"
                 : corrente
                   ? "etapa atual"
                   : "pendente";

            return (
               <li key={etapa.key} className="flex min-w-0 flex-col gap-2" aria-current={corrente ? "step" : undefined}>
                  <span className="sr-only">
                     {i + 1}. {etapa.label}: {estado}
                  </span>
                  <div className="flex items-center gap-1" aria-hidden>
                     <motion.span
                        initial={false}
                        animate={{ scale: corrente ? 1 : 0.92 }}
                        transition={{ type: "spring", stiffness: 380, damping: 26 }}
                        className={cn(
                           "relative grid shrink-0 place-items-center rounded-full border transition-colors duration-300",
                           dense ? "size-5" : "size-6",
                           feita && "border-primary bg-primary text-primary-foreground",
                           corrente && !falhou && "border-primary bg-primary-soft text-primary",
                           falhou &&
                              (processo.status === "NEGADO"
                                 ? "border-destructive bg-destructive-soft text-destructive"
                                 : "border-border-strong bg-muted text-muted-foreground"),
                           !feita && !corrente && !falhou && "border-border bg-card text-muted-foreground",
                        )}
                     >
                        {feita ? (
                           <Check className="size-3" strokeWidth={3} />
                        ) : falhou ? (
                           <X className="size-3" strokeWidth={3} />
                        ) : (
                           <span className={cn("font-mono font-semibold", dense ? "text-[9px]" : "text-[10px]")}>{i + 1}</span>
                        )}
                        {corrente && !falhou && !reduzir ? (
                           <motion.span
                              className="absolute inset-0 rounded-full border border-primary"
                              initial={{ opacity: 0.6, scale: 1 }}
                              animate={{ opacity: 0, scale: 1.6 }}
                              transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                              aria-hidden
                           />
                        ) : null}
                     </motion.span>
                     {i < ETAPAS.length - 1 ? (
                        <span className="relative h-0.5 flex-1 overflow-hidden rounded-full bg-border">
                           <motion.span
                              className="absolute inset-y-0 left-0 rounded-full bg-primary"
                              initial={false}
                              animate={{ width: feita ? "100%" : "0%" }}
                              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                           />
                        </span>
                     ) : null}
                  </div>
                  {!dense ? (
                     <div className="min-w-0 pr-1" aria-hidden>
                        <p className={cn("truncate text-xs font-medium", corrente || feita ? "text-foreground" : "text-muted-foreground")}>
                           {etapa.label}
                        </p>
                        <p className="truncate font-mono text-[10.5px] text-muted-foreground tabular">
                           {data
                              ? formatDayMonth(data)
                              : falhou
                                ? processo.status === "NEGADO"
                                   ? "negado"
                                   : "cancelado"
                                : corrente
                                  ? "agora"
                                  : etapa.hint}
                        </p>
                     </div>
                  ) : null}
               </li>
            );
         })}
      </ol>
   );
}
