import { PageHeader } from "@/components/ui/page-header";
import { AprovacoesBoard } from "@/features/processos";

export default function AprovacoesPage() {
   return (
      <div className="flex flex-col gap-6 sm:gap-8">
         <PageHeader title="Aprovações" />
         <AprovacoesBoard />
      </div>
   );
}
