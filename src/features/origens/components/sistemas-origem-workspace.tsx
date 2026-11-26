import { Button } from "@/components/ui/button";
import { AsyncState } from "@/components/ui/async-state";
import { Callout } from "@/components/ui/callout";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BrowserFrame } from "@/features/origens/components/browser-frame";
import { CaptacaoMatricula } from "@/features/origens/components/captacao-matricula";
import { CentralAcademica } from "@/features/origens/components/central-academica";
import { ContratoIntegracao } from "@/features/origens/components/contrato-integracao";
import { EASE } from "@/features/origens/lib/origem.utils";
import { entradaVigente, modalidadesLabel, useEntradas } from "@/features/prazos";
import { formatDate } from "@/lib/format";
import { CircleAlert, MousePointerClick } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

type Aba = "captacao" | "analises";

/** Tela “Sistemas de origem”: onde e como o processo de fora de prazo começa. */
export function SistemasOrigemWorkspace() {
   const entradas = useEntradas();
   const [aba, setAba] = useState<Aba>("captacao");
   const entrada = entradas.data ? entradaVigente(entradas.data, "EAD") : undefined;
   const prazo = entrada ? `${formatDate(entrada.fimMatriculaRegular)} para ${modalidadesLabel(entrada)} ${entrada.codigo}` : "";

   return (
      <AsyncState
         isLoading={entradas.isLoading}
         isError={entradas.isError}
         isEmpty={!entradas.data?.length}
         className="min-h-96"
         loading={<Skeleton className="h-[720px] w-full rounded-xl" />}
         error={
            <EmptyState
               tone="error"
               icon={CircleAlert}
               title="Não foi possível carregar o calendário de entradas"
               actions={
                  <Button
                     variant="outline"
                     onClick={() => {
                        void entradas.refetch();
                     }}
                  >
                     Tentar novamente
                  </Button>
               }
            />
         }
         empty={<EmptyState icon={CircleAlert} title="Nenhuma entrada cadastrada" hint="Cadastre as entradas em Calendário de prazos." />}
      >
         <div className="flex flex-col gap-6">
            <Tabs value={aba} onValueChange={v => setAba(v as Aba)} className="gap-4">
               <TabsList className="grid h-auto w-full max-w-xl grid-cols-2">
                  <TabsTrigger className="min-h-11 min-w-0 whitespace-normal" value="captacao">Sistema de Matrículas · Captação</TabsTrigger>
                  <TabsTrigger className="min-h-11 min-w-0 whitespace-normal" value="analises">Central acadêmica · Análises</TabsTrigger>
               </TabsList>
               <AnimatePresence mode="wait" initial={false}>
                  <TabsContent key={aba} value={aba} forceMount asChild>
                     <motion.div
                        className="flex flex-col gap-4"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.24, ease: EASE }}
                     >
                        {aba === "captacao" ? (
                           <>
                              <Callout tone="info" icon={MousePointerClick} title="Regra de disparo">
                                 Quando a data atual passa do fim da matrícula regular da entrada do curso ({prazo}), o botão “Garantir
                                 minha vaga” abre o aviso de matrícula fora de prazo em vez da confirmação comum. “Sim” chama{" "}
                                 <span className="font-mono text-[12px]">POST /processos</span> com origem Sistema de Matrículas e a pessoa
                                 da Captação logada como responsável (a comissão fica vinculada a ela).
                              </Callout>
                              <BrowserFrame url="matriculas.anchieta.br/graduacao">
                                 <CaptacaoMatricula entradas={entradas.data ?? []} />
                              </BrowserFrame>
                           </>
                        ) : (
                           <>
                              <Callout tone="info" icon={MousePointerClick} title="Regra de disparo">
                                 Quando a data atual passa do fim da matrícula regular da entrada do curso ({prazo}), confirmar “Efetivar
                                 matrícula” abre o aviso de matrícula fora de prazo no mesmo modal, em vez de mandar direto para o ERP.
                                 “Sim” chama <span className="font-mono text-[12px]">POST /processos</span> com origem Central acadêmica e a
                                 analista do protocolo como responsável.
                              </Callout>
                              <BrowserFrame url="central.anchieta.br/protocolos/AN-2026-004817">
                                 <CentralAcademica entradas={entradas.data ?? []} />
                              </BrowserFrame>
                           </>
                        )}
                     </motion.div>
                  </TabsContent>
               </AnimatePresence>
            </Tabs>
            <ContratoIntegracao />
         </div>
      </AsyncState>
   );
}
