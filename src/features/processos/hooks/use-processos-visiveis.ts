import { useProcessos } from "@/features/processos/api/processo.queries";
import type { Processo, TipoProcesso } from "@/features/processos/types/processo.schema";
import { usePersona } from "@/stores/perfil.store";
import type { Persona } from "@/config/perfis";
import { useMemo } from "react";

const TIPOS_ANALISES: TipoProcesso[] = ["RETORNO_AO_CURSO", "PORTADOR_DE_DIPLOMA", "TRANSFERENCIA_EXTERNA", "TRANSFERENCIA_INTERNA"];

/** Recorte de processos que cada perfil enxerga. */
export function visivelPara(persona: Persona, p: Processo): boolean {
   switch (persona.perfil) {
      case "CAPTACAO":
         return p.tipo === "MATRICULA_CALOURO";
      case "ANALISES":
         return TIPOS_ANALISES.includes(p.tipo);
      case "COORDENACAO":
         return persona.cursos?.includes(p.curso) ?? false;
      default:
         return true;
   }
}

/** Processos do perfil ativo (recorte por setor/curso). */
export function useProcessosVisiveis() {
   const query = useProcessos();
   const persona = usePersona();
   const data = useMemo(() => query.data?.filter(p => visivelPara(persona, p)), [query.data, persona]);
   return { ...query, data, persona };
}

/** Contadores exibidos no menu lateral. */
export function useContadoresMenu(): Record<"aprovacoes" | "ava" | "documentos", number> {
   const { data } = useProcessosVisiveis();
   return useMemo(() => {
      const list = data ?? [];
      return {
         aprovacoes: list.filter(p => p.status === "AGUARDANDO_COORDENACAO").length,
         ava: list.filter(p => p.status === "AGUARDANDO_AVA").length,
         documentos: list.filter(p => p.declaracao.assinadaEm && !p.declaracao.conferidaEm && p.status !== "CANCELADO").length,
      };
   }, [data]);
}
