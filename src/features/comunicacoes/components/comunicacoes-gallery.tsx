import { Clock, Mail, Smartphone, type LucideIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState, type ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { SectionHeading } from "@/components/ui/section-heading";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ComunicacaoPreview } from "@/features/comunicacoes/components/comunicacao-preview";
import { RichText, VarChip } from "@/features/comunicacoes/components/rich-text";
import { useComunicacaoParams } from "@/features/comunicacoes/hooks/use-comunicacao-params";
import { COMUNICACOES, DESTINATARIO_LABEL, DESTINATARIO_ORDEM, variaveisDoModelo } from "@/features/comunicacoes/lib/catalogo";
import { EXEMPLO_VARS, VARIAVEL_LABEL } from "@/features/comunicacoes/lib/variaveis";
import type { Canal, ComunicacaoModelo, Destinatario } from "@/features/comunicacoes/types/comunicacao";
import type { ComunicacaoId, ComunicacaoVars } from "@/features/comunicacoes/types/comunicacao-id";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

const GRUPOS: { destinatario: Destinatario; itens: ComunicacaoModelo[] }[] = DESTINATARIO_ORDEM.map(destinatario => ({
   destinatario,
   itens: COMUNICACOES.filter(c => c.destinatario === destinatario),
}));

interface ComunicacoesGalleryProps {
   /** Valores usados nas prévias. Padrão: valores de referência da galeria. */
   vars?: ComunicacaoVars;
}

