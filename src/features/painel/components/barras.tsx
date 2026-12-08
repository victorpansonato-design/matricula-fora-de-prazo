import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatNumber, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";


export interface Barra {
   key: string;
   label: string;
   valor: number;
   detalhe?: string;
   onClick?: () => void;
   destaque?: boolean;
   /** Cor da barra (ex.: `var(--etapa-ava)`). Sem ela, usa o azul primário. */
   cor?: string;
}

/** Barras horizontais de série única (magnitude). Rótulos em tinta de texto, nunca na cor da barra. */
export function Barras({ itens, total }: { itens: Barra[]; total?: number }) {
   const max = Math.max(1, ...itens.map(i => i.valor));
   const soma = total ?? itens.reduce((acc, i) => acc + i.valor, 0);

   return (
      <ul className="space-y-2.5">
         {itens.map(item => {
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
                              "group grid min-h-8 w-full grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-3 text-left",
                              item.onClick && "cursor-pointer",
                           )}
                        >
                           <span className="truncate text-sm text-muted-foreground transition-colors group-hover:text-foreground">
                              {item.label}
                           </span>
                           <span className="relative h-6 overflow-hidden rounded-[4px] bg-muted/70">
                              <span aria-hidden
                                 className={cn(
                                    "absolute inset-y-0 left-0 rounded-[4px] transition-opacity group-hover:opacity-90",
                                    !item.cor && (item.destaque ? "bg-primary" : "bg-primary/75"),
                                 )}
                                 style={{
                                    width: `${(item.valor / max) * 100}%`,
                                    background: item.cor,
                                 }}
                              />
                           </span>
                           <span className="min-w-7 text-right text-sm font-medium tabular">{formatNumber(item.valor)}</span>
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
