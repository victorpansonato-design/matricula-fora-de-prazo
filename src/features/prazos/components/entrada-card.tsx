import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { contagem, FASE_TONE, MARCOS } from "@/features/prazos/components/entrada-marcos";
import { EntradaTimeline } from "@/features/prazos/components/entrada-timeline";
import { getFaseEntrada } from "@/features/prazos/lib/entrada.utils";
import { FASE_LABEL, type Entrada, type FaseEntrada } from "@/features/prazos/types/entrada.schema";
import { daysUntil, formatDate, formatDayMonth } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Pencil } from "lucide-react";

function faseHint(entrada: Entrada, fase: FaseEntrada): string | null {
   if (fase === "FORA_DE_PRAZO") return contagem(daysUntil(entrada.fimForaDePrazo), "para o fim do fora de prazo");
   if (fase === "REGULAR") {
      const dias = daysUntil(entrada.fimMatriculaRegular);
      return dias <= 45 ? contagem(dias, "de matrícula regular") : `matrícula regular até ${formatDate(entrada.fimMatriculaRegular)}`;
   }
   return null;
}

interface EntradaCardProps {
   entrada: Entrada;
   hoje: string;
   podeEditar: boolean;
   onEditar: (entrada: Entrada) => void;
}

export function EntradaCard({ entrada, hoje, podeEditar, onEditar }: EntradaCardProps) {
   const fase = getFaseEntrada(entrada, hoje);
   const hint = faseHint(entrada, fase);
   const encerrada = fase === "ENCERRADO";

   return (
      <article
         className={cn(
            "rounded-xl border border-border bg-card p-5 shadow-card transition-colors",
            fase === "FORA_DE_PRAZO" && "border-warning/50",
            encerrada && "bg-surface",
         )}
      >
         <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
               <h3
                  className={cn(
                     "font-display text-lg font-medium leading-none tabular",
                     encerrada ? "text-muted-foreground" : "text-foreground",
                  )}
               >
                  {entrada.codigo}
               </h3>
               <span className="text-sm text-muted-foreground">{entrada.nome}</span>
               <Badge tone={FASE_TONE[fase]} dot size="sm">
                  {FASE_LABEL[fase]}
               </Badge>
               {hint ? (
                  <span
                     className={cn("text-xs", fase === "FORA_DE_PRAZO" ? "font-medium text-warning-foreground" : "text-muted-foreground")}
                  >
                     {hint}
                  </span>
               ) : null}
            </div>
            <div className="flex items-center gap-3">
               <span className="text-[11px] text-muted-foreground">
                  Atualizado por {entrada.atualizadoPor} em {formatDayMonth(entrada.atualizadoEm)}
               </span>
               {podeEditar ? (
                  <Button variant="outline" size="sm" className="h-8 gap-1.5 px-2.5 text-xs" onClick={() => onEditar(entrada)}>
                     <Pencil className="size-3.5" aria-hidden />
                     Editar
                  </Button>
               ) : null}
            </div>
         </header>

         <div className="mt-4">
            <EntradaTimeline entrada={entrada} hoje={hoje} />
         </div>

         <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border pt-4 sm:grid-cols-3 lg:grid-cols-6">
            {MARCOS.map(m => {
               const data = entrada[m.key];
               const passou = data < hoje;
               return (
                  <div key={m.key} className="min-w-0">
                     <dt className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                        <span className="truncate">{m.label}</span>
                        {m.automatico ? (
                           <span className="rounded-[3px] bg-muted px-1 py-px font-mono text-[9.5px] tracking-normal text-muted-foreground">
                              D+1
                           </span>
                        ) : null}
                     </dt>
                     <dd className={cn("mt-1 text-sm font-medium tabular", passou ? "text-muted-foreground" : "text-foreground")}>
                        {formatDate(data)}
                     </dd>
                  </div>
               );
            })}
         </dl>

         <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs text-muted-foreground">Parcelas removidas na limpeza</span>
            {entrada.parcelasRemovidas.length > 0 ? (
               entrada.parcelasRemovidas.map(p => (
                  <Badge key={p} variant="outline" size="sm" className="font-mono tabular">
                     {p}
                  </Badge>
               ))
            ) : (
               <span className="text-xs text-muted-foreground">nenhuma</span>
            )}
         </div>
      </article>
   );
}
