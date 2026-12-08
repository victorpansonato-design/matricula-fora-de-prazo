import { PageHeader } from "@/components/ui/page-header";
import { FilaAva } from "@/features/processos";

export default function IntegracaoAvaPage() {
   return (
      <div className="flex flex-col gap-6">
         <PageHeader title="Integração AVA" />
         <FilaAva />
      </div>
   );
}
