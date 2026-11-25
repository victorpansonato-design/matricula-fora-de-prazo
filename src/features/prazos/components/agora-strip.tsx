import { Badge } from "@/components/ui/badge";
import { contagem, FASE_TONE } from "@/features/prazos/components/entrada-marcos";
import { getFaseEntrada } from "@/features/prazos/lib/entrada.utils";
import { FASE_LABEL, type Entrada } from "@/features/prazos/types/entrada.schema";
import { daysUntil, formatDate, formatDayMonth } from "@/lib/format";
import { cn } from "@/lib/utils";
import { differenceInCalendarDays, parseISO } from "date-fns";
import { motion } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;

export interface GrupoEntradas {
   key: string;
   titulo: string;
   entradas: Entrada[];
}

/** Situação atual de cada grupo: entrada em fora de prazo (ou a próxima em prazo regular), com contagem regressiva. */
export function AgoraStrip({ grupos, hoje }: { grupos: GrupoEntradas[]; hoje: string }) {
   return (
      <section aria-label="Agora" className="grid gap-3 md:grid-cols-2">
         {grupos.map((grupo, i) => (
            <motion.div
               key={grupo.key}
               initial={{ opacity: 0, y: 6 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 0.3, delay: i * 0.06, ease: EASE }}
            >
               <AgoraCard grupo={grupo} hoje={hoje} />
            </motion.div>
         ))}
      </section>
   );
}

function AgoraCard({ grupo, hoje }: { grupo: GrupoEntradas; hoje: string }) {
   const ativas = grupo.entradas.filter(e => getFaseEntrada(e, hoje) !== "ENCERRADO");
   const atual = ativas.find(e => getFaseEntrada(e, hoje) === "FORA_DE_PRAZO") ?? ativas[0];
   const proxima = ativas.find(e => e !== atual);

   if (!atual) {
      return (
         <div className="flex h-full flex-col justify-center rounded-xl border border-dashed border-border bg-surface p-5">
            <Eyebrow titulo={grupo.titulo} />
            <p className="mt-2 text-sm text-muted-foreground">Nenhuma entrada com prazo aberto. Cadastre a próxima entrada.</p>
         </div>
      );
   }

   const fase = getFaseEntrada(atual, hoje);
   const fdp = fase === "FORA_DE_PRAZO";
   const alvo = fdp ? atual.fimForaDePrazo : atual.fimMatriculaRegular;
   const dias = Math.max(0, daysUntil(alvo));
   const janelaInicio = fdp ? atual.limpezaEm : atual.inicioAulas;
   const janela = Math.max(1, differenceInCalendarDays(parseISO(alvo), parseISO(janelaInicio)) + 1);
   const decorrido = Math.min(1, Math.max(0, (differenceInCalendarDays(parseISO(hoje), parseISO(janelaInicio)) + 1) / janela));
   const veteranosRegular = fdp && hoje <= atual.fimRematriculaRegular;

   return (
      <div className={cn("h-full rounded-xl border bg-card p-5 shadow-card", fdp ? "border-warning/50" : "border-border")}>
         <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
               <Eyebrow titulo={grupo.titulo} />
               <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="font-display text-base font-medium tabular text-foreground">{atual.codigo}</span>
                  <span className="truncate text-sm text-muted-foreground">{atual.nome}</span>
                  <Badge tone={FASE_TONE[fase]} dot size="sm">
                     {FASE_LABEL[fase]}
                  </Badge>
               </div>
            </div>
            <div className="shrink-0 text-right">
               <div className="font-display text-[28px] font-medium leading-none tabular text-foreground">{dias}</div>
               <div className="mt-1 text-[11px] text-muted-foreground">{dias === 1 ? "dia" : "dias"}</div>
            </div>
         </div>

         <p className="mt-3 text-sm text-foreground">
            <span className="font-medium">{contagem(dias, fdp ? "para o fim do fora de prazo" : "para o fim da matrícula regular")}</span>{" "}
            <span className="text-muted-foreground">({formatDate(alvo)})</span>
         </p>

         {fdp ? (
            <div className="mt-3" aria-hidden>
               <div className="h-1.5 overflow-hidden rounded-full bg-warning-soft">
                  <motion.div
                     className="h-full rounded-full bg-warning"
                     initial={{ width: 0 }}
                     animate={{ width: `${decorrido * 100}%` }}
                     transition={{ duration: 0.6, delay: 0.15, ease: EASE }}
                  />
               </div>
            </div>
         ) : null}

         <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {fdp ? (
               <>
                  <li>Limpeza em {formatDayMonth(atual.limpezaEm)}</li>
                  <li>
                     Encerramento de vínculo em{" "}
                     <span className="font-medium text-foreground">{formatDayMonth(atual.encerramentoVinculoEm)}</span>
                  </li>
                  {veteranosRegular ? <li>Rematrícula regular de veteranos até {formatDayMonth(atual.fimRematriculaRegular)}</li> : null}
               </>
            ) : (
               <>
                  <li>Aulas começam em {formatDate(atual.inicioAulas)}</li>
                  <li>Rematrícula até {formatDate(atual.fimRematriculaRegular)}</li>
               </>
            )}
            {proxima ? (
               <li>
                  Próxima: {proxima.codigo} · aulas em {formatDate(proxima.inicioAulas)}
               </li>
            ) : null}
         </ul>
      </div>
   );
}

function Eyebrow({ titulo }: { titulo: string }) {
   return (
      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
         <span className="size-1.5 rounded-full bg-accent" aria-hidden />
         Agora · {titulo}
      </div>
   );
}
