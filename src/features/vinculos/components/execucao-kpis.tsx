import { Badge } from "@/components/ui/badge";
import { contarSituacoes } from "@/features/vinculos/lib/execucao.utils";
import type { ExecucaoDetalhada } from "@/features/vinculos/types/execucao.schema";
import { formatDate, formatNumber, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { addDays, parseISO } from "date-fns";
import { motion } from "motion/react";
import type { ReactNode } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

interface Tile {
   label: string;
   valor: ReactNode;
   hint: ReactNode;
}

/** Indicadores da execução selecionada. */
export function ExecucaoKpis({ execucao }: { execucao: ExecucaoDetalhada }) {
   const total = execucao.alunos.length;
   const c = contarSituacoes(execucao.alunos);
   const vespera = formatDate(addDays(parseISO(execucao.executadaEm), -1));
   const exibido = total - c.SEM_ACESSO;
   const boletos = execucao.alunos.reduce((soma, a) => soma + a.boletosRemovidos, 0);

   const tiles: Tile[] =
      execucao.tipo === "LIMPEZA_PRE_MATRICULA"
         ? [
              { label: "Alunos impactados", valor: formatNumber(total), hint: `Veteranos sem rematrícula confirmada até ${vespera}` },
              { label: "Pré-matrículas removidas", valor: formatNumber(total), hint: "Uma por aluno" },
              {
                 label: "Boletos removidos",
                 valor: formatNumber(boletos),
                 hint: `Média de ${(total ? boletos / total : 0).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} por aluno`,
              },
              {
                 label: "Parcelas",
                 valor: (
                    <span className="flex flex-wrap gap-1.5 pt-1">
                       {execucao.parcelas.map(p => (
                          <Badge key={p} variant="outline" size="sm" className="font-mono tabular">
                             {p}
                          </Badge>
                       ))}
                    </span>
                 ),
                 hint: "Competências com boleto removido",
              },
           ]
         : [
              { label: "Vínculos encerrados", valor: formatNumber(total), hint: `Não renovaram até ${vespera}` },
              {
                 label: "Pediram retorno",
                 valor: formatNumber(c.RETORNO_PROXIMO_PERIODO),
                 hint: `${formatPercent(total ? c.RETORNO_PROXIMO_PERIODO / total : 0)} dos encerrados, para a próxima entrada`,
              },
              {
                 label: "Viram o popup",
                 valor: formatNumber(exibido),
                 hint: `${formatPercent(total ? exibido / total : 0)} entraram no portal depois`,
              },
              { label: "Sem acesso ao portal", valor: formatNumber(c.SEM_ACESSO), hint: "Não entraram desde a execução" },
           ];

   return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
         {tiles.map((t, i) => (
            <motion.div
               key={`${execucao.id}-${t.label}`}
               initial={{ opacity: 0, y: 6 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 0.25, delay: i * 0.04, ease: EASE }}
               className="rounded-xl border border-border bg-card p-4 shadow-card"
            >
               <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">{t.label}</p>
               <div
                  className={cn(
                     "mt-2 text-foreground",
                     typeof t.valor === "string" && "font-display text-[26px] font-medium leading-none tabular",
                  )}
               >
                  {t.valor}
               </div>
               <p className="mt-2 text-xs leading-snug text-muted-foreground">{t.hint}</p>
            </motion.div>
         ))}
      </div>
   );
}
