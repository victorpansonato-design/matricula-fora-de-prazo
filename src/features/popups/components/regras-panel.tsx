import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { modalidadesLabel, type Entrada } from "@/features/prazos";
import {
   condicaoHint,
   condicaoLabel,
   FACULDADES,
   FREQUENCIA_LABEL,
   janelaPadrao,
   ONDE_APARECE_LABEL,
   SITUACOES,
} from "@/features/popups/lib/popup.utils";
import { CondicaoSchema, FrequenciaSchema, OndeApareceSchema, type PopupId, type PopupRegras } from "@/features/popups/types/popup.schema";
import { CURSOS } from "@/features/processos";
import { cn } from "@/lib/utils";
import { CalendarSync, ChevronDown, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

const fieldClass =
   "h-10 w-full rounded-lg data-[size=default]:h-10 border-border bg-background text-[13px] shadow-none focus-visible:ring-2 focus-visible:ring-primary/20 disabled:opacity-70";

interface RegrasPanelProps {
   popupId: PopupId;
   regras: PopupRegras;
   entrada: Entrada | undefined;
   readOnly: boolean;
   onChange: (regras: PopupRegras) => void;
}

/** Painel “Regras” do construtor: quem vê, quando e quantas vezes. */
export function RegrasPanel({ popupId, regras, entrada, readOnly, onChange }: RegrasPanelProps) {
   const set = <K extends keyof PopupRegras>(campo: K, valor: PopupRegras[K]) => onChange({ ...regras, [campo]: valor });
   const padrao = janelaPadrao(popupId, entrada);
   const seguindoCalendario = regras.dataInicio === null && regras.dataFim === null;
   const entradaLabel = entrada ? `${modalidadesLabel(entrada)} ${entrada.codigo}` : "vigente";

   return (
      <div className="flex flex-col gap-5">
         <div>
            <h3 className="text-[15px] font-semibold text-foreground">Regras</h3>
            <p className="mt-0.5 text-[12.5px] leading-snug text-muted-foreground">
               Quem vê, quando e quantas vezes. Nada disto aparece para o aluno.
            </p>
         </div>

         <Campo label="Onde aparece">
            <Select value={regras.ondeAparece} onValueChange={v => set("ondeAparece", OndeApareceSchema.parse(v))} disabled={readOnly}>
               <SelectTrigger className={fieldClass}>
                  <SelectValue />
               </SelectTrigger>
               <SelectContent>
                  {OndeApareceSchema.options.map(o => (
                     <SelectItem key={o} value={o} className="text-[13px]">
                        {ONDE_APARECE_LABEL[o]}
                     </SelectItem>
                  ))}
               </SelectContent>
            </Select>
         </Campo>

         <Campo label="Frequência">
            <Select
               value={regras.frequencia ?? undefined}
               onValueChange={v => set("frequencia", FrequenciaSchema.parse(v))}
               disabled={readOnly}
            >
               <SelectTrigger className={fieldClass}>
                  <SelectValue placeholder="Selecione" />
               </SelectTrigger>
               <SelectContent>
                  {FrequenciaSchema.options.map(o => (
                     <SelectItem key={o} value={o} className="text-[13px]">
                        {FREQUENCIA_LABEL[o]}
                     </SelectItem>
                  ))}
               </SelectContent>
            </Select>
         </Campo>

         <Campo label="Condição" hint={<Animado chave={regras.condicao}>{condicaoHint(regras.condicao, entrada)}</Animado>}>
            <Select value={regras.condicao} onValueChange={v => set("condicao", CondicaoSchema.parse(v))} disabled={readOnly}>
               <SelectTrigger
                  className={cn(
                     fieldClass,
                     "data-[size=default]:h-auto min-h-10 py-2 text-left whitespace-normal *:data-[slot=select-value]:line-clamp-2",
                  )}
               >
                  <SelectValue />
               </SelectTrigger>
               <SelectContent>
                  {CondicaoSchema.options.map(o => (
                     <SelectItem key={o} value={o} className="text-[13px]">
                        {condicaoLabel(o, entrada)}
                     </SelectItem>
                  ))}
               </SelectContent>
            </Select>
         </Campo>

         <div className="flex flex-col gap-1.5">
            <div className="grid grid-cols-2 gap-3">
               <Campo label="Data início">
                  <input
                     type="date"
                     value={regras.dataInicio ?? padrao?.inicio ?? ""}
                     disabled={readOnly}
                     onChange={e =>
                        onChange({ ...regras, dataInicio: e.target.value || null, dataFim: regras.dataFim ?? padrao?.fim ?? null })
                     }
                     className={cn(fieldClass, "border px-3 text-foreground outline-none [color-scheme:light] dark:[color-scheme:dark]")}
                  />
               </Campo>
               <Campo label="Data fim">
                  <input
                     type="date"
                     value={regras.dataFim ?? padrao?.fim ?? ""}
                     disabled={readOnly}
                     onChange={e =>
                        onChange({ ...regras, dataFim: e.target.value || null, dataInicio: regras.dataInicio ?? padrao?.inicio ?? null })
                     }
                     className={cn(fieldClass, "border px-3 text-foreground outline-none [color-scheme:light] dark:[color-scheme:dark]")}
                  />
               </Campo>
            </div>
            <AnimatePresence mode="wait" initial={false}>
               {seguindoCalendario ? (
                  <motion.p
                     key="cal"
                     initial={{ opacity: 0, y: 3 }}
                     animate={{ opacity: 1, y: 0 }}
                     exit={{ opacity: 0, y: -3 }}
                     transition={{ duration: 0.18, ease: EASE }}
                     className="flex items-center gap-1.5 text-[12px] text-muted-foreground"
                  >
                     <CalendarSync className="size-3.5 shrink-0" />
                     Acompanha o calendário da entrada {entradaLabel}.
                  </motion.p>
               ) : (
                  <motion.button
                     key="manual"
                     type="button"
                     disabled={readOnly}
                     onClick={() => onChange({ ...regras, dataInicio: null, dataFim: null })}
                     initial={{ opacity: 0, y: 3 }}
                     animate={{ opacity: 1, y: 0 }}
                     exit={{ opacity: 0, y: -3 }}
                     transition={{ duration: 0.18, ease: EASE }}
                     className="flex w-fit cursor-pointer items-center gap-1.5 text-[12px] font-medium text-primary hover:underline disabled:cursor-default disabled:no-underline"
                  >
                     <CalendarSync className="size-3.5 shrink-0" />
                     Voltar às datas do calendário ({entradaLabel})
                  </motion.button>
               )}
            </AnimatePresence>
         </div>

         <div className="flex flex-col gap-4 border-t border-border pt-5">
            <div>
               <h4 className="text-[13px] font-semibold text-foreground">Recorte</h4>
               <p className="mt-0.5 text-[12px] leading-snug text-muted-foreground">
                  Cada critério vazio vale para todos. Sem nenhuma seleção, o popup aparece para todos os alunos.
               </p>
            </div>
            <Campo label="Faculdades">
               <ChipSelect
                  vazio="Todas as faculdades"
                  opcoes={FACULDADES}
                  valor={regras.faculdades}
                  readOnly={readOnly}
                  onChange={v => set("faculdades", v)}
               />
            </Campo>
            <Campo label="Cursos">
               <ChipSelect
                  vazio="Todos os cursos"
                  opcoes={CURSOS.map(c => c.nome)}
                  valor={regras.cursos}
                  readOnly={readOnly}
                  onChange={v => set("cursos", v)}
               />
            </Campo>
            <Campo label="Situações do aluno">
               <ChipSelect
                  vazio="Todas as situações"
                  opcoes={SITUACOES}
                  valor={regras.situacoes}
                  readOnly={readOnly}
                  onChange={v => set("situacoes", v)}
               />
            </Campo>
         </div>
      </div>
   );
}

function Campo({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
   return (
      <div className="flex flex-col gap-1.5">
         <Label className="text-[13px] font-medium text-foreground">{label}</Label>
         {children}
         {hint ? <div className="text-[12px] leading-snug text-muted-foreground">{hint}</div> : null}
      </div>
   );
}

function Animado({ chave, children }: { chave: string; children: ReactNode }) {
   return (
      <AnimatePresence mode="wait" initial={false}>
         <motion.span
            key={chave}
            className="block"
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.18, ease: EASE }}
         >
            {children}
         </motion.span>
      </AnimatePresence>
   );
}

