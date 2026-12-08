import { statusApresentacao } from "@/features/processos/lib/status-apresentacao";
import { ORIGEM_LABEL, TIPO_META } from "@/features/processos/lib/catalogo";
import { formatHoras, slaDoProcesso } from "@/features/processos/lib/processo.utils";
import type { Origem, Processo, Status, TipoProcesso } from "@/features/processos/types/processo.schema";
import { cn } from "@/lib/utils";
import {
   AlertTriangle,
   AppWindow,
   Building2,
   Clock,
   GraduationCap,
   MonitorSmartphone,
   Smartphone,
   PenLine,
   ListChecks,
   CircleCheck,
   CircleMinus,
   Ban,
   ClipboardCheck,
} from "lucide-react";

export function StatusBadge({ status, size = "md", className }: { status: Status; size?: "sm" | "md"; className?: string }) {
   const Icon = {
      AGUARDANDO_ASSINATURA: PenLine,
      AGUARDANDO_COORDENACAO: ListChecks,
      AGUARDANDO_EFETIVACAO: ClipboardCheck,
      AGUARDANDO_AVA: GraduationCap,
      CONCLUIDO: CircleCheck,
      NEGADO: CircleMinus,
      CANCELADO: Ban,
   }[status];
   return (
      <span
         className={cn(
            "inline-flex items-center gap-1.5 font-medium leading-snug",
            size === "sm" ? "text-xs" : "text-sm",
            status === "CONCLUIDO" ? "text-success" : "text-foreground",
            className,
         )}
      >
         <span className="relative inline-flex shrink-0">
            <Icon className="size-3.5" aria-hidden />
            <i aria-hidden className="absolute -bottom-0.5 -right-0.5 size-1 rounded-full bg-current" />
         </span>
         {statusApresentacao[status]}
      </span>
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
            "inline-flex items-center gap-1 text-xs tabular",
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
               <span className="font-medium">· em atraso</span>
            ) : (
               <span className="whitespace-nowrap font-sans font-medium">· SLA vencido</span>
            )
         ) : null}
      </span>
   );
}

/** Tempo parado na etapa atual, em selo legível (lista e ficha). Em atraso vira um selo vermelho com ícone (não depende só da cor). */
export function TempoNaEtapa({ processo, className }: { processo: Processo; className?: string }) {
   const sla = slaDoProcesso(processo);
   if (sla.limite === null) return null;
   const tempo = formatHoras(sla.horas);
   if (sla.vencido) {
      return (
         <span
            className={cn(
               "inline-flex items-center gap-1 rounded-full bg-destructive-soft px-2 py-0.5 text-sm font-semibold whitespace-nowrap text-destructive tabular",
               className,
            )}
            title={`Prazo da etapa: ${sla.limite} h`}
         >
            <AlertTriangle aria-hidden className="size-3.5" />
            {tempo}
            <span className="sr-only"> na etapa, em atraso</span>
         </span>
      );
   }
   return (
      <span
         className={cn(
            "inline-flex items-center gap-1 text-sm whitespace-nowrap tabular",
            sla.consumo > 0.7 ? "font-semibold text-warning-foreground" : "text-foreground",
            className,
         )}
         title={`Prazo da etapa: ${sla.limite} h`}
      >
         <Clock aria-hidden className="size-3.5 text-muted-foreground" />
         {tempo}
         <span className="sr-only"> na etapa</span>
      </span>
   );
}
