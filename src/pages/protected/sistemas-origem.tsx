import { PageHeader } from "@/components/ui/page-header";
import { SistemasOrigemWorkspace } from "@/features/origens";

export default function SistemasOrigemPage() {
   return (
      <div className="flex flex-col gap-6">
         <PageHeader
            eyebrow="Pontos de contato"
            title="Sistemas de origem"
            description="Onde o processo de matrícula fora de prazo começa: na página de matrícula usada pela Captação e na Central acadêmica das Análises. As duas telas abaixo funcionam: responder “Sim” abre o processo aqui."
         />
         <SistemasOrigemWorkspace />
      </div>
   );
}
