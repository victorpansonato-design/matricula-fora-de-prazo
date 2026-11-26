import { AsyncState } from "@/components/ui/async-state";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { MODALIDADE_LABEL } from "@/features/prazos";
import { nomeExibicao, textoAcademico } from "@/features/processos/components/apresentacao-processo";
import { DecisaoDialog } from "@/features/processos/components/decisao-dialog";
import { DeclaracaoPreviewDialog } from "@/features/processos/components/declaracao-preview-dialog";
import { SlaTag, StatusBadge } from "@/features/processos/components/status-badge";
import { useProcessoSheet } from "@/features/processos/hooks/use-processo-sheet";
import { useProcessosVisiveis } from "@/features/processos/hooks/use-processos-visiveis";
import { SLA_COORDENACAO_HORAS, TIPO_META } from "@/features/processos/lib/catalogo";
import { slaDoProcesso } from "@/features/processos/lib/processo.utils";
import type { Processo } from "@/features/processos/types/processo.schema";
import { formatDate, formatRelative, plural } from "@/lib/format";
import { easeOut, motionTiming } from "@/lib/motion";
import { useCan } from "@/stores/perfil.store";
import { ArrowLeft, ArrowRight, CheckCircle2, FileSignature, Focus, Inbox, List, ShieldCheck, ShieldX } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useRef, useState } from "react";

type Decisao = "APROVADO" | "NEGADO";

interface PedidoProps {
   processo: Processo;
   podeDecidir: boolean;
   abrir: (id: string) => void;
   verDeclaracao: (p: Processo) => void;
   decidir: (p: Processo, decisao: Decisao) => void;
}

function Pedido({ processo: p, podeDecidir, abrir, verDeclaracao, decidir }: PedidoProps) {
   const nome = nomeExibicao(p.aluno.nome);
   return (
      <div className="grid min-w-0 gap-x-5 gap-y-3 px-4 py-3 sm:px-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
         <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2">
               <h4 className="min-w-0 text-base leading-snug font-semibold">
                  <Button
                     type="button"
                     variant="ghost"
                     className="h-auto min-h-7 min-w-0 justify-start px-0 py-0 text-left text-base leading-snug font-semibold whitespace-normal hover:bg-transparent hover:text-primary hover:underline"
                     onClick={() => abrir(p.id)}
                  >
                     {nome}
                  </Button>
               </h4>
               <span className="font-mono text-xs text-muted-foreground">RA {p.aluno.ra}</span>
            </div>
            <p className="text-sm leading-snug text-muted-foreground">
               {textoAcademico(p.curso)} · {TIPO_META[p.tipo].label}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
               <span>
                  {textoAcademico(p.serie)} · {MODALIDADE_LABEL[p.modalidade]}
               </span>
               <SlaTag processo={p} compact />
            </div>
         </div>
         <div className="flex flex-wrap gap-1.5 sm:gap-2">
            <Button
               variant="ghost"
               size="sm"
               className="h-11 px-1.5 sm:h-9 sm:px-3"
               onClick={() => verDeclaracao(p)}
               aria-label={`Ver declaração assinada de ${nome}`}
            >
               <FileSignature data-icon="inline-start" /> Declaração
            </Button>
            {podeDecidir ? (
               <>
                  <Button
                     size="sm"
                     className="h-11 px-1.5 sm:h-9 sm:px-3"
                     onClick={() => decidir(p, "APROVADO")}
                     aria-label={`Aprovar ${nome}`}
                  >
                     <ShieldCheck data-icon="inline-start" /> Aprovar
                  </Button>
                  <Button
                     size="sm"
                     variant="outline"
                     className="h-11 px-1.5 sm:h-9 sm:px-3"
                     onClick={() => decidir(p, "NEGADO")}
                     aria-label={`Negar ${nome}`}
                  >
                     <ShieldX data-icon="inline-start" /> Negar
                  </Button>
               </>
            ) : null}
         </div>
      </div>
   );
}

