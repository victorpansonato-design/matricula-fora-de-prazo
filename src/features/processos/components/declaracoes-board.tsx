import { AsyncState } from "@/components/ui/async-state";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useProcessoAction } from "@/features/processos/api/processo.mutations";
import { nomeExibicao, textoAcademico } from "@/features/processos/components/apresentacao-processo";
import { DeclaracaoPreviewDialog } from "@/features/processos/components/declaracao-preview-dialog";
import { SlaTag, StatusBadge } from "@/features/processos/components/status-badge";
import { useProcessoSheet } from "@/features/processos/hooks/use-processo-sheet";
import { useProcessosVisiveis } from "@/features/processos/hooks/use-processos-visiveis";
import type { Processo } from "@/features/processos/types/processo.schema";
import { formatDateTime, plural } from "@/lib/format";
import { easeOut, motionTiming } from "@/lib/motion";
import { AlertTriangle, FileCheck2, FileClock, FileText, FolderCheck, PenLine, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";

type Aba = "conferir" | "assinatura" | "arquivadas";
type Acao = "conferir" | "reenviar-declaracao" | "assinar-presencial";

const ABAS: { value: Aba; label: string; vazio: string; filtro: (p: Processo) => boolean }[] = [
   {
      value: "conferir",
      label: "Para conferir",
      vazio: "Tudo conferido",
      filtro: p => !!p.declaracao.assinadaEm && !p.declaracao.conferidaEm && p.status !== "CANCELADO",
   },
   {
      value: "assinatura",
      label: "Aguardando assinatura",
      vazio: "Nenhuma declaração pendente de assinatura",
      filtro: p => p.status === "AGUARDANDO_ASSINATURA",
   },
   {
      value: "arquivadas",
      label: "Arquivadas",
      vazio: "Nenhuma declaração arquivada",
      filtro: p => !!p.declaracao.conferidaEm,
   },
];

export function DeclaracoesBoard() {
   const { data, isLoading, isError, refetch } = useProcessosVisiveis();
   const [aba, setAba] = useState<Aba>("conferir");
   const [declaracao, setDeclaracao] = useState<Processo | null>(null);
   const [resultado, setResultado] = useState("");
   const action = useProcessoAction();
   const sheet = useProcessoSheet();
   const abasRef = useRef<Partial<Record<Aba, HTMLButtonElement | null>>>({});
   const ocupada = useRef(false);
   const ativo = ABAS.find(a => a.value === aba)!;
   const lista = (data ?? []).filter(ativo.filtro).sort((a, b) => b.atualizadoEm.localeCompare(a.atualizadoEm));
   const emAndamento = action.isPending ? action.variables : null;

   const registrar = (p: Processo, type: Acao) => {
      if (ocupada.current) return;
      ocupada.current = true;
      action.mutate(
         { id: p.id, action: { type } },
         {
            onSettled: () => {
               ocupada.current = false;
            },
            onSuccess: () => {
               const mensagem = {
                  conferir: "Declaração conferida e arquivada",
                  "reenviar-declaracao": "Reenvio registrado",
                  "assinar-presencial": "Assinatura presencial registrada",
               }[type];
               setResultado(`${nomeExibicao(p.aluno.nome)}: ${mensagem}.`);
               if (type !== "reenviar-declaracao") window.requestAnimationFrame(() => abasRef.current[aba]?.focus());
            },
         },
      );
   };

   return (
      <Tabs value={aba} onValueChange={value => setAba(value as Aba)} className="gap-3">
         <TabsList aria-label="Filas de declarações" className="grid h-auto w-full max-w-2xl grid-cols-3 bg-surface sm:w-fit">
            {ABAS.map(a => (
               <TabsTrigger
                  key={a.value}
                  ref={element => {
                     abasRef.current[a.value] = element;
                  }}
                  value={a.value}
                  className="min-h-11 min-w-0 px-1.5 text-xs leading-tight whitespace-normal sm:min-h-9 sm:px-3 sm:text-sm"
               >
                  <span>{a.label}</span>
                  <span className="text-xs font-normal text-muted-foreground tabular-nums">{data?.filter(a.filtro).length ?? 0}</span>
               </TabsTrigger>
            ))}
         </TabsList>
         <p role="status" className="sr-only">
            {resultado}
         </p>
         <TabsContent value={aba}>
            <AsyncState
               isLoading={isLoading}
               isError={isError}
               onRetry={refetch}
               isEmpty={!lista.length}
               loading={<Skeleton className="h-60 w-full rounded-xl" />}
               empty={<EmptyState icon={aba === "assinatura" ? FileClock : FileCheck2} title={ativo.vazio} />}
            >
               <section className="min-w-0 overflow-hidden rounded-xl border border-border bg-card" aria-label={ativo.label}>
                  <p className="border-l-2 border-accent bg-surface px-4 py-2.5 text-sm font-semibold">
                     {plural(lista.length, "declaração", "declarações")}
                  </p>
                  <ul aria-busy={action.isPending || undefined} className="relative divide-y divide-border">
                     <AnimatePresence initial={false} mode="popLayout">
                        {lista.map(p => {
                           const aluna = nomeExibicao(p.aluno.nome);
                           const data = aba === "assinatura" ? p.declaracao.enviadaEm : p.declaracao.assinadaEm;
                           const arquivando = emAndamento?.id === p.id && emAndamento.action.type === "conferir";
                           const reenviando = emAndamento?.id === p.id && emAndamento.action.type === "reenviar-declaracao";
                           const assinando = emAndamento?.id === p.id && emAndamento.action.type === "assinar-presencial";

                           return (
                              <motion.li
                                 key={p.id}
                                 layout="position"
                                 initial={{ opacity: 0 }}
                                 animate={{ opacity: 1 }}
                                 exit={{ opacity: 0, transition: { duration: motionTiming.exit } }}
                                 transition={{ duration: motionTiming.enter, ease: easeOut }}
                                 className="grid min-w-0 gap-x-4 gap-y-2 px-4 py-3 lg:grid-cols-[minmax(0,1.1fr)_minmax(9rem,0.65fr)_auto] lg:items-center"
                              >
                                 <div className="min-w-0">
                                    <div className="flex flex-wrap items-baseline gap-x-2">
                                       <Button
                                          variant="ghost"
                                          className="h-auto min-h-7 min-w-0 px-0 py-0 text-left font-semibold whitespace-normal hover:bg-transparent hover:text-primary hover:underline"
                                          onClick={() => sheet.open(p.id)}
                                       >
                                          {aluna}
                                       </Button>
                                       <span className="font-mono text-xs text-muted-foreground">RA {p.aluno.ra}</span>
                                    </div>
                                    <p className="text-sm text-muted-foreground">{textoAcademico(p.curso)}</p>
                                 </div>
                                 <div className="flex min-w-0 flex-col gap-0.5 text-xs text-muted-foreground">
                                    <div className="flex flex-wrap items-center gap-x-2">
                                       {data ? (
                                          <time dateTime={data} className="tabular-nums">
                                             {formatDateTime(data)}
                                          </time>
                                       ) : null}
                                       {aba === "assinatura" ? (
                                          <SlaTag processo={p} compact />
                                       ) : (
                                          <span>{p.declaracao.assinatura === "DIGITAL" ? "Eletrônica" : "Presencial"}</span>
                                       )}
                                    </div>
                                    <StatusBadge status={p.status} size="sm" />
                                 </div>
                                 <div className="flex flex-wrap items-center justify-start gap-2 lg:justify-end">
                                    <Button
                                       size="sm"
                                       variant="ghost"
                                       className="h-11 sm:h-9"
                                       onClick={() => setDeclaracao(p)}
                                       aria-label={`Ler declaração de ${aluna}`}
                                    >
                                       <FileText data-icon="inline-start" /> Ler declaração
                                    </Button>
                                    {aba === "conferir" ? (
                                       <Button
                                          size="sm"
                                          className="h-11 sm:h-9"
                                          disabled={action.isPending}
                                          onClick={() => registrar(p, "conferir")}
                                       >
                                          <FolderCheck data-icon="inline-start" /> {arquivando ? "Arquivando…" : "Conferir e arquivar"}
                                       </Button>
                                    ) : aba === "assinatura" ? (
                                       <>
                                          <Button
                                             size="sm"
                                             variant="outline"
                                             className="h-11 sm:h-9"
                                             disabled={action.isPending}
                                             onClick={() => registrar(p, "reenviar-declaracao")}
                                          >
                                             <RotateCcw data-icon="inline-start" /> {reenviando ? "Reenviando…" : "Reenviar"}
                                          </Button>
                                          <Button
                                             size="sm"
                                             className="h-11 sm:h-9"
                                             disabled={action.isPending}
                                             onClick={() => registrar(p, "assinar-presencial")}
                                          >
                                             <PenLine data-icon="inline-start" /> {assinando ? "Registrando…" : "Registrar assinatura"}
                                          </Button>
                                       </>
                                    ) : (
                                       <span className="text-xs text-muted-foreground">
                                          {p.declaracao.conferidaPor} · {formatDateTime(p.declaracao.conferidaEm)}
                                       </span>
                                    )}
                                 </div>
                                 {action.isError && action.variables?.id === p.id ? (
                                    <p role="alert" className="flex items-start gap-1.5 text-sm text-destructive lg:col-span-3">
                                       <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" /> Não foi possível atualizar esta
                                       declaração. Tente novamente.
                                    </p>
                                 ) : null}
                              </motion.li>
                           );
                        })}
                     </AnimatePresence>
                  </ul>
               </section>
            </AsyncState>
         </TabsContent>
         <DeclaracaoPreviewDialog processo={declaracao} onClose={() => setDeclaracao(null)} />
      </Tabs>
   );
}
