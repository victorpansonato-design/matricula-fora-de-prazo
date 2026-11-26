/**
 * Contêiner padrão para estados assíncronos (loading / erro / vazio / conteúdo).
 *
 * Centraliza o ternário de renderização e anima a troca entre estados com
 * fade + deslize sutil de entrada e saída. Use em qualquer bloco que dependa
 * de dados remotos (listas, tabelas, dashboards).
 *
 * Prioridade: loading → error → empty → children.
 *
 * Sem `error` explícito, o erro nunca fica em branco: mostra uma mensagem
 * padrão e, se houver `onRetry`, o botão "Tentar novamente".
 */
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

interface AsyncStateProps {
   isLoading: boolean;
   isError?: boolean;
   isEmpty?: boolean;
   loading: ReactNode;
   error?: ReactNode;
   empty?: ReactNode;
   /** Recarrega os dados (ex.: `refetch` do TanStack Query). Usado no erro padrão. */
   onRetry?: () => void;
   children: ReactNode;
   className?: string;
}

export function RetryButton({ onRetry }: { onRetry: () => void }) {
   return (
      <Button variant="outline" onClick={() => onRetry()}>
         <RotateCcw className="size-4" /> Tentar novamente
      </Button>
   );
}

export function AsyncState({ isLoading, isError, isEmpty, loading, error, empty, onRetry, children, className }: AsyncStateProps) {
   const state = isLoading ? "loading" : isError ? "error" : isEmpty ? "empty" : "content";
   const fallbackError = (
      <EmptyState
         tone="error"
         icon={AlertTriangle}
         title="Não foi possível carregar os dados"
         hint="Verifique a conexão e tente de novo. Se o problema continuar, avise o suporte."
         actions={onRetry ? <RetryButton onRetry={onRetry} /> : null}
      />
   );
   const slots = { loading, error: error ?? fallbackError, empty, content: children };

   return (
      <AnimatePresence mode="wait" initial={false}>
         <motion.div
            key={state}
            className={className}
            aria-busy={state === "loading" || undefined}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
         >
            {slots[state]}
         </motion.div>
      </AnimatePresence>
   );
}
