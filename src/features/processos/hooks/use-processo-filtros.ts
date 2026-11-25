import type { ProcessoFiltros } from "@/features/processos/types/processo.schema";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";
import { usePersona } from "@/stores/perfil.store";
import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

const DEFAULTS: Omit<ProcessoFiltros, "meus"> = { busca: "", status: "ATIVOS", tipo: "TODOS", modalidade: "TODAS", entrada: "TODAS" };

/** Filtros da lista de processos na URL (compartilhável e sobrevive ao refresh). */
export function useProcessoFiltros() {
   const [params, setParams] = useSearchParams();
   const persona = usePersona();
   const meusPadrao = persona.perfil === "CAPTACAO" || persona.perfil === "ANALISES";

   const filtros = useMemo<ProcessoFiltros>(
      () => ({
         busca: params.get("busca") ?? DEFAULTS.busca,
         status: (params.get("status") as ProcessoFiltros["status"]) ?? DEFAULTS.status,
         tipo: (params.get("tipo") as ProcessoFiltros["tipo"]) ?? DEFAULTS.tipo,
         modalidade: (params.get("modalidade") as ProcessoFiltros["modalidade"]) ?? DEFAULTS.modalidade,
         entrada: params.get("entrada") ?? DEFAULTS.entrada,
         meus: params.has("meus") ? params.get("meus") === "1" : meusPadrao,
      }),
      [params, meusPadrao],
   );

   const set = useCallback(
      (patch: Partial<Record<keyof ProcessoFiltros, string | boolean>>) =>
         setParams(
            prev => {
               const next = new URLSearchParams(prev);
               for (const [key, value] of Object.entries(patch)) {
                  if (key === "meus") next.set("meus", value ? "1" : "0");
                  else if (value === "" || value === DEFAULTS[key as keyof typeof DEFAULTS]) next.delete(key);
                  else next.set(key, String(value));
               }
               return next;
            },
            { replace: true },
         ),
      [setParams],
   );

   const setBusca = useDebouncedCallback((busca: string) => set({ busca }), 250);

   const limpar = useCallback(
      () =>
         setParams(
            prev => {
               const next = new URLSearchParams();
               const id = prev.get("id");
               if (id) next.set("id", id);
               return next;
            },
            { replace: true },
         ),
      [setParams],
   );

   return {
      filtros,
      set,
      setBusca,
      limpar,
      podeFiltrarMeus:
         persona.perfil !== "ADMIN" && persona.perfil !== "SUPORTE" && persona.perfil !== "COORDENACAO" && persona.perfil !== "AVA",
   };
}
