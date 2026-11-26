import { useEffect, useState, type ReactNode } from "react";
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

export function DelayedLoading({ children }: { children: ReactNode }) {
   const [visible, setVisible] = useState(false);
   useEffect(() => {
      const timer = window.setTimeout(() => setVisible(true), 150);
      return () => window.clearTimeout(timer);
   }, []);
   return <>{visible && children}</>;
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
   const slots = { loading: <DelayedLoading>{loading}</DelayedLoading>, error: error ?? fallbackError, empty, content: children };

   return (
      <div className={className}>
         <span role="status" className="sr-only">{state === "loading" ? "Carregando" : state === "error" ? "Falha no carregamento" : state === "empty" ? "Nenhum resultado" : ""}</span>
         <div aria-busy={state === "loading" || undefined}>{slots[state]}</div>
      </div>
   );
}
