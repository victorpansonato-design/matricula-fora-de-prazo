import { entradaKeys } from "@/features/prazos/api/entrada.keys";
import { entradaService } from "@/features/prazos/api/entrada.service";
import type { EntradaForm } from "@/features/prazos/types/entrada.schema";
import { handleApiError } from "@/services/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useSaveEntrada() {
   const queryClient = useQueryClient();
   return useMutation({
      mutationFn: ({ input, autor }: { input: EntradaForm & { id?: string }; autor: string }) => entradaService.save(input, autor),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: entradaKeys.all }),
      onError: error => handleApiError({ error, title: "Não foi possível salvar a entrada" }),
   });
}
