import { AsyncState } from "@/components/ui/async-state";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { MODALIDADE_LABEL } from "@/features/prazos";
import { nomeExibicao, textoAcademico } from "@/features/processos/components/apresentacao-processo";
import { DisciplinasChecklist } from "@/features/processos/components/disciplinas-checklist";
import { SlaTag } from "@/features/processos/components/status-badge";
import { useProcessoSheet } from "@/features/processos/hooks/use-processo-sheet";
import { useProcessosVisiveis } from "@/features/processos/hooks/use-processos-visiveis";
import { TIPO_META } from "@/features/processos/lib/catalogo";
import type { Processo } from "@/features/processos/types/processo.schema";
import { formatDateTime, plural } from "@/lib/format";
import { easeOut, motionTiming } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { CheckCircle2, ChevronDown, ExternalLink, GraduationCap } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useRef, useState } from "react";

export function FilaAva() {
   const { data, isLoading, isError, refetch } = useProcessosVisiveis();
   const sheet = useProcessoSheet();
   const [selecionado, setSelecionado] = useState<string | null>(null);
   const [filaAberta, setFilaAberta] = useState(false);
   const [resultado, setResultado] = useState("");
   const detalhe = useRef<HTMLHeadingElement>(null);
   const tituloFila = useRef<HTMLHeadingElement>(null);

   const fila = useMemo(
      () =>
         (data ?? [])
            .filter(p => p.status === "AGUARDANDO_AVA")
            .sort((a, b) => (a.ava.recebidoEm ?? "").localeCompare(b.ava.recebidoEm ?? "")),
      [data],
   );
   const liberadosHoje = useMemo(() => {
      const hoje = new Date().toDateString();
      return (data ?? []).filter(p => p.ava.concluidoEm && new Date(p.ava.concluidoEm).toDateString() === hoje).length;
   }, [data]);
   const atual = fila.find(p => p.id === selecionado) ?? fila[0];
   const posicionar = () => window.requestAnimationFrame(() => (detalhe.current ?? tituloFila.current)?.focus());
   const selecionar = (processo: Processo) => {
      setSelecionado(processo.id);
      setFilaAberta(false);
      posicionar();
   };

   return (
      <section aria-labelledby="fila-ava-titulo" className="flex flex-col gap-3">
         <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="fila-ava-titulo" ref={tituloFila} tabIndex={-1} className="text-base font-semibold">
               {plural(fila.length, "aluno na fila", "alunos na fila")}
            </h2>
            {liberadosHoje > 0 ? (
               <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <CheckCircle2 aria-hidden className="size-4 text-success" />
                  {plural(liberadosHoje, "acesso liberado hoje", "acessos liberados hoje")}
               </p>
            ) : null}
         </div>
         <p role="status" className="sr-only">
            {resultado}
         </p>
         <AsyncState
            isLoading={isLoading}
            isError={isError}
            onRetry={refetch}
            isEmpty={!atual}
            loading={<Skeleton className="h-60 w-full rounded-xl" />}
            empty={<EmptyState icon={GraduationCap} title="Fila zerada" hint="Os alunos aparecem aqui após a efetivação da matrícula." />}
         >
            {atual ? (
               <div className="grid min-w-0 grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(15rem,0.75fr)_minmax(0,1.25fr)] lg:gap-5">
                  <div className="min-w-0">
                     <Button
                        variant="outline"
                        className="h-11 lg:hidden"
                        aria-expanded={filaAberta}
                        aria-controls="fila-ava-alunos"
                        onClick={() => setFilaAberta(value => !value)}
                     >
                        {filaAberta ? "Recolher fila" : "Ver fila de alunos"}{" "}
                        <ChevronDown data-icon="inline-end" className={filaAberta ? "rotate-180" : undefined} />
                     </Button>
                     <aside
                        id="fila-ava-alunos"
                        aria-label="Alunos aguardando integração"
                        className={cn(
                           "min-w-0 overflow-hidden rounded-xl border border-border bg-card",
                           filaAberta ? "mt-2" : "hidden",
                           "lg:mt-0 lg:block",
                        )}
                     >
                        <p className="bg-surface px-4 py-2.5 text-xs font-medium text-muted-foreground">Mais antigos primeiro</p>
                        <ul className="divide-y divide-border">
                           {fila.map(p => {
                              const ativo = atual.id === p.id;
                              const feitas = p.disciplinas.filter(d => d.integrada).length;
                              return (
                                 <li key={p.id} className="min-w-0">
                                    <button
                                       type="button"
                                       aria-current={ativo || undefined}
                                       className={cn(
                                          "relative flex w-full min-w-0 cursor-pointer flex-col gap-1 px-4 py-3 text-left focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                                          ativo ? "bg-surface text-foreground" : "hover:bg-surface",
                                       )}
                                       onClick={() => selecionar(p)}
                                    >
                                       {ativo ? <span className="absolute inset-y-2 left-0 w-0.5 rounded-r bg-accent" aria-hidden /> : null}
                                       <span className="text-sm font-semibold leading-snug [overflow-wrap:anywhere]">
                                          {nomeExibicao(p.aluno.nome)}
                                       </span>
                                       <span className="text-xs text-muted-foreground">{textoAcademico(p.curso)}</span>
                                       <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                                          <span className="tabular-nums">
                                             {feitas}/{p.disciplinas.length} disciplinas
                                          </span>
                                          <SlaTag processo={p} compact />
                                       </span>
                                    </button>
                                 </li>
                              );
                           })}
                        </ul>
                     </aside>
                  </div>

                  <motion.section
                     key={atual.id}
                     aria-labelledby="ava-aluno-selecionado"
                     initial={{ opacity: 0 }}
                     animate={{ opacity: 1 }}
                     transition={{ duration: motionTiming.enter, ease: easeOut }}
                     className="flex min-w-0 flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-5"
                  >
                     <header className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 basis-60">
                           <p className="font-mono text-xs text-muted-foreground">
                              RA {atual.aluno.ra} · {atual.id}
                           </p>
                           <h3
                              id="ava-aluno-selecionado"
                              ref={detalhe}
                              tabIndex={-1}
                              className="mt-0.5 scroll-mt-4 text-lg font-semibold [overflow-wrap:anywhere] focus-visible:outline-ring"
                           >
                              {nomeExibicao(atual.aluno.nome)}
                           </h3>
                           <p className="text-sm text-muted-foreground">
                              {textoAcademico(atual.curso)} · {textoAcademico(atual.serie)} · {MODALIDADE_LABEL[atual.modalidade]}
                           </p>
                        </div>
                        <Button variant="ghost" size="sm" className="h-11 sm:h-9" onClick={() => sheet.open(atual.id)}>
                           <ExternalLink data-icon="inline-start" /> Processo completo
                        </Button>
                     </header>
                     <details className="text-sm">
                        <summary className="min-h-7 w-fit cursor-pointer text-primary">Dados da matrícula efetivada</summary>
                        <dl className="grid gap-2 pt-1 text-xs text-muted-foreground sm:grid-cols-2">
                           <div>
                              <dt>Unidade</dt>
                              <dd className="font-medium text-foreground">{textoAcademico(atual.unidade)}</dd>
                           </div>
                           <div>
                              <dt>Tipo</dt>
                              <dd className="font-medium text-foreground">{TIPO_META[atual.tipo].label}</dd>
                           </div>
                           <div>
                              <dt>Efetivado por</dt>
                              <dd className="font-medium text-foreground">{atual.efetivacao?.por}</dd>
                           </div>
                           <div>
                              <dt>Na fila desde</dt>
                              <dd className="font-medium text-foreground tabular-nums">{formatDateTime(atual.ava.recebidoEm)}</dd>
                           </div>
                        </dl>
                     </details>
                     <div className="flex flex-col gap-2">
                        <h4 className="text-sm font-semibold">Disciplinas para incluir</h4>
                        <DisciplinasChecklist
                           processo={atual}
                           onConcluido={() => {
                              const prox = fila[fila.findIndex(p => p.id === atual.id) + 1];
                              setSelecionado(prox?.id ?? null);
                              setResultado(`Acesso liberado para ${nomeExibicao(atual.aluno.nome)}.`);
                              posicionar();
                           }}
                        />
                     </div>
                  </motion.section>
               </div>
            ) : null}
         </AsyncState>
      </section>
   );
}
