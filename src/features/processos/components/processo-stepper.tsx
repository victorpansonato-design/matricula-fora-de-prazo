import { ETAPAS, STATUS_META } from "@/features/processos/lib/catalogo";
import type { Processo } from "@/features/processos/types/processo.schema";
import { cn } from "@/lib/utils";
import { Check, Circle, Minus } from "lucide-react";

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

   const lista = (
      <ol className={cn("grid grid-cols-5 gap-1", !dense && "sm:gap-2")} aria-label="Etapas do processo">
         {ETAPAS.map((etapa, i) => {
            const feita = concluido || i < atual;
            const corrente = !concluido && i === atual;
            const parou = interrompido && corrente;
            const estado = feita ? "concluída" : parou ? "interrompida" : corrente ? "etapa atual" : "pendente";

            return (
               <li key={etapa.key} className="min-w-0" aria-current={corrente ? "step" : undefined} title={`${etapa.label} · ${estado}`}>
                  <span className="sr-only">
                     {etapa.label}: {estado}
                  </span>
                  <span aria-hidden className="flex items-center gap-1">
                     <span
                        className={cn(
                           "grid shrink-0 place-items-center rounded-full",
                           dense ? "size-5" : "size-6",
                           feita
                              ? "bg-primary-soft text-primary"
                              : corrente && !parou
                                ? "bg-accent text-accent-foreground"
                                : "bg-muted text-muted-foreground",
                        )}
                     >
                        {feita ? (
                           <Check className="size-3" />
                        ) : parou ? (
                           <Minus className="size-3" />
                        ) : (
                           <Circle className={cn("size-2", corrente && "fill-current")} />
                        )}
                     </span>
                     {i < ETAPAS.length - 1 ? <span className={cn("h-px flex-1", feita ? "bg-primary/45" : "bg-border")} /> : null}
                  </span>
                  {!dense ? (
                     <span
                        aria-hidden
                        className={cn(
                           "mt-1.5 hidden text-sm leading-tight whitespace-normal sm:block",
                           corrente && "font-semibold text-foreground",
                        )}
                     >
                        {etapa.key === "coordenacao" ? (
                           <>
                              <span className="sm:hidden">Decisão</span>
                              <span className="hidden sm:inline">{etapa.label}</span>
                           </>
                        ) : (
                           etapa.label
                        )}
                     </span>
                  ) : null}
               </li>
            );
         })}
      </ol>
   );
   if (dense) return lista;
   const etapaAtual = ETAPAS[Math.min(atual, ETAPAS.length - 1)]!;
   return (
      <div>
         {lista}
         {/* No celular os cinco rótulos não cabem lado a lado: mostra só a etapa em foco. */}
         <p aria-hidden className="mt-2 text-sm sm:hidden">
            {concluido ? (
               <strong className="font-semibold">Acesso liberado</strong>
            ) : (
               <>
                  Etapa {atual + 1} de {ETAPAS.length} · <strong className="font-semibold">{etapaAtual.label}</strong>
                  {interrompido ? " (interrompida)" : ""}
               </>
            )}
         </p>
      </div>
   );
}
