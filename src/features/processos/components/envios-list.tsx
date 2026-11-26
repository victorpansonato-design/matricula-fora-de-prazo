import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ComunicacaoPreview, getComunicacao } from "@/features/comunicacoes";
import { useProcessoAction } from "@/features/processos/api/processo.mutations";
import { processoVars } from "@/features/processos/lib/processo.utils";
import type { Envio, Processo } from "@/features/processos/types/processo.schema";
import { formatDateTime } from "@/lib/format";
import { useRef } from "react";

export type EnvioSelecionado = Envio | "COORD_SOLICITACAO";

export function EnvioPreviewDialog({
   processo,
   envio,
   onClose,
}: {
   processo: Processo;
   envio: EnvioSelecionado | null;
   onClose: () => void;
}) {
   const action = useProcessoAction();
   const tituloRef = useRef<HTMLHeadingElement>(null);
   const origemRef = useRef<HTMLElement | null>(null);
   const id = envio === "COORD_SOLICITACAO" ? envio : envio?.templateId;
   const modelo = id ? getComunicacao(id) : undefined;
   const data = envio && envio !== "COORD_SOLICITACAO" ? envio.em : (processo.coordenacao.notificadoEm ?? processo.atualizadoEm);
   const destinatario = envio && envio !== "COORD_SOLICITACAO" ? envio.para : processo.coordenador.email;
   const canal = envio && envio !== "COORD_SOLICITACAO" ? envio.canal : "EMAIL";
   const podeDecidir =
      canal === "EMAIL" && (id === "COORD_SOLICITACAO" || id === "COORD_LEMBRETE") && processo.status === "AGUARDANDO_COORDENACAO";
   const registrarDecisao = podeDecidir
      ? async (decisao: "APROVADO" | "NEGADO", motivo?: string) => {
           await action.mutateAsync({ id: processo.id, action: { type: "decidir", decisao, canal: "EMAIL", motivo } });
        }
      : undefined;

   return (
      <Dialog
         open={!!envio}
         onOpenChange={open => {
            if (!open && !action.isPending) onClose();
         }}
      >
         <DialogContent
            className="max-h-[92dvh] overflow-y-auto p-4 sm:max-w-[860px] sm:p-6"
            onOpenAutoFocus={event => {
               origemRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
               event.preventDefault();
               tituloRef.current?.focus();
            }}
            onCloseAutoFocus={event => {
               event.preventDefault();
               const origem = origemRef.current;
               if (origem?.isConnected && origem.getClientRects().length) origem.focus();
               else document.getElementById("passaporte-titulo")?.focus();
            }}
         >
            <DialogHeader>
               <DialogTitle ref={tituloRef} tabIndex={-1}>
                  {modelo?.nome ?? "Comunicação"}
               </DialogTitle>
               <DialogDescription className="[overflow-wrap:anywhere]">
                  {canal === "EMAIL" ? "E-mail" : "Push"} · {formatDateTime(data)} · {destinatario} · Simulação
               </DialogDescription>
            </DialogHeader>
            {modelo ? (
               <ComunicacaoPreview
                  id={modelo.id}
                  canal={canal}
                  vars={{ ...processoVars(processo), DATA_ENVIO: formatDateTime(data) }}
                  onDecision={registrarDecisao}
                  somenteLeitura={!registrarDecisao}
               />
            ) : (
               <p className="text-sm text-muted-foreground">Este modelo de comunicação não está disponível para prévia.</p>
            )}
         </DialogContent>
      </Dialog>
   );
}
