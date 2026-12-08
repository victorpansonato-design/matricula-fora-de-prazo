import { contagem, MARCOS } from "@/features/prazos/components/entrada-marcos";
import { codigosEntrada, getFaseEntrada } from "@/features/prazos/lib/entrada.utils";
import { FASE_LABEL, type Entrada, type FaseEntrada } from "@/features/prazos/types/entrada.schema";
import { daysUntil, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { differenceInCalendarDays, parseISO } from "date-fns";
import { Pencil } from "lucide-react";

function faseHint(entrada: Entrada, fase: FaseEntrada): string | null {
   if (fase === "FORA_DE_PRAZO") return contagem(daysUntil(entrada.fimForaDePrazo), "para o fim do fora de prazo");
   if (fase === "REGULAR") {
      const dias = daysUntil(entrada.fimMatriculaRegular);
      return dias <= 45 ? contagem(dias, "de matrícula regular") : `matrícula regular até ${formatDate(entrada.fimMatriculaRegular)}`;
   }
   return null;
}

/** Cor de cada fase, a mesma linguagem das etapas: azul regular, amarelo fora de prazo, cinza encerrado. */
const FASE_COR: Record<FaseEntrada, { cor: string; tinta: string }> = {
   REGULAR: { cor: "var(--primary)", tinta: "var(--primary-foreground)" },
   FORA_DE_PRAZO: { cor: "var(--etapa-pendente)", tinta: "oklch(22% 0.04 80)" },
   ENCERRADO: { cor: "var(--border-strong)", tinta: "var(--muted-foreground)" },
};

/** Marco do fim da matrícula e do fim do fora de prazo: delimitam a janela amarela na linha do tempo. */
const INICIO_JANELA = MARCOS.findIndex(m => m.key === "fimMatriculaRegular");
const FIM_JANELA = MARCOS.findIndex(m => m.key === "fimForaDePrazo");
const VAOS = MARCOS.length - 1;

/** Posição de hoje na linha, em "vãos" entre marcos (0 = primeiro marco, VAOS = último). */
function posicaoHoje(entrada: Entrada, hoje: string): number {
   const datas = MARCOS.map(m => entrada[m.key]);
   const passados = datas.filter(d => d <= hoje).length;
   if (passados === 0) return 0;
   if (passados === datas.length) return VAOS;
   const anterior = parseISO(datas[passados - 1]!);
   const proximo = parseISO(datas[passados]!);
   const total = Math.max(1, differenceInCalendarDays(proximo, anterior));
   return passados - 1 + differenceInCalendarDays(parseISO(hoje), anterior) / total;
}

/** Converte uma posição em vãos para a coordenada horizontal do centro do ponto (colunas iguais, ponto à esquerda). */
const x = (vaos: number) => `calc(${(vaos / MARCOS.length) * 100}% + 6px)`;

interface EntradaCardProps {
   entrada: Entrada;
   hoje: string;
   podeEditar: boolean;
   onEditar: (entrada: Entrada) => void;
}

export function EntradaCard({ entrada, hoje, podeEditar, onEditar }: EntradaCardProps) {
   const fase = getFaseEntrada(entrada, hoje);
   const hint = faseHint(entrada, fase);
   const encerrada = fase === "ENCERRADO";
   const { cor, tinta } = FASE_COR[fase];
   const progresso = posicaoHoje(entrada, hoje);
   const mostrarHoje = progresso > 0 && progresso < VAOS;

   return (
      <article
         className={cn(
            "group relative overflow-hidden rounded-xl border border-border bg-card py-5 pr-5 pl-6 shadow-card transition-colors",
            encerrada && "bg-surface",
            podeEditar && "hover:border-border-strong hover:bg-surface has-[button:focus-visible]:bg-surface",
         )}
      >
         {/* Faixa da fase à esquerda. */}
         <span aria-hidden className="absolute inset-y-0 left-0 w-1" style={{ background: cor }} />
         {podeEditar ? (
            // O card inteiro abre a edição da entrada.
            <button
               type="button"
               onClick={() => onEditar(entrada)}
               aria-haspopup="dialog"
               aria-label={`Editar entrada ${codigosEntrada(entrada)} · ${entrada.nome}`}
               className="absolute inset-0 z-10 cursor-pointer rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
            />
         ) : null}
         <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
               <h3
                  className={cn(
                     "font-display text-xl leading-none font-semibold tabular",
                     encerrada ? "text-muted-foreground" : "text-foreground",
                  )}
               >
                  {codigosEntrada(entrada)}
               </h3>
               <span className="text-sm text-muted-foreground">{entrada.nome}</span>
               <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                  style={{ background: cor, color: tinta }}
               >
                  <span aria-hidden className="size-1.5 rounded-full bg-current" />
                  {FASE_LABEL[fase]}
               </span>
               {hint ? (
                  <span className={cn("text-xs", fase === "FORA_DE_PRAZO" ? "font-semibold text-foreground" : "text-muted-foreground")}>
                     {hint}
                  </span>
               ) : null}
            </div>
            {podeEditar ? (
               <Pencil
                  className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-has-[button:focus-visible]:opacity-100"
                  aria-hidden
               />
            ) : null}
         </header>

         <div className="relative mt-5">
            {/* Linha do tempo (telas médias em diante): trilho, janela do fora de prazo, progresso até hoje. */}
            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[5px] hidden h-0.5 md:block">
               <span className="absolute h-full rounded-full bg-border" style={{ left: x(0), width: `${(VAOS / MARCOS.length) * 100}%` }} />
               <span
                  className="absolute -top-px h-1 rounded-full bg-accent-soft"
                  style={{ left: x(INICIO_JANELA), width: `${((FIM_JANELA - INICIO_JANELA) / MARCOS.length) * 100}%` }}
               />
               <span
                  className="absolute h-full rounded-full"
                  style={{ left: x(0), width: `${(progresso / MARCOS.length) * 100}%`, background: cor }}
               />
               {mostrarHoje ? (
                  <span className="absolute -top-[22px] -translate-x-1/2" style={{ left: x(progresso) }}>
                     <span
                        className="block rounded-full px-1.5 py-px text-[10px] leading-tight font-semibold"
                        style={{ background: cor, color: tinta }}
                     >
                        Hoje
                     </span>
                     <span className="mx-auto mt-0.5 block h-3 w-0.5" style={{ background: cor }} />
                  </span>
               ) : null}
            </div>

            <dl className="relative grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 md:grid-cols-6">
               {MARCOS.map((m, i) => {
                  const data = entrada[m.key];
                  const passou = data <= hoje;
                  const chave = m.key === "fimForaDePrazo";
                  return (
                     <div key={m.key} className="min-w-0">
                        <span
                           aria-hidden
                           className={cn(
                              "mb-2 block size-3 rounded-full border-2",
                              !passou && (chave ? "border-[var(--etapa-pendente)] bg-card" : "border-border-strong bg-card"),
                           )}
                           style={passou ? { background: cor, borderColor: cor } : undefined}
                        />
                        <dt className={cn("text-xs font-medium", chave ? "text-foreground" : "text-muted-foreground")}>
                           {m.label}
                           {i === FIM_JANELA ? <span className="sr-only"> (fim da janela do fora de prazo)</span> : null}
                        </dt>
                        <dd className={cn("mt-1 text-sm font-semibold tabular", passou ? "text-muted-foreground" : "text-foreground")}>
                           {formatDate(data)}
                           {passou ? <span className="sr-only"> (já passou)</span> : null}
                        </dd>
                     </div>
                  );
               })}
            </dl>
         </div>
      </article>
   );
}
