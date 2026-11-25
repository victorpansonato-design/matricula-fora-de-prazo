import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatNumber, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";

export interface Barra {
   key: string;
   label: string;
   valor: number;
   detalhe?: string;
   onClick?: () => void;
   destaque?: boolean;
}

/** Barras horizontais de série única (magnitude). Rótulos em tinta de texto, nunca na cor da barra. */
export function Barras({ itens, total }: { itens: Barra[]; total?: number }) {
   const max = Math.max(1, ...itens.map(i => i.valor));
   const soma = total ?? itens.reduce((acc, i) => acc + i.valor, 0);

   return (
      <ul className="space-y-2.5">
         {itens.map((item, i) => {
            const pct = soma ? item.valor / soma : 0;
            const Comp = item.onClick ? "button" : "div";
            return (
               <li key={item.key}>
                  <Tooltip>
                     <TooltipTrigger asChild>
                        <Comp
                           type={item.onClick ? "button" : undefined}
                           onClick={item.onClick}
                           className={cn(
                              "group grid w-full grid-cols-[minmax(110px,160px)_1fr_auto] items-center gap-3 text-left",
                              item.onClick && "cursor-pointer",
                           )}
                        >
                           <span className="truncate text-[13px] text-muted-foreground transition-colors group-hover:text-foreground">
                              {item.label}
                           </span>
                           <span className="relative h-6 overflow-hidden rounded-[4px] bg-muted/70">
                              <motion.span
                                 className={cn(
                                    "absolute inset-y-0 left-0 rounded-[4px] transition-opacity group-hover:opacity-90",
                                    item.destaque ? "bg-primary" : "bg-primary/75",
                                 )}
                                 initial={{ width: 0 }}
                                 animate={{ width: `${(item.valor / max) * 100}%` }}
                                 transition={{ duration: 0.7, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                              />
                           </span>
                           <span className="w-14 text-right font-mono text-[13px] font-medium tabular">{formatNumber(item.valor)}</span>
                        </Comp>
                     </TooltipTrigger>
                     <TooltipContent side="top">
                        <span className="font-medium">{item.label}</span> · {formatNumber(item.valor)} ({formatPercent(pct)})
                        {item.detalhe ? <span className="block opacity-80">{item.detalhe}</span> : null}
                     </TooltipContent>
                  </Tooltip>
               </li>
            );
         })}
      </ul>
   );
}
