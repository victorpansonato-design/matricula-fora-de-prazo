import { PageHeader } from "@/components/ui/page-header";
import { COMUNICACOES, ComunicacoesGallery } from "@/features/comunicacoes";

const TOTAL_PUSH = COMUNICACOES.filter(c => c.push).length;

export default function ComunicacoesPage() {
   return (
      <div className="space-y-8">
         <PageHeader
            eyebrow="Pontos de contato"
            title="E-mails e push"
            description="Todas as mensagens que o sistema envia ao aluno, à coordenação, aos responsáveis, à Integração AVA e à Secretaria Acadêmica, com o momento exato de cada envio e a aparência final no Outlook e no app do aluno."
            meta={
               <>
                  <span>
                     <span className="font-mono font-medium text-foreground tabular">{COMUNICACOES.length}</span> modelos
                  </span>
                  <span>
                     <span className="font-mono font-medium text-foreground tabular">{TOTAL_PUSH}</span> com aviso no app
                  </span>
               </>
            }
         />
         <ComunicacoesGallery />
      </div>
   );
}
