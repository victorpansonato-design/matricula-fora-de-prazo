import { PageHeader } from "@/components/ui/page-header";
import { SistemasOrigemWorkspace } from "@/features/origens";

export default function SistemasOrigemPage() {
   return (
      <div className="flex flex-col gap-6">
         <PageHeader
            title="Sistemas de origem"
            description="Simule a abertura de um processo pela Captação ou pelas Análises. Os registros ficam neste navegador."
         />
         <SistemasOrigemWorkspace />
      </div>
   );
}
