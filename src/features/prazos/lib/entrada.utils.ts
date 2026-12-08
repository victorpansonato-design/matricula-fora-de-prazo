import { MODALIDADE_LABEL, type Entrada, type FaseEntrada, type Modalidade } from "@/features/prazos/types/entrada.schema";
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

const ORDEM_MODALIDADES: Modalidade[] = ["PRESENCIAL", "HIBRIDO", "EAD"];
const PREFIXO_CODIGO: Record<Modalidade, string> = { PRESENCIAL: "", HIBRIDO: "2", EAD: "7" };

/**
 * Código oficial da entrada para uma modalidade.
 * Presencial 2027/1 e 2027/2 · Híbrido 2027/21 a 2027/24 · EAD 2027/71 a 2027/74.
 * O calendário guarda o período ("2027/1"): EAD e Híbrido compartilham as datas, mas cada um tem o seu código.
 */
export function codigoEntrada(codigo: string, modalidade: Modalidade): string {
   const partes = /^(\d{4})\/(\d{1,2})$/.exec(codigo.trim());
   if (!partes) return codigo;
   return `${partes[1]}/${PREFIXO_CODIGO[modalidade]}${partes[2]!.slice(-1)}`;
}

/** Códigos da entrada em ordem de modalidade: "2026/24 · 2026/74". */
export function codigosEntrada(entrada: Pick<Entrada, "codigo" | "modalidades">): string {
   return modalidadesOrdenadas(entrada.modalidades)
      .map(m => codigoEntrada(entrada.codigo, m))
      .join(" · ");
}

/** Modalidade e código: "Híbrido 2026/24 · EAD 2026/74". */
export function rotuloEntrada(entrada: Pick<Entrada, "codigo" | "modalidades">): string {
   return modalidadesOrdenadas(entrada.modalidades)
      .map(m => `${MODALIDADE_LABEL[m]} ${codigoEntrada(entrada.codigo, m)}`)
      .join(" · ");
}

function modalidadesOrdenadas(modalidades: Modalidade[]): Modalidade[] {
   return ORDEM_MODALIDADES.filter(m => modalidades.includes(m));
}
