import { AsyncState } from "@/components/ui/async-state";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { SectionHeading } from "@/components/ui/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { useEntradas } from "@/features/prazos/api/entrada.queries";
import { EntradaCard } from "@/features/prazos/components/entrada-card";
import { EntradaFormSheet } from "@/features/prazos/components/entrada-form-sheet";
import { todayIso } from "@/features/prazos/components/entrada-marcos";
import { getFaseEntrada } from "@/features/prazos/lib/entrada.utils";
import type { Entrada } from "@/features/prazos/types/entrada.schema";
import { useCan } from "@/stores/perfil.store";
import { AlertTriangle, CalendarDays, ChevronDown, Plus } from "lucide-react";
import { useMemo, useState } from "react";

const GRUPOS = [
   { key: "presencial", titulo: "Presencial · semestral" },
   { key: "ead-hibrido", titulo: "EAD e Híbrido · bimestral" },
] as const;

interface GrupoEntradas {
   key: string;
   titulo: string;
   entradas: Entrada[];
}

function agrupar(entradas: Entrada[]): GrupoEntradas[] {
   return GRUPOS.map(g => ({
      ...g,
      entradas: entradas.filter(e =>
         g.key === "presencial" ? e.modalidades.includes("PRESENCIAL") : !e.modalidades.includes("PRESENCIAL"),
      ),
   }));
}

/** Calendário: as datas de cada entrada e a edição. Entradas encerradas ficam recolhidas. */
export function CalendarioEntradas() {
   const { data: entradas, isLoading, isError, refetch } = useEntradas();
   const podeEditar = useCan("prazos.editar");
   const [sheet, setSheet] = useState<{ open: boolean; entrada: Entrada | null }>({ open: false, entrada: null });
   const hoje = todayIso();
   const grupos = useMemo(() => agrupar(entradas ?? []), [entradas]);
   const [verEncerradas, setVerEncerradas] = useState(false);
   const encerradas = (entradas ?? []).filter(e => getFaseEntrada(e, hoje) === "ENCERRADO").length;
   const visivel = (e: Entrada) => verEncerradas || getFaseEntrada(e, hoje) !== "ENCERRADO";

   const abrir = (entrada: Entrada | null) => setSheet({ open: true, entrada });

   return (
      <div className="space-y-8">
         <PageHeader
            title="Calendário"
            actions={
               podeEditar ? (
                  <Button onClick={() => abrir(null)} className="gap-2">
                     <Plus className="size-4" aria-hidden />
                     Nova entrada
                  </Button>
               ) : null
            }
         />

         <AsyncState
            isLoading={isLoading}
            isError={isError}
            isEmpty={!entradas || entradas.length === 0}
            className="min-h-96"
            loading={<CalendarioSkeleton />}
            error={
               <EmptyState
                  tone="error"
                  icon={AlertTriangle}
                  title="Não foi possível carregar o calendário"
                  hint="Tente novamente em instantes."
                  actions={
                     <Button variant="outline" onClick={() => refetch()}>
                        Tentar novamente
                     </Button>
                  }
               />
            }
            empty={
               <EmptyState
                  icon={CalendarDays}
                  title="Nenhuma entrada cadastrada"
                  hint="Cadastre as entradas do ano para liberar os prazos de matrícula e rematrícula."
                  actions={podeEditar ? <Button onClick={() => abrir(null)}>Nova entrada</Button> : undefined}
               />
            }
         >
            <div className="space-y-10">
               {grupos.map(grupo => (
                  <section key={grupo.key} className="space-y-3">
                     <SectionHeading title={grupo.titulo} />
                     <div className="space-y-3">
                        {grupo.entradas.filter(visivel).map(entrada => (
                           <EntradaCard key={entrada.id} entrada={entrada} hoje={hoje} podeEditar={podeEditar} onEditar={abrir} />
                        ))}
                     </div>
                  </section>
               ))}

               {encerradas > 0 ? (
                  <Button
                     variant="ghost"
                     className="gap-2 text-muted-foreground"
                     aria-expanded={verEncerradas}
                     onClick={() => setVerEncerradas(v => !v)}
                  >
                     <ChevronDown className={verEncerradas ? "size-4 rotate-180" : "size-4"} aria-hidden />
                     {verEncerradas ? "Ocultar entradas encerradas" : `Mostrar entradas encerradas (${encerradas})`}
                  </Button>
               ) : null}
            </div>
         </AsyncState>

         <EntradaFormSheet open={sheet.open} entrada={sheet.entrada} onOpenChange={open => setSheet(s => ({ ...s, open }))} />
      </div>
   );
}

function CalendarioSkeleton() {
   return (
      <div className="space-y-6">
         {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-56 rounded-xl bg-muted" />
         ))}
      </div>
   );
}
