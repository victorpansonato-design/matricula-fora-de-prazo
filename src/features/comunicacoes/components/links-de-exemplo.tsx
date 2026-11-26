import { useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

/** Permite inspecionar os destinos provisórios sem sair da simulação. */
export function LinksDeExemplo({ children }: { children: ReactNode }) {
   const [destino, setDestino] = useState<string>();
   const origem = useRef<HTMLAnchorElement | null>(null);
   return (
      <div
         onClick={event => {
            const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
            if (!(link instanceof HTMLAnchorElement)) return;
            event.preventDefault();
            origem.current = link;
            setDestino(link.getAttribute("href") ?? "");
         }}
      >
         {children}
         <Dialog
            open={!!destino}
            onOpenChange={open => {
               if (!open) setDestino(undefined);
            }}
         >
            <DialogContent
               onCloseAutoFocus={event => {
                  event.preventDefault();
                  origem.current?.focus();
               }}
            >
               <DialogTitle>Destino do link</DialogTitle>
               <DialogDescription>Este endereço é ilustrativo. O envio e a abertura do serviço externo são simulados.</DialogDescription>
               <p className="break-all text-sm">{destino}</p>
               <Button variant="outline" className="min-h-11 justify-self-start" onClick={() => setDestino(undefined)}>
                  Voltar à mensagem
               </Button>
            </DialogContent>
         </Dialog>
      </div>
   );
}
