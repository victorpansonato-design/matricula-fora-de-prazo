import { AsyncState } from "@/components/ui/async-state";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SearchInput } from "@/components/ui/search-input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MODALIDADE_LABEL, rotuloEntrada, useEntradas } from "@/features/prazos";
import { textoAcademico } from "@/features/processos/components/apresentacao-processo";
import { StatusBadge, TempoNaEtapa } from "@/features/processos/components/status-badge";
import { useProcessoFiltros } from "@/features/processos/hooks/use-processo-filtros";
import { useProcessoSheet } from "@/features/processos/hooks/use-processo-sheet";
import { useProcessosVisiveis } from "@/features/processos/hooks/use-processos-visiveis";
import { STATUS_ATIVOS, TIPO_META, TIPOS_ORDEM } from "@/features/processos/lib/catalogo";
import { matchBusca } from "@/features/processos/lib/processo.utils";
import type { Processo, Status } from "@/features/processos/types/processo.schema";
import { enterTransition } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { ChevronRight, FolderSearch, RotateCcw, SlidersHorizontal } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useRef, useState } from "react";

type StatusTab = {
   value: Status | "ATIVOS" | "TODOS" | "ENCERRADOS";
   label: string;
   match: (p: Processo) => boolean;
   /** Cor da contagem, a mesma das barras do painel (tokens `--etapa-*`). */
   cor: string;
   /** Texto escuro sobre cores claras (amarelo); branco nas demais. */
   tintaEscura?: boolean;
};

const ITENS_POR_PAGINA = 24;

/** Abas: só os grandes grupos. A etapa fina vira filtro (mesmo parâmetro `status` na URL). */
const TABS: StatusTab[] = [
   {
      value: "ATIVOS",
      label: "Em andamento",
      match: p => STATUS_ATIVOS.includes(p.status),
      cor: "var(--etapa-pendente)",
      tintaEscura: true,
   },
   { value: "CONCLUIDO", label: "Concluídos", match: p => p.status === "CONCLUIDO", cor: "var(--etapa-concluido)" },
   {
      value: "ENCERRADOS",
      label: "Negados e cancelados",
      match: p => p.status === "NEGADO" || p.status === "CANCELADO",
      cor: "var(--etapa-negado)",
   },
   { value: "TODOS", label: "Todos", match: () => true, cor: "var(--etapa-ava)" },
];

const ETAPAS: { value: Status; label: string }[] = [
   { value: "AGUARDANDO_ASSINATURA", label: "Assinatura" },
   { value: "AGUARDANDO_COORDENACAO", label: "Coordenação" },
   { value: "AGUARDANDO_EFETIVACAO", label: "Efetivação" },
   { value: "AGUARDANDO_AVA", label: "AVA" },
];

