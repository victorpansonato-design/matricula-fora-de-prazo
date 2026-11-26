import { Clock3 } from "lucide-react";
import { useRef, type ReactNode } from "react";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export function FrameModal({
   open,
   titulo,
   onDismiss,
   width = 480,
   children,
}: {
   open: boolean;
   titulo: string;
   onDismiss?: () => void;
   width?: number;
   children: ReactNode;
}) {
   const origem = useRef<HTMLElement | null>(null);
   return (
      <Dialog
         open={open}
         onOpenChange={next => {
            if (!next) onDismiss?.();
         }}
      >
         <DialogContent
            aria-describedby={undefined}
            showCloseButton={false}
            className="max-h-[90dvh] gap-0 overflow-y-auto rounded-2xl border-0 bg-white p-0 text-left font-sans text-[#1f2937] shadow-xl"
            style={{ maxWidth: `min(calc(100% - 2rem), ${width}px)` }}
            onOpenAutoFocus={() => {
               origem.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
            }}
            onCloseAutoFocus={e => {
               if (origem.current?.isConnected) {
                  e.preventDefault();
                  origem.current.focus();
               }
            }}
         >
            <DialogTitle className="sr-only">{titulo}</DialogTitle>
            {children}
         </DialogContent>
      </Dialog>
   );
}

export function Spinner({ className }: { className?: string }) {
   return <Clock3 className={`size-4 ${className ?? ""}`} aria-hidden />;
}
