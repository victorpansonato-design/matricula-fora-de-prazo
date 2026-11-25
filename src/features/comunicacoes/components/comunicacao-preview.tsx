import { AnimatePresence, motion } from "motion/react";

import { EmailPreview } from "@/features/comunicacoes/components/email-preview";
import { PushPreview } from "@/features/comunicacoes/components/push-preview";
import { getComunicacao } from "@/features/comunicacoes/lib/catalogo";
import type { Canal, Decisao } from "@/features/comunicacoes/types/comunicacao";
import type { ComunicacaoId, ComunicacaoVars } from "@/features/comunicacoes/types/comunicacao-id";

export interface ComunicacaoPreviewProps {
   id: ComunicacaoId;
   vars: ComunicacaoVars;
   canal: Canal;
   raw?: boolean;
   onDecision?: (decisao: Decisao, motivo?: string) => void;
   className?: string;
}

/** Prévia fiel do canal escolhido (e-mail no Outlook ou aviso no app). */
export function ComunicacaoPreview({ id, vars, canal, raw = false, onDecision, className }: ComunicacaoPreviewProps) {
   const modelo = getComunicacao(id);
   const efetivo: Canal = canal === "PUSH" && modelo.push ? "PUSH" : modelo.email ? "EMAIL" : "PUSH";

   return (
      <AnimatePresence mode="wait" initial={false}>
         <motion.div
            key={`${id}:${efetivo}`}
            className={className}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
         >
            {efetivo === "PUSH" ? (
               <PushPreview id={id} vars={vars} raw={raw} />
            ) : (
               <EmailPreview id={id} vars={vars} raw={raw} onDecision={onDecision} />
            )}
         </motion.div>
      </AnimatePresence>
   );
}
