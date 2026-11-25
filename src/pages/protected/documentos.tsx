import { PageHeader } from "@/components/ui/page-header";
import { DeclaracoesBoard } from "@/features/processos";

export default function DocumentosPage() {
   return (
      <div className="space-y-8">
         <PageHeader
            eyebrow="Secretaria Acadêmica"
            title="Declarações de ciência"
            description="Toda matrícula fora de prazo exige a declaração assinada pelo aluno. Confira e arquive na pasta do aluno; registre aqui quem assinou presencialmente."
         />
         <DeclaracoesBoard />
      </div>
   );
}
