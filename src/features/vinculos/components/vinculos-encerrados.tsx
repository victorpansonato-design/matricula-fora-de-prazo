import { AsyncState } from "@/components/ui/async-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { SectionHeading } from "@/components/ui/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { useEntradas } from "@/features/prazos";
import { useExecucoes } from "@/features/vinculos/api/execucao.queries";
import { AlunosImpactados } from "@/features/vinculos/components/alunos-impactados";
import { ExecucaoKpis } from "@/features/vinculos/components/execucao-kpis";
import { ExecucaoSelector } from "@/features/vinculos/components/execucao-selector";
import { ProximaExecucao } from "@/features/vinculos/components/proxima-execucao";
import { RespostasFunil } from "@/features/vinculos/components/respostas-funil";
import { useVinculosFiltros } from "@/features/vinculos/hooks/use-vinculos-filtros";
import { contarSituacoes, entradaRotulo, semPedido, TIPO_EXECUCAO_LABEL } from "@/features/vinculos/lib/execucao.utils";
import type { ExecucaoDetalhada } from "@/features/vinculos/types/execucao.schema";
import { formatDate, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { AlertTriangle, ArrowRight, History, Mail, PanelTop } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Link } from "react-router-dom";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Página de vínculos encerrados: execuções dos jobs, respostas ao popup e alunos impactados. */
export function VinculosEncerrados() {
   const { data: execucoes, isLoading, isError, refetch } = useExecucoes();
   const { filtros, setFiltros } = useVinculosFiltros();

   const selecionada = execucoes?.find(e => e.id === filtros.execucao) ?? execucoes?.[0];
   const selecionar = (id: string) => setFiltros({ execucao: id, situacao: "TODAS", busca: "" });

   return (
      <div className="space-y-8">
         <PageHeader
            eyebrow="Operação"
            title="Vínculos encerrados"
            description="Alunos afetados pela limpeza automática de pré-matrículas e pelo encerramento por não renovação, e o que cada um respondeu no popup do portal."
            actions={
               <Link to="/popups" className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-2")}>
                  <PanelTop className="size-4" aria-hidden />
                  Ver popup
               </Link>
            }
         />

         <AsyncState
            isLoading={isLoading}
            isError={isError}
            isEmpty={!execucoes || execucoes.length === 0 || !selecionada}
            className="min-h-96"
            loading={<VinculosSkeleton />}
            error={
               <EmptyState
                  tone="error"
                  icon={AlertTriangle}
                  title="Não foi possível carregar as execuções"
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
                  icon={History}
                  title="Nenhuma execução registrada"
                  hint="A limpeza de pré-matrícula roda no dia seguinte ao fim da rematrícula de cada entrada."
               />
            }
         >
            {execucoes && selecionada ? (
               <div className="space-y-6">
                  <ProximaExecucao execucoes={execucoes} selecionada={selecionada.id} onVerAlunos={selecionar} />

                  <ExecucaoSelector execucoes={execucoes} selecionada={selecionada.id} onSelect={selecionar} />

                  <AnimatePresence mode="wait" initial={false}>
                     <motion.div
                        key={selecionada.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.25, ease: EASE }}
                        className="space-y-6"
                     >
                        <CabecalhoExecucao execucao={selecionada} />
                        <ExecucaoKpis execucao={selecionada} />
                        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
                           <RespostasFunil
                              execucao={selecionada}
                              situacaoAtiva={filtros.situacao}
                              onFiltrar={situacao => setFiltros({ situacao })}
                           />
                           <CicloDaEntrada execucao={selecionada} execucoes={execucoes} onSelect={selecionar} />
                        </div>
                        <AlunosImpactados
                           execucao={selecionada}
                           situacao={filtros.situacao}
                           busca={filtros.busca}
                           onSituacao={situacao => setFiltros({ situacao })}
                           onBusca={busca => setFiltros({ busca })}
                        />
                     </motion.div>
                  </AnimatePresence>
               </div>
            ) : null}
         </AsyncState>
      </div>
   );
}

