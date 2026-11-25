import { seedEntradas } from "@/features/prazos/api/entrada.seed";
import { nextDay } from "@/features/prazos/lib/entrada.utils";
import { EntradaListSchema, EntradaSchema, type Entrada, type EntradaForm } from "@/features/prazos/types/entrada.schema";
import { createLocalCollection, latency } from "@/services/local-db/local-db";

const entradas = createLocalCollection<Entrada>("entradas", seedEntradas);

export const entradaService = {
   /** Endpoint: GET /entradas */
   async list(): Promise<Entrada[]> {
      await latency();
      const sorted = entradas.all().sort((a, b) => a.inicioAulas.localeCompare(b.inicioAulas));
      return EntradaListSchema.parse(sorted);
   },

   /** Endpoint: POST /entradas  |  PUT /entradas/:id */
   async save(input: EntradaForm & { id?: string }, autor: string): Promise<Entrada> {
      await latency(400, 700);
      const id = input.id ?? `${input.modalidades.includes("PRESENCIAL") ? "PRES" : "EADH"}-${input.codigo.replace("/", "-")}`;
      const entrada: Entrada = {
         ...input,
         id,
         limpezaEm: nextDay(input.fimRematriculaRegular),
         encerramentoVinculoEm: nextDay(input.fimForaDePrazo),
         atualizadoPor: autor,
         atualizadoEm: new Date().toISOString(),
      };
      return EntradaSchema.parse(entradas.upsert(entrada, e => e.id));
   },
};
