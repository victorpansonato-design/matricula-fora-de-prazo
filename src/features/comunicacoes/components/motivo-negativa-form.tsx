import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import { useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { Textarea } from "@/components/ui/textarea";
import { MOTIVO_MIN, MotivoNegativaSchema, type MotivoNegativa } from "@/features/comunicacoes/types/motivo-negativa.schema";
import { cn } from "@/lib/utils";

interface MotivoNegativaFormProps {
   onConfirm: (motivo: string) => void | Promise<void>;
   pendente?: boolean;
   onCancel: () => void;
   className?: string;
}

/** Motivo da negativa (mín. 10 caracteres). O aluno recebe este texto. */
export function MotivoNegativaForm({ onConfirm, onCancel, pendente = false, className }: MotivoNegativaFormProps) {
   const fieldId = useId();
   const {
      register,
      handleSubmit,
      control,
      formState: { errors, isSubmitted },
   } = useForm<MotivoNegativa>({
      resolver: zodResolver(MotivoNegativaSchema),
      defaultValues: { motivo: "" },
      mode: "onChange",
   });
   const motivo = useWatch({ control, name: "motivo" }) ?? "";
   const tamanho = motivo.trim().length;
   const valido = tamanho >= MOTIVO_MIN;

   return (
      <form
         noValidate
         onSubmit={handleSubmit(values => onConfirm(values.motivo.trim()))}
         className={cn("flex flex-col gap-2 text-left", className)}
      >
         <FieldLabel htmlFor={fieldId} required>
            Motivo da negativa
         </FieldLabel>
         <Textarea
            id={fieldId}
            aria-describedby={`${fieldId}-ajuda`}
            disabled={pendente}
            autoFocus
            rows={3}
            placeholder="Explique ao aluno por que a matrícula não pode ser aprovada agora."
            aria-invalid={isSubmitted && !!errors.motivo}
            className="min-h-20 resize-none bg-background text-sm"
            {...register("motivo")}
         />
         <div className="flex items-center justify-between gap-3 text-[11.5px]">
            <span id={`${fieldId}-ajuda`} className={cn("text-muted-foreground", isSubmitted && errors.motivo && "text-destructive")}>
               {isSubmitted && errors.motivo
                  ? errors.motivo.message
                  : `Use pelo menos ${MOTIVO_MIN} caracteres. O aluno recebe este texto por e-mail e no app.`}
            </span>
            <span className={cn("tabular-nums", valido ? "text-success" : "text-muted-foreground")}>
               {tamanho}/{MOTIVO_MIN}
            </span>
         </div>
         <div className="mt-1 flex items-center gap-2">
            <Button type="submit" className="min-h-11" disabled={pendente || !valido}>
               Confirmar negativa
            </Button>
            <Button type="button" variant="ghost" className="min-h-11" disabled={pendente} onClick={onCancel}>
               Cancelar
            </Button>
         </div>
      </form>
   );
}
