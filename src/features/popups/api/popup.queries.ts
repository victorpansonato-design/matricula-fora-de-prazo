import { popupKeys } from "@/features/popups/api/popup.keys";
import { popupService } from "@/features/popups/api/popup.service";
import { useQuery } from "@tanstack/react-query";

export function usePopups() {
   return useQuery({ queryKey: popupKeys.list(), queryFn: () => popupService.list() });
}
