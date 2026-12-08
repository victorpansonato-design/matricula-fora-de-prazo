import { Button } from "@/components/ui/button";
import { useProcessoAction } from "@/features/processos/api/processo.mutations";
import { TIPO_META } from "@/features/processos/lib/catalogo";
import type { Processo } from "@/features/processos/types/processo.schema";
import { formatDateTime, formatRelative } from "@/lib/format";
import { easeOut, motionTiming } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useCan, usePersona } from "@/stores/perfil.store";
import {
   AlertTriangle,
   ArrowRight,
   BadgeCheck,
   Bell,
   CheckCircle2,
   FileSignature,
   GraduationCap,
   Mail,
   RotateCcw,
   XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef, type ReactNode } from "react";

interface Props {
   processo: Processo;
   onAbrirEmailCoordenacao: () => void;
   onIrParaDisciplinas: () => void;
}

type EtapaAcao = "reenviar-declaracao" | "assinar-presencial" | "lembrar-coordenacao" | "efetivar";

const altura = "h-auto min-h-11 whitespace-normal py-2 sm:min-h-10";

export function ProximaAcao({ processo: p, onAbrirEmailCoordenacao, onIrParaDisciplinas }: Props) {
   const action = useProcessoAction();
   const persona = usePersona();
   const canReenviar = useCan("processo.reenviar-declaracao");
   const canAssinatura = useCan("processo.registrar-assinatura");
   const canLembrar = useCan("processo.reenviar-coordenacao");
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
                  <Button className={altura} onClick={() => run("assinar-presencial")} disabled={!!pending}>
                     <FileSignature data-icon="inline-start" />{" "}
                     {pending === "assinar-presencial" ? "Registrando…" : "Registrar assinatura presencial"}
                  </Button>
               ) : null}
               {canReenviar ? (
                  <Button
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
         // A coordenação decide pelos botões do e-mail (Outlook); o sistema só acompanha.
         titulo = `Com ${p.coordenador.nome}`;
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
               <Button variant="ghost" className={altura} onClick={onAbrirEmailCoordenacao}>
                  <Mail data-icon="inline-start" /> Ver e-mail
               </Button>
               {canLembrar ? (
                  <Button variant="outline" className={altura} onClick={() => run("lembrar-coordenacao")} disabled={!!pending}>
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
               <Button className={altura} onClick={() => run("efetivar")} disabled={!!pending}>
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
            <Button className={altura} onClick={onIrParaDisciplinas}>
               <GraduationCap data-icon="inline-start" /> Abrir checklist
            </Button>
         ) : null;
         break;
      case "CONCLUIDO":
         encerrado = true;
         titulo = "Acesso às disciplinas liberado";
         contexto = (
            <>
               Aceite de {p.ava.por} em {formatDateTime(p.ava.concluidoEm)}. E-mail e push registrados no histórico.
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

   const Icone = p.status === "CONCLUIDO" ? CheckCircle2 : encerrado ? XCircle : ArrowRight;

   return (
      <section
         className={cn(
            "relative overflow-hidden rounded-xl border p-4 sm:p-5",
            p.status === "CONCLUIDO"
               ? "border-success/25 bg-success-soft/50"
               : encerrado
                 ? "border-border bg-surface"
                 : "border-primary/20 bg-primary-soft/50",
         )}
         aria-label={encerrado ? "Resultado do processo" : "Próxima ação"}
      >
         <motion.div
            key={p.status}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: motionTiming.enter, ease: easeOut }}
            className="flex gap-3.5"
         >
            <span
               aria-hidden
               className={cn(
                  "grid size-9 shrink-0 place-items-center rounded-full",
                  p.status === "CONCLUIDO"
                     ? "bg-success text-white"
                     : encerrado
                       ? "bg-muted text-muted-foreground"
                       : "bg-primary text-primary-foreground",
               )}
            >
               <Icone className="size-[18px]" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-3">
               <div role="status" className="min-w-0">
                  <p
                     className={cn(
                        "text-sm font-semibold",
                        p.status === "CONCLUIDO" ? "text-success" : encerrado ? "text-muted-foreground" : "text-primary",
                     )}
                  >
                     {encerrado ? "Resultado" : "Próxima ação"}
                  </p>
                  <h3 className="mt-0.5 text-lg leading-snug font-bold text-foreground">{titulo}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-foreground/80 [overflow-wrap:anywhere]">{contexto}</p>
               </div>
               {botoes ? <div className="flex flex-wrap gap-2">{botoes}</div> : null}
               {action.isError ? (
                  <p className="flex gap-2 text-sm text-destructive" role="alert">
                     <AlertTriangle aria-hidden className="size-4 shrink-0" />
                     {action.error instanceof Error ? action.error.message : "Não foi possível concluir. Tente novamente."}
                  </p>
               ) : null}
            </div>
         </motion.div>
      </section>
   );
}
