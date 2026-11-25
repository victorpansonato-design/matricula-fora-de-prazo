import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { NovoProcessoSheet, ProcessosLista } from "@/features/processos";
import { useCan, usePersona } from "@/stores/perfil.store";
import { Plus } from "lucide-react";
import { useState } from "react";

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
   const [novo, setNovo] = useState(false);

   return (
      <div className="space-y-8">
         <PageHeader
            eyebrow="Operação"
            title="Processos"
            description={
               DESCRICAO[persona.perfil] ?? "Matrículas e rematrículas fora de prazo, da assinatura da declaração à liberação do AVA."
            }
            actions={
               canIniciar ? (
                  <Button onClick={() => setNovo(true)}>
                     <Plus className="size-4" /> Abrir processo
                  </Button>
               ) : null
            }
         />
         <ProcessosLista />
         {canIniciar ? <NovoProcessoSheet open={novo} onOpenChange={setNovo} /> : null}
      </div>
   );
}
