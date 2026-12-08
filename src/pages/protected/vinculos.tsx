import { PageHeader } from "@/components/ui/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PopupsWorkspace } from "@/features/popups";
import { VinculosEncerrados } from "@/features/vinculos";
import { useSearchParams } from "react-router-dom";

type Aba = "resultado" | "popups";

/** Vínculos encerrados: resultado das execuções e os popups que o aluno vê no portal (`?aba=popups`). */
export default function VinculosPage() {
   const [params, setParams] = useSearchParams();
   const aba: Aba = params.get("aba") === "popups" ? "popups" : "resultado";

   const trocar = (valor: string) =>
      setParams(
         prev => {
            const next = new URLSearchParams(prev);
            if (valor === "popups") next.set("aba", "popups");
            else next.delete("aba");
            return next;
         },
         { replace: true },
      );

   return (
      <div className="flex flex-col gap-6">
         <PageHeader title="Vínculos encerrados" />
         <Tabs value={aba} onValueChange={trocar} className="gap-6">
            <TabsList>
               <TabsTrigger value="resultado">Resultado</TabsTrigger>
               <TabsTrigger value="popups">Popups do portal</TabsTrigger>
            </TabsList>
            <TabsContent value="resultado">
               <VinculosEncerrados />
            </TabsContent>
            <TabsContent value="popups">
               <PopupsWorkspace />
            </TabsContent>
         </Tabs>
      </div>
   );
}
