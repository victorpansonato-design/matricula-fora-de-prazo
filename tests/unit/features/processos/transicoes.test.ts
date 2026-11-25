import { describe, expect, it } from "vitest";
import * as T from "@/features/processos/lib/transicoes";
import { EQUIPE } from "@/features/processos/lib/catalogo";

const entrada = { id: "EADH-2026-4", codigo: "2026/4", fimForaDePrazo: "2026-12-05" };
const ator = { nome: "Juliana Ferreira", setor: "Captação" };

function abrir() {
   return T.abrir(
      {
         ra: "2607454",
         nome: "gabrielly tavares prado",
         email: "2607454@escolas.anchieta.br",
         celular: "(11) 96301-1381",
         curso: "BACHARELADO EM ADMINISTRAÇÃO",
         modalidade: "EAD",
         serie: "1º SEMESTRE",
         unidade: "POLO JUNDIAÍ - CENTRO",
         tipo: "MATRICULA_CALOURO",
         origem: "SISTEMA_MATRICULAS",
         responsavel: EQUIPE.CAPTACAO[0],
         entrada,
      },
      { at: "2026-11-24T10:00:00.000Z", ator },
   );
}

describe("transições do processo fora de prazo", () => {
   it("abre aguardando assinatura, com nome em maiúsculas e declaração enviada por e-mail e push", () => {
      const p = abrir();
      expect(p.status).toBe("AGUARDANDO_ASSINATURA");
      expect(p.aluno.nome).toBe("GABRIELLY TAVARES PRADO");
      expect(p.envios.filter(e => e.templateId === "ALUNO_DECLARACAO_ASSINATURA").map(e => e.canal)).toEqual(["EMAIL", "PUSH"]);
      expect(p.disciplinas.length).toBeGreaterThan(0);
   });

   it("ao assinar, envia o e-mail urgente à coordenação do curso", () => {
      const p = T.assinar(abrir(), { at: "2026-11-24T12:00:00.000Z", ator }, "DIGITAL");
      expect(p.status).toBe("AGUARDANDO_COORDENACAO");
      const coord = p.envios.find(e => e.templateId === "COORD_SOLICITACAO");
      expect(coord?.para).toBe("coord.administracao@anchieta.br");
      expect(p.coordenacao.notificadoEm).not.toBeNull();
   });

   it("aprovação notifica o responsável fixo e o aluno; efetivação manda para o AVA; aceite conclui", () => {
      let p = T.assinar(abrir(), { at: "2026-11-24T12:00:00.000Z", ator }, "DIGITAL");
      p = T.decidir(p, { at: "2026-11-24T15:00:00.000Z", ator: { nome: p.coordenador.nome, setor: "Coordenação" } }, "APROVADO", "EMAIL");
      expect(p.status).toBe("AGUARDANDO_EFETIVACAO");
      expect(p.envios.find(e => e.templateId === "RESP_APROVADO")?.para).toBe("juliana.ferreira@anchieta.br");

      p = T.efetivar(p, { at: "2026-11-24T16:00:00.000Z", ator });
      expect(p.status).toBe("AGUARDANDO_AVA");
      expect(p.envios.some(e => e.templateId === "AVA_NOVA_INTEGRACAO")).toBe(true);

      p = T.concluirAva(p, { at: "2026-11-24T18:00:00.000Z", ator: { nome: "Ingrid Macan", setor: "Integração AVA" } });
      expect(p.status).toBe("CONCLUIDO");
      expect(p.disciplinas.every(d => d.integrada)).toBe(true);
      expect(p.envios.filter(e => e.templateId === "ALUNO_ACESSO_LIBERADO")).toHaveLength(2);
   });

   it("negativa encerra o processo e guarda o motivo", () => {
      const p = T.decidir(
         T.assinar(abrir(), { at: "2026-11-24T12:00:00.000Z", ator }, "DIGITAL"),
         { at: "2026-11-24T15:00:00.000Z", ator },
         "NEGADO",
         "SISTEMA",
         "Mais de 40% do bimestre já ministrado.",
      );
      expect(p.status).toBe("NEGADO");
      expect(p.coordenacao.motivo).toBe("Mais de 40% do bimestre já ministrado.");
      expect(p.envios.some(e => e.templateId === "ALUNO_NEGADO")).toBe(true);
   });
});
