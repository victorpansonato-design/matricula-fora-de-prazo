import { entradaRotulo, TIPO_EXECUCAO_LABEL } from "@/features/vinculos/lib/execucao.utils";
import type { ExecucaoDetalhada } from "@/features/vinculos/types/execucao.schema";
import { formatDate } from "@/lib/format";

interface ExecucaoSelectorProps {
   execucoes: ExecucaoDetalhada[];
   selecionada: string;
   onSelect: (id: string) => void;
}

export function ExecucaoSelector({ execucoes, selecionada, onSelect }: ExecucaoSelectorProps) {
   return (
      <label className="grid min-w-0 gap-1.5 text-sm font-medium sm:max-w-xl">
         Execução
         <select
            className="min-h-11 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm text-foreground"
            value={selecionada}
            onChange={e => onSelect(e.target.value)}
         >
            {execucoes.map(ex => (
               <option key={ex.id} value={ex.id}>
                  {formatDate(ex.executadaEm)} · {TIPO_EXECUCAO_LABEL[ex.tipo]} · {entradaRotulo(ex)}
               </option>
            ))}
         </select>
      </label>
   );
}
