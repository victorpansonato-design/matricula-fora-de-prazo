import { Button } from "@/components/ui/button";
import { useProcessoAction } from "@/features/processos/api/processo.mutations";
import { TIPO_META } from "@/features/processos/lib/catalogo";
import { formatHoras, slaDoProcesso } from "@/features/processos/lib/processo.utils";
import type { Processo } from "@/features/processos/types/processo.schema";
import { formatDateTime, formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCan, usePersona } from "@/stores/perfil.store";
import {
   BadgeCheck,
   Bell,
   CheckCircle2,
   Clock,
   FileSignature,
   GraduationCap,
   Loader2,
   Mail,
   RotateCcw,
   ShieldCheck,
   ShieldX,
   XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";

interface Props {
   processo: Processo;
   onDecidir: (decisao: "APROVADO" | "NEGADO") => void;
   onAbrirEmailCoordenacao: () => void;
   onIrParaDisciplinas: () => void;
}

function Shell({
   tone,
   icon,
   title,
   children,
   actions,
}: {
   tone: string;
   icon: ReactNode;
   title: ReactNode;
   children?: ReactNode;
   actions?: ReactNode;
}) {
   return (
      <motion.div
         layout
         initial={{ opacity: 0, y: 6 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
         className={cn("rounded-xl border px-4 py-4", tone)}
      >
         <div className="flex items-start gap-3">
            <span className="mt-0.5 shrink-0">{icon}</span>
            <div className="min-w-0 flex-1">
               <p className="text-[11px] font-semibold uppercase tracking-[0.08em] opacity-70">Próximo passo</p>
               <p className="mt-0.5 text-[15px] font-semibold leading-snug text-foreground">{title}</p>
               {children ? <div className="mt-1 text-sm leading-relaxed text-muted-foreground">{children}</div> : null}
            </div>
         </div>
         {actions ? <div className="mt-4 flex flex-wrap items-center gap-2 pl-8">{actions}</div> : null}
      </motion.div>
   );
}

export function ProximaAcao({ processo: p, onDecidir, onAbrirEmailCoordenacao, onIrParaDisciplinas }: Props) {
   const action = useProcessoAction();
   const persona = usePersona();
   const canReenviar = useCan("processo.reenviar-declaracao");
   const canAssinatura = useCan("processo.registrar-assinatura");
   const canLembrar = useCan("processo.reenviar-coordenacao");
   const canDecidir = useCan("processo.decidir");
   const canEfetivar = useCan("processo.efetivar");
   const canAva = useCan("ava.integrar");
   const sla = slaDoProcesso(p);
   const pending = action.isPending ? action.variables?.action.type : null;

   const run = (type: "reenviar-declaracao" | "assinar-presencial" | "lembrar-coordenacao" | "efetivar") =>
      action.mutate({ id: p.id, action: { type } });
   const spin = (type: string, icon: ReactNode) => (pending === type ? <Loader2 className="size-4 animate-spin" /> : icon);

   const slaText = sla.limite ? (
      <span
         className={cn(
            "inline-flex items-center gap-1 font-mono text-xs tabular",
            sla.vencido ? "text-destructive" : "text-muted-foreground",
         )}
      >
         <Clock className="size-3" /> {formatHoras(sla.horas)} nesta etapa{" "}
         {sla.vencido ? `· SLA de ${sla.limite} h vencido` : `· SLA ${sla.limite} h`}
      </span>
   ) : null;

   switch (p.status) {
      case "AGUARDANDO_ASSINATURA":
         return (
            <Shell
               tone="border-border bg-surface"
               icon={<FileSignature className="size-5 text-muted-foreground" />}
               title="Aluno precisa assinar a declaração"
               actions={
                  <>
                     {canReenviar ? (
                        <Button size="sm" variant="outline" onClick={() => run("reenviar-declaracao")} disabled={action.isPending}>
                           {spin("reenviar-declaracao", <RotateCcw className="size-4" />)}
                           Reenviar declaração
                        </Button>
                     ) : null}
                     {canAssinatura ? (
                        <Button size="sm" onClick={() => run("assinar-presencial")} disabled={action.isPending}>
                           {spin("assinar-presencial", <FileSignature className="size-4" />)}
                           Registrar assinatura presencial
                        </Button>
                     ) : null}
                  </>
               }
            >
               Enviada por e-mail e push {formatRelative(p.declaracao.enviadaEm)}
               {p.declaracao.reenvios ? ` · ${p.declaracao.reenvios} lembrete(s)` : ""}. Assim que assinar, a coordenação recebe o e-mail
               urgente automaticamente.
               <div className="mt-1.5">{slaText}</div>
            </Shell>
         );

      case "AGUARDANDO_COORDENACAO":
         return (
            <Shell
               tone="border-warning/40 bg-warning-soft/60"
               icon={<Mail className="size-5 text-warning-foreground" />}
               title={`Aguardando decisão de ${p.coordenador.nome}`}
               actions={
                  <>
                     {canDecidir ? (
                        <>
                           <Button size="sm" className="bg-success hover:bg-success/90" onClick={() => onDecidir("APROVADO")}>
                              <ShieldCheck className="size-4" /> Aprovar
                           </Button>
                           <Button
                              size="sm"
                              variant="outline"
                              className="border-destructive/40 text-destructive hover:bg-destructive-soft hover:text-destructive"
                              onClick={() => onDecidir("NEGADO")}
                           >
                              <ShieldX className="size-4" /> Negar
                           </Button>
                        </>
                     ) : null}
                     <Button size="sm" variant="outline" onClick={onAbrirEmailCoordenacao}>
                        <Mail className="size-4" /> Ver e-mail enviado
                     </Button>
                     {canLembrar ? (
                        <Button size="sm" variant="ghost" onClick={() => run("lembrar-coordenacao")} disabled={action.isPending}>
                           {spin("lembrar-coordenacao", <Bell className="size-4" />)}
                           Enviar lembrete
                        </Button>
                     ) : null}
                  </>
               }
            >
               E-mail urgente “{p.aluno.ra} - MATRÍCULA FORA DE PRAZO” enviado para{" "}
               <span className="font-mono text-xs">{p.coordenador.email}</span>
               {p.coordenacao.notificadoEm ? ` em ${formatDateTime(p.coordenacao.notificadoEm)}` : ""}
               {p.coordenacao.lembretes ? ` · ${p.coordenacao.lembretes} lembrete(s)` : ""}. A decisão chega pelo botão do e-mail.
               <div className="mt-1.5">{slaText}</div>
            </Shell>
         );

      case "AGUARDANDO_EFETIVACAO": {
         const ehResponsavel = persona.nome === p.responsavel.nome || ["ADMIN", "SECRETARIA"].includes(persona.perfil);
         return (
            <Shell
               tone="border-primary/30 bg-primary-soft/60"
               icon={<BadgeCheck className="size-5 text-primary" />}
               title={`${p.responsavel.nome} precisa efetivar a matrícula`}
               actions={
                  canEfetivar && ehResponsavel ? (
                     <Button size="sm" onClick={() => run("efetivar")} disabled={action.isPending}>
                        {spin("efetivar", <BadgeCheck className="size-4" />)}
                        Confirmar efetivação
                     </Button>
                  ) : null
               }
            >
               Aprovado por {p.coordenacao.decididoPor} {formatRelative(p.coordenacao.decididoEm)}. Efetivar em{" "}
               <strong className="text-foreground">{TIPO_META[p.tipo].sistemaEfetivacao}</strong>; o sinal de efetivação envia o aluno para
               a Integração AVA.
               <div className="mt-1.5">{slaText}</div>
            </Shell>
         );
      }

      case "AGUARDANDO_AVA": {
         const feitas = p.disciplinas.filter(d => d.integrada).length;
         return (
            <Shell
               tone="border-primary/30 bg-primary-soft/60"
               icon={<GraduationCap className="size-5 text-primary" />}
               title="Integração manual das disciplinas no AVA"
               actions={
                  canAva ? (
                     <Button size="sm" onClick={onIrParaDisciplinas}>
                        <GraduationCap className="size-4" /> Integrar disciplinas ({feitas}/{p.disciplinas.length})
                     </Button>
                  ) : null
               }
            >
               Matrícula efetivada por {p.efetivacao?.por} {formatRelative(p.efetivacao?.em)}. Com Ingrid Macan · {feitas} de{" "}
               {p.disciplinas.length} disciplinas integradas.
               <div className="mt-1.5">{slaText}</div>
            </Shell>
         );
      }

      case "CONCLUIDO":
         return (
            <Shell
               tone="border-success/40 bg-success-soft/60"
               icon={<CheckCircle2 className="size-5 text-success" />}
               title="Acesso às disciplinas liberado"
            >
               Aceite de {p.ava.por} em {formatDateTime(p.ava.concluidoEm)}. O aluno recebeu e-mail e push com o link do AVA.
            </Shell>
         );

      case "NEGADO":
         return (
            <Shell
               tone="border-destructive/40 bg-destructive-soft/60"
               icon={<ShieldX className="size-5 text-destructive" />}
               title={`Negado por ${p.coordenacao.decididoPor}`}
            >
               {p.coordenacao.motivo ? <>“{p.coordenacao.motivo}”</> : "Sem motivo informado."}
               <span className="mt-1 block text-xs">{formatDateTime(p.coordenacao.decididoEm)} · aluno e responsável avisados.</span>
            </Shell>
         );

      case "CANCELADO":
         return (
            <Shell
               tone="border-border bg-surface"
               icon={<XCircle className="size-5 text-muted-foreground" />}
               title={`Cancelado por ${p.cancelamento?.por}`}
            >
               {p.cancelamento?.motivo}
               <span className="mt-1 block text-xs">{formatDateTime(p.cancelamento?.em)}</span>
            </Shell>
         );
   }
}
