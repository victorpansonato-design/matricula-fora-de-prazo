import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { nomeExibicao } from "@/features/processos/components/apresentacao-processo";
import { DeclaracaoDocumento } from "@/features/processos/components/declaracao-documento";
import type { Processo } from "@/features/processos/types/processo.schema";
import { formatDateTime } from "@/lib/format";
import { useRef } from "react";

export function DeclaracaoPreviewDialog({ processo, onClose }: { processo: Processo | null; onClose: () => void }) {
   const titulo = useRef<HTMLHeadingElement>(null);
   const origem = useRef<HTMLElement | null>(null);

   return (
      <Dialog open={!!processo} onOpenChange={open => !open && onClose()}>
         <DialogContent
            className="max-h-[90dvh] overflow-y-auto p-4 sm:max-w-[620px] sm:p-6"
            onOpenAutoFocus={event => {
               origem.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
               event.preventDefault();
               titulo.current?.focus();
            }}
            onCloseAutoFocus={event => {
               event.preventDefault();
               origem.current?.focus();
            }}
         >
            <DialogHeader>
               <DialogTitle ref={titulo} tabIndex={-1}>
                  Declaração de ciência
               </DialogTitle>
               <DialogDescription>
                  {processo
                     ? `${nomeExibicao(processo.aluno.nome)} · ${processo.declaracao.assinadaEm ? `Assinada em ${formatDateTime(processo.declaracao.assinadaEm)}` : "Aguardando assinatura"}`
                     : null}
               </DialogDescription>
            </DialogHeader>
            {processo ? <DeclaracaoDocumento processo={processo} /> : null}
         </DialogContent>
      </Dialog>
   );
}
