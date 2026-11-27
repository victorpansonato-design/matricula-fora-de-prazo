import { AsyncState } from "@/components/ui/async-state";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SearchInput } from "@/components/ui/search-input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MODALIDADE_LABEL, useEntradas } from "@/features/prazos";
import { nomeExibicao, textoAcademico } from "@/features/processos/components/apresentacao-processo";
import { OrigemLabel, SlaTag, StatusBadge } from "@/features/processos/components/status-badge";
import { useProcessoFiltros } from "@/features/processos/hooks/use-processo-filtros";
import { useProcessoSheet } from "@/features/processos/hooks/use-processo-sheet";
import { useProcessosVisiveis } from "@/features/processos/hooks/use-processos-visiveis";
import { STATUS_ATIVOS, TIPO_META, TIPOS_ORDEM } from "@/features/processos/lib/catalogo";
import { matchBusca } from "@/features/processos/lib/processo.utils";
import type { Processo, Status } from "@/features/processos/types/processo.schema";
import { formatRelative } from "@/lib/format";
import { enterTransition } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { ChevronRight, FolderSearch, RotateCcw, SlidersHorizontal } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useRef, useState } from "react";

type StatusTab = { value: Status | "ATIVOS" | "TODOS" | "ENCERRADOS"; label: string; match: (p: Processo) => boolean };

