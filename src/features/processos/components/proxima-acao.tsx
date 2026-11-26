import { Button } from "@/components/ui/button";
import { useProcessoAction } from "@/features/processos/api/processo.mutations";
import { SlaTag } from "@/features/processos/components/status-badge";
import { TIPO_META } from "@/features/processos/lib/catalogo";
import type { Processo } from "@/features/processos/types/processo.schema";
import { formatDateTime, formatRelative } from "@/lib/format";
import { easeOut, motionTiming } from "@/lib/motion";
import { useCan, usePersona } from "@/stores/perfil.store";
import {
   AlertTriangle,
   BadgeCheck,
   Bell,
   CheckCircle2,
   FileSignature,
   GraduationCap,
   Mail,
   RotateCcw,
   ShieldCheck,
   ShieldX,
   XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef, type ReactNode } from "react";

interface Props {
   processo: Processo;
   onDecidir: (decisao: "APROVADO" | "NEGADO") => void;
   onAbrirEmailCoordenacao: () => void;
   onIrParaDisciplinas: () => void;
}

type EtapaAcao = "reenviar-declaracao" | "assinar-presencial" | "lembrar-coordenacao" | "efetivar";

const altura = "h-auto min-h-11 whitespace-normal py-1.5 sm:min-h-9";

