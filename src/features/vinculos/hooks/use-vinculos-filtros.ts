import { SituacaoAlunoSchema, type FiltroSituacao } from "@/features/vinculos/types/execucao.schema";
import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";

export interface VinculosFiltros {
   execucao: string | null;
   situacao: FiltroSituacao;
   busca: string;
}

/** Filtros da tela de vínculos encerrados na URL (`?execucao=&situacao=&busca=`). */
export function useVinculosFiltros() {
   const [params, setParams] = useSearchParams();

   const situacaoParam = SituacaoAlunoSchema.safeParse(params.get("situacao"));
   const filtros: VinculosFiltros = {
      execucao: params.get("execucao"),
      situacao: situacaoParam.success ? situacaoParam.data : "TODAS",
      busca: params.get("busca") ?? "",
   };

   const setFiltros = useCallback(
      (patch: Partial<VinculosFiltros>) => {
         setParams(
            prev => {
               const next = new URLSearchParams(prev);
               const set = (key: string, value: string | null | undefined, vazio?: string) => {
                  if (!value || value === vazio) next.delete(key);
                  else next.set(key, value);
               };
               if ("execucao" in patch) set("execucao", patch.execucao);
               if ("situacao" in patch) set("situacao", patch.situacao, "TODAS");
               if ("busca" in patch) set("busca", patch.busca);
               return next;
            },
            { replace: true },
         );
      },
      [setParams],
   );

   return { filtros, setFiltros };
}
