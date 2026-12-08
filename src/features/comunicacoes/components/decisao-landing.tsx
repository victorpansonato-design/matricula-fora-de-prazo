import { AlertCircle, ArrowLeft, Check, Loader2, Lock, RotateCw, X } from "lucide-react";
import { motion } from "motion/react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { UniAnchietaLogo } from "@/features/comunicacoes/components/email-banner";
import { MotivoNegativaForm } from "@/features/comunicacoes/components/motivo-negativa-form";
import { RichText } from "@/features/comunicacoes/components/rich-text";
import type { Decisao } from "@/features/comunicacoes/types/comunicacao";
import type { ComunicacaoVars } from "@/features/comunicacoes/types/comunicacao-id";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

interface DecisaoLandingProps {
   decisao: Decisao;
   vars: ComunicacaoVars;
   raw: boolean;
   pendente: boolean;
   concluida: boolean;
   exemplo: boolean;
   erro?: string;
   motivo?: string;
   onConfirmar: (motivo?: string) => Promise<void>;
   onVoltar: () => void;
   onRestaurarFoco: () => void;
}

/**
 * Página que a coordenação vê ao clicar em APROVAR/NEGAR no e-mail (num navegador).
 * Aprovar registra direto; negar pede o motivo antes de registrar.
 */