/** Catálogo navegável de todos os e-mails e avisos push enviados pelo sistema. */
export function ComunicacoesGallery({ vars = EXEMPLO_VARS }: ComunicacoesGalleryProps) {
   const { id, modelo, canal, setId, setCanal } = useComunicacaoParams();
   const [raw, setRaw] = useState(false);

   return (
      <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-10">
         <aside className="min-w-0">
            <div className="lg:hidden">
               <ComunicacaoSelect value={id} onChange={setId} />
            </div>
            <nav aria-label="Comunicações" className="hidden lg:sticky lg:top-20 lg:block">
               <ComunicacaoList value={id} onChange={setId} />
            </nav>
         </aside>

         <section className="min-w-0">
            <AnimatePresence mode="wait" initial={false}>
               <motion.div
                  key={id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: EASE }}
               >
                  <DetalheHeader modelo={modelo} canal={canal} vars={vars} raw={raw} />
               </motion.div>
            </AnimatePresence>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
               <CanalToggle modelo={modelo} canal={canal} onChange={setCanal} />
               <RawSwitch checked={raw} onChange={setRaw} />
            </div>

            <div className="mt-4 rounded-2xl border border-border bg-surface p-2 sm:p-5">
               <ComunicacaoPreview id={id} vars={vars} canal={canal} raw={raw} />
            </div>

            <AnimatePresence mode="wait" initial={false}>
               <motion.div
                  key={`${id}:${canal}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: EASE }}
               >
                  <VariaveisUsadas id={id} canal={canal} vars={vars} />
               </motion.div>
            </AnimatePresence>
         </section>
      </div>
   );
}

/* ------------------------------------------------------------------ */
/* Navegação                                                           */
/* ------------------------------------------------------------------ */

function CanalChips({ modelo }: { modelo: ComunicacaoModelo }) {
   return (
      <span className="flex items-center gap-1">
         {modelo.email ? (
            <Badge size="sm" variant="outline" tone="neutral" className="gap-1 bg-card px-1.5 text-[10.5px]">
               <Mail className="size-3" aria-hidden />
               E-mail
            </Badge>
         ) : null}
         {modelo.push ? (
            <Badge size="sm" tone="primary" className="gap-1 px-1.5 text-[10.5px]">
               <Smartphone className="size-3" aria-hidden />
               Push
            </Badge>
         ) : null}
      </span>
   );
}

function ComunicacaoList({ value, onChange }: { value: ComunicacaoId; onChange: (id: ComunicacaoId) => void }) {
   return (
      <div className="space-y-6">
         {GRUPOS.map(grupo => (
            <div key={grupo.destinatario}>
               <p className="mb-1.5 flex items-center justify-between px-3 text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                  {DESTINATARIO_LABEL[grupo.destinatario]}
                  <span className="font-mono tabular">{grupo.itens.length}</span>
               </p>
               <ul className="space-y-0.5">
                  {grupo.itens.map(item => {
                     const ativo = item.id === value;
                     return (
                        <li key={item.id}>
                           <button
                              type="button"
                              onClick={() => onChange(item.id)}
                              aria-current={ativo ? "true" : undefined}
                              className={cn(
                                 "relative w-full rounded-lg px-3 py-2 text-left transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
                                 ativo ? "text-foreground" : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                              )}
                           >
                              {ativo ? (
                                 <motion.span
                                    layoutId="comunicacao-ativa"
                                    className="absolute inset-0 rounded-lg bg-primary-soft ring-1 ring-primary/15"
                                    transition={{ type: "spring", stiffness: 520, damping: 42 }}
                                    aria-hidden
                                 >
                                    <span className="absolute top-2.5 bottom-2.5 left-0 w-[3px] rounded-full bg-primary" />
                                 </motion.span>
                              ) : null}
                              <span className="relative block text-[13px] leading-snug font-medium">{item.nome}</span>
                              <span className="relative mt-1.5 flex">
                                 <CanalChips modelo={item} />
                              </span>
                           </button>
                        </li>
                     );
                  })}
               </ul>
            </div>
         ))}
      </div>
   );
}

function ComunicacaoSelect({ value, onChange }: { value: ComunicacaoId; onChange: (id: ComunicacaoId) => void }) {
   return (
      <Select value={value} onValueChange={v => onChange(v as ComunicacaoId)}>
         <SelectTrigger className="w-full bg-card" aria-label="Comunicação">
            <SelectValue />
         </SelectTrigger>
         <SelectContent position="popper" className="max-h-[60vh]">
            {GRUPOS.map(grupo => (
               <SelectGroup key={grupo.destinatario}>
                  <SelectLabel className="text-[11px] font-semibold tracking-[0.08em] uppercase">
                     {DESTINATARIO_LABEL[grupo.destinatario]}
                  </SelectLabel>
                  {grupo.itens.map(item => (
                     <SelectItem key={item.id} value={item.id}>
                        {item.nome}
                     </SelectItem>
                  ))}
               </SelectGroup>
            ))}
         </SelectContent>
      </Select>
   );
}

/* ------------------------------------------------------------------ */
/* Cabeçalho do detalhe                                                */
/* ------------------------------------------------------------------ */

function MetaChip({ icon: Icon, label, children }: { icon?: LucideIcon; label: string; children: ReactNode }) {
   return (
      <span className="inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1 text-xs">
         {Icon ? <Icon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden /> : null}
         <span className="shrink-0 text-muted-foreground">{label}</span>
         <span className="min-w-0 truncate font-medium text-foreground">{children}</span>
      </span>
   );
}

function DetalheHeader({ modelo, canal, vars, raw }: { modelo: ComunicacaoModelo; canal: Canal; vars: ComunicacaoVars; raw: boolean }) {
   const email = modelo.email;
   return (
      <header>
         <div className="flex flex-wrap items-center gap-2">
            <Badge tone="primary" size="sm" dot>
               {DESTINATARIO_LABEL[modelo.destinatario]}
            </Badge>
            <span className="font-mono text-[11px] text-muted-foreground">{modelo.id}</span>
         </div>
         <h2 className="mt-2 font-display text-[22px] leading-tight font-medium text-foreground">{modelo.nome}</h2>
         <p className="mt-2 flex max-w-3xl items-start gap-2 text-sm leading-relaxed text-muted-foreground">
            <Clock className="mt-[3px] size-3.5 shrink-0" aria-hidden />
            <span>
               <span className="font-medium text-foreground">Quando é enviado: </span>
               {modelo.gatilho}
            </span>
         </p>

         <div className="mt-4 flex flex-wrap gap-2">
            {canal === "EMAIL" && email ? (
               <>
                  {email.prioridade === "ALTA" ? (
                     <Badge tone="danger" dot className="rounded-md">
                        Prioridade alta
                     </Badge>
                  ) : (
                     <Badge tone="neutral" variant="outline" className="rounded-md bg-card">
                        Prioridade normal
                     </Badge>
                  )}
                  <MetaChip icon={Mail} label="De">
                     {email.remetenteNome} &lt;{email.remetenteEmail}&gt;
                  </MetaChip>
                  <MetaChip label="Para">
                     <RichText text={email.paraNome} vars={vars} raw={raw} /> &lt;
                     <RichText text={email.paraEmail} vars={vars} raw={raw} />
                     &gt;
                  </MetaChip>
               </>
            ) : (
               <>
                  <MetaChip icon={Smartphone} label="Canal">
                     App do Aluno · Avisos
                  </MetaChip>
                  <MetaChip label="Para">
                     <RichText text="{{NOME_ALUNO}}" vars={vars} raw={raw} />
                  </MetaChip>
               </>
            )}
         </div>
      </header>
   );
}

function CanalToggle({ modelo, canal, onChange }: { modelo: ComunicacaoModelo; canal: Canal; onChange: (canal: Canal) => void }) {
   if (!(modelo.email && modelo.push)) {
      return (
         <span className="inline-flex h-8 items-center gap-1.5 rounded-md border border-dashed border-border px-3 text-xs text-muted-foreground">
            {modelo.email ? <Mail className="size-3.5" aria-hidden /> : <Smartphone className="size-3.5" aria-hidden />}
            {modelo.email ? "Somente e-mail" : "Somente push"}
         </span>
      );
   }
   return (
      <ToggleGroup type="single" value={canal} onValueChange={v => v && onChange(v as Canal)} aria-label="Canal">
         <ToggleGroupItem value="EMAIL">
            <Mail aria-hidden />
            E-mail
         </ToggleGroupItem>
         <ToggleGroupItem value="PUSH">
            <Smartphone aria-hidden />
            Push
         </ToggleGroupItem>
      </ToggleGroup>
   );
}

function RawSwitch({ checked, onChange }: { checked: boolean; onChange: (value: boolean) => void }) {
   const switchId = useId();
   return (
      <div className="flex items-center gap-2">
         <Switch id={switchId} checked={checked} onCheckedChange={onChange} />
         <Label htmlFor={switchId} className="cursor-pointer text-xs font-medium text-muted-foreground">
            Mostrar variáveis
         </Label>
      </div>
   );
}

/* ------------------------------------------------------------------ */
/* Variáveis                                                           */
/* ------------------------------------------------------------------ */

function valorResumido(valor: string | undefined): string {
   if (!valor) return "—";
   const linhas = valor.split("\n");
   return linhas.length > 1 ? `${linhas[0]} +${linhas.length - 1}` : valor;
}

function VariaveisUsadas({ id, canal, vars }: { id: ComunicacaoId; canal: Canal; vars: ComunicacaoVars }) {
   const chaves = variaveisDoModelo(id, canal);
   if (chaves.length === 0) return null;
   return (
      <section className="mt-8">
         <SectionHeading
            title="Variáveis usadas"
            hint={`${chaves.length} ${chaves.length === 1 ? "variável preenchida" : "variáveis preenchidas"} pelo sistema a partir do processo, no momento do envio.`}
         />
         <dl className="mt-4 grid gap-x-8 sm:grid-cols-2">
            {chaves.map(chave => (
               <div key={chave} className="flex min-w-0 items-center gap-3 border-b border-border py-2">
                  <dt className="w-[46%] shrink-0">
                     <VarChip name={chave} className="text-[11px]" />
                     <span className="mt-0.5 block truncate text-[11.5px] text-muted-foreground">{VARIAVEL_LABEL[chave]}</span>
                  </dt>
                  <dd className="min-w-0 flex-1 truncate text-right text-[13px] font-medium text-foreground" title={vars[chave]}>
                     {valorResumido(vars[chave])}
                  </dd>
               </div>
            ))}
         </dl>
      </section>
   );
}
