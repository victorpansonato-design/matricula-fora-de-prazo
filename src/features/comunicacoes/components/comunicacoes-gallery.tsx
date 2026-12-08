import { Clock, Mail, Smartphone, type LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import { type ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ComunicacaoPreview } from "@/features/comunicacoes/components/comunicacao-preview";
import { RichText } from "@/features/comunicacoes/components/rich-text";
import { useComunicacaoParams } from "@/features/comunicacoes/hooks/use-comunicacao-params";
import { COMUNICACOES, DESTINATARIO_LABEL, DESTINATARIO_ORDEM } from "@/features/comunicacoes/lib/catalogo";
import { EXEMPLO_VARS } from "@/features/comunicacoes/lib/variaveis";
import type { Canal, ComunicacaoModelo, Destinatario } from "@/features/comunicacoes/types/comunicacao";
import type { ComunicacaoId, ComunicacaoVars } from "@/features/comunicacoes/types/comunicacao-id";
import { cn } from "@/lib/utils";

const SUAVE = { duration: 0.32, ease: [0.4, 0, 0.2, 1] } as const;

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

   return (
      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-10">
         <aside className="min-w-0">
            <div className="lg:hidden">
               <ComunicacaoSelect value={id} onChange={setId} />
            </div>
            <nav aria-label="Comunicações" className="hidden lg:sticky lg:top-6 lg:block">
               <ComunicacaoList value={id} onChange={setId} />
            </nav>
         </aside>

         <section className="min-w-0">
            {/* Sem "wait": o texto novo surge no lugar do antigo, sem buraco nem salto. */}
            <motion.div key={id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={SUAVE}>
               <DetalheHeader modelo={modelo} canal={canal} vars={vars} />
            </motion.div>

            <div className="mt-5">
               <CanalToggle modelo={modelo} canal={canal} onChange={setCanal} />
            </div>

            <div className="mt-4 rounded-2xl border border-border bg-surface p-2 sm:p-5">
               <ComunicacaoPreview id={id} vars={vars} canal={canal} somenteLeitura={false} />
            </div>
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
            <Badge size="sm" variant="outline" tone="neutral" className="gap-1 bg-card px-1.5 text-xs">
               <Mail className="size-3" aria-hidden />
               E-mail
            </Badge>
         ) : null}
         {modelo.push ? (
            <Badge size="sm" tone="primary" className="gap-1 px-1.5 text-xs">
               <Smartphone className="size-3" aria-hidden />
               Push
            </Badge>
         ) : null}
      </span>
   );
}

function ComunicacaoList({ value, onChange }: { value: ComunicacaoId; onChange: (id: ComunicacaoId) => void }) {
   return (
      <div className="space-y-4">
         {GRUPOS.map(grupo => (
            // Cada destinatário é um bloco tabelado: cabeçalho e linhas separadas por fio.
            <section key={grupo.destinatario} className="overflow-hidden rounded-xl border border-border bg-card">
               <h3 className="flex items-center justify-between border-b border-border border-l-2 border-l-accent bg-surface px-3 py-2 text-sm font-semibold text-foreground">
                  {DESTINATARIO_LABEL[grupo.destinatario]}
                  <span className="text-xs font-medium text-muted-foreground tabular-nums">{grupo.itens.length}</span>
               </h3>
               <ul className="divide-y divide-border">
                  {grupo.itens.map(item => {
                     const ativo = item.id === value;
                     return (
                        <li key={item.id}>
                           <button
                              type="button"
                              onClick={() => onChange(item.id)}
                              aria-current={ativo ? "true" : undefined}
                              className={cn(
                                 "relative w-full cursor-pointer px-3 py-2.5 text-left transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none focus-visible:ring-inset",
                                 ativo ? "text-foreground" : "text-muted-foreground hover:bg-surface hover:text-foreground",
                              )}
                           >
                              {ativo ? (
                                 // O destaque desliza de um modelo para o outro (mesma peça, sem sumir e reaparecer).
                                 <motion.span
                                    layoutId="comunicacao-ativa"
                                    className="absolute inset-0 bg-primary-soft"
                                    transition={{ type: "spring", stiffness: 380, damping: 38, mass: 0.9 }}
                                    aria-hidden
                                 >
                                    <span className="absolute inset-y-0 left-0 w-[3px] bg-primary" />
                                 </motion.span>
                              ) : null}
                              <span className="relative block text-sm leading-snug font-medium">{item.nome}</span>
                              <span className="relative mt-1.5 flex">
                                 <CanalChips modelo={item} />
                              </span>
                           </button>
                        </li>
                     );
                  })}
               </ul>
            </section>
         ))}
      </div>
   );
}

