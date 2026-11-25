import { PageHeader } from "@/components/ui/page-header";
import { Painel } from "@/features/painel";
import { firstName } from "@/lib/format";
import { usePersona } from "@/stores/perfil.store";

function saudacao(): string {
   const h = new Date().getHours();
   if (h < 12) return "Bom dia";
   if (h < 18) return "Boa tarde";
   return "Boa noite";
}

export default function PainelPage() {
   const persona = usePersona();
   return (
      <div className="space-y-8">
         <PageHeader
            eyebrow={`Painel · ${persona.rotulo}`}
            title={`${saudacao()}, ${firstName(persona.nome)}`}
            description="Matrículas e rematrículas fora de prazo: quem está com cada processo e o que precisa de atenção hoje."
         />
         <Painel />
      </div>
   );
}
