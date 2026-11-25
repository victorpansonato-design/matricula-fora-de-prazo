import { AsyncState } from "@/components/ui/async-state";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { SectionHeading } from "@/components/ui/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { useEntradas } from "@/features/prazos/api/entrada.queries";
import { AgoraStrip, type GrupoEntradas } from "@/features/prazos/components/agora-strip";
import { DatasExplainer } from "@/features/prazos/components/datas-explainer";
import { EntradaCard } from "@/features/prazos/components/entrada-card";
import { EntradaFormSheet } from "@/features/prazos/components/entrada-form-sheet";
import { todayIso } from "@/features/prazos/components/entrada-marcos";
import type { Entrada } from "@/features/prazos/types/entrada.schema";
import { plural } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCan } from "@/stores/perfil.store";
import { AlertTriangle, CalendarDays, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

const GRUPOS = [
   { key: "presencial", titulo: "Presencial · semestral", hint: "2 entradas por ano: fevereiro e agosto." },
   {
      key: "ead-hibrido",
      titulo: "EAD e Híbrido · bimestral",
      hint: "4 entradas por ano, calendário compartilhado: janeiro, abril, julho e outubro.",
   },
] as const;

function agrupar(entradas: Entrada[]): (GrupoEntradas & { hint: string })[] {
   return GRUPOS.map(g => ({
      ...g,
      entradas: entradas.filter(e =>
         g.key === "presencial" ? e.modalidades.includes("PRESENCIAL") : !e.modalidades.includes("PRESENCIAL"),
      ),
   }));
}

/** Página do calendário de entradas: situação atual, linha do tempo por entrada e edição de datas. */
export function CalendarioEntradas() {
   const { data: entradas, isLoading, isError, refetch } = useEntradas();
   const podeEditar = useCan("prazos.editar");
   const [sheet, setSheet] = useState<{ open: boolean; entrada: Entrada | null }>({ open: false, entrada: null });
   const hoje = todayIso();
   const grupos = useMemo(() => agrupar(entradas ?? []), [entradas]);

   const abrir = (entrada: Entrada | null) => setSheet({ open: true, entrada });

   return (
      <div className="space-y-8">
         <PageHeader
            eyebrow="Prazos"
            title="Calendário de entradas"
            description="As datas de cada entrada controlam o fim da matrícula nos sistemas de origem, a limpeza automática, os popups do portal e o fora de prazo."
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
               <AgoraStrip grupos={grupos} hoje={hoje} />

               <Legenda />

               {grupos.map(grupo => (
                  <section key={grupo.key} className="space-y-3">
                     <SectionHeading
                        title={grupo.titulo}
                        hint={grupo.hint}
                        actions={
                           <span className="text-xs text-muted-foreground">{plural(grupo.entradas.length, "entrada", "entradas")}</span>
                        }
                     />
                     <div className="space-y-3">
                        {grupo.entradas.map((entrada, i) => (
                           <motion.div
                              key={entrada.id}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.3, delay: Math.min(i, 6) * 0.05, ease: EASE }}
                           >
                              <EntradaCard entrada={entrada} hoje={hoje} podeEditar={podeEditar} onEditar={abrir} />
                           </motion.div>
                        ))}
                     </div>
                  </section>
               ))}

               <DatasExplainer />
            </div>
         </AsyncState>

         <EntradaFormSheet open={sheet.open} entrada={sheet.entrada} onOpenChange={open => setSheet(s => ({ ...s, open }))} />
      </div>
   );
}

function Legenda() {
   const itens = [
      { label: "Prazo regular", swatch: "bg-primary-soft ring-1 ring-inset ring-primary/20" },
      {
         label: "Só rematrícula (veteranos)",
         swatch:
            "bg-primary-soft ring-1 ring-inset ring-primary/20 bg-[repeating-linear-gradient(135deg,transparent_0_4px,color-mix(in_oklch,var(--primary)_14%,transparent)_4px_6px)]",
      },
      { label: "Fora de prazo", swatch: "bg-warning-soft ring-1 ring-inset ring-warning/40" },
      { label: "Hoje", swatch: "h-3.5 w-0.5 rounded-full bg-accent" },
   ];
   return (
      <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground" aria-label="Legenda da linha do tempo">
         {itens.map(item => (
            <li key={item.label} className="flex items-center gap-2">
               <span className={cn("h-2.5 w-5 rounded-[3px]", item.swatch)} aria-hidden />
               {item.label}
            </li>
         ))}
         <li className="text-muted-foreground/80">Passe o mouse nos marcos para ver o que acontece em cada data.</li>
      </ul>
   );
}

function CalendarioSkeleton() {
   return (
      <div className="space-y-6">
         <div className="grid gap-3 md:grid-cols-2">
            <Skeleton className="h-40 rounded-xl bg-muted" />
            <Skeleton className="h-40 rounded-xl bg-muted" />
         </div>
         {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-56 rounded-xl bg-muted" />
         ))}
      </div>
   );
}
