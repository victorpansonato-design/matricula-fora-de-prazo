import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldLabel } from "@/components/ui/field-label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useSaveEntrada } from "@/features/prazos/api/entrada.mutations";
import { ParcelasInput } from "@/features/prazos/components/parcelas-input";
import { nextDay, rotuloEntrada } from "@/features/prazos/lib/entrada.utils";
import {
   EntradaFormSchema,
   MODALIDADE_LABEL,
   ModalidadeSchema,
   type Entrada,
   type EntradaForm,
} from "@/features/prazos/types/entrada.schema";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { usePersona } from "@/stores/perfil.store";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarClock, Trash2, UserX } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ComponentProps, ComponentType, ReactNode } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

const ISO = /^\d{4}-\d{2}-\d{2}$/;

function valoresIniciais(entrada: Entrada | null): EntradaForm {
   if (!entrada) {
      return {
         codigo: "",
         nome: "",
         modalidades: ["EAD", "HIBRIDO"],
         periodicidade: "BIMESTRAL",
         inicioAulas: "",
         fimMatriculaRegular: "",
         fimRematriculaRegular: "",
         fimForaDePrazo: "",
         parcelasRemovidas: [],
      };
   }
   return {
      codigo: entrada.codigo,
      nome: entrada.nome,
      modalidades: entrada.modalidades,
      periodicidade: entrada.periodicidade,
      inicioAulas: entrada.inicioAulas,
      fimMatriculaRegular: entrada.fimMatriculaRegular,
      fimRematriculaRegular: entrada.fimRematriculaRegular,
      fimForaDePrazo: entrada.fimForaDePrazo,
      parcelasRemovidas: entrada.parcelasRemovidas,
   };
}

interface EntradaFormSheetProps {
   open: boolean;
   onOpenChange: (open: boolean) => void;
   /** `null` cadastra uma nova entrada. */
   entrada: Entrada | null;
}

/** Cadastro e edição de entrada (sheet lateral). */
export function EntradaFormSheet({ open, onOpenChange, entrada }: EntradaFormSheetProps) {
   return (
      <Sheet open={open} onOpenChange={onOpenChange}>
         <SheetContent side="right" className="w-full gap-0 p-0 sm:max-w-[560px]">
            <EntradaFormBody key={entrada?.id ?? "nova"} entrada={entrada} onDone={() => onOpenChange(false)} />
         </SheetContent>
      </Sheet>
   );
}