const ITENS_POR_PAGINA = 24;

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
   const { data, isLoading, isError, isFetching, refetch, persona } = useProcessosVisiveis();
   const { data: entradas } = useEntradas();
   const { filtros, set, limpar, pagina, irParaPagina, podeFiltrarMeus } = useProcessoFiltros();
   const sheet = useProcessoSheet();
   const [mostrarFiltros, setMostrarFiltros] = useState(false);
   const campoBusca = useRef<HTMLInputElement>(null);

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
   const totalPaginas = Math.max(1, Math.ceil(lista.length / ITENS_POR_PAGINA));
   const paginaAtual = Math.min(pagina, totalPaginas);
   const inicio = (paginaAtual - 1) * ITENS_POR_PAGINA;
   const itens = lista.slice(inicio, inicio + ITENS_POR_PAGINA);
   const topoResultados = useRef<HTMLDivElement>(null);

   function mudarPagina(numero: number) {
      irParaPagina(numero);
      topoResultados.current?.focus();
   }

   const filtrosAvancados = [
      filtros.tipo !== "TODOS",
      filtros.modalidade !== "TODAS",
      filtros.entrada !== "TODAS",
      podeFiltrarMeus && filtros.meus,
   ].filter(Boolean).length;
   const filtrado = Boolean(filtros.busca || filtrosAvancados);
   const temEmOutrasEtapas = lista.length === 0 && base.length > 0;
   const etapas = useMemo(() => TABS.map(tab => ({ ...tab, count: base.filter(tab.match).length })), [base]);

   const limparFiltros = () => {
      limpar();
      campoBusca.current?.focus();
   };

   return (
      <div className="flex min-w-0 flex-col gap-3">
         <div className="flex flex-wrap items-center gap-2">
            <SearchInput
               ref={campoBusca}
               id="busca-processos"
               aria-label="Buscar processos por RA, nome, protocolo ou curso"
               placeholder="RA, nome, protocolo ou curso"
               value={filtros.busca}
               onChange={e => set({ busca: e.target.value })}
               containerClassName="w-full max-w-none sm:max-w-xs"
            />
            <div className="flex min-w-0 flex-1 items-center gap-2 lg:hidden">
               <Select value={tabAtiva.value} onValueChange={status => set({ status })}>
                  <SelectTrigger aria-label="Etapa do processo" className="min-h-10 w-full min-w-0 bg-card">
                     <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                     <SelectGroup>
                        {etapas.map(tab => (
                           <SelectItem key={tab.value} value={tab.value}>
                              {tab.label} ({tab.count})
                           </SelectItem>
                        ))}
                     </SelectGroup>
                  </SelectContent>
               </Select>
            </div>
            <Button
               variant="outline"
               className="gap-2 [&_svg]:size-4"
               aria-expanded={mostrarFiltros}
               aria-controls="filtros-processos"
               onClick={() => setMostrarFiltros(visivel => !visivel)}
            >
               <SlidersHorizontal data-icon="inline-start" />
               Filtros{filtrosAvancados > 0 ? ` (${filtrosAvancados})` : ""}
            </Button>
            {filtrado ? (
               <Button
                  variant="ghost"
                  onClick={limparFiltros}
                  aria-label="Limpar filtros"
                  className="gap-2 text-muted-foreground max-sm:size-10 max-sm:p-0 [&_svg]:size-4"
               >
                  <RotateCcw data-icon="inline-start" /> <span className="sr-only sm:not-sr-only">Limpar</span>
               </Button>
            ) : null}
         </div>

         <div id="filtros-processos" hidden={!mostrarFiltros}>
            <div className="grid gap-3 rounded-xl border border-border bg-surface p-3 min-[440px]:grid-cols-2 lg:grid-cols-4">
               <Select value={filtros.tipo} onValueChange={tipo => set({ tipo })}>
                  <SelectTrigger aria-label="Tipo" className="min-h-10 w-full min-w-0">
                     <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                     <SelectGroup>
                        <SelectItem value="TODOS">Todos os tipos</SelectItem>
                        {TIPOS_ORDEM.map(t => (
                           <SelectItem key={t} value={t}>
                              {TIPO_META[t].label}
                           </SelectItem>
                        ))}
                     </SelectGroup>
                  </SelectContent>
               </Select>
               <Select value={filtros.modalidade} onValueChange={modalidade => set({ modalidade })}>
                  <SelectTrigger aria-label="Modalidade" className="min-h-10 w-full min-w-0">
                     <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                     <SelectGroup>
                        <SelectItem value="TODAS">Todas as modalidades</SelectItem>
                        {(["PRESENCIAL", "HIBRIDO", "EAD"] as const).map(m => (
                           <SelectItem key={m} value={m}>
                              {MODALIDADE_LABEL[m]}
                           </SelectItem>
                        ))}
                     </SelectGroup>
                  </SelectContent>
               </Select>
               <Select value={filtros.entrada} onValueChange={entrada => set({ entrada })}>
                  <SelectTrigger aria-label="Entrada" className="min-h-10 w-full min-w-0">
                     <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                     <SelectGroup>
                        <SelectItem value="TODAS">Todas as entradas</SelectItem>
                        {[...(entradas ?? [])].reverse().map(e => (
                           <SelectItem key={e.id} value={e.id}>
                              {e.codigo} · {e.nome.split("·")[0]?.trim()}
                           </SelectItem>
                        ))}
                     </SelectGroup>
                  </SelectContent>
               </Select>
               {podeFiltrarMeus ? (
                  <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                     <Switch checked={filtros.meus} onCheckedChange={meus => set({ meus })} />
                     Só os meus
                  </label>
               ) : null}
            </div>
         </div>

         <div className="hidden lg:block">
            <div role="group" aria-label="Etapa do processo" className="flex flex-wrap items-center gap-0.5 border-b border-border">
               {etapas.map(tab => {
                  const ativo = tab.value === tabAtiva.value;
                  return (
                     <button
                        key={tab.value}
                        type="button"
                        aria-pressed={ativo}
                        onClick={() => set({ status: tab.value })}
                        className={cn(
                           "relative flex min-h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-t-md px-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                           ativo ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
                        )}
                     >
                        {tab.label}
                        <span
                           className={cn(
                              "rounded-full px-1.5 text-[11px] tabular transition-colors",
                              ativo ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                           )}
                        >
                           {tab.count}
                        </span>
                        {ativo ? (
                           <motion.span
                              layoutId="processos-tab"
                              className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-primary"
                              transition={enterTransition}
                           />
                        ) : null}
                     </button>
                  );
               })}
            </div>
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
                  actions={
                     <Button variant="outline" onClick={() => void refetch()} disabled={isFetching}>
                        {isFetching ? "Carregando…" : "Tentar novamente"}
                     </Button>
                  }
               />
            }
            empty={
               <EmptyState
                  icon={FolderSearch}
                  title={
                     temEmOutrasEtapas
                        ? "Nenhum resultado nesta etapa"
                        : filtrado
                          ? "Nenhum processo com esses filtros"
                          : "Nenhum processo nesta etapa"
                  }
                  hint={temEmOutrasEtapas ? "Há processos que correspondem aos filtros em outras etapas." : undefined}
                  actions={
                     temEmOutrasEtapas ? (
                        <Button variant="outline" onClick={() => set({ status: "TODOS" })}>
                           Ver todas as etapas
                        </Button>
                     ) : filtrado ? (
                        <Button variant="outline" onClick={limparFiltros} className="gap-2 [&_svg]:size-4">
                           <RotateCcw data-icon="inline-start" /> Limpar filtros
                        </Button>
                     ) : null
                  }
               />
            }
         >
            <div ref={topoResultados} tabIndex={-1} role="region" aria-label="Resultados de processos" className="overflow-hidden rounded-xl border border-border">
               <Table className="bg-card max-lg:table-fixed">
                  <TableHeader className="bg-surface">
                     <TableRow className="hover:bg-transparent">
                        <TableHead className="pl-3 lg:pl-4">Aluno</TableHead>
                        <TableHead className="hidden lg:table-cell">Curso</TableHead>
                        <TableHead className="hidden xl:table-cell">Tipo</TableHead>
                        <TableHead className="w-[43%] lg:w-[228px]">Etapa</TableHead>
                        <TableHead className="hidden 2xl:table-cell">Responsável</TableHead>
                        <TableHead className="hidden pr-4 text-right lg:table-cell">Atualizado</TableHead>
                     </TableRow>
                  </TableHeader>
                  <TableBody>
                        {itens.map(p => (
                           <TableRow
                              key={p.id}
                              className={cn(
                                 "border-b border-border transition-colors last:border-b-0 hover:bg-surface focus-within:bg-surface",
                                 sheet.id === p.id && "bg-primary-soft/50 hover:bg-primary-soft/60",
                              )}
                           >
                              <TableCell className="py-2 pl-3 align-top whitespace-normal lg:pl-4 lg:align-middle">
                                 <button
                                    type="button"
                                    aria-haspopup="dialog"
                                    onClick={() => sheet.open(p.id)}
                                    className="group flex min-h-11 w-full cursor-pointer items-start gap-2 rounded-sm py-1 text-left leading-snug [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                                 >
                                    <span className="min-w-0">
                                       <span className="sr-only">Abrir processo de </span><span className="block font-medium text-primary group-hover:underline">{nomeExibicao(p.aluno.nome)}</span>
                                       <span className="mt-0.5 block font-mono text-xs text-muted-foreground tabular">
                                          <span className="inline-block">RA {p.aluno.ra}</span>{" "}
                                          <span className="max-lg:hidden" aria-hidden>
                                             ·{" "}
                                          </span>
                                          <span className="inline-block">{p.id}</span>
                                       </span>
                                    </span>
                                    <ChevronRight aria-hidden className="mt-0.5 size-3.5 shrink-0 text-primary" />
                                 </button>
                                 <div className="pb-1 text-xs leading-snug text-muted-foreground lg:hidden">
                                    {textoAcademico(p.curso)} · {MODALIDADE_LABEL[p.modalidade]}
                                 </div>
                              </TableCell>
                              <TableCell className="hidden max-w-[260px] py-3 lg:table-cell">
                                 <div className="truncate text-[13px]" title={p.curso}>
                                    {textoAcademico(p.curso)}
                                 </div>
                                 <div className="mt-0.5 text-xs text-muted-foreground">
                                    {textoAcademico(p.serie)} · {MODALIDADE_LABEL[p.modalidade]} · {p.entradaCodigo}
                                 </div>
                              </TableCell>
                              <TableCell className="hidden py-3 xl:table-cell">
                                 <div className="text-[13px]">{TIPO_META[p.tipo].label}</div>
                                 <OrigemLabel origem={p.origem} />
                              </TableCell>
                              <TableCell className="py-3 pr-3 align-top whitespace-normal lg:align-middle">
                                 <div className="flex flex-col items-start gap-1.5 lg:flex-row lg:items-center lg:justify-between">
                                    <StatusBadge status={p.status} size="sm" className="max-lg:whitespace-normal max-lg:leading-tight" />
                                    <SlaTag processo={p} compact />
                                 </div>
                              </TableCell>
                              <TableCell className="hidden py-3 2xl:table-cell">
                                 <div className="text-[13px]">{p.responsavel.nome}</div>
                                 <div className="text-xs text-muted-foreground">{p.responsavel.setor}</div>
                              </TableCell>
                              <TableCell className="hidden py-3 pr-4 text-right text-xs text-muted-foreground lg:table-cell">
                                 {formatRelative(p.atualizadoEm)}
                              </TableCell>
                           </TableRow>
                        ))}
                  </TableBody>
               </Table>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
               <p role="status" className="text-sm text-muted-foreground tabular">
                  {totalPaginas > 1 ? `${inicio + 1}–${inicio + itens.length} de ` : ""}{lista.length} {lista.length === 1 ? "processo" : "processos"}
               </p>
               {totalPaginas > 1 && <nav aria-label="Páginas de processos" className="flex flex-wrap items-center gap-2">
                  <Button variant="outline" size="sm" disabled={paginaAtual <= 1} onClick={() => mudarPagina(paginaAtual - 1)}>Anterior</Button>
                  <span className="text-sm text-muted-foreground tabular">Página {paginaAtual} de {totalPaginas}</span>
                  <Button variant="outline" size="sm" disabled={paginaAtual >= totalPaginas} onClick={() => mudarPagina(paginaAtual + 1)}>Próxima</Button>
               </nav>}
            </div>
         </AsyncState>
      </div>
   );
}
