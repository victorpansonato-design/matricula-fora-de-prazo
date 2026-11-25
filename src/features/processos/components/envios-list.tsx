import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ComunicacaoPreview, getComunicacao } from "@/features/comunicacoes";
import { useProcessoAction } from "@/features/processos/api/processo.mutations";
import { processoVars } from "@/features/processos/lib/processo.utils";
import type { Envio, Processo } from "@/features/processos/types/processo.schema";
import { formatDateTime } from "@/lib/format";
import { CheckCheck, ChevronRight, Mail, Smartphone } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

const SITUACAO: Record<Envio["situacao"], { label: string; tone: "neutral" | "primary" | "success" }> = {
   ENVIADO: { label: "Enviado", tone: "neutral" },
   ENTREGUE: { label: "Entregue", tone: "primary" },
   LIDO: { label: "Lido", tone: "success" },
};

export function EnviosList({ processo }: { processo: Processo }) {
   const [aberto, setAberto] = useState<Envio | null>(null);
   const action = useProcessoAction();
   const envios = [...processo.envios].reverse();
   const vars = processoVars(processo);
   const podeDecidirPeloEmail = aberto?.templateId.startsWith("COORD_") && processo.status === "AGUARDANDO_COORDENACAO";

   return (
      <>
         <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border">
            {envios.map((envio, i) => {
               const modelo = getComunicacao(envio.templateId);
               const Icon = envio.canal === "EMAIL" ? Mail : Smartphone;
               const sit = SITUACAO[envio.situacao];
               return (
                  <motion.li
                     key={envio.id}
                     initial={{ opacity: 0 }}
                     animate={{ opacity: 1 }}
                     transition={{ delay: Math.min(i, 12) * 0.02 }}
                  >
                     <button
                        type="button"
                        onClick={() => setAberto(envio)}
                        className="group flex w-full cursor-pointer items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-surface"
                     >
                        <span className="grid size-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground transition-colors group-hover:bg-primary-soft group-hover:text-primary">
                           <Icon className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                           <span className="block truncate text-sm font-medium">{modelo?.nome ?? envio.templateId}</span>
                           <span className="block truncate text-xs text-muted-foreground">
                              {envio.canal === "EMAIL" ? "E-mail" : "Push"} · {envio.para}
                           </span>
                        </span>
                        <span className="hidden flex-col items-end gap-1 sm:flex">
                           <Badge tone={sit.tone} size="sm">
                              {envio.situacao === "LIDO" ? <CheckCheck className="size-3" /> : null}
                              {sit.label}
                           </Badge>
                           <span className="font-mono text-[10.5px] text-muted-foreground tabular">{formatDateTime(envio.em)}</span>
                        </span>
                        <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                     </button>
                  </motion.li>
               );
            })}
         </ul>

         <Dialog open={!!aberto} onOpenChange={open => !open && setAberto(null)}>
            <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-[860px]">
               <DialogHeader>
                  <DialogTitle>{aberto ? (getComunicacao(aberto.templateId)?.nome ?? "Comunicação") : ""}</DialogTitle>
                  <DialogDescription>
                     {aberto
                        ? `${aberto.canal === "EMAIL" ? "E-mail" : "Push"} enviado em ${formatDateTime(aberto.em)} para ${aberto.para}`
                        : ""}
                  </DialogDescription>
               </DialogHeader>
               {aberto ? (
                  <ComunicacaoPreview
                     id={aberto.templateId as Parameters<typeof ComunicacaoPreview>[0]["id"]}
                     canal={aberto.canal}
                     vars={{ ...vars, DATA_ENVIO: formatDateTime(aberto.em) }}
                     onDecision={
                        podeDecidirPeloEmail
                           ? (decisao: "APROVADO" | "NEGADO", motivo?: string) =>
                                action.mutate({ id: processo.id, action: { type: "decidir", decisao, canal: "EMAIL", motivo } })
                           : undefined
                     }
                  />
               ) : null}
            </DialogContent>
         </Dialog>
      </>
   );
}
