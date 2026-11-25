import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { FieldLabel } from "@/components/ui/field-label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { entradaVigente, getFaseEntrada, MODALIDADE_LABEL, useEntradas, type Modalidade } from "@/features/prazos";
import { useAbrirProcesso } from "@/features/processos/api/processo.mutations";
import { useProcessoSheet } from "@/features/processos/hooks/use-processo-sheet";
import { cursoInfo, cursosPorModalidade, EQUIPE, seriesDoCurso, TIPO_META, TIPOS_ORDEM, UNIDADES } from "@/features/processos/lib/catalogo";
import { NovoProcessoSchema, type Pessoa } from "@/features/processos/types/processo.schema";
import { z } from "zod";
import { formatDate } from "@/lib/format";
import { usePersona } from "@/stores/perfil.store";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, CalendarClock, Loader2, Send } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

const FormSchema = NovoProcessoSchema.extend({ responsavel: z.string().min(1) });
type FormValues = z.infer<typeof FormSchema>;

const TODA_EQUIPE: Pessoa[] = [...EQUIPE.CAPTACAO, ...EQUIPE.ANALISES_RETORNO, ...EQUIPE.ANALISES_TRANSFERENCIA, ...EQUIPE.SECRETARIA];

function Field({ label, error, children, required = true }: { label: string; error?: string; children: ReactNode; required?: boolean }) {
   return (
      <div className="grid gap-1.5">
         <FieldLabel required={required}>{label}</FieldLabel>
         {children}
         <AnimatePresence initial={false}>
            {error ? (
               <motion.p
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
export function NovoProcessoSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
   const persona = usePersona();
   const { data: entradas } = useEntradas();
   const abrir = useAbrirProcesso();
   const sheet = useProcessoSheet();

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
   const modalidade: Modalidade = useWatch({ control: form.control, name: "modalidade" });
   const curso = useWatch({ control: form.control, name: "curso" });
   const ra = useWatch({ control: form.control, name: "ra" });

   const entrada = entradas ? entradaVigente(entradas, modalidade) : undefined;
   const fase = entrada ? getFaseEntrada(entrada) : null;
   const cursos = cursosPorModalidade(modalidade);

   const submit = form.handleSubmit(values => {
      if (!entrada) return;
      const { responsavel: nomeResponsavel, ...dados } = values;
      const responsavel = TODA_EQUIPE.find(p => p.nome === nomeResponsavel) ?? EQUIPE.SECRETARIA[0]!;
      abrir.mutate(
         { ...dados, nome: dados.nome.toUpperCase(), email: dados.email || `${dados.ra}@escolas.anchieta.br`, responsavel, entrada },
         {
            onSuccess: processo => {
               onOpenChange(false);
               form.reset();
               sheet.open(processo.id);
            },
         },
      );
   });

   return (
      <Sheet open={open} onOpenChange={onOpenChange}>
         <SheetContent className="w-full gap-0 overflow-y-auto p-0 sm:max-w-[560px]">
            <form onSubmit={submit} className="flex min-h-full flex-col">
               <SheetHeader className="border-b border-border px-6 py-5">
                  <SheetTitle className="font-display text-lg font-medium">Abrir processo fora de prazo</SheetTitle>
                  <SheetDescription>
                     Para alunos atendidos fora dos sistemas de origem. A declaração é enviada assim que você salvar.
                  </SheetDescription>
               </SheetHeader>

               <div className="grid flex-1 gap-5 px-6 py-5">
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
                     ) : null}
                  </AnimatePresence>

                  <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
                     <Field label="RA" error={errors.ra?.message}>
                        <Input inputMode="numeric" maxLength={7} placeholder="2607454" className="font-mono" {...form.register("ra")} />
                     </Field>
                     <Field label="Nome completo" error={errors.nome?.message}>
                        <Input className="uppercase" {...form.register("nome")} />
                     </Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                     <Field label="E-mail" error={errors.email?.message}>
                        <Input
                           type="email"
                           placeholder={ra?.length === 7 ? `${ra}@escolas.anchieta.br` : "RA@escolas.anchieta.br"}
                           {...form.register("email")}
                        />
                     </Field>
                     <Field label="Celular" error={errors.celular?.message}>
                        <Input placeholder="(11) 90000-0000" {...form.register("celular")} />
                     </Field>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                     <Field label="Tipo" error={errors.tipo?.message}>
                        <Controller
                           control={form.control}
                           name="tipo"
                           render={({ field }) => (
                              <Select value={field.value} onValueChange={field.onChange}>
                                 <SelectTrigger className="h-10 w-full">
                                    <SelectValue />
                                 </SelectTrigger>
                                 <SelectContent>
                                    {TIPOS_ORDEM.map(t => (
                                       <SelectItem key={t} value={t}>
                                          {TIPO_META[t].label}
                                       </SelectItem>
                                    ))}
                                 </SelectContent>
                              </Select>
                           )}
                        />
                     </Field>
                     <Field label="Modalidade">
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
                                 <SelectTrigger className="h-10 w-full">
                                    <SelectValue />
                                 </SelectTrigger>
                                 <SelectContent>
                                    {(["PRESENCIAL", "HIBRIDO", "EAD"] as const).map(m => (
                                       <SelectItem key={m} value={m}>
                                          {MODALIDADE_LABEL[m]}
                                       </SelectItem>
                                    ))}
                                 </SelectContent>
                              </Select>
                           )}
                        />
                     </Field>
                  </div>

                  <Field label="Curso" error={errors.curso?.message}>
                     <Controller
                        control={form.control}
                        name="curso"
                        render={({ field }) => (
                           <Select value={field.value} onValueChange={field.onChange}>
                              <SelectTrigger className="h-10 w-full">
                                 <SelectValue placeholder="Selecione o curso" />
                              </SelectTrigger>
                              <SelectContent>
                                 {cursos.map(c => (
                                    <SelectItem key={c.nome} value={c.nome}>
                                       {c.nome}
                                    </SelectItem>
                                 ))}
                              </SelectContent>
                           </Select>
                        )}
                     />
                  </Field>

                  <div className="grid gap-4 sm:grid-cols-2">
                     <Field label="Série" error={errors.serie?.message}>
                        <Controller
                           control={form.control}
                           name="serie"
                           render={({ field }) => (
                              <Select value={field.value} onValueChange={field.onChange} disabled={!curso}>
                                 <SelectTrigger className="h-10 w-full">
                                    <SelectValue placeholder="Selecione" />
                                 </SelectTrigger>
                                 <SelectContent>
                                    {seriesDoCurso(cursoInfo(curso)).map(s => (
                                       <SelectItem key={s} value={s}>
                                          {s}
                                       </SelectItem>
                                    ))}
                                 </SelectContent>
                              </Select>
                           )}
                        />
                     </Field>
                     <Field label="Unidade / polo" error={errors.unidade?.message}>
                        <Controller
                           control={form.control}
                           name="unidade"
                           render={({ field }) => (
                              <Select value={field.value} onValueChange={field.onChange}>
                                 <SelectTrigger className="h-10 w-full">
                                    <SelectValue placeholder="Selecione" />
                                 </SelectTrigger>
                                 <SelectContent>
                                    {UNIDADES[modalidade].map(u => (
                                       <SelectItem key={u} value={u}>
                                          {u}
                                       </SelectItem>
                                    ))}
                                 </SelectContent>
                              </Select>
                           )}
                        />
                     </Field>
                  </div>

                  <Field label="Responsável pelo processo">
                     <Controller
                        control={form.control}
                        name="responsavel"
                        render={({ field }) => (
                           <Select
                              value={field.value}
                              onValueChange={field.onChange}
                              disabled={persona.perfil !== "ADMIN" && persona.perfil !== "SECRETARIA"}
                           >
                              <SelectTrigger className="h-10 w-full">
                                 <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                 {TODA_EQUIPE.map(p => (
                                    <SelectItem key={p.nome} value={p.nome}>
                                       {p.nome} · {p.setor}
                                    </SelectItem>
                                 ))}
                              </SelectContent>
                           </Select>
                        )}
                     />
                     <p className="text-xs text-muted-foreground">
                        Fixo até o fim do processo: é quem recebe a aprovação e efetiva (comissão).
                     </p>
                  </Field>
               </div>

               <SheetFooter className="flex-row justify-end gap-2 border-t border-border px-6 py-4">
                  <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                     Cancelar
                  </Button>
                  <Button type="submit" disabled={abrir.isPending || !entrada}>
                     {abrir.isPending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                     Abrir e enviar declaração
                  </Button>
               </SheetFooter>
            </form>
         </SheetContent>
      </Sheet>
   );
}
