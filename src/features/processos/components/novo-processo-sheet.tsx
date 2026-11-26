import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { FieldLabel } from "@/components/ui/field-label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { entradaVigente, getFaseEntrada, MODALIDADE_LABEL, useEntradas, type Modalidade } from "@/features/prazos";
import { useAbrirProcesso } from "@/features/processos/api/processo.mutations";
import { useProcessoSheet } from "@/features/processos/hooks/use-processo-sheet";
import { cursoInfo, cursosPorModalidade, EQUIPE, seriesDoCurso, TIPO_META, TIPOS_ORDEM, UNIDADES } from "@/features/processos/lib/catalogo";
import { NovoProcessoSchema, type Pessoa } from "@/features/processos/types/processo.schema";
import { z } from "zod";
import { formatDate } from "@/lib/format";
import { handleApiError } from "@/services/api";
import { usePersona } from "@/stores/perfil.store";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, CalendarClock, Loader2, Send } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState, type ReactElement, type ReactNode } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

const FormSchema = NovoProcessoSchema.extend({ responsavel: z.string().min(1) });
type FormValues = z.infer<typeof FormSchema>;

const TODA_EQUIPE: Pessoa[] = [...EQUIPE.CAPTACAO, ...EQUIPE.ANALISES_RETORNO, ...EQUIPE.ANALISES_TRANSFERENCIA, ...EQUIPE.SECRETARIA];

function Field({
   id,
   label,
   error,
   children,
   required = true,
}: {
   id: string;
   label: string;
   error?: string;
   children: ReactNode;
   required?: boolean;
}) {
   return (
      <div className="grid min-w-0 gap-1.5" data-invalid={error ? true : undefined}>
         <FieldLabel htmlFor={id} required={required}>
            {label}
         </FieldLabel>
         {children}
         <AnimatePresence initial={false}>
            {error ? (
               <motion.p
                  id={`${id}-erro`}
                  role="alert"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="text-xs text-destructive"
               >
                  {error}
               </motion.p>
            ) : null}
         </AnimatePresence>
      </div>
   );
}

