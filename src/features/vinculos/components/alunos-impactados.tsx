import { AsyncState } from "@/components/ui/async-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { RefId } from "@/components/ui/ref-id";
import { SearchInput } from "@/components/ui/search-input";
import { SectionHeading } from "@/components/ui/section-heading";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MODALIDADE_LABEL } from "@/features/prazos";
import { STATUS_META } from "@/features/processos";
import { contarSituacoes, normalizar, SITUACAO_META, SITUACOES_ORDEM } from "@/features/vinculos/lib/execucao.utils";
import type { AlunoVinculo, ExecucaoDetalhada, FiltroSituacao } from "@/features/vinculos/types/execucao.schema";
import { formatDateTime, formatNumber } from "@/lib/format";
import { ChevronDown, SearchX } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

const PAGINA = 25;
const EASE = [0.22, 1, 0.36, 1] as const;

interface AlunosImpactadosProps {
   execucao: ExecucaoDetalhada;
   situacao: FiltroSituacao;
   busca: string;
   onSituacao: (situacao: FiltroSituacao) => void;
   onBusca: (busca: string) => void;
}

/** Lista de alunos atingidos pela execução, com filtro por situação e busca por RA ou nome. */
export function AlunosImpactados({ execucao, situacao, busca, onSituacao, onBusca }: AlunosImpactadosProps) {
   const contagem = useMemo(() => contarSituacoes(execucao.alunos), [execucao.alunos]);
   const situacoes = SITUACOES_ORDEM.filter(s => contagem[s] > 0 || s === situacao);

   const filtrados = useMemo(() => {
      const q = normalizar(busca);
      return execucao.alunos.filter(
         a => (situacao === "TODAS" || a.situacao === situacao) && (!q || a.ra.includes(q) || normalizar(a.nome).includes(q)),
      );
   }, [execucao.alunos, situacao, busca]);

   const limpeza = execucao.tipo === "LIMPEZA_PRE_MATRICULA";

   return (
      <section className="space-y-3">
         <SectionHeading
            title={limpeza ? "Alunos impactados" : "Alunos com vínculo encerrado"}
            hint="Pedidos de rematrícula fora de prazo aparecem com o processo e o status atual."
         />

         <div className="flex flex-wrap items-center gap-2">
            <SearchInput
               value={busca}
               onChange={e => onBusca(e.target.value)}
               placeholder="Buscar por RA ou nome"
               aria-label="Buscar aluno por RA ou nome"
               containerClassName="max-w-xs"
               className="h-9"
            />
            <Select value={situacao} onValueChange={v => onSituacao(v as FiltroSituacao)}>
               <SelectTrigger className="h-9 w-[280px]" aria-label="Filtrar por situação">
                  <SelectValue />
               </SelectTrigger>
               <SelectContent>
                  <SelectItem value="TODAS">Todas as situações ({formatNumber(execucao.alunos.length)})</SelectItem>
                  {situacoes.map(s => (
                     <SelectItem key={s} value={s}>
                        {SITUACAO_META[s].label} ({formatNumber(contagem[s])})
                     </SelectItem>
                  ))}
               </SelectContent>
            </Select>
            <span className="ml-auto text-xs text-muted-foreground tabular">
               {filtrados.length === execucao.alunos.length
                  ? `${formatNumber(filtrados.length)} alunos`
                  : `${formatNumber(filtrados.length)} de ${formatNumber(execucao.alunos.length)} alunos`}
            </span>
         </div>

         <AsyncState
            isLoading={false}
            isEmpty={filtrados.length === 0}
            empty={
               <EmptyState
                  size="sm"
                  icon={SearchX}
                  title="Nenhum aluno encontrado"
                  hint="Revise a busca ou a situação selecionada."
                  actions={
                     <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                           onBusca("");
                           onSituacao("TODAS");
                        }}
                     >
                        Limpar filtros
                     </Button>
                  }
               />
            }
            loading={null}
         >
            <TabelaAlunos key={`${execucao.id}|${situacao}`} alunos={filtrados} limpeza={limpeza} />
         </AsyncState>
      </section>
   );
}

