import { popupKeys } from "@/features/popups/api/popup.keys";
import { popupService } from "@/features/popups/api/popup.service";
import type { Popup, PopupForm } from "@/features/popups/types/popup.schema";
import { handleApiError } from "@/services/api";
import { usePersona } from "@/stores/perfil.store";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useSavePopup() {
   const queryClient = useQueryClient();
   const persona = usePersona();
   return useMutation({
      mutationFn: (input: PopupForm) => popupService.save(input, persona.nome),
      onSuccess: popup => {
         queryClient.setQueryData<Popup[]>(popupKeys.list(), old => old?.map(p => (p.id === popup.id ? popup : p)));
         toast.success("Popup salvo", { description: `“${popup.nome}” já vale para os próximos acessos.` });
      },
      onError: error => handleApiError({ error, title: "Não foi possível salvar o popup" }),
   });
}