function EntradaFormBody({ entrada, onDone }: { entrada: Entrada | null; onDone: () => void }) {
   const persona = usePersona();
   const save = useSaveEntrada();
   const {
      control,
      register,
      handleSubmit,
      formState: { errors },
   } = useForm<EntradaForm>({ resolver: zodResolver(EntradaFormSchema), defaultValues: valoresIniciais(entrada) });

   const fimRematricula = useWatch({ control, name: "fimRematriculaRegular" });
   const fimForaDePrazo = useWatch({ control, name: "fimForaDePrazo" });
   const codigo = useWatch({ control, name: "codigo" });
   const modalidades = useWatch({ control, name: "modalidades" });
   const codigos = /^\d{4}\/\d{1,2}$/.test(codigo?.trim() ?? "") && modalidades?.length ? rotuloEntrada({ codigo, modalidades }) : null;
   const limpeza = ISO.test(fimRematricula ?? "") ? nextDay(fimRematricula) : null;
   const encerramento = ISO.test(fimForaDePrazo ?? "") ? nextDay(fimForaDePrazo) : null;

   const onSubmit = handleSubmit(values => {
      save.mutate(
         { input: { ...values, id: entrada?.id }, autor: persona.nome },
         {
            onSuccess: salva => {
               toast.success(entrada ? `Entrada ${salva.codigo} atualizada` : `Entrada ${salva.codigo} cadastrada`, {
                  description: `Limpeza em ${formatDate(salva.limpezaEm)} e encerramento de vínculo em ${formatDate(salva.encerramentoVinculoEm)}.`,
               });
               onDone();
            },
         },
      );
   });

   return (
      <form onSubmit={onSubmit} className="flex h-full min-h-0 flex-col" noValidate>
         <SheetHeader className="border-b border-border px-6 pt-6 pb-5">
            <SheetTitle className="font-display text-lg font-medium">
               {entrada ? `Editar entrada ${entrada.codigo}` : "Nova entrada"}
            </SheetTitle>
            <SheetDescription>
               As datas valem para os sistemas de origem, o portal do aluno, a limpeza automática e o encerramento de vínculo.
            </SheetDescription>
         </SheetHeader>

         <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
            <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
               <Field label="Código" htmlFor="codigo" required error={errors.codigo?.message}>
                  <Input
                     id="codigo"
                     placeholder="2027/2"
                     className="font-mono"
                     aria-describedby={errors.codigo ? "codigo-erro" : "codigo-oficial"}
                     aria-invalid={!!errors.codigo}
                     {...register("codigo")}
                  />
               </Field>
               <Field label="Nome" htmlFor="nome" required error={errors.nome?.message}>
                  <Input
                     id="nome"
                     aria-describedby={errors.nome && "nome-erro"}
                     placeholder="EAD e Híbrido · Julho/2027"
                     aria-invalid={!!errors.nome}
                     {...register("nome")}
                  />
               </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
               <Field label="Modalidades" required error={errors.modalidades?.message}>
                  <Controller
                     control={control}
                     name="modalidades"
                     render={({ field }) => (
                        <div className="flex h-10 flex-wrap items-center gap-4">
                           {ModalidadeSchema.options.map(m => {
                              const checked = field.value.includes(m);
                              return (
                                 <label key={m} className="flex cursor-pointer items-center gap-2 text-sm">
                                    <Checkbox
                                       checked={checked}
                                       onCheckedChange={v =>
                                          field.onChange(
                                             v
                                                ? ModalidadeSchema.options.filter(o => o === m || field.value.includes(o))
                                                : field.value.filter(o => o !== m),
                                          )
                                       }
                                    />
                                    {MODALIDADE_LABEL[m]}
                                 </label>
                              );
                           })}
                        </div>
                     )}
                  />
               </Field>
               <Field label="Periodicidade" required error={errors.periodicidade?.message}>
                  <Controller
                     control={control}
                     name="periodicidade"
                     render={({ field }) => (
                        <ToggleGroup
                           type="single"
                           value={field.value}
                           onValueChange={v => v && field.onChange(v)}
                           className="h-10"
                           aria-label="Periodicidade"
                        >
                           <ToggleGroupItem value="SEMESTRAL" className="h-8">
                              Semestral
                           </ToggleGroupItem>
                           <ToggleGroupItem value="BIMESTRAL" className="h-8">
                              Bimestral
                           </ToggleGroupItem>
                        </ToggleGroup>
                     )}
                  />
               </Field>
            </div>

            <p id="codigo-oficial" className="-mt-2 text-sm text-muted-foreground">
               {codigos ? (
                  <>
                     Códigos desta entrada: <strong className="font-semibold text-foreground tabular">{codigos}</strong>
                  </>
               ) : (
                  "Presencial usa 2027/1 e 2027/2. Híbrido vira 2027/21 a 2027/24 e EAD 2027/71 a 2027/74."
               )}
            </p>

            <Separator />

            <div className="space-y-4">
               <p className="text-xs font-semibold text-foreground">Datas</p>
               <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Início das aulas" htmlFor="inicioAulas" required error={errors.inicioAulas?.message}>
                     <DateInput id="inicioAulas" invalid={!!errors.inicioAulas} {...register("inicioAulas")} />
                  </Field>
                  <Field
                     label="Fim da matrícula regular"
                     htmlFor="fimMatriculaRegular"
                     required
                     hint="Calouros e análises"
                     error={errors.fimMatriculaRegular?.message}
                  >
                     <DateInput id="fimMatriculaRegular" invalid={!!errors.fimMatriculaRegular} {...register("fimMatriculaRegular")} />
                  </Field>
                  <Field
                     label="Fim da rematrícula regular"
                     htmlFor="fimRematriculaRegular"
                     required
                     hint="Veteranos"
                     error={errors.fimRematriculaRegular?.message}
                  >
                     <DateInput
                        id="fimRematriculaRegular"
                        invalid={!!errors.fimRematriculaRegular}
                        {...register("fimRematriculaRegular")}
                     />
                  </Field>
                  <Field
                     label="Fim do fora de prazo"
                     htmlFor="fimForaDePrazo"
                     required
                     hint="Último dia para pedir"
                     error={errors.fimForaDePrazo?.message}
                  >
                     <DateInput id="fimForaDePrazo" invalid={!!errors.fimForaDePrazo} {...register("fimForaDePrazo")} />
                  </Field>
               </div>

               <div className="divide-y divide-border rounded-lg border border-border bg-surface">
                  <Calculada
                     icon={Trash2}
                     titulo="Limpeza automática"
                     data={limpeza}
                     regra="D+1 da rematrícula"
                     vazio="preencha o fim da rematrícula"
                  />
                  <Calculada
                     icon={UserX}
                     titulo="Encerramento de vínculo"
                     data={encerramento}
                     regra="D+1 do fora de prazo"
                     vazio="preencha o fim do fora de prazo"
                  />
               </div>
            </div>

            <Separator />

            <Field label="Parcelas removidas na limpeza" htmlFor="parcelas" error={errors.parcelasRemovidas?.message}>
               <Controller
                  control={control}
                  name="parcelasRemovidas"
                  render={({ field }) => (
                     <ParcelasInput id="parcelas" value={field.value} onChange={field.onChange} invalid={!!errors.parcelasRemovidas} />
                  )}
               />
            </Field>
         </div>

         <SheetFooter className="flex-row justify-end gap-2 border-t border-border px-6 py-4">
            <Button type="button" variant="outline" onClick={onDone} disabled={save.isPending}>
               Cancelar
            </Button>
            <Button type="submit" disabled={save.isPending} className="min-h-11 min-w-32 gap-2">
               <CalendarClock className="size-4" aria-hidden />
               {save.isPending ? "Salvando…" : "Salvar entrada"}
            </Button>
         </SheetFooter>
      </form>
   );
}

