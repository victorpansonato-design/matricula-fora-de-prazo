import { SectionHeading } from "@/components/ui/section-heading";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { contarSituacoes, SITUACAO_META } from "@/features/vinculos/lib/execucao.utils";
import type { ExecucaoDetalhada, FiltroSituacao, SituacaoAluno } from "@/features/vinculos/types/execucao.schema";
import { formatNumber, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;

interface Linha {
   key: string;
   label: string;
   valor: number;
   descricao: string;
   nivel: 0 | 1;
   situacao?: SituacaoAluno;
   separar?: boolean;
}

interface RespostasFunilProps {
   execucao: ExecucaoDetalhada;
   situacaoAtiva: FiltroSituacao;
   onFiltrar: (situacao: FiltroSituacao) => void;
}

/** Funil de respostas ao popup exibido no portal depois da execução. */
export function RespostasFunil({ execucao, situacaoAtiva, onFiltrar }: RespostasFunilProps) {
   const total = execucao.alunos.length;
   const c = contarSituacoes(execucao.alunos);
   const responderam = c.SOLICITOU_FORA_DE_PRAZO + c.APENAS_NAVEGAR + c.RETORNO_PROXIMO_PERIODO;
   const exibido = responderam + c.VISUALIZOU;
   const encerramento = execucao.tipo === "ENCERRAMENTO_NAO_RENOVACAO";

   const linhas: Linha[] = [
      {
         key: "exibido",
         label: "Popup exibido",
         valor: exibido,
         nivel: 0,
         descricao: "Entraram no portal depois da execução e viram o popup.",
      },
      { key: "responderam", label: "Responderam", valor: responderam, nivel: 0, descricao: "Escolheram uma das opções do popup." },
      {
         key: "fdp",
         label: "Seguir com rematrícula fora de prazo",
         valor: c.SOLICITOU_FORA_DE_PRAZO,
         nivel: 1,
         situacao: "SOLICITOU_FORA_DE_PRAZO",
         descricao: SITUACAO_META.SOLICITOU_FORA_DE_PRAZO.descricao,
      },
      {
         key: "navegar",
         label: "Apenas navegar",
         valor: c.APENAS_NAVEGAR,
         nivel: 1,
         situacao: "APENAS_NAVEGAR",
         descricao: SITUACAO_META.APENAS_NAVEGAR.descricao,
      },
      ...(encerramento || c.RETORNO_PROXIMO_PERIODO > 0
         ? [
              {
                 key: "retorno",
                 label: "Retorno no próximo período",
                 valor: c.RETORNO_PROXIMO_PERIODO,
                 nivel: 1 as const,
                 situacao: "RETORNO_PROXIMO_PERIODO" as const,
                 descricao: SITUACAO_META.RETORNO_PROXIMO_PERIODO.descricao,
              },
           ]
         : []),
      {
         key: "sem-acesso",
         label: "Sem acesso ao portal desde a execução",
         valor: c.SEM_ACESSO,
         nivel: 0,
         situacao: "SEM_ACESSO",
         separar: true,
         descricao: SITUACAO_META.SEM_ACESSO.descricao,
      },
   ];

   return (
      <section className="rounded-xl border border-border bg-card p-5 shadow-card">
         <SectionHeading
            title="Respostas ao popup"
            hint={`Percentual sobre os ${formatNumber(total)} alunos ${encerramento ? "com vínculo encerrado" : "impactados"}. Clique numa resposta para filtrar a lista.`}
         />
         <div className="mt-5 space-y-0.5">
            {linhas.map((linha, i) => (
               <div key={linha.key}>
                  {linha.separar ? <div className="mx-2 my-3 h-px bg-border" aria-hidden /> : null}
                  <BarraLinha
                     linha={linha}
                     total={total}
                     index={i}
                     ativa={!!linha.situacao && linha.situacao === situacaoAtiva}
                     onClick={
                        linha.situacao
                           ? () => onFiltrar(linha.situacao === situacaoAtiva ? "TODAS" : (linha.situacao as SituacaoAluno))
                           : undefined
                     }
                  />
               </div>
            ))}
         </div>
         {c.VISUALIZOU > 0 ? (
            <p className="mt-4 text-xs text-muted-foreground">
               <button
                  type="button"
                  onClick={() => onFiltrar(situacaoAtiva === "VISUALIZOU" ? "TODAS" : "VISUALIZOU")}
                  className={cn(
                     "cursor-pointer font-medium underline-offset-2 hover:underline focus-visible:underline focus-visible:outline-none",
                     situacaoAtiva === "VISUALIZOU" ? "text-primary" : "text-foreground",
                  )}
               >
                  {formatNumber(c.VISUALIZOU)} viram o popup e fecharam sem responder
               </button>{" "}
               ({formatPercent(total ? c.VISUALIZOU / total : 0)}). O popup volta a aparecer no próximo acesso.
            </p>
         ) : null}
      </section>
   );
}

function BarraLinha({
   linha,
   total,
   index,
   ativa,
   onClick,
}: {
   linha: Linha;
   total: number;
   index: number;
   ativa: boolean;
   onClick?: () => void;
}) {
   const pct = total ? linha.valor / total : 0;
   const conteudo = (
      <>
         <span
            className={cn(
               "min-w-0 truncate text-sm",
               linha.nivel === 1 ? "pl-4 text-muted-foreground" : "font-medium text-foreground",
               ativa && "text-primary",
            )}
         >
            {linha.nivel === 1 ? (
               <span className="mr-1.5 text-border-strong" aria-hidden>
                  └
               </span>
            ) : null}
            {linha.label}
         </span>
         <span className="relative h-5 overflow-hidden rounded-[4px] bg-muted/70">
            <motion.span
               className={cn("absolute inset-y-0 left-0 rounded-[4px] bg-primary", linha.nivel === 1 && !ativa && "opacity-80")}
               initial={{ width: 0 }}
               animate={{ width: `${pct * 100}%` }}
               transition={{ duration: 0.55, delay: 0.05 + index * 0.05, ease: EASE }}
            />
         </span>
         <span className="flex items-baseline justify-end gap-2 tabular">
            <span className="text-sm font-medium text-foreground">{formatNumber(linha.valor)}</span>
            <span className="w-10 text-right text-xs text-muted-foreground">{formatPercent(pct)}</span>
         </span>
      </>
   );

   const classe = cn(
      "grid w-full grid-cols-[minmax(0,1fr)_88px] items-center gap-x-4 gap-y-1 rounded-md px-2 py-1.5 text-left sm:grid-cols-[minmax(180px,260px)_minmax(0,1fr)_96px]",
      "[&>span:nth-child(2)]:col-span-2 sm:[&>span:nth-child(2)]:col-span-1 [&>span:nth-child(2)]:order-last sm:[&>span:nth-child(2)]:order-none",
      onClick &&
         "cursor-pointer transition-colors hover:bg-surface focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
      ativa && "bg-primary-soft/60 hover:bg-primary-soft/60",
   );

   return (
      <Tooltip>
         <TooltipTrigger asChild>
            {onClick ? (
               <button type="button" className={classe} onClick={onClick} aria-pressed={ativa}>
                  {conteudo}
               </button>
            ) : (
               <div className={classe} tabIndex={0}>
                  {conteudo}
               </div>
            )}
         </TooltipTrigger>
         <TooltipContent side="top" className="max-w-72">
            <p className="font-semibold tabular">
               {linha.label}: {formatNumber(linha.valor)} ({formatPercent(pct, 1)})
            </p>
            <p className="mt-1 leading-snug">{linha.descricao}</p>
         </TooltipContent>
      </Tooltip>
   );
}
