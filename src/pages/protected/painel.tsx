import { PageHeader } from "@/components/ui/page-header";
import { Painel } from "@/features/painel";
export default function PainelPage() {
   return <div className="space-y-2">
      <PageHeader title="Trabalho de hoje" />
      <Painel />
   </div>;
}
