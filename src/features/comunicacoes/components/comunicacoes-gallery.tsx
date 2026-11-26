import { Mail, Monitor, Smartphone } from "lucide-react";
import { useState } from "react";

import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ComunicacaoPreview } from "@/features/comunicacoes/components/comunicacao-preview";
import { VarChip } from "@/features/comunicacoes/components/rich-text";
import { useComunicacaoParams } from "@/features/comunicacoes/hooks/use-comunicacao-params";
import { COMUNICACOES, DESTINATARIO_LABEL, DESTINATARIO_ORDEM, variaveisDoModelo } from "@/features/comunicacoes/lib/catalogo";
import { EXEMPLO_VARS, VARIAVEL_LABEL } from "@/features/comunicacoes/lib/variaveis";
import type { Canal } from "@/features/comunicacoes/types/comunicacao";
import type { ComunicacaoId, ComunicacaoVars } from "@/features/comunicacoes/types/comunicacao-id";
import { cn } from "@/lib/utils";

const grupos = DESTINATARIO_ORDEM.map(destinatario => ({
   label: DESTINATARIO_LABEL[destinatario],
   itens: COMUNICACOES.filter(modelo => modelo.destinatario === destinatario),
}));

export function ComunicacoesGallery({ vars = EXEMPLO_VARS }: { vars?: ComunicacaoVars }) {
   const { id, modelo, canal, setId, setCanal } = useComunicacaoParams();
   const [raw, setRaw] = useState(false);
   const [largura, setLargura] = useState("ampla");
   const chaves = variaveisDoModelo(id, canal);
   return (
      <div className="grid min-w-0 gap-y-4 lg:grid-cols-[minmax(12rem,15rem)_minmax(0,1fr)] lg:gap-x-8">
         <div className="lg:hidden">
            <Select value={id} onValueChange={valor => setId(valor as ComunicacaoId)}>
               <SelectTrigger aria-label="Comunicação" className="min-h-11 w-full bg-card">
                  <SelectValue />
               </SelectTrigger>
               <SelectContent position="popper" className="max-h-[65dvh]">
                  {grupos.map(grupo => (
                     <SelectGroup key={grupo.label}>
                        <SelectLabel>{grupo.label}</SelectLabel>
                        {grupo.itens.map(item => (
                           <SelectItem key={item.id} value={item.id}>
                              {item.nome}
                           </SelectItem>
                        ))}
                     </SelectGroup>
                  ))}
               </SelectContent>
            </Select>
         </div>
         <nav aria-label="Comunicações por destinatário" className="hidden min-w-0 space-y-5 lg:block">
            {grupos.map(grupo => (
               <section key={grupo.label}>
                  <h2 className="mb-1 px-3 text-sm font-semibold">{grupo.label}</h2>
                  <ul>
                     {grupo.itens.map(item => (
                        <li key={item.id}>
                           <button
                              type="button"
                              aria-current={id === item.id ? "true" : undefined}
                              onClick={() => setId(item.id)}
                              className={cn(
                                 "w-full rounded-md border-l-[3px] px-3 py-2 text-left text-sm leading-snug",
                                 id === item.id
                                    ? "border-l-accent bg-primary-soft font-medium text-primary"
                                    : "border-l-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
                              )}
                           >
                              {item.nome}
                           </button>
                        </li>
                     ))}
                  </ul>
               </section>
            ))}
         </nav>
         <section className="min-w-0 space-y-4" aria-label="Estúdio de comunicação">
            <header>
               <h2 className="hidden text-xl font-semibold lg:block">{modelo.nome}</h2>
               <p className="max-w-prose text-sm leading-relaxed text-muted-foreground lg:mt-1">{modelo.gatilho}</p>
            </header>
            <div className="grid gap-2">
               <div className="flex flex-wrap items-center justify-between gap-2">
                  {modelo.push && modelo.email ? (
                     <ToggleGroup
                        type="single"
                        aria-label="Canal"
                        value={canal}
                        onValueChange={v => {
                           if (v) setCanal(v as Canal);
                        }}
                     >
                        <ToggleGroupItem className="min-h-11" value="EMAIL">
                           <Mail aria-hidden />
                           E-mail
                        </ToggleGroupItem>
                        <ToggleGroupItem className="min-h-11" value="PUSH">
                           <Smartphone aria-hidden />
                           Push
                        </ToggleGroupItem>
                     </ToggleGroup>
                  ) : (
                     <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                        <Mail aria-hidden className="size-4" />
                        Somente e-mail
                     </span>
                  )}
                  <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm">
                     <Switch checked={raw} onCheckedChange={setRaw} aria-label="Mostrar variáveis" />
                     Mostrar variáveis
                  </label>
               </div>
               {canal === "EMAIL" && (
                  <div className="hidden justify-end lg:flex">
                     <ToggleGroup
                        type="single"
                        aria-label="Largura da prévia"
                        value={largura}
                        onValueChange={v => {
                           if (v) setLargura(v);
                        }}
                     >
                        <ToggleGroupItem value="ampla">
                           <Monitor aria-hidden />
                           Ampla
                        </ToggleGroupItem>
                        <ToggleGroupItem value="estreita">
                           <Smartphone aria-hidden />
                           390 px
                        </ToggleGroupItem>
                     </ToggleGroup>
                  </div>
               )}
            </div>
            <div className={cn("mx-auto w-full", canal === "EMAIL" && largura === "estreita" && "lg:max-w-[390px]")}>
               <ComunicacaoPreview key={id} id={id} vars={vars} canal={canal} raw={raw} somenteLeitura={false} />
            </div>
            <details className="text-sm">
               <summary className="w-fit cursor-pointer py-2 font-medium">Variáveis deste modelo ({chaves.length})</summary>
               <dl className="divide-y divide-border">
                  {chaves.map(chave => (
                     <div key={chave} className="grid min-w-0 gap-1 py-2 sm:grid-cols-[minmax(0,.8fr)_minmax(0,1fr)]">
                        <dt>
                           <VarChip name={chave} />
                           <span className="block text-muted-foreground">{VARIAVEL_LABEL[chave]}</span>
                        </dt>
                        <dd className="whitespace-pre-line [overflow-wrap:anywhere]">{vars[chave] || "Sem valor no exemplo"}</dd>
                     </div>
                  ))}
               </dl>
            </details>
         </section>
      </div>
   );
}
