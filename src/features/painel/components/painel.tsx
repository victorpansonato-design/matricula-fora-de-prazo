import { AsyncState } from "@/components/ui/async-state";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/section-heading";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Barras } from "@/features/painel/components/barras";
import { cicloMedio, temposMedios } from "@/features/painel/lib/metricas";
import { type Entrada, getFaseEntrada, useEntradas } from "@/features/prazos";
import {
   formatHoras,
   type Processo,
   SlaTag,
   slaDoProcesso,
   STATUS_ATIVOS,
   STATUS_META,
   TIPO_META,
   TIPOS_ORDEM,
   useProcessoSheet,
   useProcessosVisiveis,
} from "@/features/processos";
import { daysUntil, formatDate, formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
   AlertTriangle,
   ArrowUpRight,
   CalendarClock,
   CheckCircle2,
   CircleDashed,
   GraduationCap,
   type LucideIcon,
   Mail,
   PartyPopper,
   Timer,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const ENTRADA_TODAS = "TODAS";

function Kpi({
   label,
   valor,
   detalhe,
   icon: Icon,
   tone = "default",
   onClick,
   index,
}: {
   label: string;
   valor: number;
   detalhe?: React.ReactNode;
   icon: LucideIcon;
   tone?: "default" | "warning" | "danger" | "success";
   onClick?: () => void;
   index: number;
}) {
   return (
      <motion.button
         type="button"
         onClick={onClick}
         initial={{ opacity: 0, y: 8 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ duration: 0.3, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
         whileHover={{ y: -2 }}
         className="group flex cursor-pointer flex-col rounded-xl border border-border bg-card p-4 text-left shadow-card transition-shadow hover:shadow-elevated"
      >
         <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-muted-foreground">{label}</span>
            <span
               className={cn(
                  "grid size-7 place-items-center rounded-md",
                  tone === "warning" && "bg-warning-soft text-warning-foreground",
                  tone === "danger" && "bg-destructive-soft text-destructive",
                  tone === "success" && "bg-success-soft text-success",
                  tone === "default" && "bg-primary-soft text-primary",
               )}
            >
               <Icon className="size-3.5" />
            </span>
         </div>
         <span className="mt-3 font-display text-[32px] font-medium leading-none tabular">{valor}</span>
         <span className="mt-2 flex min-h-5 items-center gap-1 text-xs text-muted-foreground">
            {detalhe}
            <ArrowUpRight className="ml-auto size-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
         </span>
      </motion.button>
   );
}

function JanelaAtual({ entradas }: { entradas: Entrada[] }) {
   const abertas = entradas.filter(e => getFaseEntrada(e) === "FORA_DE_PRAZO");
   const proxima = entradas
      .filter(e => getFaseEntrada(e) === "REGULAR")
      .sort((a, b) => a.fimMatriculaRegular.localeCompare(b.fimMatriculaRegular))[0];
   return (
      <div className="grid gap-3 md:grid-cols-2">
         {abertas.map(e => {
            const dias = daysUntil(e.fimForaDePrazo);
            return (
               <div key={e.id} className="flex items-center gap-3 rounded-xl border border-warning/40 bg-warning-soft/60 px-4 py-3">
                  <CalendarClock className="size-5 shrink-0 text-warning-foreground" />
                  <div className="min-w-0 flex-1">
                     <p className="text-sm font-semibold">Fora de prazo aberto · {e.nome}</p>
                     <p className="text-xs text-muted-foreground">
                        Limpeza feita em {formatDate(e.limpezaEm)} · encerra em {formatDate(e.fimForaDePrazo)}, vínculos encerrados em{" "}
                        {formatDate(e.encerramentoVinculoEm)}
                     </p>
                  </div>
                  <span className="text-right">
                     <span className="block font-display text-2xl leading-none tabular">{dias}</span>
                     <span className="text-[10.5px] uppercase tracking-[0.06em] text-muted-foreground">{dias === 1 ? "dia" : "dias"}</span>
                  </span>
               </div>
            );
         })}
         {proxima ? (
            <div className="flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3">
               <CircleDashed className="size-5 shrink-0 text-muted-foreground" />
               <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">Próxima: {proxima.nome}</p>
                  <p className="text-xs text-muted-foreground">
                     Matrícula regular até {formatDate(proxima.fimMatriculaRegular)} · fora de prazo até{" "}
                     {formatDate(proxima.fimForaDePrazo)}
                  </p>
               </div>
               <span className="text-right">
                  <span className="block font-display text-2xl leading-none tabular">{daysUntil(proxima.fimMatriculaRegular)}</span>
                  <span className="text-[10.5px] uppercase tracking-[0.06em] text-muted-foreground">dias</span>
               </span>
            </div>
         ) : null}
      </div>
   );
}

export function Painel() {
   const { data, isLoading, isError, refetch } = useProcessosVisiveis();
   const { data: entradas } = useEntradas();
   const navigate = useNavigate();
   const sheet = useProcessoSheet();
   const [params, setParams] = useSearchParams();
   const entradaPadrao = entradas?.find(e => getFaseEntrada(e) === "FORA_DE_PRAZO")?.id ?? ENTRADA_TODAS;
   const entradaSel = params.get("entrada") ?? entradaPadrao;
   const [agora] = useState(() => Date.now());

   const processos = useMemo(
      () => (data ?? []).filter(p => entradaSel === ENTRADA_TODAS || p.entradaId === entradaSel),
      [data, entradaSel],
   );

   const m = useMemo(() => {
      const por = (s: Processo["status"]) => processos.filter(p => p.status === s);
      const coord = por("AGUARDANDO_COORDENACAO");
      const ava = por("AGUARDANDO_AVA");
      const ativos = processos.filter(p => STATUS_ATIVOS.includes(p.status));
      const atencao = ativos
         .map(p => ({ p, sla: slaDoProcesso(p) }))
         .filter(x => x.sla.vencido)
         .sort((a, b) => b.sla.horas - a.sla.horas);
      const decididos = processos.filter(p => p.coordenacao.decisao);
      const aprovados = decididos.filter(p => p.coordenacao.decisao === "APROVADO").length;
      const eventos = processos
         .flatMap(p => p.eventos.map(e => ({ e, p })))
         .filter(x => new Date(x.e.em).getTime() <= agora)
         .sort((a, b) => b.e.em.localeCompare(a.e.em))
         .slice(0, 9);
      return {
         ativos,
         assinatura: por("AGUARDANDO_ASSINATURA"),
         coord,
         coordVencidos: coord.filter(p => slaDoProcesso(p).vencido).length,
         efetivacao: por("AGUARDANDO_EFETIVACAO"),
         ava,
         avaMaisAntigo: ava.reduce((max, p) => Math.max(max, slaDoProcesso(p).horas), 0),
         concluidos: por("CONCLUIDO"),
         atencao,
         taxaAprovacao: decididos.length ? aprovados / decididos.length : null,
         decididos: decididos.length,
         eventos,
         tempos: temposMedios(processos),
         ciclo: cicloMedio(processos),
      };
   }, [processos, agora]);

   const irPara = (status: string) =>
      navigate(`/processos?status=${status}${entradaSel !== ENTRADA_TODAS ? `&entrada=${entradaSel}` : ""}`);

   return (
      <div className="space-y-8">
         {entradas ? <JanelaAtual entradas={entradas} /> : <Skeleton className="h-16 w-full rounded-xl" />}

         <div className="flex flex-wrap items-center justify-between gap-3">
            <SectionHeading title="Visão da entrada" hint="Números do recorte do seu perfil." />
            <Select
               value={entradaSel}
               onValueChange={v =>
                  setParams(
                     prev => {
                        const next = new URLSearchParams(prev);
                        next.set("entrada", v);
                        return next;
                     },
                     { replace: true },
                  )
               }
            >
               <SelectTrigger className="h-9 w-64">
                  <SelectValue />
               </SelectTrigger>
               <SelectContent>
                  <SelectItem value={ENTRADA_TODAS}>Todas as entradas</SelectItem>
                  {[...(entradas ?? [])].reverse().map(e => (
                     <SelectItem key={e.id} value={e.id}>
                        {e.codigo} · {e.nome.split("·")[0]?.trim()}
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
               <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  {Array.from({ length: 5 }).map((_, i) => (
                     <Skeleton key={i} className="h-32 w-full rounded-xl" />
                  ))}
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
               <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  <Kpi
                     index={0}
                     label="Em andamento"
                     valor={m.ativos.length}
                     icon={Timer}
                     onClick={() => irPara("ATIVOS")}
                     detalhe={`${m.assinatura.length} aguardando assinatura`}
                  />
                  <Kpi
                     index={1}
                     label="Na coordenação"
                     valor={m.coord.length}
                     icon={Mail}
                     tone={m.coordVencidos ? "danger" : "warning"}
                     onClick={() => irPara("AGUARDANDO_COORDENACAO")}
                     detalhe={
                        m.coordVencidos ? (
                           <span className="font-medium text-destructive">{m.coordVencidos} acima de 24 h</span>
                        ) : (
                           "dentro do SLA"
                        )
                     }
                  />
                  <Kpi
                     index={2}
                     label="Aprovados para efetivar"
                     valor={m.efetivacao.length}
                     icon={CheckCircle2}
                     onClick={() => irPara("AGUARDANDO_EFETIVACAO")}
                     detalhe="com Captação e Análises"
                  />
                  <Kpi
                     index={3}
                     label="Fila do AVA"
                     valor={m.ava.length}
                     icon={GraduationCap}
                     onClick={() => irPara("AGUARDANDO_AVA")}
                     detalhe={m.ava.length ? `mais antigo há ${formatHoras(m.avaMaisAntigo)}` : "fila zerada"}
                  />
                  <Kpi
                     index={4}
                     label="Acessos liberados"
                     valor={m.concluidos.length}
                     icon={PartyPopper}
                     tone="success"
                     onClick={() => irPara("CONCLUIDO")}
                     detalhe={m.ciclo ? `ciclo médio de ${formatHoras(Math.round(m.ciclo))}` : undefined}
                  />
               </div>

               <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
                  <Card className="gap-5 p-6">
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
                           detalhe: STATUS_META[s].comQuem !== "-" ? `Com ${STATUS_META[s].comQuem}` : undefined,
                           onClick: () => irPara(s),
                        }))}
                     />
                     <div className="grid gap-3 border-t border-border pt-5 sm:grid-cols-2">
                        {m.tempos.map(t => {
                           const estourou = t.horas !== null && t.horas > t.sla;
                           return (
                              <div key={t.key} className="flex items-center justify-between gap-3 rounded-lg bg-surface px-3.5 py-2.5">
                                 <span className="text-[13px] text-muted-foreground">{t.label}</span>
                                 <span className="text-right">
                                    <span className={cn("font-mono text-sm font-medium tabular", estourou && "text-destructive")}>
                                       {t.horas === null ? "-" : formatHoras(Math.round(t.horas))}
                                    </span>
                                    <span className="block text-[10.5px] text-muted-foreground">média · SLA {t.sla} h</span>
                                 </span>
                              </div>
                           );
                        })}
                     </div>
                  </Card>

                  <Card className="gap-4 p-6">
                     <SectionHeading
                        title="Precisa de atenção"
                        hint="Processos parados além do SLA da etapa."
                        actions={
                           m.atencao.length ? (
                              <Badge tone="danger" dot size="sm">
                                 {m.atencao.length}
                              </Badge>
                           ) : null
                        }
                     />
                     {m.atencao.length === 0 ? (
                        <EmptyState size="sm" icon={CheckCircle2} title="Tudo dentro do prazo" />
                     ) : (
                        <ul className="-mx-2 space-y-1">
                           {m.atencao.slice(0, 7).map(({ p }, i) => (
                              <motion.li
                                 key={p.id}
                                 initial={{ opacity: 0, x: 6 }}
                                 animate={{ opacity: 1, x: 0 }}
                                 transition={{ delay: i * 0.04 }}
                              >
                                 <button
                                    type="button"
                                    onClick={() => sheet.open(p.id)}
                                    className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-surface"
                                 >
                                    <AlertTriangle className="size-4 shrink-0 text-destructive" />
                                    <span className="min-w-0 flex-1">
                                       <span className="block truncate text-sm font-medium">{p.aluno.nome}</span>
                                       <span className="block truncate text-xs text-muted-foreground">
                                          {STATUS_META[p.status].label} · com{" "}
                                          {p.status === "AGUARDANDO_COORDENACAO"
                                             ? p.coordenador.nome
                                             : p.status === "AGUARDANDO_EFETIVACAO"
                                               ? p.responsavel.nome
                                               : STATUS_META[p.status].comQuem}
                                       </span>
                                    </span>
                                    <SlaTag processo={p} compact />
                                 </button>
                              </motion.li>
                           ))}
                        </ul>
                     )}
                  </Card>
               </div>

               <div className="grid gap-5 lg:grid-cols-[1fr_1.35fr]">
                  <Card className="gap-5 p-6">
                     <SectionHeading
                        title="Por tipo de ingresso"
                        hint={
                           m.taxaAprovacao !== null
                              ? `${Math.round(m.taxaAprovacao * 100)}% aprovados pela coordenação (${m.decididos} decisões)`
                              : undefined
                        }
                     />
                     <Barras
                        itens={TIPOS_ORDEM.map(t => ({
                           key: t,
                           label: TIPO_META[t].label,
                           valor: processos.filter(p => p.tipo === t).length,
                           detalhe: TIPO_META[t].setor,
                        })).filter(b => b.valor > 0)}
                     />
                  </Card>

                  <Card className="gap-4 p-6">
                     <SectionHeading title="Atividade recente" />
                     <ul className="-mx-2">
                        {m.eventos.map(({ e, p }) => (
                           <li key={e.id}>
                              <button
                                 type="button"
                                 onClick={() => sheet.open(p.id)}
                                 className="flex w-full cursor-pointer items-start gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-surface"
                              >
                                 <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                                 <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm">{e.descricao}</span>
                                    <span className="block truncate text-xs text-muted-foreground">
                                       <span className="font-mono">{p.aluno.ra}</span> · {p.aluno.nome} · {e.ator}
                                    </span>
                                 </span>
                                 <span className="shrink-0 text-[11px] text-muted-foreground">{formatRelative(e.em)}</span>
                              </button>
                           </li>
                        ))}
                     </ul>
                  </Card>
               </div>
            </div>
         </AsyncState>
      </div>
   );
}