export function AprovacoesBoard() {
   const { data, isLoading, isError, refetch } = useProcessosVisiveis();
   const podeDecidir = useCan("processo.decidir");
   const sheet = useProcessoSheet();
   const [decisao, setDecisao] = useState<{ processo: Processo; decisao: Decisao } | null>(null);
   const [declaracao, setDeclaracao] = useState<Processo | null>(null);
   const [modoFoco, setModoFoco] = useState(false);
   const [focoId, setFocoId] = useState<string>();
   const [resultado, setResultado] = useState("");
   const modoRef = useRef<HTMLButtonElement>(null);
   const filaRef = useRef<HTMLHeadingElement>(null);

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
   const focoIndex = Math.max(
      0,
      pendentes.findIndex(p => p.id === focoId),
   );
   const emFoco = pendentes[focoIndex];

   const propsPedido = {
      podeDecidir,
      abrir: sheet.open,
      verDeclaracao: setDeclaracao,
      decidir: (processo: Processo, valor: Decisao) => setDecisao({ processo, decisao: valor }),
   };

   return (
      <div className="flex flex-col gap-9">
         <section className="flex flex-col gap-4" aria-labelledby="pedidos-coordenacao">
            <div className="flex flex-wrap items-center justify-between gap-3">
               <div>
                  <h2 id="pedidos-coordenacao" ref={filaRef} tabIndex={-1} className="text-xl font-semibold focus-visible:outline-ring">
                     {podeDecidir ? "Aguardando sua decisão" : "Aguardando a coordenação"}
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
               {podeDecidir && pendentes.length > 0 ? (
                  <Button ref={modoRef} variant="outline" size="sm" className="h-11 sm:h-9" onClick={() => setModoFoco(value => !value)}>
                     {modoFoco ? <List data-icon="inline-start" /> : <Focus data-icon="inline-start" />}
                     {modoFoco ? "Ver toda a fila" : "Revisar um por vez"}
                  </Button>
               ) : null}
            </div>
            <p role="status" className="sr-only">
               {resultado}
            </p>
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
               {modoFoco && emFoco ? (
                  <section aria-label="Revisar um pedido por vez" className="overflow-hidden rounded-xl border border-border bg-card">
                     <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 bg-surface px-4 py-2.5 sm:px-5">
                        <h3 className="text-sm font-semibold tabular-nums">
                           Entrada {emFoco.entradaCodigo}{" "}
                           <span className="font-normal text-muted-foreground">· Prazo {formatDate(emFoco.prazoFinal)}</span>
                        </h3>
                        <p className="text-xs text-muted-foreground tabular-nums" role="status">
                           Pedido {focoIndex + 1} de {pendentes.length}
                        </p>
                     </div>
                     <div role="status" className="sr-only">
                        {nomeExibicao(emFoco.aluno.nome)}
                     </div>
                     <motion.div
                        key={emFoco.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: motionTiming.enter, ease: easeOut }}
                     >
                        <Pedido processo={emFoco} {...propsPedido} />
                     </motion.div>
                     <div className="flex flex-wrap items-center justify-between gap-2 px-4 pb-3 sm:px-5">
                        <Button
                           variant="ghost"
                           size="sm"
                           className="h-11 sm:h-9"
                           disabled={focoIndex === 0}
                           onClick={() => setFocoId(pendentes[focoIndex - 1]?.id)}
                        >
                           <ArrowLeft data-icon="inline-start" /> Anterior
                        </Button>
                        <Button
                           variant="ghost"
                           size="sm"
                           className="h-11 sm:h-9"
                           disabled={focoIndex >= pendentes.length - 1}
                           onClick={() => setFocoId(pendentes[focoIndex + 1]?.id)}
                        >
                           Próximo <ArrowRight data-icon="inline-end" />
                        </Button>
                     </div>
                  </section>
               ) : (
                  <div className="flex flex-col gap-4">
                     {Array.from(grupos, ([key, pedidos]) => {
                        const primeiro = pedidos[0]!;
                        return (
                           <section key={key} className="overflow-hidden rounded-xl border border-border bg-card">
                              <h3 className="border-l-2 border-accent bg-surface px-4 py-2.5 text-sm font-semibold tabular-nums sm:px-5">
                                 Entrada {primeiro.entradaCodigo}{" "}
                                 <span className="font-normal text-muted-foreground">· Prazo {formatDate(primeiro.prazoFinal)}</span>
                              </h3>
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
               )}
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

         <DecisaoDialog
            processo={decisao?.processo ?? null}
            decisao={decisao?.decisao ?? "APROVADO"}
            onOpenChange={open => !open && setDecisao(null)}
            onSuccess={(processo, valor) => {
               const index = pendentes.findIndex(p => p.id === processo.id);
               setFocoId((pendentes[index + 1] ?? pendentes[index - 1])?.id);
               setResultado(`${nomeExibicao(processo.aluno.nome)}: pedido ${valor === "APROVADO" ? "aprovado" : "negado"}.`);
            }}
            focusFallback={() => (modoFoco ? (modoRef.current ?? filaRef.current) : filaRef.current)?.focus()}
         />

         <DeclaracaoPreviewDialog processo={declaracao} onClose={() => setDeclaracao(null)} />
      </div>
   );
}
