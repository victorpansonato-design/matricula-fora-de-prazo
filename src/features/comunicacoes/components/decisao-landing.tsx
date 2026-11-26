import { AlertCircle, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { EmailBanner } from "@/features/comunicacoes/components/email-banner";
import { MotivoNegativaForm } from "@/features/comunicacoes/components/motivo-negativa-form";
import { renderTemplate } from "@/features/comunicacoes/lib/render";
import type { Decisao } from "@/features/comunicacoes/types/comunicacao";
import type { ComunicacaoVars } from "@/features/comunicacoes/types/comunicacao-id";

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
   const aprovada = decisao === "APROVADO";
   const t = (s: string) => renderTemplate(s, vars, { raw });
   const titulo = concluida ? `Matrícula ${aprovada ? "aprovada" : "negada"}` : aprovada ? "Aprovação da matrícula" : "Negar matrícula";
   const descricao = concluida
      ? aprovada
         ? t("Agora, {{RESPONSAVEL}} ({{SETOR_RESPONSAVEL}}) efetiva a matrícula no {{SISTEMA_EFETIVACAO}}.")
         : "O processo se encerra. O motivo acompanha o aviso destinado ao aluno."
      : t("Solicitação de {{NOME_ALUNO}} para o curso de {{CURSO}}.");

   return (
      <Dialog
         open
         onOpenChange={open => {
            if (!open && !pendente) onVoltar();
         }}
      >
         <DialogContent
            showCloseButton={false}
            className="max-h-[90dvh] gap-0 overflow-y-auto p-0"
            onCloseAutoFocus={event => {
               event.preventDefault();
               onRestaurarFoco();
            }}
         >
            <EmailBanner />
            <div className="grid gap-4 px-5 py-6 sm:px-7">
               <p className="text-xs font-medium text-muted-foreground">
                  {exemplo ? "Simulação de decisão por e-mail" : "Registro local · Decisão por e-mail"}
               </p>
               <div role="status">
                  <DialogTitle className="flex items-center gap-2 text-2xl leading-tight">
                     {concluida && <Check aria-hidden className="size-6 text-success" />}
                     {titulo}
                  </DialogTitle>
                  <DialogDescription className="mt-2 leading-relaxed">{descricao}</DialogDescription>
                  {pendente && <p className="mt-3 text-sm">Registrando decisão…</p>}
               </div>
               {erro && (
                  <p role="alert" className="flex gap-2 text-sm text-destructive">
                     <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
                     {erro}
                  </p>
               )}
               {concluida ? (
                  <>
                     <dl className="divide-y divide-border text-sm">
                        {[
                           ["Aluno", t("{{NOME_ALUNO}} ({{RA}})")],
                           ["Curso", t("{{CURSO}}")],
                           ["Protocolo", t("{{PROTOCOLO}}")],
                           ["Decisão por", t("{{COORDENADOR}}")],
                           ...(vars.DATA_DECISAO || raw ? [["Registrada em", t("{{DATA_DECISAO}}")]] : []),
                           ...(motivo ? [["Motivo", motivo]] : []),
                        ].map(([label, valor]) => (
                           <div key={label} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 py-2">
                              <dt className="text-muted-foreground">{label}</dt>
                              <dd className="break-words">{valor}</dd>
                           </div>
                        ))}
                     </dl>
                     <Button className="min-h-11 justify-self-start" onClick={onVoltar}>
                        Voltar ao e-mail
                     </Button>
                  </>
               ) : aprovada ? (
                  <div className="flex flex-wrap gap-2">
                     {erro && (
                        <Button className="min-h-11" onClick={() => void onConfirmar()}>
                           Tentar novamente
                        </Button>
                     )}
                     <Button variant="outline" className="min-h-11" disabled={pendente} onClick={onVoltar}>
                        Voltar ao e-mail
                     </Button>
                  </div>
               ) : (
                  <MotivoNegativaForm onConfirm={onConfirmar} onCancel={onVoltar} pendente={pendente} />
               )}
            </div>
         </DialogContent>
      </Dialog>
   );
}
