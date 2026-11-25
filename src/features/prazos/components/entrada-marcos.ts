import type { Entrada, FaseEntrada } from "@/features/prazos/types/entrada.schema";
import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";

export const FASE_TONE: Record<FaseEntrada, "primary" | "warning" | "neutral"> = {
   REGULAR: "primary",
   FORA_DE_PRAZO: "warning",
   ENCERRADO: "neutral",
};

export type MarcoKey =
   "inicioAulas" | "fimMatriculaRegular" | "fimRematriculaRegular" | "limpezaEm" | "fimForaDePrazo" | "encerramentoVinculoEm";

export interface MarcoMeta {
   key: MarcoKey;
   label: string;
   /** Rótulo curto exibido sobre a linha do tempo. */
   curto: string;
   descricao: string;
   /** Data calculada (D+1) pelo sistema, não editável. */
   automatico?: boolean;
   /** Marco que dispara um job automático. */
   job?: boolean;
}

export const MARCOS: MarcoMeta[] = [
   { key: "inicioAulas", label: "Início das aulas", curto: "Início das aulas", descricao: "Primeiro dia letivo da entrada." },
   {
      key: "fimMatriculaRegular",
      label: "Fim da matrícula",
      curto: "Fim matrícula",
      descricao:
         "Último dia de matrícula regular de calouros e análises. No dia seguinte, os sistemas de origem trocam o botão por fora de prazo.",
   },
   {
      key: "fimRematriculaRegular",
      label: "Fim da rematrícula",
      curto: "Fim rematrícula",
      descricao: "Último dia para veteranos rematricularem pelo portal, sem aprovação.",
   },
   {
      key: "limpezaEm",
      label: "Limpeza automática",
      curto: "Limpeza",
      descricao:
         "D+1 da rematrícula: remove pré-matrículas não confirmadas e os boletos das parcelas listadas. O popup passa a aparecer no portal.",
      automatico: true,
      job: true,
   },
   {
      key: "fimForaDePrazo",
      label: "Fim do fora de prazo",
      curto: "Fim fora de prazo",
      descricao: "Último dia para pedir matrícula ou rematrícula fora de prazo, com aprovação da coordenação e integração manual no AVA.",
   },
   {
      key: "encerramentoVinculoEm",
      label: "Encerramento de vínculo",
      curto: "Encerramento",
      descricao: "D+1 do fora de prazo: quem não renovou tem o vínculo encerrado por não renovação.",
      automatico: true,
      job: true,
   },
];

export function todayIso(): string {
   return format(new Date(), "yyyy-MM-dd");
}

export interface MarcoNaLinha {
   keys: MarcoKey[];
   label: string;
   curto: string;
   data: string;
   descricao: string;
   job: boolean;
   /** Posição (0–100) no centro do dia. */
   pos: number;
   lane: 0 | 1;
}

export interface Escala {
   inicio: string;
   fim: string;
   totalDias: number;
   /** Posição (0–100) do início do dia. */
   inicioDoDia: (iso: string) => number;
   /** Posição (0–100) do centro do dia. */
   centroDoDia: (iso: string) => number;
}

/** Janela da linha do tempo: 20 dias antes do início das aulas até 6 dias depois do encerramento. */
export function escalaDaEntrada(entrada: Entrada): Escala {
   const inicio = addDays(parseISO(entrada.inicioAulas), -20);
   const fim = addDays(parseISO(entrada.encerramentoVinculoEm), 6);
   const totalDias = Math.max(1, differenceInCalendarDays(fim, inicio));
   const clamp = (v: number) => Math.min(100, Math.max(0, v));
   const inicioDoDia = (iso: string) => clamp((differenceInCalendarDays(parseISO(iso), inicio) / totalDias) * 100);
   return {
      inicio: format(inicio, "yyyy-MM-dd"),
      fim: format(fim, "yyyy-MM-dd"),
      totalDias,
      inicioDoDia,
      centroDoDia: iso => clamp(inicioDoDia(iso) + 50 / totalDias),
   };
}

/** Marcos ordenados por data; datas iguais viram um único marco. Rótulos alternam em duas faixas. */
export function marcosNaLinha(entrada: Entrada, escala: Escala): MarcoNaLinha[] {
   const porData = new Map<string, MarcoMeta[]>();
   for (const marco of MARCOS) {
      const data = entrada[marco.key];
      porData.set(data, [...(porData.get(data) ?? []), marco]);
   }
   const marcos = [...porData.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([data, metas]) => {
         const unico = metas.length === 1;
         const juntos = metas.map(m => m.label.toLowerCase().replace(/^fim d[ao] /, ""));
         return {
            keys: metas.map(m => m.key),
            data,
            label: unico ? (metas[0]?.label ?? "") : `Fim da ${juntos.join(" e ")}`,
            curto: unico ? (metas[0]?.curto ?? "") : `Fim ${juntos.join(" e ")}`,
            descricao: metas.map(m => m.descricao).join(" "),
            job: metas.some(m => m.job),
            pos: escala.centroDoDia(data),
            lane: 0 as 0 | 1,
         };
      });

   // Marcos muito próximos (rótulos se sobrepõem): o rótulo vai no primeiro do grupo e os demais ficam só com a linha/tooltip.
   const DISTANCIA_MINIMA = 12;
   const ultimoPorFaixa: [(typeof marcos)[number] | null, (typeof marcos)[number] | null] = [null, null];
   let anterior: (typeof marcos)[number] | null = null;
   for (const marco of marcos) {
      const livre = ([0, 1] as const).find(f => !ultimoPorFaixa[f] || marco.pos - ultimoPorFaixa[f]!.pos >= DISTANCIA_MINIMA);
      if (livre === undefined && anterior) {
         anterior.curto = `${anterior.curto} · ${marco.curto.charAt(0).toLowerCase()}${marco.curto.slice(1)}`;
         marco.curto = "";
         marco.lane = anterior.lane;
         continue;
      }
      const faixa = livre ?? 0;
      marco.lane = faixa;
      ultimoPorFaixa[faixa] = marco;
      anterior = marco;
   }
   return marcos;
}

export function contagem(dias: number, sufixo: string): string {
   if (dias <= 0) return `hoje é o último dia ${sufixo}`;
   if (dias === 1) return `falta 1 dia ${sufixo}`;
   return `faltam ${dias} dias ${sufixo}`;
}
