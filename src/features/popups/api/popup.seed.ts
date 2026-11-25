import type { Popup } from "@/features/popups/types/popup.schema";

const CX = "Victor Pansonato";

/** Popups configurados para o ciclo de rematrícula (carga inicial da coleção). */
export function seedPopups(): Popup[] {
   return [
      {
         id: "VINCULO_ENCERRADO",
         nome: "Vínculo encerrado",
         tema: "IMPORTANTE",
         titulo: "Vínculo encerrado",
         mensagem:
            "Infelizmente o prazo de rematrícula terminou e o link de rematrícula foi encerrado. Ainda é possível solicitar a rematrícula fora de prazo até {{fimForaDePrazo}}, mediante aprovação da coordenação do seu curso.",
         botoes: [
            { acao: "SOLICITAR_FORA_DE_PRAZO", rotulo: "Desejo seguir com minha rematrícula fora de prazo", estilo: "PRIMARIO" },
            {
               acao: "APENAS_NAVEGAR",
               rotulo: "Desejo apenas navegar pelo portal",
               apoio: "Consultar notas, boletos e documentos",
               estilo: "SECUNDARIO",
            },
         ],
         regras: {
            ondeAparece: "PORTAL_E_APP",
            frequencia: "A_CADA_ACESSO_ATE_RESPONDER",
            condicao: "PRE_MATRICULA_REMOVIDA",
            dataInicio: null,
            dataFim: null,
            faculdades: ["UniAnchieta · Híbrido", "UniAnchieta · EAD (polos)"],
            cursos: [],
            situacoes: ["Pré-matrícula removida"],
         },
         atualizadoPor: CX,
         atualizadoEm: "2026-11-18T15:42:00",
      },
      {
         id: "VINCULO_NAO_RENOVADO",
         nome: "Vínculo encerrado por não renovação",
         tema: "AVISO",
         titulo: "Vínculo encerrado devido a não renovação da matrícula",
         mensagem:
            "O prazo de rematrícula fora de prazo terminou em {{fimForaDePrazo}} e o seu vínculo com a instituição foi encerrado por não renovação da matrícula. Se quiser continuar seus estudos, você pode pedir o retorno ao curso no próximo período.",
         botoes: [
            { acao: "SOLICITAR_RETORNO", rotulo: "Desejo retornar ao curso no próximo período", estilo: "PRIMARIO" },
            {
               acao: "APENAS_NAVEGAR",
               rotulo: "Desejo apenas navegar pelo portal",
               apoio: "Consultar notas, boletos e documentos",
               estilo: "SECUNDARIO",
            },
         ],
         regras: {
            ondeAparece: "PORTAL_E_APP",
            frequencia: "A_CADA_ACESSO_ATE_RESPONDER",
            condicao: "VINCULO_NAO_RENOVADO",
            dataInicio: null,
            dataFim: null,
            faculdades: ["UniAnchieta · Híbrido", "UniAnchieta · EAD (polos)"],
            cursos: [],
            situacoes: ["Vínculo encerrado · não renovação"],
         },
         atualizadoPor: CX,
         atualizadoEm: "2026-11-18T15:57:00",
      },
   ];
}