function ComunicacaoSelect({ value, onChange }: { value: ComunicacaoId; onChange: (id: ComunicacaoId) => void }) {
   return (
      <Select value={value} onValueChange={v => onChange(v as ComunicacaoId)}>
         <SelectTrigger className="min-h-11 w-full bg-card" aria-label="Comunicação">
            <SelectValue />
         </SelectTrigger>
         <SelectContent position="popper" className="max-h-[60vh]">
            {GRUPOS.map(grupo => (
               <SelectGroup key={grupo.destinatario}>
                  <SelectLabel className="text-sm font-bold">{DESTINATARIO_LABEL[grupo.destinatario]}</SelectLabel>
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
      <span className="inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1 text-sm">
         {Icon ? <Icon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden /> : null}
         <span className="shrink-0 text-muted-foreground">{label}</span>
         <span className="min-w-0 truncate font-medium text-foreground">{children}</span>
      </span>
   );
}

function DetalheHeader({ modelo, canal, vars }: { modelo: ComunicacaoModelo; canal: Canal; vars: ComunicacaoVars }) {
   const email = modelo.email;
   return (
      <header>
         <Badge tone="primary" size="sm" dot>
            {DESTINATARIO_LABEL[modelo.destinatario]}
         </Badge>
         <h2 className="mt-2 font-display text-[22px] leading-tight font-bold text-foreground">{modelo.nome}</h2>
         <p className="mt-2 flex max-w-3xl items-start gap-2 text-[15px] leading-relaxed text-muted-foreground">
            <Clock className="mt-[4px] size-4 shrink-0" aria-hidden />
            <span>
               <span className="font-semibold text-foreground">Quando é enviado: </span>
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
                  ) : null}
                  <MetaChip icon={Mail} label="De">
                     {email.remetenteNome} &lt;{email.remetenteEmail}&gt;
                  </MetaChip>
                  <MetaChip label="Para">
                     <RichText text={email.paraNome} vars={vars} /> &lt;
                     <RichText text={email.paraEmail} vars={vars} />
                     &gt;
                  </MetaChip>
               </>
            ) : (
               <>
                  <MetaChip icon={Smartphone} label="Canal">
                     App do Aluno · Avisos
                  </MetaChip>
                  <MetaChip label="Para">
                     <RichText text="{{NOME_ALUNO}}" vars={vars} />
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
         <span className="inline-flex h-9 items-center gap-1.5 rounded-md border border-dashed border-border px-3 text-sm text-muted-foreground">
            {modelo.email ? <Mail className="size-4" aria-hidden /> : <Smartphone className="size-4" aria-hidden />}
            {modelo.email ? "Somente e-mail" : "Somente push"}
         </span>
      );
   }
   return (
      <ToggleGroup type="single" value={canal} onValueChange={v => v && onChange(v as Canal)} aria-label="Canal">
         <ToggleGroupItem value="EMAIL" className="min-h-10 px-4">
            <Mail aria-hidden />
            E-mail
         </ToggleGroupItem>
         <ToggleGroupItem value="PUSH" className="min-h-10 px-4">
            <Smartphone aria-hidden />
            Push
         </ToggleGroupItem>
      </ToggleGroup>
   );
}
