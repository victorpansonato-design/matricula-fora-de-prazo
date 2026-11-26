import { PageHeader } from "@/components/ui/page-header";
import { AprovacoesBoard } from "@/features/processos";
import { usePersona } from "@/stores/perfil.store";

export default function AprovacoesPage() {
   const persona = usePersona();
   const coord = persona.perfil === "COORDENACAO";
   return (
      <div className="flex flex-col gap-6 sm:gap-8">
         <PageHeader
            title="Aprovações"
            description={
               coord
                  ? "Revise a declaração assinada antes de decidir. O prazo de resposta é de 24 h."
                  : "Acompanhe os pedidos das coordenações e consulte as decisões recentes."
            }
         />
         <AprovacoesBoard />
      </div>
   );
}
