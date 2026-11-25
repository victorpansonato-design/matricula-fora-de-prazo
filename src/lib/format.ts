import { differenceInCalendarDays, differenceInHours, format, formatDistanceToNowStrict, isValid, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

type DateInput = string | Date | null | undefined;

function toDate(value: DateInput): Date | null {
   if (!value) return null;
   const date = typeof value === "string" ? parseISO(value) : value;
   return isValid(date) ? date : null;
}

/** 25/11/2026 */
export function formatDate(value: DateInput): string {
   const date = toDate(value);
   return date ? format(date, "dd/MM/yyyy") : "-";
}

/** 25/11 */
export function formatDayMonth(value: DateInput): string {
   const date = toDate(value);
   return date ? format(date, "dd/MM") : "-";
}

/** 25/11/2026 às 14:32 */
export function formatDateTime(value: DateInput): string {
   const date = toDate(value);
   return date ? format(date, "dd/MM/yyyy 'às' HH:mm") : "-";
}

/** Qua, 25/11/2026 12:23 (cabeçalho do Outlook) */
export function formatOutlookDate(value: DateInput): string {
   const date = toDate(value);
   if (!date) return "-";
   const weekday = format(date, "EEE", { locale: ptBR });
   return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1, 3)}, ${format(date, "dd/MM/yyyy HH:mm")}`;
}

/** 25 de novembro de 2026 */
export function formatLongDate(value: DateInput): string {
   const date = toDate(value);
   return date ? format(date, "d 'de' MMMM 'de' yyyy", { locale: ptBR }) : "-";
}

/** há 3 horas */
export function formatRelative(value: DateInput): string {
   const date = toDate(value);
   if (!date) return "-";
   const diff = Date.now() - date.getTime();
   if (Math.abs(diff) < 60_000) return "agora";
   return formatDistanceToNowStrict(date, { locale: ptBR, addSuffix: true });
}

export function hoursSince(value: DateInput): number {
   const date = toDate(value);
   return date ? differenceInHours(new Date(), date) : 0;
}

/** Dias corridos de hoje até a data (negativo quando já passou). */
export function daysUntil(value: DateInput): number {
   const date = toDate(value);
   return date ? differenceInCalendarDays(date, new Date()) : 0;
}

/** "Ingrid Macan" → "IM" */
export function initials(name: string): string {
   return name
      .replace(/^((Prof(a)?|Dr(a)?|Me|Ma)\.\s*)+/gi, "")
      .split(" ")
      .filter(part => part.length > 2)
      .slice(0, 2)
      .map(part => part[0]?.toUpperCase() ?? "")
      .join("");
}

/** "GABRIELLY TAVARES PRADO" → "Gabrielly" (saudação de e-mail/push). */
export function firstName(fullName: string): string {
   const first = fullName.trim().split(/\s+/)[0] ?? "";
   return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
}

export function plural(count: number, singular: string, pluralForm: string): string {
   return `${count.toLocaleString("pt-BR")} ${count === 1 ? singular : pluralForm}`;
}

export function formatNumber(value: number): string {
   return value.toLocaleString("pt-BR");
}

export function formatPercent(value: number, digits = 0): string {
   return `${(value * 100).toLocaleString("pt-BR", { maximumFractionDigits: digits, minimumFractionDigits: digits })}%`;
}
