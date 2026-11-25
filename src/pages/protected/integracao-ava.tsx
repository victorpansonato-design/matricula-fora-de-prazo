import { PageHeader } from "@/components/ui/page-header";
import { FilaAva } from "@/features/processos";

export default function IntegracaoAvaPage() {
   return (
      <div className="space-y-8">
         <PageHeader
            eyebrow="Integração AVA"
            title="Fila de integração manual"
            description="Alunos com matrícula fora de prazo já efetivada. Inclua cada disciplina no AVA e dê o aceite: o aluno recebe e-mail e push com o acesso liberado."
         />
         <FilaAva />
      </div>
   );
}
