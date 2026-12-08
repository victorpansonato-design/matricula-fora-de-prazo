import { AsyncState } from "@/components/ui/async-state";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { codigoEntrada, MODALIDADE_LABEL } from "@/features/prazos";
import { nomeExibicao, textoAcademico } from "@/features/processos/components/apresentacao-processo";
import { DeclaracaoPreviewDialog } from "@/features/processos/components/declaracao-preview-dialog";
import { AlunoAvatar } from "@/features/processos/components/aluno-avatar";
import { StatusBadge, TempoNaEtapa } from "@/features/processos/components/status-badge";
import { useProcessoSheet } from "@/features/processos/hooks/use-processo-sheet";
import { useProcessosVisiveis } from "@/features/processos/hooks/use-processos-visiveis";
import { SLA_COORDENACAO_HORAS, TIPO_COR, TIPO_META } from "@/features/processos/lib/catalogo";
import { slaDoProcesso } from "@/features/processos/lib/processo.utils";
import type { Processo } from "@/features/processos/types/processo.schema";
import { formatDate, formatRelative, plural } from "@/lib/format";
import { easeOut, motionTiming } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { AlertTriangle, CheckCircle2, FileSignature, Inbox } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";

interface PedidoProps {
   processo: Processo;
   abrir: (id: string) => void;
   verDeclaracao: (p: Processo) => void;
}

/** Colunas da linha em telas largas: aluno · curso e tipo · série · tempo na etapa · ação. */
const COLUNAS = "lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1.6fr)_minmax(0,0.85fr)_8.5rem_8.5rem]";

function Pedido({ processo: p, abrir, verDeclaracao }: PedidoProps) {
   const nome = nomeExibicao(p.aluno.nome);
   const vencido = slaDoProcesso(p).vencido;
   return (
      // A linha toda abre o processo: o botão do nome se estende sobre ela e as ações ficam por cima.
      <div
         className={cn(
            "group relative grid min-w-0 items-center gap-x-6 gap-y-2 px-4 py-3 transition-colors hover:bg-surface has-[button:focus-visible]:bg-surface sm:px-5",
            COLUNAS,
         )}
      >
         {/* Atraso marca a borda esquerda da linha (com ícone e texto na coluna de tempo). */}
         {vencido ? <span aria-hidden className="absolute inset-y-0 left-0 w-[3px] bg-destructive" /> : null}
         <div className="flex min-w-0 items-center gap-3">
            <AlunoAvatar nome={p.aluno.nome} />
            <div className="min-w-0">
               <h4 className="min-w-0 text-base leading-snug font-semibold">
                  <button
                     type="button"
                     aria-haspopup="dialog"
                     className="min-h-7 cursor-pointer text-left underline-offset-4 group-hover:text-primary group-hover:underline after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
                     onClick={() => abrir(p.id)}
                  >
                     {nome}
                  </button>
               </h4>
               <span className="font-mono text-xs text-muted-foreground">RA {p.aluno.ra}</span>
            </div>
         </div>
         <div className="min-w-0 pl-[3.25rem] lg:pl-0">
            <p className="truncate text-sm text-foreground">{textoAcademico(p.curso)}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
               <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: TIPO_COR[p.tipo] }} />
               {TIPO_META[p.tipo].label}
            </p>
         </div>
         <p className="pl-[3.25rem] text-sm text-muted-foreground lg:pl-0">
            <span className="text-foreground">{textoAcademico(p.serie)}</span>
            <span className="lg:hidden"> · </span>
            <span className="lg:block">{MODALIDADE_LABEL[p.modalidade]}</span>
         </p>
         <div className="pl-[3.25rem] lg:pl-0">
            <TempoNaEtapa processo={p} />
         </div>
         <div className="relative z-10 justify-self-start pl-[3.25rem] lg:justify-self-end lg:pl-0">
            <Button
               size="sm"
               className="h-11 px-3 sm:h-9"
               onClick={() => verDeclaracao(p)}
               aria-label={`Ver declaração assinada de ${nome}`}
            >
               <FileSignature data-icon="inline-start" /> Declaração
            </Button>
         </div>
      </div>
   );
}

