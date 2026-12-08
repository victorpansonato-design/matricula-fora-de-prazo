import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { NovoProcessoSheet, ProcessosLista } from "@/features/processos";
import { useCan } from "@/stores/perfil.store";
import { Plus } from "lucide-react";

export default function ProcessosPage() {
   const canIniciar = useCan("processo.iniciar");

   return (
      <div className="space-y-5 md:space-y-7">
         <PageHeader
            title="Processos"
            stackActions
            actions={
               canIniciar ? (
                  <NovoProcessoSheet
                     trigger={
                        <Button className="gap-2 [&_svg]:size-4">
                           <Plus data-icon="inline-start" /> Abrir processo
                        </Button>
                     }
                  />
               ) : null
            }
         />
         <ProcessosLista />
      </div>
   );
}
