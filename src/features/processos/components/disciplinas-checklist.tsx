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
import type { Processo } from "@/features/processos/types/processo.schema";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCan } from "@/stores/perfil.store";
import { Loader2, Mail, Smartphone, Unlock } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

export function DisciplinasChecklist({ processo, onConcluido }: { processo: Processo; onConcluido?: () => void }) {
   const podeIntegrar = useCan("ava.integrar");
   const action = useProcessoAction();
   const [confirmar, setConfirmar] = useState(false);
   const mudanca = action.isPending ? action.variables?.action : null;

   const emAva = processo.status === "AGUARDANDO_AVA";
   const editavel = podeIntegrar && emAva;
   const total = processo.disciplinas.length;
   const feitas = processo.disciplinas.filter(d => d.integrada).length;
   const todas = feitas === total;

   const toggle = (codigo: string, integrada: boolean) => {
      if (!editavel || action.isPending) return;
      action.mutate({ id: processo.id, action: { type: "disciplina", codigo, integrada } });
   };

   const concluir = () => {
      action.mutate(
         { id: processo.id, action: { type: "concluir-ava" } },
         {
            onSuccess: () => {
               setConfirmar(false);
               onConcluido?.();
            },
         },
      );
   };

   return (
      <div className="space-y-4">
         <div className="flex items-center gap-3">
            <Progress
               value={total ? (feitas / total) * 100 : 0}
               aria-label="Disciplinas integradas no AVA"
               className="h-1.5 flex-1"
               indicatorClassName={todas ? "bg-success" : undefined}
            />
            <span role="status" className="font-mono text-xs text-muted-foreground tabular">
               {feitas}/{total} no AVA
            </span>
         </div>

         <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border">
            {processo.disciplinas.map(d => (
               <li key={d.codigo}>
                  <label
                     aria-busy={mudanca?.type === "disciplina" && mudanca.codigo === d.codigo}
                     className={cn(
                        "flex items-center gap-3 px-3.5 py-2.5 transition-colors duration-200",
                        editavel ? "cursor-pointer hover:bg-surface" : "cursor-default",
                        d.integrada && "bg-success-soft/40",
                     )}
                  >
                     <Checkbox
                        checked={d.integrada}
                        disabled={!editavel}
                        aria-disabled={action.isPending || !editavel}
                        onCheckedChange={v => toggle(d.codigo, v === true)}
                     />
                     <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="font-mono text-[11px] text-muted-foreground tabular">{d.codigo}</span>
                        <span className="text-sm">{d.nome}</span>
                        {d.integradaEm ? (
                           <motion.span
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="font-mono text-[10.5px] text-muted-foreground tabular"
                           >
                              {formatDateTime(d.integradaEm)}
                           </motion.span>
                        ) : null}
                     </span>
                     {mudanca?.type === "disciplina" && mudanca.codigo === d.codigo ? (
                        <Loader2 aria-hidden className="size-4 shrink-0 animate-spin text-muted-foreground" />
                     ) : null}
                  </label>
               </li>
            ))}
         </ul>

         {editavel ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3">
               <p className="text-xs leading-relaxed text-muted-foreground">
                  {todas
                     ? "Tudo integrado. Ao dar o aceite o aluno recebe e-mail e push com o acesso."
                     : "Marque cada disciplina conforme incluir o aluno na sala do AVA."}
               </p>
               <Button
                  size="sm"
                  onClick={() => setConfirmar(true)}
                  disabled={!todas || action.isPending}
                  className={cn(todas && "bg-success hover:bg-success/90")}
               >
                  <Unlock className="size-4" />
                  Dar aceite e liberar acesso
               </Button>
            </div>
         ) : null}

         <AlertDialog open={confirmar} onOpenChange={setConfirmar}>
            <AlertDialogContent>
               <AlertDialogHeader>
                  <AlertDialogTitle>Liberar acesso de {processo.aluno.nome}?</AlertDialogTitle>
                  <AlertDialogDescription>
                     As {total} disciplinas ficam disponíveis no AVA e o aluno é avisado agora. Esta ação conclui o processo.
                  </AlertDialogDescription>
               </AlertDialogHeader>
               <div className="grid gap-2 rounded-lg border border-border bg-surface p-3 text-xs">
                  <p className="flex items-center gap-2">
                     <Mail className="size-3.5 text-muted-foreground" /> E-mail para{" "}
                     <span className="font-mono">{processo.aluno.email}</span>
                  </p>
                  <p className="flex items-center gap-2">
                     <Smartphone className="size-3.5 text-muted-foreground" /> Push no App do Aluno: “Acesso às disciplinas liberado”
                  </p>
               </div>
               <AlertDialogFooter>
                  <AlertDialogCancel disabled={action.isPending}>Voltar</AlertDialogCancel>
                  <Button onClick={concluir} disabled={action.isPending} className="bg-success hover:bg-success/90">
                     {action.isPending ? <Loader2 className="size-4 animate-spin" /> : <Unlock className="size-4" />}
                     Liberar acesso
                  </Button>
               </AlertDialogFooter>
            </AlertDialogContent>
         </AlertDialog>
      </div>
   );
}