function Field({
   label,
   htmlFor,
   required,
   hint,
   error,
   children,
}: {
   label: string;
   htmlFor?: string;
   required?: boolean;
   hint?: string;
   error?: string;
   children: ReactNode;
}) {
   return (
      <div className="min-w-0 space-y-1.5">
         <div className="flex items-baseline justify-between gap-2">
            <FieldLabel htmlFor={htmlFor} required={required}>
               {label}
            </FieldLabel>
            {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
         </div>
         {children}
         <AnimatePresence initial={false}>
            {error ? (
               <motion.p
                  id={htmlFor ? `${htmlFor}-erro` : undefined}
                  key="erro"
                  role="alert"
                  className="text-xs text-destructive"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
               >
                  {error === "Data inválida" ? "Informe a data" : error}
               </motion.p>
            ) : null}
         </AnimatePresence>
      </div>
   );
}

function DateInput({ invalid, className, ...props }: ComponentProps<typeof Input> & { invalid?: boolean }) {
   return (
      <Input
         type="date"
         aria-invalid={invalid}
         aria-describedby={invalid ? `${props.id}-erro` : undefined}
         className={cn("tabular", invalid && "border-destructive", className)}
         {...props}
      />
   );
}

function Calculada({
   icon: Icon,
   titulo,
   data,
   regra,
   vazio,
}: {
   icon: ComponentType<{ className?: string }>;
   titulo: string;
   data: string | null;
   regra: string;
   vazio: string;
}) {
   return (
      <div className="flex items-center gap-3 px-4 py-3 text-sm">
         <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
         <span className="text-muted-foreground">{titulo}:</span>
         <AnimatePresence mode="wait" initial={false}>
            <motion.span
               key={data ?? "vazio"}
               initial={{ opacity: 0, y: 3 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -3 }}
               transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
               className={cn(data ? "font-medium tabular text-foreground" : "text-muted-foreground italic")}
            >
               {data ? formatDate(data) : vazio}
            </motion.span>
         </AnimatePresence>
         <span className="ml-auto text-xs text-muted-foreground">{regra}</span>
      </div>
   );
}
