import { AsyncState } from "@/components/ui/async-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { MODALIDADE_LABEL } from "@/features/prazos";
import { DisciplinasChecklist } from "@/features/processos/components/disciplinas-checklist";
import { SlaTag } from "@/features/processos/components/status-badge";
import { useProcessoSheet } from "@/features/processos/hooks/use-processo-sheet";
import { useProcessosVisiveis } from "@/features/processos/hooks/use-processos-visiveis";
import { TIPO_META } from "@/features/processos/lib/catalogo";
import { slaDoProcesso } from "@/features/processos/lib/processo.utils";
import { formatDateTime, formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CheckCircle2, ExternalLink, GraduationCap, PartyPopper } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useRef, useState } from "react";

/** Fila da Integração AVA: alunos efetivados aguardando inclusão manual nas disciplinas. */
export function FilaAva() {
   const { data, isLoading, isError, refetch } = useProcessosVisiveis();
   const sheet = useProcessoSheet();
   const [selecionado, setSelecionado] = useState<string | null>(null);
   const detalheRef = useRef<HTMLDivElement>(null);

   /** Abaixo de `lg` o detalhe fica embaixo da fila: leva a pessoa até ele. */
   const selecionar = (id: string) => {
      setSelecionado(id);
      const detalhe = detalheRef.current;
      if (!detalhe || window.matchMedia("(min-width: 1024px)").matches) return;
      const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      detalhe.focus({ preventScroll: true });
      detalhe.scrollIntoView({ behavior: reduzir ? "auto" : "smooth", block: "start" });
   };

   const fila = useMemo(
      () =>
         (data ?? [])
            .filter(p => p.status === "AGUARDANDO_AVA")
            .sort((a, b) => (a.ava.recebidoEm ?? "").localeCompare(b.ava.recebidoEm ?? "")),
      [data],
   );
   const liberadosHoje = useMemo(() => {
      const hoje = new Date().toDateString();
      return (data ?? []).filter(p => p.ava.concluidoEm && new Date(p.ava.concluidoEm).toDateString() === hoje);
   }, [data]);

   const atual = fila.find(p => p.id === selecionado) ?? fila[0];
   const vencidos = fila.filter(p => slaDoProcesso(p).vencido).length;

   return (
      <AsyncState
         isLoading={isLoading}
         isError={isError}
         onRetry={refetch}
         isEmpty={fila.length === 0}
         className="min-h-80"
         loading={
            <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
               <div className="space-y-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                     <Skeleton key={i} className="h-20 w-full rounded-xl" />
                  ))}
               </div>
               <Skeleton className="h-96 w-full rounded-xl" />
            </div>
         }
         empty={
            <EmptyState
               icon={PartyPopper}
               title="Fila zerada"
               hint={`Nenhum aluno aguardando integração no AVA.${liberadosHoje.length ? ` ${liberadosHoje.length} acesso(s) liberado(s) hoje.` : ""}`}
            />
         }
      >
         <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[360px_1fr]">
            <div className="space-y-3">
               <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{fila.length} na fila · mais antigo primeiro</span>
                  {vencidos ? (
                     <Badge tone="danger" size="sm" dot>
                        {vencidos} acima de 24 h
                     </Badge>
                  ) : null}
               </div>
               <ul className="space-y-2">
                  <AnimatePresence initial={false} mode="popLayout">
                     {fila.map(p => {
                        const ativo = atual?.id === p.id;
                        const feitas = p.disciplinas.filter(d => d.integrada).length;
                        return (
                           <motion.li
                              key={p.id}
                              layout
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: 12, height: 0 }}
                              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                           >
                              <button
                                 type="button"
                                 aria-current={ativo ? "true" : undefined}
                                 onClick={() => selecionar(p.id)}
                                 className={cn(
                                    "relative w-full cursor-pointer rounded-xl border bg-card px-4 py-3 text-left transition-colors",
                                    ativo ? "border-primary/50 shadow-card" : "border-border hover:border-border-strong hover:bg-surface",
                                 )}
                              >
                                 {ativo ? (
                                    <motion.span
                                       layoutId="ava-ativo"
                                       className="absolute inset-y-3 left-0 w-0.75 rounded-r bg-(--brand-yellow)"
                                    />
                                 ) : null}
                                 <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono text-xs text-primary tabular">{p.aluno.ra}</span>
                                    <SlaTag processo={p} compact />
                                 </div>
                                 <p className="mt-1 truncate text-sm font-semibold">{p.aluno.nome}</p>
                                 <p className="truncate text-xs text-muted-foreground">
                                    {p.curso} · {p.serie}
                                 </p>
                                 <div className="mt-2 flex items-center gap-2">
                                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                                       <motion.div
                                          className="h-full rounded-full bg-primary"
                                          initial={false}
                                          animate={{ width: `${(feitas / Math.max(1, p.disciplinas.length)) * 100}%` }}
                                          transition={{ duration: 0.4 }}
                                       />
                                    </div>
                                    <span className="font-mono text-[10.5px] text-muted-foreground tabular">
                                       {feitas}/{p.disciplinas.length}
                                    </span>
                                 </div>
                              </button>
                           </motion.li>
                        );
                     })}
                  </AnimatePresence>
               </ul>
            </div>

            <div
               ref={detalheRef}
               tabIndex={-1}
               aria-label="Disciplinas do aluno selecionado"
               className="min-w-0 scroll-mt-4 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
               <AnimatePresence mode="wait">
                  {atual ? (
                     <motion.section
                        key={atual.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="rounded-xl border border-border bg-card p-6 shadow-card"
                     >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                           <div className="min-w-0">
                              <p className="font-mono text-xs text-muted-foreground tabular">
                                 RA {atual.aluno.ra} · {atual.id}
                              </p>
                              <h2 className="mt-1 font-display text-xl font-medium">{atual.aluno.nome}</h2>
                              <p className="mt-1 text-sm text-muted-foreground">
                                 {atual.curso} · {atual.serie} · {MODALIDADE_LABEL[atual.modalidade]} · {atual.unidade}
                              </p>
                           </div>
                           <Button variant="outline" size="sm" onClick={() => sheet.open(atual.id)}>
                              <ExternalLink className="size-4" /> Processo completo
                           </Button>
                        </div>

                        <div className="mt-4 grid gap-3 rounded-lg bg-surface px-4 py-3 text-xs text-muted-foreground sm:grid-cols-3">
                           <p>
                              <span className="block text-[10.5px] uppercase tracking-[0.06em]">Tipo</span>
                              <span className="text-sm text-foreground">{TIPO_META[atual.tipo].label}</span>
                           </p>
                           <p>
                              <span className="block text-[10.5px] uppercase tracking-[0.06em]">Efetivado por</span>
                              <span className="text-sm text-foreground">{atual.efetivacao?.por}</span>
                           </p>
                           <p>
                              <span className="block text-[10.5px] uppercase tracking-[0.06em]">Na fila desde</span>
                              <span className="font-mono text-sm text-foreground tabular" title={formatRelative(atual.ava.recebidoEm)}>
                                 {formatDateTime(atual.ava.recebidoEm)}
                              </span>
                           </p>
                        </div>

                        <div className="mt-6">
                           <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                              <GraduationCap className="size-4 text-primary" /> Disciplinas para incluir no AVA
                           </h3>
                           <DisciplinasChecklist processo={atual} onConcluido={() => setSelecionado(null)} />
                        </div>
                     </motion.section>
                  ) : null}
               </AnimatePresence>
            </div>
         </div>

         {liberadosHoje.length ? (
            <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
               <CheckCircle2 className="size-3.5 text-success" /> {liberadosHoje.length} acesso(s) liberado(s) hoje.
            </p>
         ) : null}
      </AsyncState>
   );
}
