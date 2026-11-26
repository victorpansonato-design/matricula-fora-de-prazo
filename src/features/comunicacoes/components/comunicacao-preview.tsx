import { EmailPreview, type EmailPreviewProps } from "@/features/comunicacoes/components/email-preview";
import { PushPreview } from "@/features/comunicacoes/components/push-preview";
import { getComunicacao } from "@/features/comunicacoes/lib/catalogo";
import type { Canal } from "@/features/comunicacoes/types/comunicacao";

export interface ComunicacaoPreviewProps extends EmailPreviewProps {
   canal: Canal;
}

export function ComunicacaoPreview({ canal, ...props }: ComunicacaoPreviewProps) {
   const modelo = getComunicacao(props.id);
   const exibirPush = !!modelo.push && (canal === "PUSH" || !modelo.email);
   return exibirPush ? <PushPreview key={props.id} {...props} /> : <EmailPreview key={props.id} {...props} />;
}