function TabelaAlunos({ alunos, limpeza }: { alunos: AlunoVinculo[]; limpeza: boolean }) {
   const [limite, setLimite] = useState(PAGINA);
   const visiveis = alunos.slice(0, limite);
   const restantes = alunos.length - visiveis.length;

   return (
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
         <Table>
            <TableHeader>
               <TableRow className="bg-surface hover:bg-surface">
                  <TableHead className="w-[92px] pl-4">RA</TableHead>
                  <TableHead>Aluno</TableHead>
                  <TableHead>Curso / série</TableHead>
                  <TableHead>Modalidade · unidade</TableHead>
                  {limpeza ? <TableHead className="text-right">Boletos removidos</TableHead> : null}
                  <TableHead>Situação</TableHead>
                  <TableHead>Respondido em</TableHead>
                  <TableHead className="pr-4">Processo</TableHead>
               </TableRow>
            </TableHeader>
            <TableBody>
               {visiveis.map((a, i) => (
                  <motion.tr
                     key={a.ra}
                     data-slot="table-row"
                     className="border-b border-border transition-colors hover:bg-surface"
                     initial={{ opacity: 0, y: 4 }}
                     animate={{ opacity: 1, y: 0 }}
                     transition={{ duration: 0.22, delay: Math.min(i % PAGINA, 12) * 0.015, ease: EASE }}
                  >
                     <TableCell className="pl-4">
                        <RefId value={a.ra} muted />
                     </TableCell>
                     <TableCell className="max-w-[260px]">
                        <span className="block truncate font-medium text-foreground" title={a.nome}>
                           {a.nome}
                        </span>
                     </TableCell>
                     <TableCell className="max-w-[260px]">
                        <span className="block truncate text-[13px]" title={a.curso}>
                           {a.curso}
                        </span>
                        <span className="block text-xs text-muted-foreground">{a.serie}</span>
                     </TableCell>
                     <TableCell className="max-w-[220px]">
                        <span className="block text-[13px]">{MODALIDADE_LABEL[a.modalidade]}</span>
                        <span className="block truncate text-xs text-muted-foreground" title={a.unidade}>
                           {a.unidade}
                        </span>
                     </TableCell>
                     {limpeza ? <TableCell className="text-right tabular">{a.boletosRemovidos}</TableCell> : null}
                     <TableCell>
                        <Badge
                           tone={SITUACAO_META[a.situacao].tone}
                           variant={a.situacao === "SEM_ACESSO" ? "outline" : "soft"}
                           dot
                           size="sm"
                           className="whitespace-nowrap"
                        >
                           {SITUACAO_META[a.situacao].label}
                        </Badge>
                     </TableCell>
                     <TableCell className="whitespace-nowrap text-[13px] text-muted-foreground tabular">
                        {formatDateTime(a.respondidoEm)}
                     </TableCell>
                     <TableCell className="pr-4">
                        {a.protocolo ? (
                           <Link
                              to={`/processos?id=${encodeURIComponent(a.protocolo)}`}
                              className="group inline-flex flex-col gap-1 rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                           >
                              <RefId value={a.protocolo} className="text-xs group-hover:underline" />
                              {a.processoStatus ? (
                                 <Badge tone={STATUS_META[a.processoStatus].tone} size="sm" className="w-fit whitespace-nowrap">
                                    {STATUS_META[a.processoStatus].label}
                                 </Badge>
                              ) : null}
                           </Link>
                        ) : (
                           <span className="text-muted-foreground">-</span>
                        )}
                     </TableCell>
                  </motion.tr>
               ))}
            </TableBody>
         </Table>
         {restantes > 0 ? (
            <div className="flex items-center justify-between gap-3 border-t border-border bg-surface px-4 py-2.5">
               <span className="text-xs text-muted-foreground tabular">
                  Mostrando {formatNumber(visiveis.length)} de {formatNumber(alunos.length)}
               </span>
               <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs" onClick={() => setLimite(l => l + PAGINA)}>
                  <ChevronDown className="size-3.5" aria-hidden />
                  Mostrar mais {Math.min(PAGINA, restantes)}
               </Button>
            </div>
         ) : null}
      </div>
   );
}