export function AprovacoesBoard() {
   const { data, isLoading, isError, refetch } = useProcessosVisiveis();
   const sheet = useProcessoSheet();
   const [declaracao, setDeclaracao] = useState<Processo | null>(null);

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
   const grupos = new Map<string, Processo[]>();
   for (const pedido of pendentes) {
      const chave = `${pedido.entradaId}/${pedido.prazoFinal}`;
      const grupo = grupos.get(chave);
      if (grupo) grupo.push(pedido);
      else grupos.set(chave, [pedido]);
   }
   const vencidos = pendentes.filter(p => slaDoProcesso(p).vencido).length;
   const propsPedido = { abrir: sheet.open, verDeclaracao: setDeclaracao };

   return (
      <div className="flex flex-col gap-9">
         <section className="flex flex-col gap-4" aria-labelledby="pedidos-coordenacao">
            <div className="flex flex-wrap items-center justify-between gap-3">
               <div>
                  <h2 id="pedidos-coordenacao" className="text-xl font-semibold">
                     Aguardando a coordenação
                  </h2>
                  <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted-foreground">
                     <p role="status" className="tabular-nums">
                        {isLoading || isError ? "" : plural(pendentes.length, "pedido pendente", "pedidos pendentes")}
                     </p>
                     {vencidos > 0 ? (
                        <p className="tabular-nums">
                           {vencidos} acima de {SLA_COORDENACAO_HORAS} h
                        </p>
                     ) : null}
                  </div>
               </div>
            </div>
            <AsyncState
               isLoading={isLoading}
               isError={isError}
               onRetry={refetch}
               isEmpty={pendentes.length === 0}
               loading={
                  <div className="flex flex-col gap-2" role="status">
                     <span className="sr-only">Carregando pedidos de aprovação</span>
                     {Array.from({ length: 3 }, (_, i) => (
                        <Skeleton key={i} className="h-24 w-full" />
                     ))}
                  </div>
               }
               empty={
                  <EmptyState
                     icon={Inbox}
                     title="Nenhum pedido pendente"
                     hint="Os próximos pedidos aparecem aqui assim que os alunos assinarem a declaração."
                  />
               }
            >
               <div className="flex flex-col gap-4">
                  {Array.from(grupos, ([key, pedidos]) => {
                     const primeiro = pedidos[0]!;
                     return (
                        <section key={key} className="overflow-hidden rounded-xl border border-border bg-card">
                           <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-border border-l-2 border-l-accent bg-surface px-4 py-2.5 sm:px-5">
                              <h3 className="text-sm font-semibold tabular-nums">
                                 Entrada {codigoEntrada(primeiro.entradaCodigo, primeiro.modalidade)}{" "}
                                 <span className="font-normal text-muted-foreground">· Prazo {formatDate(primeiro.prazoFinal)}</span>
                              </h3>
                              <p className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
                                 {plural(pedidos.length, "pedido", "pedidos")}
                                 {pedidos.some(p => slaDoProcesso(p).vencido) ? (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-destructive px-2 py-0.5 font-semibold text-white">
                                       <AlertTriangle aria-hidden className="size-3" />
                                       {pedidos.filter(p => slaDoProcesso(p).vencido).length} em atraso
                                    </span>
                                 ) : null}
                              </p>
                           </div>
                           {/* Cabeçalho das colunas (só em telas largas, onde a linha vira tabela). */}
                           <div
                              aria-hidden
                              className={cn(
                                 "hidden gap-x-6 border-b border-border px-5 py-2 text-xs font-medium text-muted-foreground lg:grid",
                                 COLUNAS,
                              )}
                           >
                              <span className="pl-[3.25rem]">Aluno</span>
                              <span>Curso e tipo</span>
                              <span>Série</span>
                              <span>Na etapa</span>
                              <span className="sr-only">Ação</span>
                           </div>
                           <ul className="relative divide-y divide-border">
                              <AnimatePresence initial={false} mode="popLayout">
                                 {pedidos.map(p => (
                                    <motion.li
                                       key={p.id}
                                       layout="position"
                                       initial={{ opacity: 0 }}
                                       animate={{ opacity: 1 }}
                                       exit={{ opacity: 0, transition: { duration: motionTiming.exit } }}
                                       transition={{ duration: motionTiming.enter, ease: easeOut }}
                                    >
                                       <Pedido processo={p} {...propsPedido} />
                                    </motion.li>
                                 ))}
                              </AnimatePresence>
                           </ul>
                        </section>
                     );
                  })}
               </div>
            </AsyncState>
         </section>
         <section aria-labelledby="decisoes-recentes" className="flex flex-col gap-3">
            <h2 id="decisoes-recentes" className="text-lg font-semibold">
               Decisões recentes
            </h2>
            {decididos.length > 0 ? (
               <ul className="divide-y divide-border">
                  {decididos.map(p => (
                     <li key={p.id} className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-1 py-2.5">
                        <div className="min-w-0 flex-1 basis-40">
                           <Button
                              variant="ghost"
                              className="h-auto min-h-7 px-0 text-left whitespace-normal hover:bg-transparent hover:text-primary hover:underline"
                              onClick={() => sheet.open(p.id)}
                           >
                              {nomeExibicao(p.aluno.nome)}
                           </Button>
                           <p className="text-xs text-muted-foreground">
                              {textoAcademico(p.curso)} · {formatRelative(p.coordenacao.decididoEm)}
                           </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 self-center">
                           <p className="text-xs font-medium">{p.coordenacao.decisao === "APROVADO" ? "Aprovado" : "Negado"}</p>
                           <StatusBadge status={p.status} size="sm" />
                        </div>
                     </li>
                  ))}
               </ul>
            ) : !isLoading && !isError ? (
               <EmptyState size="sm" icon={CheckCircle2} title="Nenhuma decisão registrada" />
            ) : null}
         </section>

         <DeclaracaoPreviewDialog processo={declaracao} onClose={() => setDeclaracao(null)} />
      </div>
   );
}
