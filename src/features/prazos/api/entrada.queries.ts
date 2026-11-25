import { entradaKeys } from "@/features/prazos/api/entrada.keys";
import { entradaService } from "@/features/prazos/api/entrada.service";
import { useQuery } from "@tanstack/react-query";

export function useEntradas() {
   return useQuery({ queryKey: entradaKeys.list(), queryFn: () => entradaService.list() });
}
