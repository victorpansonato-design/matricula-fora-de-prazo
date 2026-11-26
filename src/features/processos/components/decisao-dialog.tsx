import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldLabel } from "@/components/ui/field-label";
import { Textarea } from "@/components/ui/textarea";
import { useProcessoAction } from "@/features/processos/api/processo.mutations";
import { DecisaoSchema, type Decisao, type Processo } from "@/features/processos/types/processo.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ShieldCheck, ShieldX } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId } from "react";
import { useForm } from "react-hook-form";

interface Props {
   processo: Processo | null;
   decisao: "APROVADO" | "NEGADO";
   onOpenChange: (open: boolean) => void;
}

/** Decisão da coordenação pelo sistema (o mesmo efeito do botão do e-mail). */
export function DecisaoDialog({ processo, decisao, onOpenChange }: Props) {
   const action = useProcessoAction();
   const motivoId = useId();
   const form = useForm<Decisao>({ resolver: zodResolver(DecisaoSchema), defaultValues: { decisao, motivo: "" } });
   const erroMotivo = form.formState.errors.motivo;

   useEffect(() => {
      form.reset({ decisao, motivo: "" });
   }, [decisao, processo?.id, form]);

   const aprovar = decisao === "APROVADO";
   const submit = form.handleSubmit(values => {
      if (!processo) return;
      action.mutate(
         { id: processo.id, action: { type: "decidir", decisao: values.decisao, canal: "SISTEMA", motivo: values.motivo } },
         { onSuccess: () => onOpenChange(false) },
      );
   });

   return (
      <Dialog open={!!processo} onOpenChange={onOpenChange}>
         <DialogContent className="sm:max-w-[480px]">
            <form onSubmit={submit} className="grid gap-5">
               <DialogHeader>
                  <span
                     className={
                        aprovar
                           ? "mb-1 grid size-10 place-items-center rounded-full bg-success-soft text-success"
                           : "mb-1 grid size-10 place-items-center rounded-full bg-destructive-soft text-destructive"
                     }
                  >
                     {aprovar ? <ShieldCheck className="size-5" /> : <ShieldX className="size-5" />}
                  </span>
                  <DialogTitle>{aprovar ? "Aprovar matrícula fora de prazo" : "Negar matrícula fora de prazo"}</DialogTitle>
                  <DialogDescription>
                     <strong className="text-foreground">{processo?.aluno.nome}</strong> · RA {processo?.aluno.ra}
                     <br />
                     {processo?.curso} · {processo?.serie}
                  </DialogDescription>
               </DialogHeader>

               <div className="grid gap-2">
                  <FieldLabel htmlFor={motivoId} required={!aprovar}>
                     {aprovar ? "Observação (opcional)" : "Motivo da negativa"}
                  </FieldLabel>
                  <Textarea
                     id={motivoId}
                     aria-required={!aprovar}
                     aria-invalid={erroMotivo ? true : undefined}
                     aria-describedby={erroMotivo ? `${motivoId}-erro ${motivoId}-aviso` : `${motivoId}-aviso`}
                     rows={4}
                     placeholder={
                        aprovar
                           ? "Ex.: acompanhar as atividades da semana 3 com o tutor."
                           : "Ex.: mais de 40% do bimestre já ministrado. Orientar ingresso na próxima entrada."
                     }
                     {...form.register("motivo")}
                  />
                  <AnimatePresence initial={false}>
                     {erroMotivo ? (
                        <motion.p
                           id={`${motivoId}-erro`}
                           role="alert"
                           initial={{ opacity: 0, height: 0 }}
                           animate={{ opacity: 1, height: "auto" }}
                           exit={{ opacity: 0, height: 0 }}
                           className="text-xs text-destructive"
                        >
                           {erroMotivo.message}
                        </motion.p>
                     ) : null}
                  </AnimatePresence>
                  <p id={`${motivoId}-aviso`} className="text-xs text-muted-foreground">
                     {aprovar
                        ? `${processo?.responsavel.nome} recebe o aviso para efetivar e o aluno é informado por e-mail e push.`
                        : "O aluno e o responsável recebem este texto por e-mail. O processo é encerrado."}
                  </p>
               </div>

               <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={action.isPending}>
                     Voltar
                  </Button>
                  <Button
                     type="submit"
                     variant={aprovar ? "default" : "destructive"}
                     disabled={action.isPending}
                     className={aprovar ? undefined : "dark:text-primary-foreground"}
                  >
                     {action.isPending ? (
                        <Loader2 className="size-4 animate-spin" />
                     ) : aprovar ? (
                        <ShieldCheck className="size-4" />
                     ) : (
                        <ShieldX className="size-4" />
                     )}
                     {aprovar ? "Aprovar" : "Negar pedido"}
                  </Button>
               </DialogFooter>
            </form>
         </DialogContent>
      </Dialog>
   );
}
