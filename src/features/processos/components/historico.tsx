import { Button } from "@/components/ui/button";
import { getComunicacao } from "@/features/comunicacoes";
import type { Envio, Evento, Processo } from "@/features/processos/types/processo.schema";
import { formatDateTime, formatRelative, plural } from "@/lib/format";
import { Check, ChevronRight, Mail, Smartphone } from "lucide-react";

const ENTREGA: Record<Envio["situacao"], string> = { ENVIADO: "Enviado", ENTREGUE: "Entregue", LIDO: "Lido" };

export function Historico({ processo, onVerEnvio }: { processo: Processo; onVerEnvio: (envio: Envio) => void }) {
   const momentos = new Map<string, { eventos: Evento[]; envios: Envio[] }>();
   for (const evento of processo.eventos) {
      const momento = momentos.get(evento.em) ?? { eventos: [], envios: [] };
      momento.eventos.push(evento);
      momentos.set(evento.em, momento);
   }
   for (const envio of processo.envios) {
      const momento = momentos.get(envio.em) ?? { eventos: [], envios: [] };
      momento.envios.push(envio);
      momentos.set(envio.em, momento);
   }
   const linhaDoTempo = Array.from(momentos).sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime());

   if (!linhaDoTempo.length) return <p className="text-sm text-muted-foreground">Nenhuma atividade registrada ainda.</p>;

   return (
      <ol aria-label="Histórico do processo, mais recentes primeiro" className="ml-2">
         {linhaDoTempo.map(([em, { eventos, envios }], index) => (
            <li key={em} className="relative flex flex-col gap-2 border-l border-border pr-1 pb-5 pl-5 last:border-transparent last:pb-0">
               <span
                  className="absolute top-1 left-0 grid size-4 -translate-x-1/2 place-items-center rounded-full bg-surface text-muted-foreground ring-3 ring-background"
                  aria-hidden
               >
                  {index === 0 ? <span className="size-2 rounded-full bg-accent" /> : <Check className="size-2.5" />}
               </span>
               <p className="text-xs text-muted-foreground tabular-nums">
                  <time dateTime={em}>{formatDateTime(em)}</time> · {formatRelative(em)}
               </p>
               {eventos.map(evento => (
                  <div key={evento.id} className="min-w-0">
                     <p className="text-sm font-medium">{evento.descricao}</p>
                     <p className="mt-0.5 text-xs text-muted-foreground">
                        {evento.ator} · {evento.setor}
                     </p>
                     {evento.detalhe ? (
                        <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{evento.detalhe}</p>
                     ) : null}
                  </div>
               ))}
               {envios.length > 0 ? (
                  <details className="group min-w-0">
                     <summary className="flex min-h-7 w-fit cursor-pointer list-none items-center gap-1 rounded-sm text-xs font-medium text-primary focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                        <ChevronRight aria-hidden className="size-3.5 group-open:rotate-90" />
                        {plural(envios.length, "comunicação registrada", "comunicações registradas")}
                     </summary>
                     <ul className="flex flex-col gap-1 pb-1">
                        {envios.map(envio => {
                           const Icon = envio.canal === "EMAIL" ? Mail : Smartphone;
                           return (
                              <li key={envio.id} className="min-w-0">
                                 <Button
                                    variant="ghost"
                                    className="h-auto min-h-10 w-full justify-start px-2 py-1 text-left whitespace-normal"
                                    onClick={() => onVerEnvio(envio)}
                                 >
                                    <Icon data-icon="inline-start" />
                                    <span className="min-w-0">
                                       <span className="block text-sm">{getComunicacao(envio.templateId)?.nome ?? envio.templateId}</span>
                                       <span className="block text-xs font-normal text-muted-foreground [overflow-wrap:anywhere]">
                                          {envio.canal === "EMAIL" ? "E-mail" : "Push"} · {ENTREGA[envio.situacao]} · {envio.para}
                                       </span>
                                    </span>
                                 </Button>
                              </li>
                           );
                        })}
                     </ul>
                  </details>
               ) : null}
            </li>
         ))}
      </ol>
   );
}