function ChipSelect({
   vazio,
   opcoes,
   valor,
   readOnly,
   onChange,
}: {
   vazio: string;
   opcoes: string[];
   valor: string[];
   readOnly: boolean;
   onChange: (valor: string[]) => void;
}) {
   const toggle = (opcao: string, marcado: boolean) => onChange(marcado ? [...valor, opcao] : valor.filter(v => v !== opcao));

   return (
      <DropdownMenu modal={false}>
         <DropdownMenuTrigger asChild disabled={readOnly}>
            <div
               role="button"
               tabIndex={readOnly ? -1 : 0}
               aria-disabled={readOnly}
               className={cn(
                  "flex min-h-10 w-full items-center gap-2 rounded-lg border border-border bg-background px-3 py-1.5 text-left text-[13px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/20",
                  readOnly ? "cursor-default opacity-70" : "cursor-pointer hover:border-border-strong",
               )}
            >
               <div className="flex min-w-0 flex-1 flex-wrap gap-1">
                  <AnimatePresence initial={false} mode="popLayout">
                     {valor.length === 0 ? (
                        <motion.span
                           key="vazio"
                           layout
                           initial={{ opacity: 0 }}
                           animate={{ opacity: 1 }}
                           exit={{ opacity: 0 }}
                           transition={{ duration: 0.15 }}
                           className="py-0.5 text-muted-foreground"
                        >
                           {vazio}
                        </motion.span>
                     ) : (
                        valor.map(v => (
                           <motion.span
                              key={v}
                              layout
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.9 }}
                              transition={{ duration: 0.18, ease: EASE }}
                              className="inline-flex max-w-full items-center gap-1 rounded-md bg-primary-soft py-0.5 pl-2 pr-1 text-[12px] font-medium text-primary"
                           >
                              <span className="truncate">{v}</span>
                              {!readOnly ? (
                                 <span
                                    role="button"
                                    tabIndex={-1}
                                    aria-label={`Remover ${v}`}
                                    onPointerDown={e => e.stopPropagation()}
                                    onClick={e => {
                                       e.stopPropagation();
                                       toggle(v, false);
                                    }}
                                    className="grid size-4 cursor-pointer place-items-center rounded hover:bg-primary/15"
                                 >
                                    <X className="size-3" />
                                 </span>
                              ) : null}
                           </motion.span>
                        ))
                     )}
                  </AnimatePresence>
               </div>
               <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
            </div>
         </DropdownMenuTrigger>
         <DropdownMenuContent align="start" className="max-h-72 w-[var(--radix-dropdown-menu-trigger-width)] overflow-y-auto">
            {opcoes.map(opcao => (
               <DropdownMenuCheckboxItem
                  key={opcao}
                  checked={valor.includes(opcao)}
                  onCheckedChange={c => toggle(opcao, c === true)}
                  onSelect={e => e.preventDefault()}
                  className="text-[12.5px]"
               >
                  {opcao}
               </DropdownMenuCheckboxItem>
            ))}
         </DropdownMenuContent>
      </DropdownMenu>
   );
}
