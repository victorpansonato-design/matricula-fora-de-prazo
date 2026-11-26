import { describe, expect, it } from "vitest";
import { nomeExibicao, textoAcademico } from "@/features/processos/components/apresentacao-processo";

describe("apresentação de processos", () => {
   it("apresenta nomes cadastrados em caixa alta com partículas e acentos", () => {
      expect(nomeExibicao("JOÃO DA SILVA E ANA D’ÁVILA")).toBe("João da Silva e Ana D’Ávila");
      expect(nomeExibicao("Ana Luísa de Sá")).toBe("Ana Luísa de Sá");
   });

   it("mantém siglas e ordinais nos dados acadêmicos", () => {
      expect(textoAcademico("POLO EAD")).toBe("Polo EAD");
      expect(textoAcademico("2º SEMESTRE")).toBe("2º semestre");
   });
});
