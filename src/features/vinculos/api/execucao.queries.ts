import { useProcessos } from "@/features/processos";
import { execucaoKeys } from "@/features/vinculos/api/execucao.keys";
import { execucaoService } from "@/features/vinculos/api/execucao.service";
import { comPedidosDeForaDePrazo } from "@/features/vinculos/lib/execucao.utils";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

/**
 * Execuções dos jobs com os alunos impactados. Os pedidos de rematrícula fora de prazo
 * vêm dos processos reais (mesma entrada), para os números baterem com o resto do sistema.
 */
export function useExecucoes() {
   const execucoes = useQuery({ queryKey: execucaoKeys.list(), queryFn: () => execucaoService.list(), staleTime: 60_000 });
   const processos = useProcessos();

   const data = useMemo(
      () => (execucoes.data && processos.data ? comPedidosDeForaDePrazo(execucoes.data, processos.data) : undefined),
      [execucoes.data, processos.data],
   );

   return {
      data,
      isLoading: execucoes.isLoading || processos.isLoading,
      isError: execucoes.isError || processos.isError,
      refetch: () => Promise.all([execucoes.refetch(), processos.refetch()]),
   };
}
