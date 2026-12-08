import { PageHeader } from "@/components/ui/page-header";
import { DeclaracoesBoard } from "@/features/processos";

export default function DocumentosPage() {
   return (
      <div className="flex flex-col gap-6">
         <PageHeader title="Declarações" />
         <DeclaracoesBoard />
      </div>
   );
}