export function ProximaAcao({ processo: p, onDecidir, onAbrirEmailCoordenacao, onIrParaDisciplinas }: Props) {
   const action = useProcessoAction();
   const persona = usePersona();
   const canReenviar = useCan("processo.reenviar-declaracao");
   const canAssinatura = useCan("processo.registrar-assinatura");
   const canLembrar = useCan("processo.reenviar-coordenacao");
   const canDecidir = useCan("processo.decidir");
   const canEfetivar = useCan("processo.efetivar");
   const canAva = useCan("ava.integrar");
   const gravando = useRef(false);
   const pending = action.isPending ? action.variables?.action.type : null;
   const feitas = p.disciplinas.filter(d => d.integrada).length;

   const run = (type: EtapaAcao) => {
      if (gravando.current) return;
      gravando.current = true;
      action.mutate(
         { id: p.id, action: { type } },
         {
            onSettled: () => {
               gravando.current = false;
            },
         },
      );
   };

   let titulo: string;
   let contexto: ReactNode;
   let botoes: ReactNode;
   let encerrado = false;

   switch (p.status) {
      case "AGUARDANDO_ASSINATURA":
         titulo = "Aluno precisa assinar a declaração";
         contexto = (
            <>
               Envio registrado {formatRelative(p.declaracao.enviadaEm)}
               {p.declaracao.reenvios > 0 ? ` · ${p.declaracao.reenvios} lembrete(s)` : ""}.
            </>
         );
         botoes = (
            <>
               {canAssinatura ? (
                  <Button size="sm" className={altura} onClick={() => run("assinar-presencial")} disabled={!!pending}>
                     <FileSignature data-icon="inline-start" />{" "}
                     {pending === "assinar-presencial" ? "Registrando…" : "Registrar assinatura presencial"}
                  </Button>
               ) : null}
               {canReenviar ? (
                  <Button
                     size="sm"
                     variant={canAssinatura ? "outline" : "default"}
                     className={altura}
                     onClick={() => run("reenviar-declaracao")}
                     disabled={!!pending}
                  >
                     <RotateCcw data-icon="inline-start" /> {pending === "reenviar-declaracao" ? "Reenviando…" : "Reenviar declaração"}
                  </Button>
               ) : null}
            </>
         );
         break;
      case "AGUARDANDO_COORDENACAO":
         titulo = canDecidir ? "Decida sobre o pedido" : `Com ${p.coordenador.nome}`;
         contexto = (
            <>
               {p.coordenacao.notificadoEm
                  ? `E-mail de decisão registrado ${formatRelative(p.coordenacao.notificadoEm)}`
                  : "Decisão da coordenação pendente"}
               {p.coordenacao.lembretes ? ` · ${p.coordenacao.lembretes} lembrete(s)` : ""}.
            </>
         );
         botoes = (
            <>
               {canDecidir ? (
                  <>
                     <Button size="sm" className={altura} onClick={() => onDecidir("APROVADO")}>
                        <ShieldCheck data-icon="inline-start" /> Aprovar
                     </Button>
                     <Button size="sm" variant="outline" className={altura} onClick={() => onDecidir("NEGADO")}>
                        <ShieldX data-icon="inline-start" /> Negar
                     </Button>
                  </>
               ) : null}
               <Button size="sm" variant="ghost" className={altura} onClick={onAbrirEmailCoordenacao}>
                  <Mail data-icon="inline-start" /> Ver e-mail
               </Button>
               {canLembrar ? (
                  <Button size="sm" variant="outline" className={altura} onClick={() => run("lembrar-coordenacao")} disabled={!!pending}>
                     <Bell data-icon="inline-start" /> {pending === "lembrar-coordenacao" ? "Enviando…" : "Enviar lembrete"}
                  </Button>
               ) : null}
            </>
         );
         break;
      case "AGUARDANDO_EFETIVACAO": {
         const ehResponsavel = persona.nome === p.responsavel.nome || ["ADMIN", "SECRETARIA"].includes(persona.perfil);
         titulo = canEfetivar && ehResponsavel ? "Confirme a efetivação" : `Com ${p.responsavel.nome}`;
         contexto = <>Efetivação em {TIPO_META[p.tipo].sistemaEfetivacao}. A confirmação coloca o aluno na fila do AVA.</>;
         botoes =
            canEfetivar && ehResponsavel ? (
               <Button size="sm" className={altura} onClick={() => run("efetivar")} disabled={!!pending}>
                  <BadgeCheck data-icon="inline-start" /> {pending === "efetivar" ? "Confirmando…" : "Confirmar efetivação"}
               </Button>
            ) : null;
         break;
      }
      case "AGUARDANDO_AVA":
         titulo = "Disciplinas na fila da Integração AVA";
         contexto = (
            <>
               {feitas} de {p.disciplinas.length} disciplinas integradas · com Ingrid Macan.
            </>
         );
         botoes = canAva ? (
            <Button size="sm" className={altura} onClick={onIrParaDisciplinas}>
               <GraduationCap data-icon="inline-start" /> Abrir checklist
            </Button>
         ) : null;
         break;
      case "CONCLUIDO":
         encerrado = true;
         titulo = "Acesso às disciplinas liberado";
         contexto = (
            <>
               Aceite de {p.ava.por} em {formatDateTime(p.ava.concluidoEm)}. E-mail e push registrados na atividade.
            </>
         );
         break;
      case "NEGADO":
         encerrado = true;
         titulo = `Pedido negado por ${p.coordenacao.decididoPor}`;
         contexto = (
            <>
               {" "}
               {p.coordenacao.motivo ? `“${p.coordenacao.motivo}” · ` : ""}
               {formatDateTime(p.coordenacao.decididoEm)}.{" "}
            </>
         );
         break;
      case "CANCELADO":
         encerrado = true;
         titulo = `Processo cancelado por ${p.cancelamento?.por}`;
         contexto = (
            <>
               {p.cancelamento?.motivo} · {formatDateTime(p.cancelamento?.em)}.
            </>
         );
         break;
   }

   return (
      <section
         className="relative rounded-lg bg-surface px-3 py-2.5 sm:px-4 sm:py-3"
         aria-label={encerrado ? "Resultado do processo" : "Próxima ação"}
      >
         <span className="absolute inset-y-3 left-0 w-0.5 rounded-r bg-accent" aria-hidden />
         <motion.div
            key={p.status}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: motionTiming.enter, ease: easeOut }}
            className="flex flex-col gap-2"
         >
            <div role="status" className="min-w-0">
               <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  {p.status === "CONCLUIDO" ? (
                     <CheckCircle2 aria-hidden className="size-4 text-success" />
                  ) : encerrado ? (
                     <XCircle aria-hidden className="size-4 text-muted-foreground" />
                  ) : null}
                  <h3 className="text-sm font-semibold leading-snug">{titulo}</h3>
                  {!encerrado ? <SlaTag processo={p} compact /> : null}
               </div>
               <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{contexto}</p>
            </div>
            {botoes ? <div className="flex flex-wrap gap-2">{botoes}</div> : null}
         </motion.div>
         {action.isError ? (
            <p className="mt-2 flex gap-2 text-xs text-destructive" role="alert">
               <AlertTriangle aria-hidden className="size-4 shrink-0" />
               {action.error instanceof Error ? action.error.message : "Não foi possível concluir. Tente novamente."}
            </p>
         ) : null}
      </section>
   );
}
