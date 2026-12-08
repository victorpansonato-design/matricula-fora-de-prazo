import { motion } from "motion/react";
import { useState } from "react";

import { formatNumber, formatPercent } from "@/lib/format";
import { easeOut } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface Fatia {
   key: string;
   label: string;
   valor: number;
   /** Cor da fatia (ex.: `var(--tipo-calouro)`). Segue a categoria, nunca a posição. */
   cor: string;
   onClick?: () => void;
}

const TAMANHO = 184;
const ESPESSURA = 24;
const RAIO = (TAMANHO - ESPESSURA) / 2;
const CIRCUNFERENCIA = 2 * Math.PI * RAIO;
/** Respiro entre fatias, na cor da superfície. */
const VAO = 2;
const DESENHO = { duration: 0.7, ease: easeOut } as const;

/**
 * Rosca de parte e todo. O centro mostra o total e, ao passar o mouse ou focar
 * uma fatia ou linha da legenda, o número e a fatia daquela categoria.
 * A legenda traz nome, quantidade e percentual: a leitura nunca depende só da cor.
 */
export function Rosca({ itens, unidade }: { itens: Fatia[]; unidade: [singular: string, plural: string] }) {
   const [ativa, setAtiva] = useState<string | null>(null);
   const total = itens.reduce((acc, i) => acc + i.valor, 0);
   const comValor = itens.filter(i => i.valor > 0);
   const vao = comValor.length > 1 ? VAO : 0;
   const destaque = itens.find(i => i.key === ativa);

   // Início de cada fatia = soma das anteriores.
   const arcos = comValor.map((item, index) => ({
      ...item,
      inicio: comValor.slice(0, index).reduce((acc, anterior) => acc + anterior.valor, 0),
   }));

   const centroValor = destaque ? destaque.valor : total;
   const centroRotulo = destaque ? formatPercent(total ? destaque.valor / total : 0) : centroValor === 1 ? unidade[0] : unidade[1];
   const resumo = comValor.map(i => `${i.label}: ${formatNumber(i.valor)} (${formatPercent(i.valor / total)})`).join("; ");

   return (
      // Lado a lado só quando o próprio card comporta (container query), não pela largura da tela.
      <div className="@container w-full">
         <div className="flex flex-col items-center gap-6 @md:flex-row @md:gap-8">
            <div className="relative shrink-0" style={{ width: TAMANHO, height: TAMANHO }}>
               <svg
                  viewBox={`0 0 ${TAMANHO} ${TAMANHO}`}
                  width={TAMANHO}
                  height={TAMANHO}
                  className="-rotate-90"
                  role="img"
                  aria-label={`${formatNumber(total)} ${unidade[1]}. ${resumo}`}
               >
                  <circle cx={TAMANHO / 2} cy={TAMANHO / 2} r={RAIO} fill="none" stroke="var(--muted)" strokeWidth={ESPESSURA} />
                  {arcos.map(arco => {
                     const comprimento = Math.max(0, (arco.valor / total) * CIRCUNFERENCIA - vao);
                     const deslocamento = -(arco.inicio / total) * CIRCUNFERENCIA;
                     return (
                        <motion.circle
                           key={arco.key}
                           cx={TAMANHO / 2}
                           cy={TAMANHO / 2}
                           r={RAIO}
                           fill="none"
                           stroke={arco.cor}
                           strokeWidth={ESPESSURA}
                           initial={{ strokeDasharray: `0 ${CIRCUNFERENCIA}`, strokeDashoffset: deslocamento }}
                           animate={{
                              strokeDasharray: `${comprimento} ${CIRCUNFERENCIA}`,
                              strokeDashoffset: deslocamento,
                              opacity: ativa && ativa !== arco.key ? 0.28 : 1,
                           }}
                           transition={{ ...DESENHO, opacity: { duration: 0.16 } }}
                           style={{ pointerEvents: "stroke", cursor: arco.onClick ? "pointer" : undefined }}
                           onPointerEnter={() => setAtiva(arco.key)}
                           onPointerLeave={() => setAtiva(null)}
                           onClick={arco.onClick}
                        />
                     );
                  })}
               </svg>
               <div aria-hidden className="pointer-events-none absolute inset-0 grid place-content-center text-center">
                  <span className="text-3xl leading-none font-semibold tracking-tight tabular">{formatNumber(centroValor)}</span>
                  <span className="mt-1.5 max-w-28 truncate text-xs text-muted-foreground">{centroRotulo}</span>
                  {destaque ? (
                     <span className="mt-0.5 max-w-28 truncate text-[11px] font-medium text-foreground">{destaque.label}</span>
                  ) : null}
               </div>
            </div>

            <ul className="w-full min-w-0 flex-1 space-y-0.5">
               {itens.map(item => {
                  const Comp = item.onClick ? "button" : "div";
                  const pct = total ? item.valor / total : 0;
                  return (
                     <li key={item.key}>
                        <Comp
                           type={item.onClick ? "button" : undefined}
                           onClick={item.onClick}
                           onPointerEnter={() => setAtiva(item.key)}
                           onPointerLeave={() => setAtiva(null)}
                           onFocus={() => setAtiva(item.key)}
                           onBlur={() => setAtiva(null)}
                           className={cn(
                              "group -mx-2 grid min-h-8 w-[calc(100%+1rem)] grid-cols-[auto_minmax(0,1fr)_auto_2.75rem] items-center gap-2.5 rounded-md px-2 text-left transition-colors",
                              item.onClick &&
                                 "cursor-pointer hover:bg-surface focus-visible:bg-surface focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                              ativa && ativa !== item.key && "opacity-60",
                           )}
                        >
                           <span aria-hidden className="size-2.5 rounded-[3px]" style={{ background: item.cor }} />
                           <span className="truncate text-sm text-muted-foreground transition-colors group-hover:text-foreground">
                              {item.label}
                           </span>
                           <span className="text-sm font-medium tabular">{formatNumber(item.valor)}</span>
                           <span className="text-right text-xs text-muted-foreground tabular">{formatPercent(pct)}</span>
                        </Comp>
                     </li>
                  );
               })}
            </ul>
         </div>
      </div>
   );
}