export function ProcessosLista() {
   const { data, isLoading, isError, isFetching, refetch, persona } = useProcessosVisiveis();
   const { data: entradas } = useEntradas();
   const { filtros, set, limpar, pagina, irParaPagina, podeFiltrarMeus } = useProcessoFiltros();
   const sheet = useProcessoSheet();
   const etapaAtiva = ETAPAS.find(e => e.value === filtros.status)?.value ?? null;
   const [mostrarFiltros, setMostrarFiltros] = useState(() => etapaAtiva !== null);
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
   const lista = useMemo(() => base.filter(p => (etapaAtiva ? p.status === etapaAtiva : tabAtiva.match(p))), [base, tabAtiva, etapaAtiva]);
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
      etapaAtiva !== null,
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
      if (etapaAtiva) set({ status: "ATIVOS" });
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
               <Select value={etapaAtiva ?? "TODAS"} onValueChange={etapa => set({ status: etapa === "TODAS" ? "ATIVOS" : etapa })}>
                  <SelectTrigger aria-label="Etapa" className="min-h-10 w-full min-w-0">
                     <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                     <SelectGroup>
                        <SelectItem value="TODAS">Todas as etapas</SelectItem>
                        {ETAPAS.map(e => (
                           <SelectItem key={e.value} value={e.value}>
                              {e.label}
                           </SelectItem>
                        ))}
                     </SelectGroup>
                  </SelectContent>
               </Select>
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
                              {rotuloEntrada(e)} · {e.nome.split("·")[1]?.trim()}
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
                              "rounded-full px-1.5 text-xs font-semibold tabular",
                              tab.tintaEscura ? "text-[oklch(22%_0.04_80)]" : "text-white",
                           )}
                           style={{ background: tab.cor }}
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
                        ? "Nenhum resultado aqui"
                        : filtrado
                          ? "Nenhum processo com esses filtros"
                          : "Nenhum processo nesta etapa"
                  }
                  hint={temEmOutrasEtapas ? "Há resultados em outras abas." : undefined}
                  actions={
                     temEmOutrasEtapas ? (
                        <Button variant="outline" onClick={() => set({ status: "TODOS" })}>
                           Ver todos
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
            <div
               ref={topoResultados}
               tabIndex={-1}
               role="region"
               aria-label="Resultados de processos"
               className="overflow-hidden rounded-xl border border-border"
            >
               <Table className="bg-card max-md:table-fixed">
                  <TableHeader className="bg-surface">
                     <TableRow className="hover:bg-transparent">
                        <TableHead className="hidden w-[116px] pl-4 md:table-cell">RA</TableHead>
                        <TableHead className="pl-3 md:pl-2">Nome</TableHead>
                        <TableHead className="hidden xl:table-cell">Curso</TableHead>
                        <TableHead className="w-[44%] pr-3 md:w-[244px] md:pr-2">Etapa</TableHead>
                        <TableHead className="hidden w-[124px] pr-4 text-right md:table-cell">Tempo na etapa</TableHead>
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
                           <TableCell className="hidden py-3 pl-4 align-middle md:table-cell">
                              <span className="text-sm font-bold text-foreground tabular">{p.aluno.ra}</span>
                           </TableCell>
                           <TableCell className="py-2 pl-3 align-middle whitespace-normal md:pl-2">
                              <button
                                 type="button"
                                 aria-haspopup="dialog"
                                 onClick={() => sheet.open(p.id)}
                                 className="group flex min-h-11 w-full cursor-pointer items-center gap-1.5 rounded-sm py-1 text-left leading-snug [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                              >
                                 <span className="min-w-0">
                                    <span className="sr-only">Abrir processo de </span>
                                    <span className="block text-sm font-semibold tracking-[0.01em] text-primary uppercase group-hover:underline">
                                       {p.aluno.nome.toLocaleUpperCase("pt-BR")}
                                    </span>
                                    <span className="mt-0.5 block text-sm font-bold text-foreground tabular md:hidden">
                                       RA {p.aluno.ra}
                                    </span>
                                 </span>
                                 <ChevronRight
                                    aria-hidden
                                    className="size-4 shrink-0 text-primary/70 transition-transform group-hover:translate-x-0.5"
                                 />
                              </button>
                           </TableCell>
                           <TableCell className="hidden max-w-[320px] py-3 align-middle xl:table-cell">
                              <div className="truncate text-sm text-foreground" title={p.curso}>
                                 {textoAcademico(p.curso)}
                              </div>
                              <div
                                 className="mt-0.5 truncate text-sm text-muted-foreground"
                                 title={`${TIPO_META[p.tipo].label} · ${textoAcademico(p.serie)} · ${MODALIDADE_LABEL[p.modalidade]}`}
                              >
                                 {TIPO_META[p.tipo].label} · {textoAcademico(p.serie)} · {MODALIDADE_LABEL[p.modalidade]}
                              </div>
                           </TableCell>
                           <TableCell className="py-3 pr-3 align-middle whitespace-normal md:pr-2">
                              <div className="flex flex-col items-start gap-1.5">
                                 <StatusBadge status={p.status} className="max-md:leading-tight md:whitespace-nowrap" />
                                 <TempoNaEtapa processo={p} className="md:hidden" />
                              </div>
                           </TableCell>
                           <TableCell className="hidden py-3 pr-4 text-right align-middle md:table-cell">
                              <TempoNaEtapa processo={p} />
                           </TableCell>
                        </TableRow>
                     ))}
                  </TableBody>
               </Table>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
               <p role="status" className="text-sm text-muted-foreground tabular">
                  {totalPaginas > 1 ? `${inicio + 1}–${inicio + itens.length} de ` : ""}
                  {lista.length} {lista.length === 1 ? "processo" : "processos"}
               </p>
               {totalPaginas > 1 && (
                  <nav aria-label="Páginas de processos" className="flex flex-wrap items-center gap-2">
                     <Button variant="outline" size="sm" disabled={paginaAtual <= 1} onClick={() => mudarPagina(paginaAtual - 1)}>
                        Anterior
                     </Button>
                     <span className="text-sm text-muted-foreground tabular">
                        Página {paginaAtual} de {totalPaginas}
                     </span>
                     <Button
                        variant="outline"
                        size="sm"
                        disabled={paginaAtual >= totalPaginas}
                        onClick={() => mudarPagina(paginaAtual + 1)}
                     >
                        Próxima
                     </Button>
                  </nav>
               )}
            </div>
         </AsyncState>
      </div>
   );
}
