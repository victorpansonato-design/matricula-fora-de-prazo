import { PageHeader } from "@/components/ui/page-header";
import { ComunicacoesGallery } from "@/features/comunicacoes";

export default function ComunicacoesPage() {
   return (
      <div className="space-y-5">
         <PageHeader title="Comunicações" description="Prévia de cada e-mail e push, com dados de exemplo." />
         <ComunicacoesGallery />
      </div>
   );
}
