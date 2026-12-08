import { AsyncState } from "@/components/ui/async-state";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/section-heading";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Barras } from "@/features/painel/components/barras";
import { Rosca } from "@/features/painel/components/rosca";
import { type Entrada, getFaseEntrada, rotuloEntrada, useEntradas } from "@/features/prazos";
import {
   nomeExibicao,
   textoAcademico,
   statusApresentacao,
   formatHoras,
   slaDoProcesso,
   STATUS_ATIVOS,
   STATUS_META,
   TIPO_COR,
   TIPO_META,
   useProcessoSheet,
   useProcessosVisiveis,
} from "@/features/processos";
import { daysUntil, formatDate } from "@/lib/format";
import { ChevronRight, PartyPopper, Timer } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const ENTRADA_TODAS = "TODAS";

/** Cor de cada etapa nas barras "Onde os processos estão" (tokens em public/anchieta-tokens.css). */
const COR_ETAPA = {
   AGUARDANDO_ASSINATURA: "var(--etapa-pendente)",
   AGUARDANDO_COORDENACAO: "var(--etapa-pendente)",
   AGUARDANDO_EFETIVACAO: "var(--etapa-aprovado)",
   AGUARDANDO_AVA: "var(--etapa-ava)",
   CONCLUIDO: "var(--etapa-concluido)",
   NEGADO: "var(--etapa-negado)",
} as const;

/** Tipos de pedido na rosca, do maior volume ao menor (cores em TIPO_COR). */
const TIPOS_ROSCA = [
   "MATRICULA_CALOURO",
   "REMATRICULA",
   "RETORNO_AO_CURSO",
   "PORTADOR_DE_DIPLOMA",
   "TRANSFERENCIA_EXTERNA",
   "TRANSFERENCIA_INTERNA",
   "NEGOCIACAO_ONLINE",
] as const;

/** Uma linha com as janelas de fora de prazo abertas (o detalhe fica no Calendário). */
function JanelaAberta({ entradas }: { entradas: Entrada[] }) {
   const abertas = entradas.filter(e => getFaseEntrada(e) === "FORA_DE_PRAZO");
   if (!abertas.length) return null;
   return (
      <p className="text-sm text-muted-foreground">
         {abertas.map((e, i) => {
            const dias = daysUntil(e.fimForaDePrazo);
            return (
               <span key={e.id}>
                  {i > 0 ? " · " : null}
                  Fora de prazo aberto até <strong className="font-medium text-foreground">{formatDate(e.fimForaDePrazo)}</strong> ({dias}{" "}
                  {dias === 1 ? "dia" : "dias"})
               </span>
            );
         })}
      </p>
   );
}

