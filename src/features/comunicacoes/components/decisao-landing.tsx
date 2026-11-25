import { ArrowLeft, Check, Lock, RotateCw, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

import { UniAnchietaWordmark } from "@/features/comunicacoes/components/email-banner";
import { MotivoNegativaForm } from "@/features/comunicacoes/components/motivo-negativa-form";
import { RichText } from "@/features/comunicacoes/components/rich-text";
import type { Decisao } from "@/features/comunicacoes/types/comunicacao";
import type { ComunicacaoVars } from "@/features/comunicacoes/types/comunicacao-id";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

interface DecisaoLandingProps {
   decisao: Decisao;
   vars: ComunicacaoVars;
   raw?: boolean;
   onVoltar: () => void;
}

type Etapa = "MOTIVO" | "REGISTRADA";

/**
 * Página que a coordenação vê ao clicar em APROVAR/NEGAR no e-mail.
 * Aprovar registra direto; negar pede o motivo antes de registrar.
 */
export function DecisaoLanding({ decisao, vars, raw = false, onVoltar }: DecisaoLandingProps) {
   const [etapa, setEtapa] = useState<Etapa>(decisao === "APROVADO" ? "REGISTRADA" : "MOTIVO");
   const [motivo, setMotivo] = useState("");
   const t = (text: string) => <RichText text={text} vars={vars} raw={raw} classes={{ bold: "font-semibold text-foreground" }} />;
   const aprovado = decisao === "APROVADO";
   const acao = aprovado ? "aprovar" : "negar";

   return (
      <div className="overflow-hidden rounded-xl border border-border bg-canvas text-foreground shadow-2xl">
         {/* Barra do navegador */}
         <div className="flex h-10 items-center gap-3 border-b border-border bg-muted px-3">
            <div className="flex gap-1.5" aria-hidden>
               <span className="size-2.5 rounded-full bg-[#ff5f57]" />
               <span className="size-2.5 rounded-full bg-[#febc2e]" />
               <span className="size-2.5 rounded-full bg-[#28c840]" />
            </div>
            <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-md bg-background px-2.5 py-1 text-[11.5px] text-muted-foreground ring-1 ring-border">
               <Lock className="size-3 shrink-0 text-success" aria-hidden />
               <span className="truncate">
                  app.anchieta.br/matricula-fora-de-prazo/decisao/{t("{{PROTOCOLO}}")}?acao={acao}
               </span>
            </div>
            <RotateCw className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
         </div>

         {/* Cabeçalho da página */}
         <div className="flex items-center justify-between gap-3 bg-[#2a4693] px-5 py-2.5">
            <UniAnchietaWordmark className="h-7" />
            <span className="text-[11px] font-semibold tracking-[0.08em] text-white/80 uppercase">Matrícula fora de prazo</span>
         </div>

         <div className="px-5 py-7 sm:px-8">
            <AnimatePresence mode="wait" initial={false}>
               {etapa === "MOTIVO" ? (
                  <motion.div
                     key="motivo"
                     initial={{ opacity: 0, y: 8 }}
                     animate={{ opacity: 1, y: 0 }}
                     exit={{ opacity: 0, y: -6 }}
                     transition={{ duration: 0.24, ease: EASE }}
                     className="mx-auto max-w-md"
                  >
                     <span className="grid size-11 place-items-center rounded-full bg-destructive-soft text-destructive">
                        <X className="size-5" aria-hidden />
                     </span>
                     <p className="mt-4 text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">Negar solicitação</p>
                     <h3 className="mt-1 font-display text-[19px] leading-tight font-medium">Informe o motivo da negativa</h3>
                     <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {t(
                           "Matrícula fora de prazo de **{{NOME_ALUNO}}** ({{RA}}) em {{CURSO}}. O(a) aluno(a) recebe o motivo por e-mail e no app.",
                        )}
                     </p>
                     <MotivoNegativaForm
                        className="mt-5"
                        onCancel={onVoltar}
                        onConfirm={m => {
                           setMotivo(m);
                           setEtapa("REGISTRADA");
                        }}
                     />
                  </motion.div>
               ) : (
                  <motion.div
                     key="registrada"
                     initial={{ opacity: 0, y: 8 }}
                     animate={{ opacity: 1, y: 0 }}
                     exit={{ opacity: 0, y: -6 }}
                     transition={{ duration: 0.28, ease: EASE }}
                     className="mx-auto max-w-md text-center"
                  >
                     <motion.span
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 420, damping: 22, delay: 0.08 }}
                        className={cn(
                           "mx-auto grid size-14 place-items-center rounded-full",
                           aprovado ? "bg-success-soft text-success" : "bg-destructive-soft text-destructive",
                        )}
                     >
                        {aprovado ? (
                           <Check className="size-7" strokeWidth={2.5} aria-hidden />
                        ) : (
                           <X className="size-7" strokeWidth={2.5} aria-hidden />
                        )}
                     </motion.span>
                     <p className="mt-5 text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">Decisão registrada</p>
                     <h3 className="mt-1 font-display text-[20px] leading-tight font-medium">
                        Matrícula fora de prazo {aprovado ? "aprovada" : "negada"}
                     </h3>
                     <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                        {aprovado
                           ? t(
                                "Matrícula fora de prazo aprovada para **{{NOME_ALUNO}}** ({{RA}}). **{{RESPONSAVEL}}** ({{SETOR_RESPONSAVEL}}) já foi notificado(a) para efetivar a matrícula no {{SISTEMA_EFETIVACAO}}, e o(a) aluno(a) recebeu o aviso por e-mail e no app.",
                             )
                           : t(
                                "Matrícula fora de prazo negada para **{{NOME_ALUNO}}** ({{RA}}). O(a) aluno(a) recebeu o motivo informado e **{{RESPONSAVEL}}** ({{SETOR_RESPONSAVEL}}) já foi notificado(a) do encerramento.",
                             )}
                     </p>

                     <dl className="mt-5 divide-y divide-border rounded-lg border border-border bg-surface text-left text-[13px]">
                        {[
                           ["Protocolo", "{{PROTOCOLO}}"],
                           ["Curso", "{{CURSO}}"],
                           ["Decisão por", "{{COORDENADOR}}"],
                           ["Registrada em", "{{DATA_DECISAO}}"],
                        ].map(([rotulo, valor]) => (
                           <div key={rotulo} className="flex items-baseline justify-between gap-4 px-3.5 py-2">
                              <dt className="shrink-0 text-muted-foreground">{rotulo}</dt>
                              <dd className="min-w-0 text-right font-medium">{t(valor)}</dd>
                           </div>
                        ))}
                        {!aprovado && motivo ? (
                           <div className="px-3.5 py-2">
                              <dt className="text-muted-foreground">Motivo enviado ao aluno</dt>
                              <dd className="mt-0.5 font-medium">{motivo}</dd>
                           </div>
                        ) : null}
                     </dl>

                     <p className="mt-5 text-xs text-muted-foreground">Você já pode fechar esta página.</p>
                     <button
                        type="button"
                        onClick={onVoltar}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium text-primary transition-colors hover:bg-primary-soft"
                     >
                        <ArrowLeft className="size-3.5" aria-hidden />
                        Voltar ao e-mail
                     </button>
                  </motion.div>
               )}
            </AnimatePresence>
         </div>
      </div>
   );
}
