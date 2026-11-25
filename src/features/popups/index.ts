/** API pública do slice `popups` (popups do Aluno Online e do App). */
export { useSavePopup } from "@/features/popups/api/popup.mutations";
export { usePopups } from "@/features/popups/api/popup.queries";
export { PopupCard } from "@/features/popups/components/popup-card";
export type { Dispositivo, MotivoFechamento, PopupCardProps } from "@/features/popups/components/popup-card";
export { PopupsWorkspace } from "@/features/popups/components/popups-workspace";
export { interpolar, janelaEfetiva, popupAtivo, TEMA_META, variaveisDaEntrada } from "@/features/popups/lib/popup.utils";
export { PopupFormSchema, PopupSchema } from "@/features/popups/types/popup.schema";
export type { Popup, PopupBotao, PopupForm, PopupId, PopupRegras, PopupTema } from "@/features/popups/types/popup.schema";
