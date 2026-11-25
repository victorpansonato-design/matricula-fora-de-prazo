/** API pública do slice `comunicacoes` (modelos de e-mail e push). */
export { COMUNICACAO_IDS } from "@/features/comunicacoes/types/comunicacao-id";
export type { ComunicacaoId, ComunicacaoVars } from "@/features/comunicacoes/types/comunicacao-id";
export type {
   Bloco,
   Canal,
   ComunicacaoModelo,
   Decisao,
   Destinatario,
   EmailModelo,
   Prioridade,
   PushModelo,
   VarKey,
} from "@/features/comunicacoes/types/comunicacao";

export {
   canaisDe,
   COMUNICACOES,
   DECLARACAO_TEXTO,
   DESTINATARIO_LABEL,
   DESTINATARIO_ORDEM,
   getComunicacao,
   INSTITUICAO,
   isComunicacaoId,
   variaveisDoModelo,
} from "@/features/comunicacoes/lib/catalogo";
export { extrairVariaveis, renderTemplate } from "@/features/comunicacoes/lib/render";
export type { RenderOptions } from "@/features/comunicacoes/lib/render";
export { EXEMPLO_VARS, VARIAVEL_LABEL } from "@/features/comunicacoes/lib/variaveis";

export { ComunicacaoPreview } from "@/features/comunicacoes/components/comunicacao-preview";
export type { ComunicacaoPreviewProps } from "@/features/comunicacoes/components/comunicacao-preview";
export { ComunicacoesGallery } from "@/features/comunicacoes/components/comunicacoes-gallery";
export { EmailPreview } from "@/features/comunicacoes/components/email-preview";
export type { EmailPreviewProps } from "@/features/comunicacoes/components/email-preview";
export { PushPreview } from "@/features/comunicacoes/components/push-preview";
export type { PushPreviewProps } from "@/features/comunicacoes/components/push-preview";