export function Painel() {
   const { data, isLoading, isError, refetch, persona } = useProcessosVisiveis();
   const { data: entradas } = useEntradas();
   const navigate = useNavigate();
   const sheet = useProcessoSheet();
   const [params, setParams] = useSearchParams();
   const entradaSel = params.get("entrada") ?? ENTRADA_TODAS;
   const processos = useMemo(
      () => (data ?? []).filter(p => entradaSel === ENTRADA_TODAS || p.entradaId === entradaSel),
      [data, entradaSel],
   );

   const atencao = useMemo(
      () =>
         processos
            .filter(p => STATUS_ATIVOS.includes(p.status))
            .map(p => ({ p, sla: slaDoProcesso(p) }))
            .filter(x => x.sla.vencido)
            .sort((a, b) => b.sla.horas - a.sla.horas)
            .map(x => x.p),
      [processos],
   );

   const filtroEntrada = entradaSel !== ENTRADA_TODAS ? `&entrada=${entradaSel}` : "";
   const irPara = (status: string) => navigate(`/processos?status=${status}${filtroEntrada}`);
   const irParaTipo = (tipo: string) => navigate(`/processos?status=TODOS&tipo=${tipo}${filtroEntrada}`);

   const conferencia = processos.filter(p => p.declaracao.assinadaEm && !p.declaracao.conferidaEm && p.status !== "CANCELADO");
   const responsavel = persona.perfil === "CAPTACAO" || persona.perfil === "ANALISES";
   const secretaria = persona.perfil === "SECRETARIA";
   // Integração AVA (Ingrid Macan): o primeiro bloco é a própria fila, dos mais antigos aos mais novos.
   const ava = persona.perfil === "AVA";
   const pendencias = secretaria
      ? conferencia
      : responsavel
        ? processos.filter(p => p.status === "AGUARDANDO_EFETIVACAO" && p.responsavel.nome === persona.nome)
        : ava
          ? processos.filter(p => p.status === "AGUARDANDO_AVA")
          : atencao;
   const fila = ava
      ? [...pendencias].sort((a, b) => (a.ava.recebidoEm ?? "").localeCompare(b.ava.recebidoEm ?? ""))
      : secretaria || responsavel
        ? [...pendencias].sort((a, b) => a.atualizadoEm.localeCompare(b.atualizadoEm))
        : pendencias;
   const tituloFila = secretaria
      ? "Declarações para conferir"
      : responsavel
        ? "Matrículas para efetivar"
        : ava
          ? "Alunos para integrar no AVA"
          : "Precisa de atenção";
   const acao = secretaria
      ? "Conferir declaração"
      : responsavel
        ? "Efetivar matrícula"
        : ava
          ? "Integrar disciplinas"
          : "Acompanhar processo";

   return (
      <div className="space-y-5">
         <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            {entradas ? <JanelaAberta entradas={entradas} /> : <span />}
            <Select
               value={entradaSel}
               onValueChange={v =>
                  setParams(
                     prev => {
                        const next = new URLSearchParams(prev);
                        if (v === ENTRADA_TODAS) next.delete("entrada");
                        else next.set("entrada", v);
                        return next;
                     },
                     { replace: true },
                  )
               }
            >
               <SelectTrigger aria-label="Entrada acadêmica" className="min-h-11 w-full sm:w-64">
                  <SelectValue />
               </SelectTrigger>
               <SelectContent>
                  <SelectItem value={ENTRADA_TODAS}>Todas as entradas</SelectItem>
                  {[...(entradas ?? [])].reverse().map(e => (
                     <SelectItem key={e.id} value={e.id}>
                        {rotuloEntrada(e)} · {e.nome.split("·")[1]?.trim()}
                     </SelectItem>
                  ))}
               </SelectContent>
            </Select>
         </div>

         <AsyncState
            isLoading={isLoading}
            isError={isError}
            onRetry={refetch}
            isEmpty={processos.length === 0}
            loading={
               <div className="grid gap-5">
                  <Skeleton className="h-48 w-full rounded-xl" />
                  <Skeleton className="h-64 w-full rounded-xl" />
               </div>
            }
            empty={
               <EmptyState
                  icon={PartyPopper}
                  title="Nenhum processo nesta entrada"
                  hint="Quando houver matrículas fora de prazo, os números aparecem aqui."
               />
            }
         >
            <div className="space-y-8">
               <section
                  aria-labelledby="titulo-pauta"
                  className="overflow-hidden rounded-[var(--radius-panel)] bg-[linear-gradient(112deg,var(--card)_10%,var(--primary-soft))]"
               >
                  <header className="flex items-center justify-between gap-4 px-5 pb-3 pt-5 sm:px-7">
                     <h2 id="titulo-pauta" className="text-2xl font-semibold tracking-tight">
                        {tituloFila}
                     </h2>
                     <span className="text-3xl font-medium tabular text-primary">
                        {fila.length}
                        <span className="sr-only"> pendências</span>
                     </span>
                  </header>
                  {fila.length ? (
                     <ul className="mx-5 divide-y divide-primary/15 pb-2 sm:mx-7">
                        {fila.slice(0, 3).map(p => (
                           <li key={p.id}>
                              <button
                                 type="button"
                                 onClick={() => sheet.open(p.id)}
                                 className="flex min-h-16 w-full items-center gap-3 rounded-sm py-3 text-left hover:underline"
                              >
                                 <span className="min-w-0 flex-1">
                                    <strong className="block font-semibold">{nomeExibicao(p.aluno.nome)}</strong>
                                    <span className="sr-only">{acao}. </span>
                                    <span className="block text-sm text-muted-foreground">
                                       {textoAcademico(p.curso)} · {secretaria ? "Assinatura registrada" : statusApresentacao[p.status]}
                                    </span>
                                 </span>
                                 {ava ? (
                                    <span className="hidden text-xs text-muted-foreground tabular-nums sm:inline">
                                       {p.disciplinas.filter(d => d.integrada).length}/{p.disciplinas.length} disciplinas
                                    </span>
                                 ) : null}
                                 {!secretaria && !responsavel && (
                                    <span
                                       className={cn(
                                          "hidden items-center gap-1 text-xs font-medium tabular sm:inline-flex",
                                          !ava || slaDoProcesso(p).vencido ? "text-destructive" : "text-muted-foreground",
                                       )}
                                    >
                                       <Timer className="size-3.5" />
                                       {formatHoras(slaDoProcesso(p).horas)} na etapa
                                    </span>
                                 )}
                                 <ChevronRight className="size-5 shrink-0 text-primary" />
                              </button>
                           </li>
                        ))}
                     </ul>
                  ) : (
                     <p className="px-5 pb-5 text-sm sm:px-7">Nenhuma pendência nesta entrada.</p>
                  )}
                  {fila.length > 3 && (
                     <button
                        type="button"
                        className="mb-3 ml-5 min-h-11 text-sm font-semibold text-primary hover:underline sm:ml-7"
                        onClick={() =>
                           secretaria
                              ? navigate("/documentos")
                              : ava
                                ? navigate("/integracao-ava")
                                : irPara(responsavel ? "AGUARDANDO_EFETIVACAO" : "ATIVOS")
                        }
                     >
                        Abrir {secretaria ? "declarações" : ava ? "fila do AVA" : "lista de processos"} <span aria-hidden>→</span>
                     </button>
                  )}
               </section>
               <div className="grid gap-6 lg:grid-cols-2">
                  <Card className="min-w-0 gap-5 p-6">
                     <SectionHeading title="Onde os processos estão" hint="Clique numa etapa para ver a lista." />
                     <Barras
                        itens={(
                           [
                              "AGUARDANDO_ASSINATURA",
                              "AGUARDANDO_COORDENACAO",
                              "AGUARDANDO_EFETIVACAO",
                              "AGUARDANDO_AVA",
                              "CONCLUIDO",
                              "NEGADO",
                           ] as const
                        ).map(s => ({
                           key: s,
                           label: STATUS_META[s].label,
                           valor: processos.filter(p => p.status === s).length,
                           cor: COR_ETAPA[s],
                           onClick: () => irPara(s),
                        }))}
                     />
                  </Card>
                  <Card className="min-w-0 gap-5 p-6">
                     <SectionHeading title="Tipos de pedido" hint="Clique num tipo para ver os processos." />
                     <div className="flex flex-1 items-center">
                        <Rosca
                           unidade={["processo", "processos"]}
                           itens={TIPOS_ROSCA.map(t => ({
                              key: t,
                              label: TIPO_META[t].label,
                              valor: processos.filter(p => p.tipo === t).length,
                              cor: TIPO_COR[t],
                              onClick: () => irParaTipo(t),
                           }))}
                        />
                     </div>
                  </Card>
               </div>
            </div>
         </AsyncState>
      </div>
   );
}
