import { AnimatePresence, motion } from "motion/react";

import { AutoHeight } from "@/features/comunicacoes/components/auto-height";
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
   onDecision?: (decisao: Decisao, motivo?: string) => Promise<unknown> | void;
   somenteLeitura?: boolean;
   className?: string;
}

/**
 * Prévia fiel do canal escolhido (e-mail no Outlook ou aviso no iPhone).
 * Troca de modelo/canal: a prévia nova surge por cima da antiga (crossfade, sem
 * espaço vazio) e a altura acompanha numa mola contínua.
 */
export function ComunicacaoPreview({ id, vars, canal, raw = false, onDecision, somenteLeitura, className }: ComunicacaoPreviewProps) {
   const modelo = getComunicacao(id);
   const efetivo: Canal = canal === "PUSH" && modelo.push ? "PUSH" : modelo.email ? "EMAIL" : "PUSH";

   return (
      <AutoHeight className={className}>
         <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
               key={`${id}:${efetivo}`}
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               transition={{ duration: 0.34, ease: [0.4, 0, 0.2, 1] }}
            >
               {efetivo === "PUSH" ? (
                  // Respiro para a sombra do aparelho não ser cortada pela moldura de altura.
                  <div className="pt-2 pb-10">
                     <PushPreview id={id} vars={vars} raw={raw} />
                  </div>
               ) : (
                  <EmailPreview id={id} vars={vars} raw={raw} onDecision={onDecision} somenteLeitura={somenteLeitura} />
               )}
            </motion.div>
         </AnimatePresence>
      </AutoHeight>
   );
}
