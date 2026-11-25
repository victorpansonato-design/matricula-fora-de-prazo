import { format } from "date-fns";

export const EASE = [0.22, 1, 0.36, 1] as const;

/** RA de 7 dígitos começando pelo ano de ingresso (26xxxxx). */
export function gerarRa(): string {
   return `26${String(Math.floor(Math.random() * 100000)).padStart(5, "0")}`;
}

export function emailInstitucional(ra: string): string {
   return `${ra}@escolas.anchieta.br`;
}

export function formatBRL(valor: number): string {
   return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

const MINUSCULAS = new Set(["de", "da", "do", "das", "dos", "e"]);

/** "POLO JUNDIAÍ - CENTRO" → "Polo Jundiaí - Centro" */
export function tituloCase(texto: string): string {
   return texto
      .toLowerCase()
      .split(" ")
      .map((p, i) => (i > 0 && MINUSCULAS.has(p) ? p : p.charAt(0).toUpperCase() + p.slice(1)))
      .join(" ");
}

/** Valor para `<input type="datetime-local">` (agora). */
export function agoraLocal(): string {
   return format(new Date(), "yyyy-MM-dd'T'HH:mm");
}

export function hojeIso(): string {
   return format(new Date(), "yyyy-MM-dd");
}

export function horaAgora(): string {
   return format(new Date(), "HH:mm");
}
