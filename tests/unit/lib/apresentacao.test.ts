import { describe, expect, it } from "vitest";
import { STATUS_ORDEM } from "@/features/processos/lib/catalogo";
import { statusApresentacao } from "@/features/processos/lib/status-apresentacao";
import { movement, motionTiming } from "@/lib/motion";

describe("Apresentação de processos", () => {
   it("identifica os quatro atores e dá desfecho a todos os estados do contrato", () => {
      expect(Object.keys(statusApresentacao).sort()).toEqual([...STATUS_ORDEM].sort());
      expect(STATUS_ORDEM.slice(0, 4).map(s => statusApresentacao[s].split(" · ")[0])).toEqual([
         "Com o aluno", "Com a coordenação", "Com o responsável", "Com o AVA",
      ]);
   });
   it("respeita a preferência de movimento e o orçamento de entrada", () => {
      expect(movement(true, 30).initial.y).toBe(0);
      expect(movement(false, 30).initial.y).toBe(30);
      expect(motionTiming.exit).toBeLessThan(motionTiming.enter);
      expect(Math.max(...Object.values(motionTiming))).toBeLessThanOrEqual(0.28);
   });
});
