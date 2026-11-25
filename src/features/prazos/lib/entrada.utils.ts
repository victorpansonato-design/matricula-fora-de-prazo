import type { Entrada, FaseEntrada, Modalidade } from "@/features/prazos/types/entrada.schema";
import { addDays, format, parseISO } from "date-fns";

function todayIso(): string {
   return format(new Date(), "yyyy-MM-dd");
}

export function getFaseEntrada(entrada: Entrada, hoje = todayIso()): FaseEntrada {
   if (hoje <= entrada.fimMatriculaRegular) return "REGULAR";
   if (hoje <= entrada.fimForaDePrazo) return "FORA_DE_PRAZO";
   return "ENCERRADO";
}

/** D+1 de uma data ISO (limpeza e encerramento de vínculo). */
export function nextDay(iso: string): string {
   return format(addDays(parseISO(iso), 1), "yyyy-MM-dd");
}

/** Entrada vigente para uma modalidade: a que está em fora de prazo, senão a próxima. */
export function entradaVigente(entradas: Entrada[], modalidade: Modalidade): Entrada | undefined {
   const hoje = todayIso();
   const daModalidade = entradas.filter(e => e.modalidades.includes(modalidade)).sort((a, b) => a.inicioAulas.localeCompare(b.inicioAulas));
   return daModalidade.find(e => getFaseEntrada(e, hoje) === "FORA_DE_PRAZO") ?? daModalidade.find(e => e.fimForaDePrazo >= hoje);
}

export function modalidadesLabel(entrada: Pick<Entrada, "modalidades">): string {
   const labels = entrada.modalidades.map(m => (m === "HIBRIDO" ? "Híbrido" : m === "EAD" ? "EAD" : "Presencial"));
   return labels.join(" e ");
}
