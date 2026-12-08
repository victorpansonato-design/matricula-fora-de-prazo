import { PageHeader } from "@/components/ui/page-header";
import { SistemasOrigemWorkspace } from "@/features/origens";

export default function SistemasOrigemPage() {
   return (
      <div className="flex flex-col gap-6">
         <PageHeader title="Sistemas de origem" description="Simulação da abertura de processo pela Captação e pelas Análises." />
         <SistemasOrigemWorkspace />
      </div>
   );
}
