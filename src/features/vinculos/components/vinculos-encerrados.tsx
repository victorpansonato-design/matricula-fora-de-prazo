import { AsyncState } from "@/components/ui/async-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { useExecucoes } from "@/features/vinculos/api/execucao.queries";
import { AlunosImpactados } from "@/features/vinculos/components/alunos-impactados";
import { ExecucaoKpis } from "@/features/vinculos/components/execucao-kpis";
import { ExecucaoSelector } from "@/features/vinculos/components/execucao-selector";
import { RespostasFunil } from "@/features/vinculos/components/respostas-funil";
import { useVinculosFiltros } from "@/features/vinculos/hooks/use-vinculos-filtros";
import { entradaRotulo, TIPO_EXECUCAO_LABEL } from "@/features/vinculos/lib/execucao.utils";
import type { ExecucaoDetalhada } from "@/features/vinculos/types/execucao.schema";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { AlertTriangle, History, Mail } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Link } from "react-router-dom";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Resultado das execuções (limpeza e encerramento): números, respostas ao popup e alunos impactados. */
export function VinculosEncerrados() {
   const { data: execucoes, isLoading, isError, refetch } = useExecucoes();
   const { filtros, setFiltros } = useVinculosFiltros();

   const selecionada = execucoes?.find(e => e.id === filtros.execucao) ?? execucoes?.[0];
   const selecionar = (id: string) => setFiltros({ execucao: id, situacao: "TODAS", busca: "" });

   return (
      <div className="space-y-8">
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
                  <ExecucaoSelector execucoes={execucoes} selecionada={selecionada.id} onSelect={selecionar} />

                  <AnimatePresence mode="sync" initial={false}>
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
                        <RespostasFunil
                           execucao={selecionada}
                           situacaoAtiva={filtros.situacao}
                           onFiltrar={situacao => setFiltros({ situacao })}
                        />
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
   // Só a limpeza dispara e-mail (relatório à Secretaria); o encerramento de vínculo não envia e-mail ao aluno.
   const limpeza = execucao.tipo === "LIMPEZA_PRE_MATRICULA";

   return (
      <SectionHeading
         title={`${TIPO_EXECUCAO_LABEL[execucao.tipo]} · ${formatDate(execucao.executadaEm)}`}
         hint={entradaRotulo(execucao)}
         actions={
            limpeza ? (
               <Link
                  to="/comunicacoes?id=SECRETARIA_RELATORIO_LIMPEZA"
                  className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "h-8 gap-1.5 text-xs text-primary")}
               >
                  <Mail className="size-3.5" aria-hidden />
                  Ver e-mail enviado à Secretaria
               </Link>
            ) : undefined
         }
      />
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
