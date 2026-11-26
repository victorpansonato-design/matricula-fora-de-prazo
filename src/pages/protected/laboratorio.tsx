import { AsyncState } from "@/components/ui/async-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { env } from "@/config/env";
import { StatusBadge, STATUS_ORDEM } from "@/features/processos";
import { easeOut, motionTiming } from "@/lib/motion";
import { ArrowUpRight, Check, CheckCircle2, Copy, Download, Inbox, Play } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Link } from "react-router-dom";

const grupos = [
   ["Cor", [["--primary", "Ação principal"], ["--primary-soft", "Área de trabalho"], ["--accent", "Filete institucional"], ["--foreground", "Texto"], ["--muted-foreground", "Apoio"], ["--destructive", "Falha ou atraso"], ["--success", "Confirmação"]]],
   ["Tipografia e espaço", [["--type-page", "Título da página"], ["--type-section", "Título de seção"], ["--type-body", "Corpo"], ["--type-meta", "Metadado"], ["--space-block", "Intervalo entre blocos"], ["--radius-panel", "Raio de painel"], ["--elevation-panel", "Elevação"]]],
] as const;
const momentos = [
   { nome: "Abrir o detalhe", exemplo: "Passaporte do processo", x: 12, scale: 1, tempo: motionTiming.enter },
   { nome: "Atualizar a fila", exemplo: "Próximo pedido", x: 0, scale: 0.96, tempo: motionTiming.exit },
   { nome: "Confirmar a liberação", exemplo: "Acesso liberado", x: 0, scale: 0.86, tempo: motionTiming.expressive },
];
const estados = ["Carregando", "Vazio", "Erro", "Sucesso"] as const;

function Movimento({ momento }: { momento: typeof momentos[number] }) {
   const reduzido = useReducedMotion();
   const [replay, setReplay] = useState({ id: 0, reduzido: false });
   const semDeslocamento = Boolean(reduzido) || replay.reduzido;
   return <section className="grid gap-3 rounded-lg bg-surface p-4">
      <h3 className="font-semibold">{momento.nome}</h3>
      <motion.div key={replay.id} initial={replay.id ? { opacity: 0, x: semDeslocamento ? 0 : momento.x, scale: semDeslocamento ? 1 : momento.scale } : false}
         animate={{ opacity: 1, x: 0, scale: 1 }} transition={{ duration: semDeslocamento ? motionTiming.micro : momento.tempo, ease: easeOut }}
         className="flex min-h-14 items-center gap-2 rounded-md bg-canvas px-3 text-sm">{momento.nome === "Confirmar a liberação" && <Check className="size-4 text-success" />}{momento.exemplo}</motion.div>
      <div className="flex flex-wrap gap-2">{[false, true].map(r => <Button key={String(r)} variant="outline" size="sm" onClick={() => setReplay({ id: replay.id + 1, reduzido: r })}><Play />{r ? "Reduzido" : "Normal"}</Button>)}</div>
   </section>;
}

export default function LaboratorioPage() {
   const [estado, setEstado] = useState<typeof estados[number]>("Sucesso");
   const [aviso, setAviso] = useState("");
   const [conferido, setConferido] = useState(false);
   async function copiar(valor: string) {
      try { await navigator.clipboard.writeText(valor); setAviso(`Copiado · ${valor}`); }
      catch { setAviso(`Selecione e copie este trecho: ${valor}`); }
   }
   return <div className="grid gap-8">
      <PageHeader title="Laboratório" eyebrow="Sistema de design" description="Consulte os padrões em uso e leve os tokens para outro sistema Anchieta."
         stackActions actions={<a className={buttonVariants()} href={env.baseUrl + "anchieta-tokens.css"} download><Download />Baixar tokens CSS</a>} />
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-panel)] bg-primary-soft px-5 py-5">
         <div><h2 className="text-xl font-semibold">Expediente</h2><p className="mt-1 text-sm text-muted-foreground">Compare as três propostas com o mesmo pedido simulado.</p></div>
         <Link className={buttonVariants({ variant: "outline" })} to="/laboratorio/direcoes">Explorar direções <ArrowUpRight /></Link>
      </section>
      {grupos.map(([titulo, tokens]) => <section key={titulo}><h2 className="mb-3 text-xl font-semibold">{titulo}</h2>
         <ul className="grid gap-x-6 md:grid-cols-2 xl:grid-cols-3">{tokens.map(([token, nome]) =>
            <li key={token} className="flex min-h-16 items-center gap-3 border-b border-border">
               {titulo === "Cor" && <span aria-hidden className="size-8 shrink-0 rounded-lg ring-1 ring-inset ring-foreground/10" style={{ background: `var(${token})` }} />}
               <span className="min-w-0 flex-1"><strong className="block text-sm font-medium">{nome}</strong><code className="text-xs text-muted-foreground">{token}</code></span>
               <Button size="icon" variant="ghost" aria-label={`Copiar ${token}`} onClick={() => copiar(`var(${token})`)}><Copy /></Button>
            </li>)}</ul></section>)}
      <section><h2 className="mb-4 text-xl font-semibold">Posse do processo</h2>
         <ul className="flex flex-wrap gap-x-6 gap-y-4">{STATUS_ORDEM.map(s => <li key={s}><StatusBadge status={s} /></li>)}</ul>
         <Button className="mt-3" size="sm" variant="ghost" onClick={() => copiar('<StatusBadge status="AGUARDANDO_COORDENACAO" />')}><Copy />Copiar componente</Button>
      </section>
      <section><h2 className="mb-4 text-xl font-semibold">Movimento</h2><div className="grid gap-3 lg:grid-cols-3">{momentos.map(m => <Movimento key={m.nome} momento={m} />)}</div></section>
      <section><h2 className="mb-3 text-xl font-semibold">Estados da fila</h2>
         <div className="mb-3 flex flex-wrap gap-2">{estados.map(e => <Button key={e} size="sm" aria-pressed={estado === e} variant={estado === e ? "default" : "outline"} onClick={() => setEstado(e)}>{e}</Button>)}</div>
         <AsyncState className="rounded-lg bg-surface p-4" isLoading={estado === "Carregando"} isError={estado === "Erro"} isEmpty={estado === "Vazio"}
            loading={<Skeleton className="h-12 w-2/3" />} onRetry={() => setEstado("Sucesso")}
            empty={<EmptyState icon={Inbox} title="Nenhum pedido na fila" hint="Novos pedidos aparecem aqui." />}>
            <p role="status" className="flex items-center gap-2"><CheckCircle2 className="size-4 text-success" />Fila atualizada.</p>
         </AsyncState>
         <fieldset className="mt-5 flex flex-wrap items-center gap-4 rounded-lg bg-surface px-4 py-3">
            <legend className="px-1 text-sm font-semibold">Ação condicionada</legend>
            <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={conferido} onChange={e => setConferido(e.target.checked)} />Declaração conferida</label>
            <Button size="sm" disabled={!conferido} aria-describedby="motivo-demo" onClick={() => { setAviso("Conferência registrada no exemplo."); setConferido(false); }}>Registrar conferência</Button>
            <span id="motivo-demo" className="text-sm text-muted-foreground">Confira a declaração para habilitar o registro.</span>
         </fieldset>
      </section>
      <p role="status" className={aviso ? "sticky bottom-3 z-10 break-all rounded-md bg-foreground px-4 py-3 text-sm text-background" : "sr-only"}>{aviso}</p>
   </div>;
}
