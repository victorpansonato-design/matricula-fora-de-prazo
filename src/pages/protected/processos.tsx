import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { NovoProcessoSheet, ProcessosLista } from "@/features/processos";
import { useCan, usePersona } from "@/stores/perfil.store";
import { Plus } from "lucide-react";

const DESCRICAO: Record<string, string> = {
   CAPTACAO: "Matrículas de calouros fora de prazo. Você é avisada quando a coordenação aprova para efetivar no Sistema de Matrículas.",
   ANALISES: "Retorno ao curso, portador de diploma e transferências fora de prazo. Após a aprovação, efetive na Central acadêmica.",
   COORDENACAO: "Pedidos de matrícula fora de prazo dos seus cursos.",
   AVA: "Todos os processos. A sua fila de trabalho fica em Integração AVA.",
   SUPORTE: "Consulte em que etapa está o processo do aluno para orientar no atendimento.",
};

export default function ProcessosPage() {
   const persona = usePersona();
   const canIniciar = useCan("processo.iniciar");

   return (
      <div className="space-y-5 md:space-y-7">
         <PageHeader
            title="Processos"
            stackActions
            description={DESCRICAO[persona.perfil] ?? "Acompanhe matrículas e rematrículas fora de prazo."}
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
