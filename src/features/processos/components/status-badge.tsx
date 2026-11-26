import { Badge } from "@/components/ui/badge";
import { ORIGEM_LABEL, STATUS_META, TIPO_META } from "@/features/processos/lib/catalogo";
import { formatHoras, slaDoProcesso } from "@/features/processos/lib/processo.utils";
import type { Origem, Processo, Status, TipoProcesso } from "@/features/processos/types/processo.schema";
import { cn } from "@/lib/utils";
import { AlertTriangle, AppWindow, Building2, Clock, GraduationCap, MonitorSmartphone, Smartphone } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

export function StatusBadge({ status, size = "md", className }: { status: Status; size?: "sm" | "md"; className?: string }) {
   const meta = STATUS_META[status];
   return (
      <AnimatePresence mode="wait" initial={false}>
         <motion.span
            key={status}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.18 }}
            className="inline-flex"
         >
            <Badge tone={meta.tone} size={size} dot className={cn("whitespace-nowrap", className)}>
               {meta.label}
            </Badge>
         </motion.span>
      </AnimatePresence>
   );
}

export function TipoLabel({ tipo, className }: { tipo: TipoProcesso; className?: string }) {
   return <span className={cn("text-xs text-muted-foreground", className)}>{TIPO_META[tipo].label}</span>;
}

const ORIGEM_ICON: Record<Origem, React.ComponentType<{ className?: string }>> = {
   SISTEMA_MATRICULAS: AppWindow,
   SISTEMA_ANALISES: GraduationCap,
   PORTAL_ALUNO: MonitorSmartphone,
   APP_ALUNO: Smartphone,
   SECRETARIA: Building2,
};

export function OrigemLabel({ origem }: { origem: Origem }) {
   const Icon = ORIGEM_ICON[origem];
   return (
      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
         <Icon className="size-3.5" />
         {ORIGEM_LABEL[origem]}
      </span>
   );
}

/** Tempo parado na etapa atual, destacando SLA vencido. */
export function SlaTag({ processo, compact = false }: { processo: Processo; compact?: boolean }) {
   const sla = slaDoProcesso(processo);
   if (sla.limite === null) return null;
   return (
      <span
         className={cn(
            "inline-flex items-center gap-1 font-mono text-[11px] tabular",
            sla.vencido ? "font-semibold text-destructive" : sla.consumo > 0.7 ? "text-warning-foreground" : "text-muted-foreground",
         )}
         title={`SLA da etapa: ${sla.limite} h`}
      >
         {/* Vencido muda também o ícone: a informação não depende só da cor. */}
         {sla.vencido ? <AlertTriangle className="size-3" aria-hidden /> : <Clock className="size-3" aria-hidden />}
         <span className="sr-only">Tempo nesta etapa: </span>
         <span className="whitespace-nowrap">{formatHoras(sla.horas)}</span>
         {sla.vencido ? (
            compact ? (
               <span className="sr-only">, SLA de {sla.limite} h vencido</span>
            ) : (
               <span className="whitespace-nowrap font-sans font-medium">· SLA vencido</span>
            )
         ) : null}
      </span>
   );
}
