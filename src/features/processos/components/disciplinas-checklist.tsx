import {
   AlertDialog,
   AlertDialogCancel,
   AlertDialogContent,
   AlertDialogDescription,
   AlertDialogFooter,
   AlertDialogHeader,
   AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { useProcessoAction } from "@/features/processos/api/processo.mutations";
import { nomeExibicao, textoAcademico } from "@/features/processos/components/apresentacao-processo";
import type { Processo } from "@/features/processos/types/processo.schema";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCan } from "@/stores/perfil.store";
import { AlertTriangle, Check, Circle, Unlock } from "lucide-react";
import { useRef, useState } from "react";

export function DisciplinasChecklist({ processo, onConcluido }: { processo: Processo; onConcluido?: () => void }) {
   const podeIntegrar = useCan("ava.integrar");
   const action = useProcessoAction();
   const [confirmar, setConfirmar] = useState(false);
   const confirmarRef = useRef<HTMLButtonElement>(null);
   const progressoRef = useRef<HTMLParagraphElement>(null);
   const gravando = useRef(false);
   const mudanca = action.isPending ? action.variables?.action : null;

   const editavel = podeIntegrar && processo.status === "AGUARDANDO_AVA";
   const total = processo.disciplinas.length;
   const feitas = processo.disciplinas.filter(d => d.integrada).length;
   const todas = feitas === total;
   const rotuloProgresso = `${feitas} de ${total} disciplinas integradas`;

   const toggle = (codigo: string, integrada: boolean) => {
      if (!editavel || gravando.current) return;
      gravando.current = true;
      action.mutate(
         { id: processo.id, action: { type: "disciplina", codigo, integrada } },
         {
            onSettled: () => {
               gravando.current = false;
            },
         },
      );
   };

   const concluir = () => {
      if (!editavel || !todas || gravando.current) return;
      gravando.current = true;
      action.mutate(
         { id: processo.id, action: { type: "concluir-ava" } },
         {
            onSettled: () => {
               gravando.current = false;
            },
            onSuccess: () => {
               setConfirmar(false);
               onConcluido?.();
            },
         },
      );
   };

   const mensagemErro = action.isError ? (
      <p role="alert" className="flex items-start gap-2 text-sm text-destructive">
         <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" /> Não foi possível salvar. Tente novamente.
      </p>
   ) : null;

   return (
      <div className="flex flex-col gap-3">
         <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-3">
               <p ref={progressoRef} tabIndex={-1} role="status" className="text-sm font-medium text-foreground tabular-nums">
                  {rotuloProgresso}
               </p>
               <span aria-hidden className={cn("text-lg font-semibold tabular-nums", todas ? "text-success" : "text-foreground")}>
                  {total ? Math.round((feitas / total) * 100) : 0}%
               </span>
            </div>
            {/* Laranja enquanto integra (etapa AVA); verde quando todas estão no AVA. */}
            <Progress
               value={total ? (feitas / total) * 100 : 0}
               aria-label="Disciplinas integradas no AVA"
               aria-valuetext={rotuloProgresso}
               className="h-2"
               indicatorClassName={cn(
                  "duration-200 motion-reduce:transition-none",
                  todas ? "bg-[var(--etapa-concluido)]" : "bg-[var(--etapa-ava)]",
               )}
            />
         </div>
         {total > 0 ? (
            <ul className="divide-y divide-border">
               {processo.disciplinas.map(d => {
                  const alterando = mudanca?.type === "disciplina" && mudanca.codigo === d.codigo;
                  const detalhes = (
                     <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="text-sm font-medium [overflow-wrap:anywhere]">{textoAcademico(d.nome)}</span>
                        <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm text-muted-foreground">
                           <span className="tabular">{d.codigo}</span>
                           {alterando ? (
                              <span>Salvando…</span>
                           ) : d.integradaEm ? (
                              <time dateTime={d.integradaEm}>{formatDateTime(d.integradaEm)}</time>
                           ) : null}
                           {!editavel ? <span>{d.integrada ? "Integrada" : "Pendente"}</span> : null}
                        </span>
                     </span>
                  );
                  return (
                     <li key={d.codigo} className="min-w-0">
                        {editavel ? (
                           <label
                              aria-busy={alterando || undefined}
                              className={cn(
                                 "flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 py-2 transition-colors",
                                 d.integrada ? "bg-success-soft hover:bg-success-soft/80" : "hover:bg-surface",
                              )}
                           >
                              <Checkbox
                                 checked={d.integrada}
                                 aria-disabled={action.isPending || undefined}
                                 onCheckedChange={v => toggle(d.codigo, v === true)}
                                 className="size-6 data-[state=checked]:border-success data-[state=checked]:bg-success"
                              />
                              {detalhes}
                           </label>
                        ) : (
                           <div className="flex items-center gap-3 px-1 py-2">
                              {d.integrada ? (
                                 <Check aria-hidden className="size-4 shrink-0 text-success" />
                              ) : (
                                 <Circle aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                              )}
                              {detalhes}
                           </div>
                        )}
                     </li>
                  );
               })}
            </ul>
         ) : (
            <p className="text-sm text-muted-foreground">Nenhuma disciplina cadastrada neste processo.</p>
         )}

         {editavel ? (
            <div
               className={cn(
                  "relative flex flex-wrap items-center justify-between gap-2 overflow-hidden rounded-lg px-3 py-2.5 transition-colors",
                  todas ? "bg-success-soft" : "bg-surface",
               )}
            >
               <span aria-hidden className={cn("absolute inset-y-0 left-0 w-[3px]", todas ? "bg-success" : "bg-accent")} />
               <p className={cn("min-w-0 flex-1 basis-44 text-sm", todas ? "font-medium text-success" : "text-muted-foreground")}>
                  {todas ? "Confirme o aceite para registrar a liberação de acesso." : "Marque todas as disciplinas para liberar o aceite."}
               </p>
               <Button
                  ref={confirmarRef}
                  size="sm"
                  onClick={() => setConfirmar(true)}
                  disabled={!todas || action.isPending}
                  className="h-11 sm:h-9"
               >
                  <Unlock data-icon="inline-start" /> Dar aceite e liberar acesso
               </Button>
            </div>
         ) : null}
         {!confirmar ? mensagemErro : null}

         <AlertDialog
            open={confirmar}
            onOpenChange={value => {
               if (!action.isPending) setConfirmar(value);
            }}
         >
            <AlertDialogContent
               className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
               onCloseAutoFocus={event => {
                  event.preventDefault();
                  if (confirmarRef.current) confirmarRef.current.focus();
                  else if (!onConcluido) progressoRef.current?.focus();
               }}
            >
               <AlertDialogHeader>
                  <AlertDialogTitle>Liberar acesso de {nomeExibicao(processo.aluno.nome)}?</AlertDialogTitle>
                  <AlertDialogDescription className="[overflow-wrap:anywhere]">
                     O aceite conclui o processo. A simulação registra o e-mail para {processo.aluno.email} e o push no App do Aluno.
                  </AlertDialogDescription>
               </AlertDialogHeader>
               {mensagemErro}
               <AlertDialogFooter>
                  <AlertDialogCancel disabled={action.isPending} className="h-11 sm:h-9">
                     Voltar
                  </AlertDialogCancel>
                  <Button onClick={concluir} disabled={action.isPending} className="h-11 sm:h-9">
                     <Unlock data-icon="inline-start" /> {action.isPending ? "Liberando…" : "Liberar acesso"}
                  </Button>
               </AlertDialogFooter>
            </AlertDialogContent>
         </AlertDialog>
      </div>
   );
}
