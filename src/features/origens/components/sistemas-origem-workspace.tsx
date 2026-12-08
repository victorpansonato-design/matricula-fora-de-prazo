import { Button } from "@/components/ui/button";
import { AsyncState } from "@/components/ui/async-state";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BrowserFrame } from "@/features/origens/components/browser-frame";
import { CaptacaoMatricula } from "@/features/origens/components/captacao-matricula";
import { CentralAcademica } from "@/features/origens/components/central-academica";
import { EASE } from "@/features/origens/lib/origem.utils";
import { entradaVigente, rotuloEntrada, useEntradas } from "@/features/prazos";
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
   const prazo = entrada ? `${formatDate(entrada.fimMatriculaRegular)} para ${rotuloEntrada(entrada)}` : "";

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
                              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                                 <MousePointerClick className="size-4 shrink-0" aria-hidden />
                                 Depois de {prazo}, “Garantir minha vaga” abre o aviso de matrícula fora de prazo.
                              </p>
                              <BrowserFrame url="matriculas.anchieta.br/graduacao">
                                 <CaptacaoMatricula entradas={entradas.data ?? []} />
                              </BrowserFrame>
                           </>
                        ) : (
                           <>
                              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                                 <MousePointerClick className="size-4 shrink-0" aria-hidden />
                                 Depois de {prazo}, “Efetivar matrícula” abre o aviso de matrícula fora de prazo.
                              </p>
                              <BrowserFrame url="central.anchieta.br/protocolos/1398417">
                                 <CentralAcademica entradas={entradas.data ?? []} />
                              </BrowserFrame>
                           </>
                        )}
                     </motion.div>
                  </TabsContent>
               </AnimatePresence>
            </Tabs>
         </div>
      </AsyncState>
   );
}
