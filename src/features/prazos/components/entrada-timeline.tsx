import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { escalaDaEntrada, marcosNaLinha, type MarcoNaLinha } from "@/features/prazos/components/entrada-marcos";
import { nextDay } from "@/features/prazos/lib/entrada.utils";
import type { Entrada } from "@/features/prazos/types/entrada.schema";
import { formatDate, formatLongDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;

interface Segmento {
   key: string;
   label: string;
   de: string;
   ate: string;
   className: string;
}

function alinhamento(pos: number): string {
   if (pos > 86) return "-translate-x-full text-right";
   if (pos < 14) return "text-left";
   return "-translate-x-1/2 text-center";
}

/** Linha do tempo de uma entrada: prazo regular, fora de prazo, jobs automáticos e o marcador de hoje. */
export function EntradaTimeline({ entrada, hoje }: { entrada: Entrada; hoje: string }) {
   const escala = escalaDaEntrada(entrada);
   const marcos = marcosNaLinha(entrada, escala);
   const pos = escala.inicioDoDia;

   const segmentos: Segmento[] = [
      {
         key: "regular",
         label: "Prazo regular",
         de: escala.inicio,
         ate: nextDay(entrada.fimMatriculaRegular),
         className: "bg-primary-soft ring-1 ring-inset ring-primary/20",
      },
      {
         key: "veteranos",
         label: "Rematrícula regular (veteranos)",
         de: nextDay(entrada.fimMatriculaRegular),
         ate: nextDay(entrada.fimRematriculaRegular),
         className:
            "bg-primary-soft ring-1 ring-inset ring-primary/20 bg-[repeating-linear-gradient(135deg,transparent_0_4px,color-mix(in_oklch,var(--primary)_14%,transparent)_4px_6px)]",
      },
      {
         key: "fdp",
         label: "Fora de prazo",
         de: entrada.limpezaEm,
         ate: nextDay(entrada.fimForaDePrazo),
         className: "bg-warning-soft ring-1 ring-inset ring-warning/40",
      },
      {
         key: "encerrado",
         label: "Após o encerramento",
         de: entrada.encerramentoVinculoEm,
         ate: escala.fim,
         className: "bg-muted",
      },
   ].filter(s => pos(s.ate) > pos(s.de));

   const hojeDentro = hoje >= escala.inicio && hoje <= escala.fim;
   const hojePos = escala.centroDoDia(hoje);

   return (
      <div className="relative h-14 select-none sm:h-[76px]" role="img" aria-label={`Linha do tempo da entrada ${entrada.codigo}`}>
         {/* Rótulos dos marcos (duas faixas para não sobrepor datas próximas) */}
         <div className="absolute inset-x-0 top-0 hidden h-8 sm:block" aria-hidden>
            {marcos.map(m => (
               <span
                  key={m.data}
                  className={cn(
                     "absolute whitespace-nowrap text-[10.5px] leading-none",
                     m.lane === 0 ? "top-0" : "top-4",
                     m.job ? "font-medium text-foreground" : "text-muted-foreground",
                     alinhamento(m.pos),
                  )}
                  style={{ left: `${m.pos}%` }}
               >
                  {m.curto}
               </span>
            ))}
         </div>

         {/* Barra */}
         <motion.div
            className="absolute inset-x-0 top-2 h-2.5 sm:top-[38px]"
            initial={{ clipPath: "inset(0 100% 0 0 round 4px)" }}
            animate={{ clipPath: "inset(0 0% 0 0 round 4px)" }}
            transition={{ duration: 0.6, ease: EASE }}
         >
            <div className="absolute inset-0 rounded-[4px] bg-surface ring-1 ring-inset ring-border" />
            {segmentos.map(s => (
               <div
                  key={s.key}
                  title={s.label}
                  className={cn("absolute inset-y-0 rounded-[4px]", s.className)}
                  style={{ left: `calc(${pos(s.de)}% + 1px)`, width: `calc(${pos(s.ate) - pos(s.de)}% - 2px)` }}
               />
            ))}
         </motion.div>

         {/* Marcos */}
         {marcos.map(m => (
            <Marco key={m.data} marco={m} />
         ))}

         {/* Hoje */}
         {hojeDentro ? (
            <motion.div
               className="pointer-events-none absolute top-0 bottom-0 z-10 flex w-0 flex-col items-center"
               style={{ left: `${hojePos}%` }}
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               transition={{ duration: 0.3, delay: 0.45, ease: EASE }}
            >
               <motion.span
                  className="block w-0.5 flex-1 origin-top rounded-full bg-accent"
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.35, delay: 0.45, ease: EASE }}
               />
               <span className="rounded-sm bg-accent px-1.5 py-0.5 text-[10px] font-semibold leading-none text-accent-foreground shadow-xs">
                  Hoje
               </span>
            </motion.div>
         ) : null}
      </div>
   );
}

function Marco({ marco }: { marco: MarcoNaLinha }) {
   return (
      <Tooltip>
         <TooltipTrigger asChild>
            <button
               type="button"
               className="group absolute top-1 bottom-[36px] z-[5] flex w-3 -translate-x-1/2 cursor-default justify-center rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring sm:top-0 sm:bottom-[28px]"
               style={{ left: `${marco.pos}%` }}
               aria-label={`${marco.label}: ${formatDate(marco.data)}`}
            >
               <span
                  className={cn(
                     "absolute bottom-0 w-px transition-colors group-hover:bg-foreground",
                     marco.job ? "bg-foreground/70" : "bg-border-strong",
                     marco.lane === 0 ? "top-3" : "top-[30px]",
                     "max-sm:top-0 max-sm:bottom-0",
                  )}
               />
            </button>
         </TooltipTrigger>
         <TooltipContent side="top" className="max-w-72">
            <p className="font-semibold">
               {marco.label} · {formatDate(marco.data)}
            </p>
            <p className="mt-0.5 text-background/75">{formatLongDate(marco.data)}</p>
            <p className="mt-1.5 leading-snug">{marco.descricao}</p>
         </TooltipContent>
      </Tooltip>
   );
}
