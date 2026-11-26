import { PageHeader } from "@/components/ui/page-header";
import { FilaAva } from "@/features/processos";

export default function IntegracaoAvaPage() {
   return (
      <div className="flex flex-col gap-6">
         <PageHeader title="Integração AVA" description="Inclua o aluno nas disciplinas e confirme o aceite para liberar o acesso." />
         <FilaAva />
      </div>
   );
}
