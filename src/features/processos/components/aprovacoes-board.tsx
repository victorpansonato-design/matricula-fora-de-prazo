import { AsyncState } from "@/components/ui/async-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { MODALIDADE_LABEL } from "@/features/prazos";
import { DecisaoDialog } from "@/features/processos/components/decisao-dialog";
import { SlaTag, StatusBadge } from "@/features/processos/components/status-badge";
import { useProcessoSheet } from "@/features/processos/hooks/use-processo-sheet";
import { useProcessosVisiveis } from "@/features/processos/hooks/use-processos-visiveis";
import { SLA_COORDENACAO_HORAS, TIPO_META } from "@/features/processos/lib/catalogo";
import { slaDoProcesso } from "@/features/processos/lib/processo.utils";
import type { Processo } from "@/features/processos/types/processo.schema";
import { formatDate, formatDateTime, formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCan } from "@/stores/perfil.store";
import { CheckCircle2, FileSignature, Inbox, ShieldCheck, ShieldX } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";

export function AprovacoesBoard() {
   const { data, isLoading, isError, refetch } = useProcessosVisiveis();
   const canDecidir = useCan("processo.decidir");
   const sheet = useProcessoSheet();
   const [decisao, setDecisao] = useState<{ processo: Processo; decisao: "APROVADO" | "NEGADO" } | null>(null);

   const pendentes = useMemo(
      () =>
         (data ?? [])
            .filter(p => p.status === "AGUARDANDO_COORDENACAO")
            .sort((a, b) => (a.coordenacao.notificadoEm ?? "").localeCompare(b.coordenacao.notificadoEm ?? "")),
      [data],
   );
   const decididos = useMemo(
      () =>
         (data ?? [])
            .filter(p => p.coordenacao.decididoEm)
            .sort((a, b) => (b.coordenacao.decididoEm ?? "").localeCompare(a.coordenacao.decididoEm ?? ""))
            .slice(0, 8),
      [data],
   );
   const vencidos = pendentes.filter(p => slaDoProcesso(p).vencido).length;

   return (
      <div className="space-y-10">
         <section className="space-y-4">
            <SectionHeading
               title="Aguardando sua decisão"
               hint={`O aluno já assinou a declaração de ciência. Responda em até ${SLA_COORDENACAO_HORAS} h — pelo e-mail ou aqui, o efeito é o mesmo.`}
               actions={
                  vencidos ? (
                     <Badge tone="danger" dot>
                        {vencidos} com SLA vencido
                     </Badge>
                  ) : null
               }
            />
            <AsyncState
               isLoading={isLoading}
               isError={isError}
               onRetry={refetch}
               isEmpty={pendentes.length === 0}
               loading={
                  <div className="grid gap-3 lg:grid-cols-2">
                     {Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton key={i} className="h-52 w-full rounded-xl" />
                     ))}
                  </div>
               }
               empty={
                  <EmptyState
                     icon={Inbox}
                     title="Nenhum pedido pendente"
                     hint="Quando um aluno assinar a declaração, o pedido aparece aqui e no seu e-mail."
                  />
               }
            >
               <div className="grid gap-3 lg:grid-cols-2">
                  <AnimatePresence initial={false} mode="popLayout">
                     {pendentes.map((p, i) => {
                        const sla = slaDoProcesso(p);
                        return (
                           <motion.article
                              key={p.id}
                              layout
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.97 }}
                              transition={{ duration: 0.28, delay: Math.min(i, 8) * 0.03, ease: [0.22, 1, 0.36, 1] }}
                              className={cn(
                                 "flex flex-col rounded-xl border bg-card p-5 shadow-card",
                                 sla.vencido ? "border-destructive/40" : "border-border",
                              )}
                           >
                              {/* No celular o SLA desce para a linha de baixo: o nome do aluno nunca é cortado. */}
                              <div className="flex flex-col-reverse items-start gap-1 sm:flex-row sm:justify-between sm:gap-3">
                                 <div className="min-w-0">
                                    <p className="font-mono text-xs text-primary tabular">{p.aluno.ra} - MATRÍCULA FORA DE PRAZO</p>
                                    <h3 className="mt-1 text-[15px] font-semibold leading-snug [overflow-wrap:anywhere]">{p.aluno.nome}</h3>
                                 </div>
                                 <SlaTag processo={p} />
                              </div>
                              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[13px]">
                                 <div className="col-span-2">
                                    <dt className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground">Curso</dt>
                                    <dd className="leading-snug">{p.curso}</dd>
                                 </div>
                                 <div>
                                    <dt className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground">Série · modalidade</dt>
                                    <dd>
                                       {p.serie} · {MODALIDADE_LABEL[p.modalidade]}
                                    </dd>
                                 </div>
                                 <div>
                                    <dt className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground">Tipo</dt>
                                    <dd>{TIPO_META[p.tipo].label}</dd>
                                 </div>
                                 <div>
                                    <dt className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground">Entrada · prazo final</dt>
                                    <dd className="font-mono text-xs tabular">
                                       {p.entradaCodigo} · {formatDate(p.prazoFinal)}
                                    </dd>
                                 </div>
                                 <div>
                                    <dt className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground">Responsável</dt>
                                    <dd>{p.responsavel.nome}</dd>
                                 </div>
                              </dl>
                              <button
                                 type="button"
                                 onClick={() => sheet.open(p.id)}
                                 className="mt-3 inline-flex w-fit cursor-pointer items-center gap-1.5 text-xs text-primary hover:underline"
                              >
                                 <FileSignature className="size-3.5" /> Declaração assinada em {formatDateTime(p.declaracao.assinadaEm)}
                              </button>
                              <div className="mt-4 flex items-center gap-2 border-t border-border pt-4">
                                 {canDecidir ? (
                                    <>
                                       <Button
                                          size="sm"
                                          className="flex-1 bg-success hover:bg-success/90"
                                          onClick={() => setDecisao({ processo: p, decisao: "APROVADO" })}
                                          aria-label={`Aprovar ${p.aluno.nome}`}
                                       >
                                          <ShieldCheck className="size-4" /> Aprovar
                                       </Button>
                                       <Button
                                          size="sm"
                                          variant="outline"
                                          className="flex-1 border-destructive/40 text-destructive hover:bg-destructive-soft hover:text-destructive"
                                          onClick={() => setDecisao({ processo: p, decisao: "NEGADO" })}
                                          aria-label={`Negar ${p.aluno.nome}`}
                                       >
                                          <ShieldX className="size-4" /> Negar
                                       </Button>
                                    </>
                                 ) : (
                                    <Button size="sm" variant="outline" className="flex-1" onClick={() => sheet.open(p.id)}>
                                       Ver processo
                                    </Button>
                                 )}
                              </div>
                           </motion.article>
                        );
                     })}
                  </AnimatePresence>
               </div>
            </AsyncState>
         </section>

         <section className="space-y-4">
            <SectionHeading title="Decididos recentemente" hint="Suas últimas decisões e o andamento depois delas." />
            {decididos.length === 0 ? (
               <EmptyState size="sm" icon={CheckCircle2} title="Nenhuma decisão ainda" />
            ) : (
               <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
                  {decididos.map(p => (
                     <li key={p.id}>
                        <button
                           type="button"
                           onClick={() => sheet.open(p.id)}
                           className="flex w-full cursor-pointer items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-surface"
                        >
                           <span className="w-16 font-mono text-xs text-muted-foreground tabular">{p.aluno.ra}</span>
                           <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium">{p.aluno.nome}</span>
                              <span className="block truncate text-xs text-muted-foreground">{p.curso}</span>
                           </span>
                           <Badge tone={p.coordenacao.decisao === "APROVADO" ? "success" : "danger"} size="sm">
                              {p.coordenacao.decisao === "APROVADO" ? "Aprovado" : "Negado"}
                           </Badge>
                           <StatusBadge status={p.status} size="sm" className="hidden sm:inline-flex" />
                           <span className="hidden w-28 text-right text-xs text-muted-foreground md:block">
                              {formatRelative(p.coordenacao.decididoEm)}
                           </span>
                        </button>
                     </li>
                  ))}
               </ul>
            )}
         </section>

         <DecisaoDialog
            processo={decisao?.processo ?? null}
            decisao={decisao?.decisao ?? "APROVADO"}
            onOpenChange={open => !open && setDecisao(null)}
         />
      </div>
   );
}
