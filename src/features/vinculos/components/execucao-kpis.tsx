import { contarSituacoes } from "@/features/vinculos/lib/execucao.utils";
import type { ExecucaoDetalhada } from "@/features/vinculos/types/execucao.schema";
import { formatNumber } from "@/lib/format";

interface Tile {
   label: string;
   valor: string;
}

/** Indicadores da execução selecionada. */
export function ExecucaoKpis({ execucao }: { execucao: ExecucaoDetalhada }) {
   const total = execucao.alunos.length;
   const c = contarSituacoes(execucao.alunos);
   const boletos = execucao.alunos.reduce((soma, a) => soma + a.boletosRemovidos, 0);

   // Só os números que a lista e as respostas ao popup não mostram sozinhas.
   const tiles: Tile[] =
      execucao.tipo === "LIMPEZA_PRE_MATRICULA"
         ? [
              { label: "Alunos impactados", valor: formatNumber(total) },
              { label: "Boletos removidos", valor: formatNumber(boletos) },
           ]
         : [
              { label: "Vínculos encerrados", valor: formatNumber(total) },
              { label: "Pediram retorno", valor: formatNumber(c.RETORNO_PROXIMO_PERIODO) },
           ];

   return (
      <div className="grid grid-cols-2 gap-x-4 gap-y-5 border-y border-border py-5 sm:max-w-md">
         {tiles.map(t => (
            <div key={`${execucao.id}-${t.label}`} className="min-w-0">
               <p className="text-sm font-medium text-muted-foreground">{t.label}</p>
               <div className="mt-2 font-display text-[26px] font-medium leading-none text-foreground tabular">{t.valor}</div>
            </div>
         ))}
      </div>
   );
}
