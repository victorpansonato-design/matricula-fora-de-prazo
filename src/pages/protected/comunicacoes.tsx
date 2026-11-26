import { PageHeader } from "@/components/ui/page-header";
import { ComunicacoesGallery } from "@/features/comunicacoes";

export default function ComunicacoesPage() {
   return (
      <div className="space-y-5">
         <PageHeader
            title="E-mails e push"
            description="Confira o que cada pessoa recebe. As prévias usam dados de exemplo e os envios são simulados."
         />
         <ComunicacoesGallery />
      </div>
   );
}
