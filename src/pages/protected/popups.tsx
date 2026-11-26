import { PageHeader } from "@/components/ui/page-header";
import { PopupsWorkspace } from "@/features/popups";

export default function PopupsPage() {
   return (
      <div className="flex flex-col gap-6">
         <PageHeader
            title="Popups do portal"
            description="Edite as mensagens do portal e confira o que acontece quando o aluno responde."
         />
         <PopupsWorkspace />
      </div>
   );
}
