import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";

import { COMUNICACOES, getComunicacao, isComunicacaoId } from "@/features/comunicacoes/lib/catalogo";
import type { Canal } from "@/features/comunicacoes/types/comunicacao";
import type { ComunicacaoId } from "@/features/comunicacoes/types/comunicacao-id";

/** Comunicação e canal selecionados na galeria (`?id=` e `?canal=push`). */
export function useComunicacaoParams() {
   const [params, setParams] = useSearchParams();

   const idParam = params.get("id");
   const id: ComunicacaoId = isComunicacaoId(idParam) ? idParam : COMUNICACOES[0].id;
   const modelo = getComunicacao(id);
   const canal: Canal = params.get("canal") === "push" && modelo.push ? "PUSH" : modelo.email ? "EMAIL" : "PUSH";

   const setId = useCallback(
      (next: ComunicacaoId) =>
         setParams(
            prev => {
               const p = new URLSearchParams(prev);
               p.set("id", next);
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
