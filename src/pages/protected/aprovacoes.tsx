import { PageHeader } from "@/components/ui/page-header";
import { AprovacoesBoard } from "@/features/processos";
import { usePersona } from "@/stores/perfil.store";

export default function AprovacoesPage() {
   const persona = usePersona();
   const coord = persona.perfil === "COORDENACAO";
   return (
      <div className="space-y-8">
         <PageHeader
            eyebrow="Coordenação"
            title={coord ? `Olá, ${persona.nome.replace(/^Prof(a)?\. (Me|Ma|Dr|Dra)\. /, "").split(" ")[0]}` : "Aprovações da coordenação"}
            description={
               coord
                  ? `Pedidos de matrícula fora de prazo de ${persona.cursos?.map(c => c.replace("BACHARELADO EM ", "")).join(" e ")}. Você também recebe cada pedido por e-mail com os botões Aprovar e Negar.`
                  : "Pedidos aguardando a decisão das coordenações. A coordenação decide pelo e-mail; aqui você acompanha e reenvia lembretes."
            }
         />
         <AprovacoesBoard />
      </div>
   );
}
