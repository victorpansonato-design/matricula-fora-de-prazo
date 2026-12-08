import { codigoEntrada, codigosEntrada, rotuloEntrada } from "@/features/prazos";
import { describe, expect, it } from "vitest";

describe("código oficial da entrada", () => {
   it("Presencial usa o período direto (2027/1 e 2027/2)", () => {
      expect(codigoEntrada("2027/1", "PRESENCIAL")).toBe("2027/1");
      expect(codigoEntrada("2027/2", "PRESENCIAL")).toBe("2027/2");
   });

   it("Híbrido vai de 2027/21 a 2027/24 e EAD de 2027/71 a 2027/74", () => {
      expect(["1", "2", "3", "4"].map(n => codigoEntrada(`2027/${n}`, "HIBRIDO"))).toEqual(["2027/21", "2027/22", "2027/23", "2027/24"]);
      expect(["1", "2", "3", "4"].map(n => codigoEntrada(`2027/${n}`, "EAD"))).toEqual(["2027/71", "2027/72", "2027/73", "2027/74"]);
   });

   it("aceita um código já completo sem duplicar o prefixo", () => {
      expect(codigoEntrada("2027/23", "HIBRIDO")).toBe("2027/23");
      expect(codigoEntrada("2027/73", "EAD")).toBe("2027/73");
   });

   it("entrada compartilhada lista cada modalidade com o seu código", () => {
      const entrada = { codigo: "2026/4", modalidades: ["EAD", "HIBRIDO"] as ("EAD" | "HIBRIDO")[] };
      expect(codigosEntrada(entrada)).toBe("2026/24 · 2026/74");
      expect(rotuloEntrada(entrada)).toBe("Híbrido 2026/24 · EAD 2026/74");
   });
});