/** Abertura manual (aluno atendido presencialmente na Secretaria ou pelo setor). */
export function NovoProcessoSheet({ trigger }: { trigger: ReactElement }) {
   const [open, setOpen] = useState(false);
   const persona = usePersona();
   const { data: entradas, isPending: carregandoEntradas, isError: erroEntradas, refetch } = useEntradas();
   const abrir = useAbrirProcesso({ erroInline: true });
   const sheet = useProcessoSheet();
   const formId = useId();

   const padraoTipo =
      persona.perfil === "CAPTACAO" ? "MATRICULA_CALOURO" : persona.perfil === "ANALISES" ? "RETORNO_AO_CURSO" : "REMATRICULA";
   const form = useForm<FormValues>({
      resolver: zodResolver(FormSchema),
      defaultValues: {
         ra: "",
         nome: "",
         email: "",
         celular: "",
         modalidade: "EAD",
         curso: "",
         serie: "",
         unidade: "",
         tipo: padraoTipo,
         origem: "SECRETARIA",
         responsavel: TODA_EQUIPE.find(p => p.nome === persona.nome)?.nome ?? EQUIPE.SECRETARIA[0]!.nome,
      },
   });
   const { errors } = form.formState;
   const fieldId = (name: keyof FormValues) => `${formId}-${name}`;
   const fieldProps = (name: keyof FormValues, required = true) => ({
      id: fieldId(name),
      "aria-required": required,
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": errors[name] ? `${fieldId(name)}-erro` : undefined,
   });
   const modalidade: Modalidade = useWatch({ control: form.control, name: "modalidade" });
   const curso = useWatch({ control: form.control, name: "curso" });
   const ra = useWatch({ control: form.control, name: "ra" });

   const entrada = entradas ? entradaVigente(entradas, modalidade) : undefined;
   const fase = entrada ? getFaseEntrada(entrada) : null;
   const cursos = cursosPorModalidade(modalidade);
   const series = seriesDoCurso(cursoInfo(curso));

   const submit = form.handleSubmit(values => {
      if (!entrada || abrir.isPending) return;
      if (!series.includes(values.serie)) {
         form.setError("serie", { message: "Selecione uma série válida para este curso." }, { shouldFocus: true });
         return;
      }
      const { responsavel: nomeResponsavel, ...dados } = values;
      const responsavel = TODA_EQUIPE.find(p => p.nome === nomeResponsavel) ?? EQUIPE.SECRETARIA[0]!;
      abrir.mutate(
         { ...dados, nome: dados.nome.toUpperCase(), email: dados.email || `${dados.ra}@escolas.anchieta.br`, responsavel, entrada },
         {
            onSuccess: processo => {
               setOpen(false);
               form.reset();
               sheet.open(processo.id);
            },
            onError: error => form.setError("root", { message: handleApiError({ error, showToast: false }) }),
         },
      );
   });

   return (
      <Sheet
         open={open}
         onOpenChange={next => {
            if (!abrir.isPending) setOpen(next);
         }}
      >
         <SheetTrigger asChild>{trigger}</SheetTrigger>
         <SheetContent className="w-full gap-0 overflow-y-auto p-0 sm:max-w-[560px]">
            <form noValidate onSubmit={submit} className="flex min-h-full flex-col">
               <SheetHeader className="border-b border-border px-4 py-5 pr-10 sm:px-6 sm:pr-10">
                  <SheetTitle className="font-display text-lg font-medium">Abrir processo fora de prazo</SheetTitle>
                  <SheetDescription>
                     Abertura manual para atendimentos fora dos sistemas de origem. O envio da declaração é simulado.
                  </SheetDescription>
               </SheetHeader>

               <div className="grid flex-1 gap-5 px-4 py-5 sm:px-6">
                  <AnimatePresence mode="wait" initial={false}>
                     {entrada ? (
                        <motion.div
                           key={entrada.id}
                           initial={{ opacity: 0, y: 4 }}
                           animate={{ opacity: 1, y: 0 }}
                           exit={{ opacity: 0, y: -4 }}
                        >
                           <Callout
                              tone={fase === "FORA_DE_PRAZO" ? "warning" : "info"}
                              icon={fase === "FORA_DE_PRAZO" ? CalendarClock : AlertTriangle}
                              title={`Entrada ${entrada.codigo} · ${entrada.nome}`}
                           >
                              {fase === "FORA_DE_PRAZO"
                                 ? `Fora de prazo aberto até ${formatDate(entrada.fimForaDePrazo)}.`
                                 : `Ainda no prazo regular (até ${formatDate(entrada.fimMatriculaRegular)}). Use o processo só se o aluno não puder concluir pelo fluxo normal.`}
                           </Callout>
                        </motion.div>
                     ) : carregandoEntradas ? (
                        <p role="status" className="text-sm text-muted-foreground">
                           Carregando calendário de entradas…
                        </p>
                     ) : erroEntradas ? (
                        <div className="grid justify-items-start gap-2">
                           <Callout tone="danger" title="Não foi possível carregar as entradas" />
                           <Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>
                              Tentar novamente
                           </Button>
                        </div>
                     ) : (
                        <Callout tone="warning" title="Sem entrada disponível para esta modalidade">
                           Confira a modalidade e o calendário de entradas antes de continuar.
                        </Callout>
                     )}
                  </AnimatePresence>

                  <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
                     <Field id={fieldId("ra")} label="RA" error={errors.ra?.message}>
                        <Input
                           {...fieldProps("ra")}
                           inputMode="numeric"
                           maxLength={7}
                           placeholder="2607454"
                           className="font-mono"
                           {...form.register("ra")}
                        />
                     </Field>
                     <Field id={fieldId("nome")} label="Nome completo" error={errors.nome?.message}>
                        <Input {...fieldProps("nome")} className="uppercase" {...form.register("nome")} />
                     </Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                     <Field id={fieldId("email")} label="E-mail (opcional)" error={errors.email?.message} required={false}>
                        <Input
                           {...fieldProps("email", false)}
                           type="email"
                           placeholder={ra?.length === 7 ? `${ra}@escolas.anchieta.br` : "RA@escolas.anchieta.br"}
                           {...form.register("email")}
                        />
                     </Field>
                     <Field id={fieldId("celular")} label="Celular" error={errors.celular?.message}>
                        <Input {...fieldProps("celular")} type="tel" placeholder="(11) 90000-0000" {...form.register("celular")} />
                     </Field>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                     <Field id={fieldId("tipo")} label="Tipo" error={errors.tipo?.message}>
                        <Controller
                           control={form.control}
                           name="tipo"
                           render={({ field }) => (
                              <Select value={field.value} onValueChange={field.onChange}>
                                 <SelectTrigger {...fieldProps("tipo")} ref={field.ref} className="min-h-10 w-full min-w-0">
                                    <SelectValue />
                                 </SelectTrigger>
                                 <SelectContent>
                                    <SelectGroup>
                                       {TIPOS_ORDEM.map(t => (
                                          <SelectItem key={t} value={t}>
                                             {TIPO_META[t].label}
                                          </SelectItem>
                                       ))}
                                    </SelectGroup>
                                 </SelectContent>
                              </Select>
                           )}
                        />
                     </Field>
                     <Field id={fieldId("modalidade")} label="Modalidade" error={errors.modalidade?.message}>
                        <Controller
                           control={form.control}
                           name="modalidade"
                           render={({ field }) => (
                              <Select
                                 value={field.value}
                                 onValueChange={v => {
                                    field.onChange(v);
                                    form.setValue("curso", "");
                                    form.setValue("unidade", "");
                                    form.setValue("serie", "");
                                 }}
                              >
                                 <SelectTrigger {...fieldProps("modalidade")} ref={field.ref} className="min-h-10 w-full min-w-0">
                                    <SelectValue />
                                 </SelectTrigger>
                                 <SelectContent>
                                    <SelectGroup>
                                       {(["PRESENCIAL", "HIBRIDO", "EAD"] as const).map(m => (
                                          <SelectItem key={m} value={m}>
                                             {MODALIDADE_LABEL[m]}
                                          </SelectItem>
                                       ))}
                                    </SelectGroup>
                                 </SelectContent>
                              </Select>
                           )}
                        />
                     </Field>
                  </div>

                  <Field id={fieldId("curso")} label="Curso" error={errors.curso?.message}>
                     <Controller
                        control={form.control}
                        name="curso"
                        render={({ field }) => (
                           <Select
                              value={field.value}
                              onValueChange={value => {
                                 field.onChange(value);
                                 form.setValue("serie", "");
                              }}
                           >
                              <SelectTrigger {...fieldProps("curso")} ref={field.ref} className="min-h-10 w-full min-w-0">
                                 <SelectValue placeholder="Selecione o curso" />
                              </SelectTrigger>
                              <SelectContent>
                                 <SelectGroup>
                                    {cursos.map(c => (
                                       <SelectItem key={c.nome} value={c.nome}>
                                          {c.nome}
                                       </SelectItem>
                                    ))}
                                 </SelectGroup>
                              </SelectContent>
                           </Select>
                        )}
                     />
                  </Field>

                  <div className="grid gap-4 sm:grid-cols-2">
                     <Field id={fieldId("serie")} label="Série" error={errors.serie?.message}>
                        <Controller
                           control={form.control}
                           name="serie"
                           render={({ field }) => (
                              <Select value={field.value} onValueChange={field.onChange} disabled={!curso}>
                                 <SelectTrigger {...fieldProps("serie")} ref={field.ref} className="min-h-10 w-full min-w-0">
                                    <SelectValue placeholder={curso ? "Selecione a série" : "Selecione o curso primeiro"} />
                                 </SelectTrigger>
                                 <SelectContent>
                                    <SelectGroup>
                                       {series.map(s => (
                                          <SelectItem key={s} value={s}>
                                             {s}
                                          </SelectItem>
                                       ))}
                                    </SelectGroup>
                                 </SelectContent>
                              </Select>
                           )}
                        />
                     </Field>
                     <Field id={fieldId("unidade")} label="Unidade / polo" error={errors.unidade?.message}>
                        <Controller
                           control={form.control}
                           name="unidade"
                           render={({ field }) => (
                              <Select value={field.value} onValueChange={field.onChange}>
                                 <SelectTrigger {...fieldProps("unidade")} ref={field.ref} className="min-h-10 w-full min-w-0">
                                    <SelectValue placeholder="Selecione" />
                                 </SelectTrigger>
                                 <SelectContent>
                                    <SelectGroup>
                                       {UNIDADES[modalidade].map(u => (
                                          <SelectItem key={u} value={u}>
                                             {u}
                                          </SelectItem>
                                       ))}
                                    </SelectGroup>
                                 </SelectContent>
                              </Select>
                           )}
                        />
                     </Field>
                  </div>

                  <Field id={fieldId("responsavel")} label="Responsável pelo processo" error={errors.responsavel?.message}>
                     <Controller
                        control={form.control}
                        name="responsavel"
                        render={({ field }) => (
                           <Select
                              value={field.value}
                              onValueChange={field.onChange}
                              disabled={persona.perfil !== "ADMIN" && persona.perfil !== "SECRETARIA"}
                           >
                              <SelectTrigger {...fieldProps("responsavel")} ref={field.ref} className="min-h-10 w-full min-w-0">
                                 <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                 <SelectGroup>
                                    {TODA_EQUIPE.map(p => (
                                       <SelectItem key={p.nome} value={p.nome}>
                                          {p.nome} · {p.setor}
                                       </SelectItem>
                                    ))}
                                 </SelectGroup>
                              </SelectContent>
                           </Select>
                        )}
                     />
                     <p className="text-xs text-muted-foreground">
                        Fixo até o fim do processo: é quem recebe a aprovação e efetiva (comissão).
                     </p>
                  </Field>
               </div>

               {errors.root?.message ? (
                  <Callout tone="danger" title="Não foi possível abrir o processo" className="mx-4 mb-4 sm:mx-6">
                     {errors.root.message} Confira os dados e tente novamente.
                  </Callout>
               ) : null}
               <SheetFooter className="flex-col-reverse gap-2 border-t border-border px-4 py-4 min-[390px]:flex-row min-[390px]:justify-end sm:px-6">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={abrir.isPending}>
                     Cancelar
                  </Button>
                  <Button type="submit" disabled={abrir.isPending || !entrada} className="gap-2 [&_svg]:size-4">
                     {abrir.isPending ? <Loader2 data-icon="inline-start" className="animate-spin" /> : <Send data-icon="inline-start" />}
                     {abrir.isPending ? "Abrindo processo…" : "Abrir e registrar declaração"}
                  </Button>
               </SheetFooter>
            </form>
         </SheetContent>
      </Sheet>
   );
}
