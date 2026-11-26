import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useProcessoSheet } from "@/features/processos/hooks/use-processo-sheet";
import { useProcessosVisiveis } from "@/features/processos/hooks/use-processos-visiveis";
import { useNotificacoesStore } from "@/features/processos/stores/notificacoes.store";
import type { EventoTipo, Processo } from "@/features/processos/types/processo.schema";
import type { Perfil } from "@/config/perfis";
import { formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Bell, BellOff } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";

const RELEVANTES: Record<Perfil, EventoTipo[]> = {
   ADMIN: ["APROVADO", "NEGADO", "AVA_CONCLUIDO", "ABERTURA"],
   CAPTACAO: ["APROVADO", "NEGADO", "DECLARACAO_ASSINADA", "AVA_CONCLUIDO"],
   ANALISES: ["APROVADO", "NEGADO", "DECLARACAO_ASSINADA", "AVA_CONCLUIDO"],
   SECRETARIA: ["DECLARACAO_ASSINADA", "APROVADO", "NEGADO"],
   COORDENACAO: ["COORDENACAO_NOTIFICADA", "COORDENACAO_LEMBRETE"],
   AVA: ["AVA_RECEBIDO"],
   SUPORTE: ["ABERTURA", "NEGADO", "AVA_CONCLUIDO"],
};

const TEXTO: Partial<Record<EventoTipo, (p: Processo) => string>> = {
   APROVADO: () => "Coordenação aprovou · siga com a efetivação",
   NEGADO: () => "Coordenação negou o pedido",
   AVA_CONCLUIDO: () => "Acesso às disciplinas liberado",
   ABERTURA: p => `Novo processo · ${p.tipo === "REMATRICULA" ? "rematrícula" : "matrícula"} fora de prazo`,
   DECLARACAO_ASSINADA: () => "Declaração assinada · e-mail enviado à coordenação",
   COORDENACAO_NOTIFICADA: () => "Novo pedido de matrícula fora de prazo",
   COORDENACAO_LEMBRETE: () => "Lembrete: pedido aguardando sua decisão",
   AVA_RECEBIDO: () => "Novo aluno para integrar no AVA",
};

export function Notificacoes() {
   const { data, persona } = useProcessosVisiveis();
   const lidoAte = useNotificacoesStore(s => s.lidoAte[persona.perfil] ?? "");
   const marcarLidas = useNotificacoesStore(s => s.marcarLidas);
   const sheet = useProcessoSheet();
   const [open, setOpen] = useState(false);

   const itens = useMemo(() => {
      const tipos = RELEVANTES[persona.perfil];
      const meus = persona.perfil === "CAPTACAO" || persona.perfil === "ANALISES";
      return (data ?? [])
         .filter(p => !meus || p.responsavel.nome === persona.nome)
         .flatMap(p => p.eventos.filter(e => tipos.includes(e.tipo)).map(e => ({ processo: p, evento: e })))
         .sort((a, b) => b.evento.em.localeCompare(a.evento.em))
         .slice(0, 20);
   }, [data, persona]);

   const naoLidas = itens.filter(i => i.evento.em > lidoAte).length;

   return (
      <Popover
         open={open}
         onOpenChange={o => {
            setOpen(o);
            if (!o && naoLidas) marcarLidas(persona.perfil);
         }}
      >
         <PopoverTrigger asChild>
            <Button
               variant="ghost"
               size="icon"
               className="relative size-9 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
               aria-label={naoLidas ? `Notificações, ${naoLidas} não lidas` : "Notificações"}
            >
               <Bell className="size-4" />
               <AnimatePresence>
                  {naoLidas ? (
                     <motion.span
                        key={naoLidas}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        transition={{ type: "spring", stiffness: 500, damping: 25 }}
                        className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 font-mono text-[9px] font-semibold text-destructive-foreground"
                     >
                        {naoLidas > 9 ? "9+" : naoLidas}
                     </motion.span>
                  ) : null}
               </AnimatePresence>
            </Button>
         </PopoverTrigger>
         <PopoverContent align="end" className="w-[min(380px,calc(100vw-1rem))] p-0">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
               <p className="text-sm font-semibold">Notificações</p>
               <span className="text-[11px] text-muted-foreground">{persona.rotulo}</span>
            </div>
            <div className="max-h-[420px] overflow-y-auto">
               {itens.length === 0 ? (
                  <div className="flex flex-col items-center gap-2 px-6 py-10 text-center text-sm text-muted-foreground">
                     <BellOff className="size-5" /> Nada novo por aqui.
                  </div>
               ) : (
                  <ul>
                     {itens.map(({ processo, evento }) => {
                        const nova = evento.em > lidoAte;
                        return (
                           <li key={evento.id}>
                              <button
                                 type="button"
                                 onClick={() => {
                                    setOpen(false);
                                    marcarLidas(persona.perfil);
                                    sheet.open(processo.id);
                                 }}
                                 className={cn(
                                    "flex w-full cursor-pointer gap-3 px-4 py-3 text-left transition-colors hover:bg-surface",
                                    nova && "bg-primary-soft/40",
                                 )}
                              >
                                 <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", nova ? "bg-primary" : "bg-transparent")}>
                                    {nova ? <span className="sr-only">Nova: </span> : null}
                                 </span>
                                 <span className="min-w-0 flex-1">
                                    <span className="block text-sm font-medium leading-snug">
                                       {TEXTO[evento.tipo]?.(processo) ?? evento.descricao}
                                    </span>
                                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                                       <span className="font-mono">{processo.aluno.ra}</span> · {processo.aluno.nome}
                                    </span>
                                    <span className="mt-0.5 block text-[11px] text-muted-foreground/80">{formatRelative(evento.em)}</span>
                                 </span>
                              </button>
                           </li>
                        );
                     })}
                  </ul>
               )}
            </div>
         </PopoverContent>
      </Popover>
   );
}
