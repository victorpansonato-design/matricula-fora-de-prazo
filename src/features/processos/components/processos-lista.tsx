import { AsyncState } from "@/components/ui/async-state";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SearchInput } from "@/components/ui/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MODALIDADE_LABEL, useEntradas } from "@/features/prazos";
import { ProcessoStepper } from "@/features/processos/components/processo-stepper";
import { OrigemLabel, SlaTag, StatusBadge } from "@/features/processos/components/status-badge";
import { useProcessoFiltros } from "@/features/processos/hooks/use-processo-filtros";
import { useProcessoSheet } from "@/features/processos/hooks/use-processo-sheet";
import { useProcessosVisiveis } from "@/features/processos/hooks/use-processos-visiveis";
import { STATUS_ATIVOS, STATUS_META, TIPO_META, TIPOS_ORDEM } from "@/features/processos/lib/catalogo";
import { matchBusca } from "@/features/processos/lib/processo.utils";
import type { Processo, Status } from "@/features/processos/types/processo.schema";
import { formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";
import { FolderSearch, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo } from "react";

type StatusTab = { value: Status | "ATIVOS" | "TODOS" | "ENCERRADOS"; label: string; match: (p: Processo) => boolean };

const TABS: StatusTab[] = [
   { value: "ATIVOS", label: "Em andamento", match: p => STATUS_ATIVOS.includes(p.status) },
   { value: "AGUARDANDO_ASSINATURA", label: "Assinatura", match: p => p.status === "AGUARDANDO_ASSINATURA" },
   { value: "AGUARDANDO_COORDENACAO", label: "Coordenação", match: p => p.status === "AGUARDANDO_COORDENACAO" },
   { value: "AGUARDANDO_EFETIVACAO", label: "Efetivação", match: p => p.status === "AGUARDANDO_EFETIVACAO" },
   { value: "AGUARDANDO_AVA", label: "AVA", match: p => p.status === "AGUARDANDO_AVA" },
   { value: "CONCLUIDO", label: "Concluídos", match: p => p.status === "CONCLUIDO" },
   { value: "ENCERRADOS", label: "Negados e cancelados", match: p => p.status === "NEGADO" || p.status === "CANCELADO" },
   { value: "TODOS", label: "Todos", match: () => true },
];

export function ProcessosLista() {
   const { data, isLoading, isError, persona } = useProcessosVisiveis();
   const { data: entradas } = useEntradas();
   const { filtros, set, setBusca, limpar, podeFiltrarMeus } = useProcessoFiltros();
   const sheet = useProcessoSheet();

   const base = useMemo(
      () =>
         (data ?? []).filter(
            p =>
               matchBusca(p, filtros.busca) &&
               (filtros.tipo === "TODOS" || p.tipo === filtros.tipo) &&
               (filtros.modalidade === "TODAS" || p.modalidade === filtros.modalidade) &&
               (filtros.entrada === "TODAS" || p.entradaId === filtros.entrada) &&
               (!podeFiltrarMeus || !filtros.meus || p.responsavel.nome === persona.nome),
         ),
      [data, filtros, podeFiltrarMeus, persona.nome],
   );

   const tabAtiva = TABS.find(t => t.value === filtros.status) ?? TABS[0]!;
   const lista = useMemo(() => base.filter(tabAtiva.match), [base, tabAtiva]);
   const filtrado = filtros.busca || filtros.tipo !== "TODOS" || filtros.modalidade !== "TODAS" || filtros.entrada !== "TODAS";

   return (
      <div className="space-y-4">
         {/* Abas de etapa com contagem */}
         <div className="-mx-1 overflow-x-auto px-1 pb-1">
            <div className="inline-flex min-w-full items-center gap-1 border-b border-border">
               {TABS.map(tab => {
                  const ativo = tab.value === tabAtiva.value;
                  const count = base.filter(tab.match).length;
                  return (
                     <button
                        key={tab.value}
                        type="button"
                        onClick={() => set({ status: tab.value })}
                        className={cn(
                           "relative flex cursor-pointer items-center gap-1.5 whitespace-nowrap px-3 pb-2.5 pt-1.5 text-sm transition-colors",
                           ativo ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
                        )}
                     >
                        {tab.label}
                        <span
                           className={cn(
                              "rounded-full px-1.5 font-mono text-[10.5px] tabular transition-colors",
                              ativo ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                           )}
                        >
                           {count}
                        </span>
                        {ativo ? (
                           <motion.span
                              layoutId="processos-tab"
                              className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-primary"
                              transition={{ type: "spring", stiffness: 500, damping: 38 }}
                           />
                        ) : null}
                     </button>
                  );
               })}
            </div>
         </div>

         {/* Filtros */}
         <div className="flex flex-wrap items-center gap-2">
            <SearchInput
               key={filtros.busca === "" ? "vazio" : "busca"}
               placeholder="RA, nome, protocolo ou curso"
               defaultValue={filtros.busca}
               onChange={e => setBusca(e.target.value)}
               containerClassName="w-full sm:w-72"
            />
            <Select value={filtros.tipo} onValueChange={v => set({ tipo: v })}>
               <SelectTrigger className="h-10 w-full sm:w-52">
                  <SelectValue />
               </SelectTrigger>
               <SelectContent>
                  <SelectItem value="TODOS">Todos os tipos</SelectItem>
                  {TIPOS_ORDEM.map(t => (
                     <SelectItem key={t} value={t}>
                        {TIPO_META[t].label}
                     </SelectItem>
                  ))}
               </SelectContent>
            </Select>
            <Select value={filtros.modalidade} onValueChange={v => set({ modalidade: v })}>
               <SelectTrigger className="h-10 w-full sm:w-48">
                  <SelectValue />
               </SelectTrigger>
               <SelectContent>
                  <SelectItem value="TODAS">Todas modalidades</SelectItem>
                  {(["PRESENCIAL", "HIBRIDO", "EAD"] as const).map(m => (
                     <SelectItem key={m} value={m}>
                        {MODALIDADE_LABEL[m]}
                     </SelectItem>
                  ))}
               </SelectContent>
            </Select>
            <Select value={filtros.entrada} onValueChange={v => set({ entrada: v })}>
               <SelectTrigger className="h-10 w-full sm:w-60">
                  <SelectValue />
               </SelectTrigger>
               <SelectContent>
                  <SelectItem value="TODAS">Todas as entradas</SelectItem>
                  {[...(entradas ?? [])].reverse().map(e => (
                     <SelectItem key={e.id} value={e.id}>
                        {e.codigo} · {e.nome.split("·")[0]?.trim()}
                     </SelectItem>
                  ))}
               </SelectContent>
            </Select>
            {podeFiltrarMeus ? (
               <label className="ml-1 flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                  <Switch checked={filtros.meus} onCheckedChange={v => set({ meus: v })} />
                  Só os meus
               </label>
            ) : null}
            <AnimatePresence>
               {filtrado ? (
                  <motion.span initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -4 }}>
                     <Button variant="ghost" size="sm" onClick={limpar} className="text-muted-foreground">
                        <RotateCcw className="size-3.5" /> Limpar
                     </Button>
                  </motion.span>
               ) : null}
            </AnimatePresence>
         </div>

         <AsyncState
            isLoading={isLoading}
            isError={isError}
            isEmpty={lista.length === 0}
            className="min-h-64"
            loading={
               <div className="space-y-2">
                  {Array.from({ length: 7 }).map((_, i) => (
                     <Skeleton key={i} className="h-14 w-full" />
                  ))}
               </div>
            }
            error={
               <EmptyState
                  tone="error"
                  icon={FolderSearch}
                  title="Não foi possível carregar os processos"
                  hint="Tente novamente em instantes."
               />
            }
            empty={
               <EmptyState
                  icon={FolderSearch}
                  title={filtrado ? "Nenhum processo com esses filtros" : `Nenhum processo em “${tabAtiva.label.toLowerCase()}”`}
                  hint={filtrado ? "Ajuste a busca ou limpe os filtros." : "Quando houver processos nesta etapa, eles aparecem aqui."}
                  actions={
                     filtrado ? (
                        <Button variant="outline" onClick={limpar}>
                           <RotateCcw className="size-4" /> Limpar filtros
                        </Button>
                     ) : null
                  }
               />
            }
         >
            <div className="overflow-hidden rounded-xl border border-border">
               <Table>
                  <TableHeader className="bg-surface">
                     <TableRow className="hover:bg-transparent">
                        <TableHead className="pl-4">Aluno</TableHead>
                        <TableHead>Curso</TableHead>
                        <TableHead className="hidden xl:table-cell">Tipo</TableHead>
                        <TableHead className="w-[240px]">Etapa</TableHead>
                        <TableHead className="hidden 2xl:table-cell">Responsável</TableHead>
                        <TableHead className="pr-4 text-right">Atualizado</TableHead>
                     </TableRow>
                  </TableHeader>
                  <TableBody>
                     <AnimatePresence initial={false}>
                        {lista.map((p, i) => (
                           <motion.tr
                              key={p.id}
                              layout="position"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.2, delay: Math.min(i, 14) * 0.015 }}
                              onClick={() => sheet.open(p.id)}
                              className={cn(
                                 "cursor-pointer border-b border-border transition-colors hover:bg-surface",
                                 sheet.id === p.id && "bg-primary-soft/50 hover:bg-primary-soft/60",
                              )}
                           >
                              <TableCell className="py-3 pl-4">
                                 <div className="font-medium leading-tight">{p.aluno.nome}</div>
                                 <div className="mt-0.5 font-mono text-[11.5px] text-muted-foreground tabular">
                                    RA {p.aluno.ra} · {p.id}
                                 </div>
                              </TableCell>
                              <TableCell className="max-w-[260px] py-3">
                                 <div className="truncate text-[13px]" title={p.curso}>
                                    {p.curso}
                                 </div>
                                 <div className="mt-0.5 text-xs text-muted-foreground">
                                    {p.serie} · {MODALIDADE_LABEL[p.modalidade]} · {p.entradaCodigo}
                                 </div>
                              </TableCell>
                              <TableCell className="hidden py-3 xl:table-cell">
                                 <div className="text-[13px]">{TIPO_META[p.tipo].label}</div>
                                 <OrigemLabel origem={p.origem} />
                              </TableCell>
                              <TableCell className="py-3">
                                 <div className="flex items-center justify-between gap-2">
                                    <StatusBadge status={p.status} size="sm" />
                                    <SlaTag processo={p} compact />
                                 </div>
                                 <div className="mt-2">
                                    <ProcessoStepper processo={p} dense />
                                 </div>
                              </TableCell>
                              <TableCell className="hidden py-3 2xl:table-cell">
                                 <div className="text-[13px]">{p.responsavel.nome}</div>
                                 <div className="text-xs text-muted-foreground">{p.responsavel.setor}</div>
                              </TableCell>
                              <TableCell className="py-3 pr-4 text-right text-xs text-muted-foreground">
                                 {formatRelative(p.atualizadoEm)}
                                 <div className="mt-0.5 text-[11px] text-muted-foreground/80">
                                    {STATUS_META[p.status].comQuem !== "-" ? `com ${STATUS_META[p.status].comQuem}` : ""}
                                 </div>
                              </TableCell>
                           </motion.tr>
                        ))}
                     </AnimatePresence>
                  </TableBody>
               </Table>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
               {lista.length} {lista.length === 1 ? "processo" : "processos"}
            </p>
         </AsyncState>
      </div>
   );
}
