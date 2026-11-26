import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useProcessoAction } from "@/features/processos/api/processo.mutations";
import { nomeExibicao, textoAcademico } from "@/features/processos/components/apresentacao-processo";
import { DecisaoSchema, type Decisao, type Processo } from "@/features/processos/types/processo.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, ShieldCheck, ShieldX } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { useForm } from "react-hook-form";

interface Props {
   processo: Processo | null;
   decisao: "APROVADO" | "NEGADO";
   onOpenChange: (open: boolean) => void;
   onSuccess?: (processo: Processo, decisao: Decisao["decisao"]) => void;
   focusFallback?: () => void;
}

export function DecisaoDialog({ processo, decisao, onOpenChange, onSuccess, focusFallback }: Props) {
   const action = useProcessoAction();
   const { reset: resetAction } = action;
   const motivoId = useId();
   const origemRef = useRef<HTMLElement | null>(null);
   const tituloRef = useRef<HTMLHeadingElement>(null);
   const voltarRef = useRef<HTMLButtonElement>(null);
   const gravando = useRef(false);
   const form = useForm<Decisao>({ resolver: zodResolver(DecisaoSchema), defaultValues: { decisao, motivo: "" } });
   const { errors, isSubmitting } = form.formState;
   const ocupado = action.isPending || isSubmitting;
   const aprovar = decisao === "APROVADO";

   useEffect(() => {
      form.reset({ decisao, motivo: "" });
      resetAction();
   }, [decisao, processo?.id, form, resetAction]);

   const submit = async (values: Decisao) => {
      if (!processo || gravando.current) return;
      gravando.current = true;
      try {
         const atualizado = await action.mutateAsync({
            id: processo.id,
            action: { type: "decidir", decisao, canal: "SISTEMA", motivo: values.motivo },
         });
         onSuccess?.(atualizado, decisao);
         onOpenChange(false);
      } catch {
         // A mensagem permanece no diálogo junto da observação ou do motivo preenchido.
      } finally {
         gravando.current = false;
      }
   };

   return (
      <Dialog
         open={!!processo}
         onOpenChange={open => {
            if (!ocupado) onOpenChange(open);
         }}
      >
         <DialogContent
            className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-[480px]"
            onOpenAutoFocus={event => {
               origemRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
               event.preventDefault();
               (aprovar ? tituloRef : voltarRef).current?.focus();
            }}
            onCloseAutoFocus={event => {
               event.preventDefault();
               const origem = origemRef.current;
               if (origem?.isConnected && !origem.matches(":disabled") && origem !== document.body && origem.getClientRects().length)
                  origem.focus();
               else focusFallback?.();
            }}
         >
            <form
               onSubmit={event => void form.handleSubmit(submit)(event)}
               className="flex flex-col gap-5"
               noValidate
               aria-busy={ocupado || undefined}
            >
               <DialogHeader>
                  <DialogTitle ref={tituloRef} tabIndex={-1}>
                     {aprovar ? "Aprovar matrícula fora de prazo" : "Negar matrícula fora de prazo"}
                  </DialogTitle>
                  <DialogDescription>
                     {processo ? (
                        <>
                           <strong className="text-foreground">{nomeExibicao(processo.aluno.nome)}</strong>{" "}
                           <span className="font-mono text-xs">· RA {processo.aluno.ra}</span>
                           <br />
                           {textoAcademico(processo.curso)} · {textoAcademico(processo.serie)}
                        </>
                     ) : null}
                  </DialogDescription>
               </DialogHeader>
               <div className="grid gap-2">
                  <Label htmlFor={motivoId}>{aprovar ? "Observação (opcional)" : "Motivo da negativa"}</Label>
                  <Textarea
                     id={motivoId}
                     rows={3}
                     readOnly={ocupado}
                     aria-required={!aprovar}
                     aria-invalid={!!errors.motivo || undefined}
                     aria-describedby={`${motivoId}-aviso${errors.motivo ? ` ${motivoId}-erro` : ""}`}
                     {...form.register("motivo")}
                  />
                  {errors.motivo ? (
                     <p id={`${motivoId}-erro`} role="alert" className="text-sm text-destructive">
                        {errors.motivo.message}
                     </p>
                  ) : null}
                  <p id={`${motivoId}-aviso`} className="text-sm text-muted-foreground">
                     {aprovar
                        ? `Na simulação, ${processo?.responsavel.nome} recebe a aprovação para efetivar, e o aluno é avisado.`
                        : "Informe pelo menos 10 caracteres. Na simulação, o aluno e o responsável recebem esse motivo, e o processo é encerrado."}
                  </p>
               </div>
               {action.isError ? (
                  <p role="alert" className="flex items-start gap-2 text-sm text-destructive">
                     <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
                     {action.error instanceof Error ? action.error.message : "Não foi possível registrar a decisão. Tente novamente."}
                  </p>
               ) : null}
               <DialogFooter>
                  <Button
                     ref={voltarRef}
                     type="button"
                     variant="outline"
                     className="h-11 sm:h-9"
                     onClick={() => onOpenChange(false)}
                     disabled={ocupado}
                  >
                     Voltar
                  </Button>
                  <Button type="submit" variant={aprovar ? "default" : "destructive"} className="h-11 sm:h-9" disabled={ocupado}>
                     {aprovar ? <ShieldCheck data-icon="inline-start" /> : <ShieldX data-icon="inline-start" />}
                     {ocupado ? "Registrando…" : aprovar ? "Aprovar" : "Negar pedido"}
                  </Button>
               </DialogFooter>
            </form>
         </DialogContent>
      </Dialog>
   );
}
