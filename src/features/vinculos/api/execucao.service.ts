import { seedExecucoes } from "@/features/vinculos/api/execucao.seed";
import { ExecucaoListSchema, type Execucao } from "@/features/vinculos/types/execucao.schema";
import { createLocalCollection, latency } from "@/services/local-db/local-db";

const execucoes = createLocalCollection<Execucao>("execucoes", seedExecucoes);

export const execucaoService = {
   /** Endpoint: GET /execucoes (limpeza de pré-matrícula e encerramento por não renovação, mais recentes primeiro) */
   async list(): Promise<Execucao[]> {
      await latency();
      const sorted = execucoes.all().sort((a, b) => b.executadaEm.localeCompare(a.executadaEm));
      return ExecucaoListSchema.parse(sorted);
   },
};