export function DecisaoLanding({
   decisao,
   vars,
   raw,
   pendente,
   concluida,
   exemplo,
   erro,
   motivo,
   onConfirmar,
   onVoltar,
   onRestaurarFoco,
}: DecisaoLandingProps) {
   const aprovado = decisao === "APROVADO";
   const acao = aprovado ? "aprovar" : "negar";
   const t = (text: string) => <RichText text={text} vars={vars} raw={raw} classes={{ bold: "font-semibold text-foreground" }} />;
   const etapa = concluida ? "registrada" : aprovado ? "registrando" : "motivo";

   return (
      <Dialog
         open
         onOpenChange={open => {
            if (!open && !pendente) onVoltar();
         }}
      >
         <DialogContent
            showCloseButton={false}
            className="max-h-[90dvh] max-w-[calc(100%-1.5rem)] grid-cols-[minmax(0,1fr)] gap-0 overflow-x-hidden overflow-y-auto p-0 sm:max-w-[600px]"
            onCloseAutoFocus={event => {
               event.preventDefault();
               onRestaurarFoco();
            }}
         >
            {/* Barra do navegador */}
            <div className="flex h-10 items-center gap-3 border-b border-border bg-muted px-3" aria-hidden>
               <div className="flex gap-1.5">
                  <span className="size-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="size-2.5 rounded-full bg-[#febc2e]" />
                  <span className="size-2.5 rounded-full bg-[#28c840]" />
               </div>
               <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-md bg-background px-2.5 py-1 text-xs text-muted-foreground ring-1 ring-border">
                  <Lock className="size-3 shrink-0 text-success" />
                  <span className="truncate">
                     app.anchieta.br/matricula-fora-de-prazo/decisao/{t("{{PROTOCOLO}}")}?acao={acao}
                  </span>
               </div>
               <RotateCw className="size-3.5 shrink-0 text-muted-foreground" />
            </div>

            {/* Cabeçalho da página */}
            <div className="flex items-center justify-between gap-3 border-b-[3px] border-[#f6c735] bg-[#2a4693] px-5 py-2.5">
               <UniAnchietaLogo className="h-7" />
               <span className="text-xs font-semibold text-white/90">Matrícula fora de prazo</span>
            </div>

            <div className="px-5 py-7 sm:px-8">
               {etapa === "motivo" ? (
                  <motion.div
                     key="motivo"
                     initial={{ opacity: 0, y: 8 }}
                     animate={{ opacity: 1, y: 0 }}
                     transition={{ duration: 0.24, ease: EASE }}
                     className="mx-auto max-w-md"
                  >
                     <span className="grid size-11 place-items-center rounded-full bg-destructive-soft text-destructive">
                        <X className="size-5" aria-hidden />
                     </span>
                     <p className="mt-4 text-sm font-semibold text-muted-foreground">Negar solicitação</p>
                     <DialogTitle className="mt-1 text-xl leading-tight font-bold">Informe o motivo da negativa</DialogTitle>
                     <DialogDescription className="mt-2 text-sm leading-relaxed">
                        {t(
                           "Matrícula fora de prazo de **{{NOME_ALUNO}}** ({{RA}}) em {{CURSO}}. O aluno recebe o motivo por e-mail e no app.",
                        )}
                     </DialogDescription>
                     {erro ? <Erro texto={erro} /> : null}
                     <MotivoNegativaForm className="mt-5" onCancel={onVoltar} onConfirm={m => onConfirmar(m)} pendente={pendente} />
                  </motion.div>
               ) : etapa === "registrando" ? (
                  <motion.div
                     key="registrando"
                     initial={{ opacity: 0 }}
                     animate={{ opacity: 1 }}
                     transition={{ duration: 0.2, ease: EASE }}
                     className="mx-auto max-w-md text-center"
                     role="status"
                  >
                     <span className="mx-auto grid size-14 place-items-center rounded-full bg-primary-soft text-primary">
                        <Loader2 className={cn("size-6", pendente && "animate-spin")} aria-hidden />
                     </span>
                     <DialogTitle className="mt-5 text-xl leading-tight font-bold">
                        {pendente ? "Registrando decisão…" : "Aprovação da matrícula"}
                     </DialogTitle>
                     <DialogDescription className="mt-2 text-sm">
                        {t("Solicitação de **{{NOME_ALUNO}}** para {{CURSO}}.")}
                     </DialogDescription>
                     {erro ? (
                        <>
                           <Erro texto={erro} />
                           <div className="mt-4 flex flex-wrap justify-center gap-2">
                              <Button className="min-h-11" onClick={() => void onConfirmar()}>
                                 Tentar novamente
                              </Button>
                              <Button variant="outline" className="min-h-11" onClick={onVoltar}>
                                 Voltar ao e-mail
                              </Button>
                           </div>
                        </>
                     ) : null}
                  </motion.div>
               ) : (
                  <motion.div
                     key="registrada"
                     initial={{ opacity: 0, y: 8 }}
                     animate={{ opacity: 1, y: 0 }}
                     transition={{ duration: 0.28, ease: EASE }}
                     className="mx-auto max-w-md text-center"
                     role="status"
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
                     <p className="mt-5 text-sm font-semibold text-muted-foreground">
                        {exemplo ? "Decisão registrada nesta simulação" : "Decisão registrada"}
                     </p>
                     <DialogTitle className="mt-1 text-xl leading-tight font-bold">
                        Matrícula {aprovado ? "aprovada" : "negada"}
                     </DialogTitle>
                     <DialogDescription className="mt-3 text-sm leading-relaxed">
                        {aprovado
                           ? t(
                                "**{{RESPONSAVEL}}** ({{SETOR_RESPONSAVEL}}) foi avisado para efetivar a matrícula no {{SISTEMA_EFETIVACAO}}, e o aluno recebeu o aviso por e-mail e no app.",
                             )
                           : t(
                                "O aluno recebeu o motivo informado e **{{RESPONSAVEL}}** ({{SETOR_RESPONSAVEL}}) foi avisado do encerramento.",
                             )}
                     </DialogDescription>

                     <dl className="mt-5 divide-y divide-border rounded-lg border border-border bg-surface text-left text-sm">
                        {[
                           ["Aluno", "{{NOME_ALUNO}} ({{RA}})"],
                           ["Protocolo nº", "{{PROTOCOLO}}"],
                           ["Curso", "{{CURSO}}"],
                           ["Decisão por", "{{COORDENADOR}}"],
                           ...(vars.DATA_DECISAO || raw ? [["Registrada em", "{{DATA_DECISAO}}"]] : []),
                        ].map(([rotulo, valor]) => (
                           <div key={rotulo} className="flex items-baseline justify-between gap-4 px-3.5 py-2">
                              <dt className="shrink-0 text-muted-foreground">{rotulo}</dt>
                              <dd className="min-w-0 text-right font-medium">{t(valor!)}</dd>
                           </div>
                        ))}
                        {!aprovado && motivo ? (
                           <div className="px-3.5 py-2">
                              <dt className="text-muted-foreground">Motivo enviado ao aluno</dt>
                              <dd className="mt-0.5 font-medium [overflow-wrap:anywhere]">{motivo}</dd>
                           </div>
                        ) : null}
                     </dl>

                     <Button variant="ghost" className="mt-4 min-h-11 gap-1.5 text-primary" onClick={onVoltar}>
                        <ArrowLeft className="size-4" aria-hidden />
                        Voltar ao e-mail
                     </Button>
                  </motion.div>
               )}
            </div>
         </DialogContent>
      </Dialog>
   );
}

function Erro({ texto }: { texto: string }) {
   return (
      <p role="alert" className="mt-4 flex justify-center gap-2 text-sm text-destructive">
         <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
         {texto}
      </p>
   );
}
