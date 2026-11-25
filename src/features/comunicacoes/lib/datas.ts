import { format, isValid, parse, subDays } from "date-fns";
import { formatOutlookDate } from "@/lib/format";

const FORMATOS = ["dd/MM/yyyy 'às' HH:mm", "dd/MM/yyyy HH:mm", "dd/MM/yyyy"];

/** Lê DATA_ENVIO ("25/11/2026 às 12:23"). Sem valor válido, usa `fallback`. */
export function parseDataEnvio(value: string | undefined, fallback: Date): Date {
   if (value) {
      for (const formato of FORMATOS) {
         const date = parse(value, formato, fallback);
         if (isValid(date)) return date;
      }
   }
   return fallback;
}

/** "Qua, 25/11/2026 12:23" - cabeçalho do Outlook. */
export function dataOutlook(date: Date): string {
   return formatOutlookDate(date);
}

/** "25/11/2026" - data dos avisos no app. */
export function dataAviso(date: Date, diasAtras = 0): string {
   return format(subDays(date, diasAtras), "dd/MM/yyyy");
}
