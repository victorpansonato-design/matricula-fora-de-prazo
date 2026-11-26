import { Button } from "@/components/ui/button";
import { AsyncState } from "@/components/ui/async-state";
import { Callout } from "@/components/ui/callout";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { entradaVigente, modalidadesLabel, useEntradas } from "@/features/prazos";
import { usePopups } from "@/features/popups/api/popup.queries";
import { PopupBuilder } from "@/features/popups/components/popup-builder";
import { TEMA_META } from "@/features/popups/lib/popup.utils";
import type { PopupId } from "@/features/popups/types/popup.schema";
import { formatDate } from "@/lib/format";
import { CalendarClock, MessageSquareWarning } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Tela “Popups do portal”: os dois popups do ciclo de rematrícula, prontos no construtor do portal. */
export function PopupsWorkspace() {
   const popups = usePopups();
   const entradas = useEntradas();
   const [aba, setAba] = useState<PopupId>("VINCULO_ENCERRADO");
   const entrada = entradas.data ? entradaVigente(entradas.data, "EAD") : undefined;

   return (
      <AsyncState
         isLoading={popups.isLoading || entradas.isLoading}
         isError={popups.isError || entradas.isError}
         isEmpty={!popups.data?.length}
         className="min-h-96"
         loading={
            <div className="flex flex-col gap-4">
               <Skeleton className="h-9 w-full max-w-96" />
               <Skeleton className="h-[640px] w-full rounded-2xl" />
            </div>
         }
         error={
            <EmptyState
               tone="error"
               icon={MessageSquareWarning}
               title="Não foi possível carregar os popups"
               actions={
                  <Button
                     variant="outline"
                     onClick={() => {
                        void entradas.refetch();
                        void popups.refetch();
                     }}
                  >
                     Tentar novamente
                  </Button>
               }
            />
         }
         empty={<EmptyState icon={MessageSquareWarning} title="Nenhum popup configurado" />}
      >
         <div className="flex flex-col gap-5">
            {entrada ? (
               <Callout tone="info" icon={CalendarClock} title={`Entrada ${modalidadesLabel(entrada)} ${entrada.codigo}`}>
                  Rematrícula regular até {formatDate(entrada.fimRematriculaRegular)}. A limpeza de {formatDate(entrada.limpezaEm)} remove
                  pré-matrículas e boletos não confirmados e liga o primeiro popup; o segundo entra em{" "}
                  {formatDate(entrada.encerramentoVinculoEm)}, quando o fora de prazo termina e o vínculo é encerrado.
               </Callout>
            ) : null}

            <Tabs value={aba} onValueChange={v => setAba(v as PopupId)} className="gap-5">
               <TabsList className="h-auto flex-wrap">
                  {popups.data?.map(p => (
                     <TabsTrigger key={p.id} value={p.id} className="gap-2 px-3 py-1.5">
                        <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: TEMA_META[p.tema].dot }} aria-hidden />
                        {p.nome}
                     </TabsTrigger>
                  ))}
               </TabsList>
               <AnimatePresence mode="wait" initial={false}>
                  {popups.data
                     ?.filter(p => p.id === aba)
                     .map(p => (
                        <TabsContent key={p.id} value={p.id} forceMount asChild>
                           <motion.div
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -6 }}
                              transition={{ duration: 0.24, ease: EASE }}
                           >
                              <PopupBuilder popup={p} entrada={entrada} />
                           </motion.div>
                        </TabsContent>
                     ))}
               </AnimatePresence>
            </Tabs>
         </div>
      </AsyncState>
   );
}