function CabecalhoExecucao({ execucao }: { execucao: ExecucaoDetalhada }) {
   const limpeza = execucao.tipo === "LIMPEZA_PRE_MATRICULA";
   const email = limpeza
      ? { id: "SECRETARIA_RELATORIO_LIMPEZA", label: "Ver e-mail enviado à Secretaria" }
      : { id: "ALUNO_VINCULO_ENCERRADO_NAO_RENOVACAO", label: "Ver e-mail enviado ao aluno" };

   return (
      <SectionHeading
         title={`${TIPO_EXECUCAO_LABEL[execucao.tipo]} · ${formatDate(execucao.executadaEm)}`}
         hint={`${entradaRotulo(execucao)} · executada às 00:00 · ${limpeza ? "D+1 do fim da rematrícula regular" : "D+1 do fim do fora de prazo"}`}
         actions={
            <Link
               to={`/comunicacoes?id=${email.id}`}
               className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "h-8 gap-1.5 text-xs text-primary")}
            >
               <Mail className="size-3.5" aria-hidden />
               {email.label}
            </Link>
         }
      />
   );
}

/** Liga a limpeza ao encerramento da mesma entrada (executado ou previsto). */
function CicloDaEntrada({
   execucao,
   execucoes,
   onSelect,
}: {
   execucao: ExecucaoDetalhada;
   execucoes: ExecucaoDetalhada[];
   onSelect: (id: string) => void;
}) {
   const { data: entradas } = useEntradas();
   const entrada = entradas?.find(e => e.id === execucao.entradaId);
   const limpeza = execucao.tipo === "LIMPEZA_PRE_MATRICULA";
   const par = execucoes.find(e => e.entradaId === execucao.entradaId && e.tipo !== execucao.tipo);
   const pendentes = semPedido(contarSituacoes(execucao.alunos));

   return (
      <aside className="flex flex-col rounded-xl border border-border bg-surface p-5">
         <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            Ciclo da entrada {execucao.entradaCodigo}
         </p>
         <ol className="mt-4 space-y-4 border-l border-border pl-4">
            <Passo
               ativo={limpeza}
               titulo={`Limpeza · ${formatDate(limpeza ? execucao.executadaEm : (par?.executadaEm ?? entrada?.limpezaEm))}`}
               texto={
                  limpeza
                     ? `${formatNumber(execucao.alunos.length)} pré-matrículas removidas.`
                     : par
                       ? `${formatNumber(par.alunos.length)} pré-matrículas removidas.`
                       : "Pré-matrículas não confirmadas removidas."
               }
               acao={!limpeza && par ? () => onSelect(par.id) : undefined}
            />
            <Passo
               ativo={false}
               titulo={`Fim do fora de prazo · ${formatDate(entrada?.fimForaDePrazo)}`}
               texto="Último dia para pedir rematrícula fora de prazo."
            />
            <Passo
               ativo={!limpeza}
               titulo={`Encerramento · ${formatDate(!limpeza ? execucao.executadaEm : (par?.executadaEm ?? entrada?.encerramentoVinculoEm))}`}
               texto={
                  !limpeza
                     ? `${formatNumber(execucao.alunos.length)} vínculos encerrados por não renovação.`
                     : par
                       ? `${formatNumber(par.alunos.length)} vínculos encerrados por não renovação.`
                       : `Previsto. Hoje, ${formatNumber(pendentes)} alunos desta limpeza ainda não pediram rematrícula.`
               }
               acao={limpeza && par ? () => onSelect(par.id) : undefined}
            />
         </ol>
      </aside>
   );
}

function Passo({ ativo, titulo, texto, acao }: { ativo: boolean; titulo: string; texto: string; acao?: () => void }) {
   return (
      <li className="relative">
         <span
            className={cn(
               "absolute top-1 -left-[21px] size-2.5 rounded-full border-2",
               ativo ? "border-primary bg-primary" : "border-border-strong bg-surface",
            )}
            aria-hidden
         />
         <p className={cn("text-sm font-medium tabular", ativo ? "text-primary" : "text-foreground")}>{titulo}</p>
         <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{texto}</p>
         {acao ? (
            <button
               type="button"
               onClick={acao}
               className="mt-1 inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-primary underline-offset-2 hover:underline focus-visible:underline focus-visible:outline-none"
            >
               Ver execução
               <ArrowRight className="size-3" aria-hidden />
            </button>
         ) : null}
      </li>
   );
}

function VinculosSkeleton() {
   return (
      <div className="space-y-6">
         <Skeleton className="h-[72px] rounded-lg bg-muted" />
         <div className="flex gap-2.5">
            {Array.from({ length: 4 }, (_, i) => (
               <Skeleton key={i} className="h-[92px] flex-1 rounded-lg bg-muted" />
            ))}
         </div>
         <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
               <Skeleton key={i} className="h-28 rounded-xl bg-muted" />
            ))}
         </div>
         <Skeleton className="h-64 rounded-xl bg-muted" />
         <Skeleton className="h-96 rounded-xl bg-muted" />
      </div>
   );
}
