import { processoKeys } from "@/features/processos/api/processo.keys";
import { processoService } from "@/features/processos/api/processo.service";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export function useProcessos() {
   return useQuery({ queryKey: processoKeys.list(), queryFn: () => processoService.list(), staleTime: 30_000 });
}

export function useProcesso(id: string | null) {
   return useQuery({
      queryKey: processoKeys.detail(id ?? ""),
      queryFn: () => processoService.get(id ?? ""),
      enabled: !!id,
      // Mantém o conteúdo durante a animação de fechamento do painel.
      placeholderData: id ? undefined : keepPreviousData,
   });
}
