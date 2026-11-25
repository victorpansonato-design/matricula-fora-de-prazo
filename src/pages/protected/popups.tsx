import { PageHeader } from "@/components/ui/page-header";
import { PopupsWorkspace } from "@/features/popups";

export default function PopupsPage() {
   return (
      <div className="flex flex-col gap-6">
         <PageHeader
            eyebrow="Pontos de contato"
            title="Popups do portal"
            description="Os avisos que o aluno vê ao entrar no Aluno Online e no App depois da limpeza das pré-matrículas e depois do fim do fora de prazo. Edite o texto e as regras no mesmo construtor do portal e veja o fluxo como o aluno."
         />
         <PopupsWorkspace />
      </div>
   );
}
