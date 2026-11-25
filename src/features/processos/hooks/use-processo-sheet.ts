import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";

/** Processo aberto no painel lateral (URL state: `?id=<protocolo>`). */
export function useProcessoSheet() {
   const [params, setParams] = useSearchParams();
   const id = params.get("id");

   const open = useCallback(
      (processoId: string) =>
         setParams(prev => {
            const next = new URLSearchParams(prev);
            next.set("id", processoId);
            return next;
         }),
      [setParams],
   );

   const close = useCallback(
      () =>
         setParams(prev => {
            const next = new URLSearchParams(prev);
            next.delete("id");
            return next;
         }),
      [setParams],
   );

   return { id, open, close };
}
