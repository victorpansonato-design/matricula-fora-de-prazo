import { useCallback, useEffect } from "react";
import { useSearchParams } from "react-router-dom";

import { COMUNICACOES, getComunicacao, isComunicacaoId } from "@/features/comunicacoes/lib/catalogo";
import type { Canal } from "@/features/comunicacoes/types/comunicacao";
import type { ComunicacaoId } from "@/features/comunicacoes/types/comunicacao-id";

/** Comunicação e canal selecionados na galeria (`?modelo=` e `?canal=push`). */
export function useComunicacaoParams() {
   const [params, setParams] = useSearchParams();

   const legado = params.get("id");
   const idParam = params.get("modelo") ?? legado;
   useEffect(() => {
      if (!isComunicacaoId(legado)) return;
      setParams(
         prev => {
            const novos = new URLSearchParams(prev);
            if (novos.get("id") === legado) {
               if (!novos.has("modelo")) novos.set("modelo", legado);
               novos.delete("id");
            }
            return novos;
         },
         { replace: true },
      );
   }, [legado, setParams]);
   const id: ComunicacaoId = isComunicacaoId(idParam) ? idParam : COMUNICACOES[0].id;
   const modelo = getComunicacao(id);
   const canal: Canal = params.get("canal") === "push" && modelo.push ? "PUSH" : modelo.email ? "EMAIL" : "PUSH";

   const setId = useCallback(
      (next: ComunicacaoId) =>
         setParams(
            prev => {
               const p = new URLSearchParams(prev);
               p.set("modelo", next);
               return p;
            },
            { replace: true },
         ),
      [setParams],
   );

   const setCanal = useCallback(
      (next: Canal) =>
         setParams(
            prev => {
               const p = new URLSearchParams(prev);
               if (next === "PUSH") p.set("canal", "push");
               else p.delete("canal");
               return p;
            },
            { replace: true },
         ),
      [setParams],
   );

   return { id, modelo, canal, setId, setCanal };
}
