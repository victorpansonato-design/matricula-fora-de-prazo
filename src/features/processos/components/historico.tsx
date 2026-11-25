import type { Evento, EventoTipo } from "@/features/processos/types/processo.schema";
import { formatDateTime, formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
   BadgeCheck,
   Bell,
   CheckCircle2,
   FilePlus2,
   FileSignature,
   FolderCheck,
   GraduationCap,
   type LucideIcon,
   MailWarning,
   RotateCcw,
   Send,
   ShieldCheck,
   ShieldX,
   Unlock,
   XCircle,
} from "lucide-react";
import { motion } from "motion/react";

const ICON: Record<EventoTipo, { icon: LucideIcon; tone: string }> = {
   ABERTURA: { icon: FilePlus2, tone: "text-primary bg-primary-soft" },
   DECLARACAO_ENVIADA: { icon: Send, tone: "text-muted-foreground bg-muted" },
   DECLARACAO_REENVIADA: { icon: RotateCcw, tone: "text-muted-foreground bg-muted" },
   DECLARACAO_ASSINADA: { icon: FileSignature, tone: "text-primary bg-primary-soft" },
   DOCUMENTO_CONFERIDO: { icon: FolderCheck, tone: "text-success bg-success-soft" },
   COORDENACAO_NOTIFICADA: { icon: MailWarning, tone: "text-warning-foreground bg-warning-soft" },
   COORDENACAO_LEMBRETE: { icon: Bell, tone: "text-warning-foreground bg-warning-soft" },
   APROVADO: { icon: ShieldCheck, tone: "text-success bg-success-soft" },
   NEGADO: { icon: ShieldX, tone: "text-destructive bg-destructive-soft" },
   RESPONSAVEL_NOTIFICADO: { icon: Bell, tone: "text-muted-foreground bg-muted" },
   EFETIVADO: { icon: BadgeCheck, tone: "text-primary bg-primary-soft" },
   AVA_RECEBIDO: { icon: GraduationCap, tone: "text-muted-foreground bg-muted" },
   AVA_DISCIPLINA: { icon: CheckCircle2, tone: "text-muted-foreground bg-muted" },
   AVA_CONCLUIDO: { icon: Unlock, tone: "text-success bg-success-soft" },
   ALUNO_NOTIFICADO: { icon: Send, tone: "text-muted-foreground bg-muted" },
   CANCELADO: { icon: XCircle, tone: "text-muted-foreground bg-muted" },
};

export function Historico({ eventos }: { eventos: Evento[] }) {
   const ordered = [...eventos].reverse();
   return (
      <ol className="relative">
         {ordered.map((ev, i) => {
            const { icon: Icon, tone } = ICON[ev.tipo];
            const last = i === ordered.length - 1;
            return (
               <motion.li
                  key={ev.id}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: Math.min(i, 10) * 0.025, ease: [0.22, 1, 0.36, 1] }}
                  className="relative flex gap-3 pb-5"
               >
                  {!last ? <span className="absolute left-[13px] top-7 bottom-0 w-px bg-border" aria-hidden /> : null}
                  <span className={cn("z-10 grid size-7 shrink-0 place-items-center rounded-full ring-4 ring-background", tone)}>
                     <Icon className="size-3.5" />
                  </span>
                  <div className="min-w-0 flex-1 pt-0.5">
                     <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <p className="text-sm font-medium text-foreground">{ev.descricao}</p>
                        <time className="font-mono text-[11px] text-muted-foreground tabular" title={formatDateTime(ev.em)}>
                           {formatDateTime(ev.em)}
                        </time>
                     </div>
                     <p className="mt-0.5 text-xs text-muted-foreground">
                        {ev.ator} · {ev.setor}
                        <span className="text-muted-foreground/70"> · {formatRelative(ev.em)}</span>
                     </p>
                     {ev.detalhe ? (
                        <p className="mt-1.5 rounded-md bg-surface px-2.5 py-1.5 text-xs leading-relaxed text-muted-foreground">
                           {ev.detalhe}
                        </p>
                     ) : null}
                  </div>
               </motion.li>
            );
         })}
      </ol>
   );
}
