/**
 * Carga inicial dos processos. Cada processo é construído passando pelas mesmas
 * transições usadas no sistema (lib/transicoes), com os horários reais de cada etapa.
 */
import type { Modalidade } from "@/features/prazos";
import { CURSOS, EQUIPE, UNIDADES } from "@/features/processos/lib/catalogo";
import * as T from "@/features/processos/lib/transicoes";
import type { Origem, Pessoa, Processo, Status, TipoProcesso } from "@/features/processos/types/processo.schema";
import { pick, seededRandom } from "@/services/local-db/local-db";

const ENTRADAS = {
   "EADH-2026-4": { id: "EADH-2026-4", codigo: "2026/4", fimForaDePrazo: "2026-12-05" },
   "EADH-2026-3": { id: "EADH-2026-3", codigo: "2026/3", fimForaDePrazo: "2026-08-28" },
   "PRES-2026-2": { id: "PRES-2026-2", codigo: "2026/2", fimForaDePrazo: "2026-09-18" },
} as const;

type EntradaKey = keyof typeof ENTRADAS;

const PRIMEIROS = [
   "GABRIELLY",
   "ANA CLARA",
   "LUCAS",
   "MATHEUS",
   "BEATRIZ",
   "JOÃO PEDRO",
   "LARISSA",
   "GUSTAVO",
   "FERNANDA",
   "RAFAEL",
   "JÚLIA",
   "BRUNO",
   "MARIANA",
   "THIAGO",
   "CAMILA",
   "VINÍCIUS",
   "ISABELA",
   "LEONARDO",
   "AMANDA",
   "GABRIEL",
   "LETÍCIA",
   "FELIPE",
   "BIANCA",
   "RODRIGO",
   "NATÁLIA",
   "DIEGO",
   "CAROLINA",
   "EDUARDO",
   "VITÓRIA",
   "HENRIQUE",
   "SOFIA",
   "PEDRO HENRIQUE",
   "ALINE",
   "DANIEL",
   "YASMIN",
   "CAIO",
   "RAQUEL",
   "MURILO",
   "TAÍS",
   "ANDRÉ",
   "LUANA",
   "IGOR",
   "PAMELA",
   "WESLEY",
   "KAREN",
   "OTÁVIO",
];
const SOBRENOMES = [
   "TAVARES PRADO",
   "OLIVEIRA SANTOS",
   "SOUZA LIMA",
   "FERREIRA COSTA",
   "ALMEIDA ROCHA",
   "PEREIRA DIAS",
   "RODRIGUES MARTINS",
   "CARVALHO NUNES",
   "GOMES RIBEIRO",
   "BARBOSA MOURA",
   "ARAÚJO CAMPOS",
   "CORREIA FREITAS",
   "MENDES TEIXEIRA",
   "CASTRO VIEIRA",
   "PINTO MACHADO",
   "CARDOSO LOPES",
   "MONTEIRO CUNHA",
   "RAMOS BATISTA",
   "FREITAS DUARTE",
   "MOREIRA SALES",
   "NASCIMENTO REIS",
   "BORGES MOTA",
   "SIQUEIRA PRADO",
   "ANDRADE FONSECA",
   "CAMARGO BUENO",
   "VALENTE AGUIAR",
   "LEMOS BRANDÃO",
];

interface Spec {
   status: Status;
   tipo: TipoProcesso;
   modalidade: Modalidade;
   curso: string;
   serie: number;
   /** Abertura: horas atrás (número) ou data absoluta. */
   aberto: number | string;
   /** Horas entre etapas: assinatura, decisão, efetivação, aceite AVA. */
   passos?: [number?, number?, number?, number?];
   resp?: Pessoa;
   entrada?: EntradaKey;
   motivo?: string;
   integradas?: number;
   lembreteCoord?: boolean;
   lembreteAssinatura?: boolean;
   conferida?: boolean;
   presencial?: boolean;
   canalSistema?: boolean;
}

const [JULIANA, CAMILA, RAFAEL] = EQUIPE.CAPTACAO as [Pessoa, Pessoa, Pessoa];
const [PATRICIA, DEBORA] = EQUIPE.ANALISES_RETORNO as [Pessoa, Pessoa];
const [FERNANDA, BRUNA] = EQUIPE.ANALISES_TRANSFERENCIA as [Pessoa, Pessoa];
const [RENATA, ALINE] = EQUIPE.SECRETARIA as [Pessoa, Pessoa];

const C = (sigla: string) => CURSOS.find(c => c.sigla === sigla)!.nome;

const SPECS: Spec[] = [
   // Aguardando assinatura do aluno
   { status: "AGUARDANDO_ASSINATURA", tipo: "REMATRICULA", modalidade: "EAD", curso: C("PED"), serie: 3, aberto: 20, resp: RENATA },
   {
      status: "AGUARDANDO_ASSINATURA",
      tipo: "REMATRICULA",
      modalidade: "HIBRIDO",
      curso: C("ENF"),
      serie: 5,
      aberto: 66,
      resp: ALINE,
      lembreteAssinatura: true,
   },
   { status: "AGUARDANDO_ASSINATURA", tipo: "MATRICULA_CALOURO", modalidade: "EAD", curso: C("ADS"), serie: 1, aberto: 6, resp: JULIANA },
   {
      status: "AGUARDANDO_ASSINATURA",
      tipo: "PORTADOR_DE_DIPLOMA",
      modalidade: "EAD",
      curso: C("ADM"),
      serie: 3,
      aberto: 30,
      resp: PATRICIA,
   },
   {
      status: "AGUARDANDO_ASSINATURA",
      tipo: "TRANSFERENCIA_EXTERNA",
      modalidade: "HIBRIDO",
      curso: C("EDF"),
      serie: 4,
      aberto: 70,
      resp: FERNANDA,
      lembreteAssinatura: true,
   },

   // Aguardando coordenação
   {
      status: "AGUARDANDO_COORDENACAO",
      tipo: "MATRICULA_CALOURO",
      modalidade: "EAD",
      curso: C("ADM"),
      serie: 1,
      aberto: 40,
      passos: [3],
      resp: JULIANA,
      lembreteCoord: true,
   },
   {
      status: "AGUARDANDO_COORDENACAO",
      tipo: "REMATRICULA",
      modalidade: "HIBRIDO",
      curso: C("CCO"),
      serie: 6,
      aberto: 34,
      passos: [4],
      resp: RENATA,
      conferida: true,
   },
   {
      status: "AGUARDANDO_COORDENACAO",
      tipo: "RETORNO_AO_CURSO",
      modalidade: "EAD",
      curso: C("ADM"),
      serie: 5,
      aberto: 18,
      passos: [2],
      resp: PATRICIA,
   },
   {
      status: "AGUARDANDO_COORDENACAO",
      tipo: "TRANSFERENCIA_INTERNA",
      modalidade: "HIBRIDO",
      curso: C("ADM"),
      serie: 3,
      aberto: 9,
      passos: [1],
      resp: BRUNA,
   },
   {
      status: "AGUARDANDO_COORDENACAO",
      tipo: "MATRICULA_CALOURO",
      modalidade: "EAD",
      curso: C("PED"),
      serie: 1,
      aberto: 26,
      passos: [5],
      resp: CAMILA,
      conferida: true,
   },
   {
      status: "AGUARDANDO_COORDENACAO",
      tipo: "REMATRICULA",
      modalidade: "EAD",
      curso: C("GRH"),
      serie: 3,
      aberto: 12,
      passos: [2],
      resp: ALINE,
   },
   {
      status: "AGUARDANDO_COORDENACAO",
      tipo: "PORTADOR_DE_DIPLOMA",
      modalidade: "EAD",
      curso: C("LOG"),
      serie: 2,
      aberto: 50,
      passos: [20],
      resp: DEBORA,
      lembreteCoord: true,
      conferida: true,
   },

   // Aprovados aguardando efetivação
   {
      status: "AGUARDANDO_EFETIVACAO",
      tipo: "MATRICULA_CALOURO",
      modalidade: "EAD",
      curso: C("ADM"),
      serie: 1,
      aberto: 30,
      passos: [4, 9],
      resp: JULIANA,
      conferida: true,
   },
   {
      status: "AGUARDANDO_EFETIVACAO",
      tipo: "MATRICULA_CALOURO",
      modalidade: "HIBRIDO",
      curso: C("ENF"),
      serie: 1,
      aberto: 52,
      passos: [4, 10],
      resp: JULIANA,
      conferida: true,
   },
   {
      status: "AGUARDANDO_EFETIVACAO",
      tipo: "RETORNO_AO_CURSO",
      modalidade: "EAD",
      curso: C("CCO"),
      serie: 4,
      aberto: 75,
      passos: [8, 20],
      resp: PATRICIA,
      conferida: true,
   },
   {
      status: "AGUARDANDO_EFETIVACAO",
      tipo: "PORTADOR_DE_DIPLOMA",
      modalidade: "EAD",
      curso: C("ADS"),
      serie: 2,
      aberto: 28,
      passos: [3, 9],
      resp: PATRICIA,
   },
   {
      status: "AGUARDANDO_EFETIVACAO",
      tipo: "REMATRICULA",
      modalidade: "EAD",
      curso: C("ADM"),
      serie: 7,
      aberto: 44,
      passos: [2, 6],
      resp: RENATA,
      conferida: true,
      canalSistema: true,
   },

   // Na fila da Integração AVA
   {
      status: "AGUARDANDO_AVA",
      tipo: "MATRICULA_CALOURO",
      modalidade: "EAD",
      curso: C("LOG"),
      serie: 1,
      aberto: 100,
      passos: [5, 20, 60],
      resp: RAFAEL,
      conferida: true,
   },
   {
      status: "AGUARDANDO_AVA",
      tipo: "RETORNO_AO_CURSO",
      modalidade: "HIBRIDO",
      curso: C("ADM"),
      serie: 6,
      aberto: 80,
      passos: [3, 15, 40],
      resp: DEBORA,
      integradas: 2,
      conferida: true,
   },
   {
      status: "AGUARDANDO_AVA",
      tipo: "REMATRICULA",
      modalidade: "EAD",
      curso: C("PED"),
      serie: 5,
      aberto: 88,
      passos: [1, 10, 46],
      resp: ALINE,
      conferida: true,
   },
   {
      status: "AGUARDANDO_AVA",
      tipo: "TRANSFERENCIA_EXTERNA",
      modalidade: "EAD",
      curso: C("ADS"),
      serie: 3,
      aberto: 160,
      passos: [6, 30, 120],
      resp: FERNANDA,
      conferida: true,
   },
   {
      status: "AGUARDANDO_AVA",
      tipo: "MATRICULA_CALOURO",
      modalidade: "HIBRIDO",
      curso: C("EDF"),
      serie: 1,
      aberto: 90,
      passos: [4, 12, 70],
      resp: CAMILA,
      integradas: 1,
   },
   {
      status: "AGUARDANDO_AVA",
      tipo: "REMATRICULA",
      modalidade: "HIBRIDO",
      curso: C("CCO"),
      serie: 4,
      aberto: 90,
      passos: [2, 8, 52],
      resp: RENATA,
      conferida: true,
      presencial: true,
   },

   // Concluídos (entrada atual)
   {
      status: "CONCLUIDO",
      tipo: "MATRICULA_CALOURO",
      modalidade: "EAD",
      curso: C("ADM"),
      serie: 1,
      aberto: 410,
      passos: [6, 18, 30, 8],
      resp: JULIANA,
      conferida: true,
   },
   {
      status: "CONCLUIDO",
      tipo: "MATRICULA_CALOURO",
      modalidade: "EAD",
      curso: C("PED"),
      serie: 1,
      aberto: 380,
      passos: [2, 20, 26, 5],
      resp: CAMILA,
      conferida: true,
   },
   {
      status: "CONCLUIDO",
      tipo: "RETORNO_AO_CURSO",
      modalidade: "EAD",
      curso: C("GRH"),
      serie: 3,
      aberto: 350,
      passos: [10, 22, 48, 20],
      resp: PATRICIA,
      conferida: true,
   },
   {
      status: "CONCLUIDO",
      tipo: "PORTADOR_DE_DIPLOMA",
      modalidade: "HIBRIDO",
      curso: C("ADM"),
      serie: 3,
      aberto: 300,
      passos: [4, 12, 30, 6],
      resp: DEBORA,
      conferida: true,
   },
   {
      status: "CONCLUIDO",
      tipo: "TRANSFERENCIA_EXTERNA",
      modalidade: "EAD",
      curso: C("CCO"),
      serie: 5,
      aberto: 280,
      passos: [5, 26, 40, 10],
      resp: FERNANDA,
      conferida: true,
   },
   {
      status: "CONCLUIDO",
      tipo: "MATRICULA_CALOURO",
      modalidade: "HIBRIDO",
      curso: C("ENF"),
      serie: 1,
      aberto: 260,
      passos: [3, 14, 22, 4],
      resp: RAFAEL,
      conferida: true,
   },
   {
      status: "CONCLUIDO",
      tipo: "REMATRICULA",
      modalidade: "EAD",
      curso: C("ADS"),
      serie: 4,
      aberto: 92,
      passos: [1, 6, 14, 7],
      resp: RENATA,
      conferida: true,
   },
   {
      status: "CONCLUIDO",
      tipo: "REMATRICULA",
      modalidade: "EAD",
      curso: C("LOG"),
      serie: 3,
      aberto: 86,
      passos: [2, 9, 10, 12],
      resp: ALINE,
      conferida: true,
   },
   {
      status: "CONCLUIDO",
      tipo: "TRANSFERENCIA_INTERNA",
      modalidade: "EAD",
      curso: C("ADM"),
      serie: 4,
      aberto: 220,
      passos: [8, 20, 26, 9],
      resp: BRUNA,
      conferida: true,
   },

   // Negados / cancelados
   {
      status: "NEGADO",
      tipo: "MATRICULA_CALOURO",
      modalidade: "EAD",
      curso: C("GRH"),
      serie: 1,
      aberto: 140,
      passos: [4, 26],
      resp: CAMILA,
      conferida: true,
      motivo: "Mais de 40% do bimestre já ministrado. Orientar o ingresso na entrada 2027/71.",
   },
   {
      status: "NEGADO",
      tipo: "TRANSFERENCIA_INTERNA",
      modalidade: "HIBRIDO",
      curso: C("ENF"),
      serie: 5,
      aberto: 210,
      passos: [10, 30],
      resp: BRUNA,
      conferida: true,
      motivo: "Estágio supervisionado da série já iniciado, sem vaga de campo disponível. Recomendo ingresso na próxima entrada.",
   },
   {
      status: "CANCELADO",
      tipo: "REMATRICULA",
      modalidade: "EAD",
      curso: C("ADS"),
      serie: 2,
      aberto: 96,
      resp: ALINE,
      motivo: "Aluno desistiu da rematrícula pelo atendimento (ticket 6213682).",
   },

   // Histórico · Presencial 2026/2
   {
      status: "CONCLUIDO",
      tipo: "MATRICULA_CALOURO",
      modalidade: "PRESENCIAL",
      curso: C("DIR"),
      serie: 1,
      aberto: "2026-08-24T09:12:00",
      passos: [3, 20, 26, 6],
      resp: JULIANA,
      entrada: "PRES-2026-2",
      conferida: true,
   },
   {
      status: "CONCLUIDO",
      tipo: "MATRICULA_CALOURO",
      modalidade: "PRESENCIAL",
      curso: C("BIO"),
      serie: 1,
      aberto: "2026-08-25T14:40:00",
      passos: [5, 16, 20, 4],
      resp: CAMILA,
      entrada: "PRES-2026-2",
      conferida: true,
   },
   {
      status: "CONCLUIDO",
      tipo: "REMATRICULA",
      modalidade: "PRESENCIAL",
      curso: C("PSI"),
      serie: 6,
      aberto: "2026-08-23T10:05:00",
      passos: [2, 10, 22, 8],
      resp: RENATA,
      entrada: "PRES-2026-2",
      conferida: true,
   },
   {
      status: "CONCLUIDO",
      tipo: "TRANSFERENCIA_EXTERNA",
      modalidade: "PRESENCIAL",
      curso: C("ECV"),
      serie: 3,
      aberto: "2026-08-27T16:22:00",
      passos: [6, 30, 40, 9],
      resp: FERNANDA,
      entrada: "PRES-2026-2",
      conferida: true,
   },
   {
      status: "CONCLUIDO",
      tipo: "RETORNO_AO_CURSO",
      modalidade: "PRESENCIAL",
      curso: C("ENF"),
      serie: 7,
      aberto: "2026-09-01T08:47:00",
      passos: [4, 12, 26, 5],
      resp: PATRICIA,
      entrada: "PRES-2026-2",
      conferida: true,
   },
   {
      status: "CONCLUIDO",
      tipo: "REMATRICULA",
      modalidade: "PRESENCIAL",
      curso: C("ADM"),
      serie: 4,
      aberto: "2026-08-24T11:30:00",
      passos: [1, 8, 18, 6],
      resp: ALINE,
      entrada: "PRES-2026-2",
      conferida: true,
   },
   {
      status: "NEGADO",
      tipo: "MATRICULA_CALOURO",
      modalidade: "PRESENCIAL",
      curso: C("DIR"),
      serie: 1,
      aberto: "2026-09-14T15:03:00",
      passos: [6, 22],
      resp: RAFAEL,
      entrada: "PRES-2026-2",
      conferida: true,
      motivo: "Ingresso a 4 dias do fim do prazo fora de prazo, com primeira avaliação já aplicada.",
   },

   // Histórico · EAD e Híbrido 2026/3
   {
      status: "CONCLUIDO",
      tipo: "MATRICULA_CALOURO",
      modalidade: "EAD",
      curso: C("ADS"),
      serie: 1,
      aberto: "2026-08-03T10:10:00",
      passos: [4, 18, 22, 5],
      resp: JULIANA,
      entrada: "EADH-2026-3",
      conferida: true,
   },
   {
      status: "CONCLUIDO",
      tipo: "REMATRICULA",
      modalidade: "HIBRIDO",
      curso: C("ADM"),
      serie: 5,
      aberto: "2026-08-10T09:00:00",
      passos: [2, 12, 20, 6],
      resp: RENATA,
      entrada: "EADH-2026-3",
      conferida: true,
   },
   {
      status: "CONCLUIDO",
      tipo: "PORTADOR_DE_DIPLOMA",
      modalidade: "EAD",
      curso: C("PED"),
      serie: 3,
      aberto: "2026-08-05T13:25:00",
      passos: [6, 20, 30, 10],
      resp: DEBORA,
      entrada: "EADH-2026-3",
      conferida: true,
   },
   {
      status: "CONCLUIDO",
      tipo: "REMATRICULA",
      modalidade: "EAD",
      curso: C("CCO"),
      serie: 2,
      aberto: "2026-08-12T17:42:00",
      passos: [3, 9, 15, 7],
      resp: ALINE,
      entrada: "EADH-2026-3",
      conferida: true,
   },

   // Negociação online: acordo financeiro fechado depois do prazo de matrícula
   { status: "AGUARDANDO_ASSINATURA", tipo: "NEGOCIACAO_ONLINE", modalidade: "EAD", curso: C("ADM"), serie: 4, aberto: 14, resp: RENATA },
   {
      status: "AGUARDANDO_COORDENACAO",
      tipo: "NEGOCIACAO_ONLINE",
      modalidade: "EAD",
      curso: C("ADS"),
      serie: 3,
      aberto: 30,
      passos: [3],
      resp: ALINE,
      conferida: true,
   },
   {
      status: "AGUARDANDO_EFETIVACAO",
      tipo: "NEGOCIACAO_ONLINE",
      modalidade: "HIBRIDO",
      curso: C("PED"),
      serie: 5,
      aberto: 52,
      passos: [4, 18],
      resp: RENATA,
      conferida: true,
   },
   {
      status: "CONCLUIDO",
      tipo: "NEGOCIACAO_ONLINE",
      modalidade: "EAD",
      curso: C("GRH"),
      serie: 2,
      aberto: 160,
      passos: [5, 22, 30, 8],
      resp: ALINE,
      conferida: true,
   },
];

function origemDe(tipo: TipoProcesso, i: number): Origem {
   if (tipo === "MATRICULA_CALOURO") return "SISTEMA_MATRICULAS";
   if (tipo === "REMATRICULA") return i % 3 === 0 ? "APP_ALUNO" : "PORTAL_ALUNO";
   if (tipo === "NEGOCIACAO_ONLINE") return "PORTAL_ALUNO";
   return "SISTEMA_ANALISES";
}

function raDe(tipo: TipoProcesso, serie: number, random: () => number): string {
   const ano =
      tipo === "MATRICULA_CALOURO" || tipo === "PORTADOR_DE_DIPLOMA" || tipo.startsWith("TRANSFERENCIA_EXTERNA")
         ? 26
         : Math.max(21, 26 - Math.ceil(serie / 2));
   return `${ano}${String(Math.floor(random() * 99999)).padStart(5, "0")}`;
}

function hoursAgo(h: number): string {
   return new Date(Date.now() - h * 3_600_000).toISOString();
}

function plus(iso: string, h: number): string {
   return new Date(new Date(iso).getTime() + h * 3_600_000).toISOString();
}

export function seedProcessos(): Processo[] {
   const random = seededRandom(2607454);
   const ingrid = { nome: EQUIPE.AVA.nome, setor: EQUIPE.AVA.setor };

   return SPECS.map((spec, i) => {
      const nome = `${PRIMEIROS[i % PRIMEIROS.length]} ${SOBRENOMES[(i * 7 + 3) % SOBRENOMES.length]}`;
      const ra = raDe(spec.tipo, spec.serie, random);
      const resp = spec.resp ?? JULIANA;
      const entrada = ENTRADAS[spec.entrada ?? "EADH-2026-4"];
      const abertura = typeof spec.aberto === "number" ? hoursAgo(spec.aberto) : new Date(spec.aberto).toISOString();
      const respAtor = { nome: resp.nome, setor: resp.setor };
      const [hAss = 2, hDec = 8, hEfe = 12, hAva = 6] = spec.passos ?? [];

      let p = T.abrir(
         {
            ra,
            nome,
            email: `${ra}@escolas.anchieta.br`,
            celular: `(11) 9${Math.floor(1000 + random() * 8999)}-${Math.floor(1000 + random() * 8999)}`,
            curso: spec.curso,
            modalidade: spec.modalidade,
            serie: `${spec.serie}º SEMESTRE`,
            unidade: pick(random, UNIDADES[spec.modalidade]),
            tipo: spec.tipo,
            origem: origemDe(spec.tipo, i),
            responsavel: resp,
            entrada,
            seq: 104180 + i * 3,
         },
         { at: abertura, ator: spec.tipo === "REMATRICULA" ? { nome, setor: "Aluno" } : respAtor },
      );

      if (spec.status === "CANCELADO") {
         p = T.reenviarDeclaracao(p, { at: plus(abertura, 48), ator: { nome: "Sistema", setor: "Automação" } });
         return T.cancelar(p, { at: plus(abertura, 72), ator: respAtor }, spec.motivo ?? "Cancelado a pedido do aluno.");
      }

      if (spec.lembreteAssinatura) {
         p = T.reenviarDeclaracao(p, { at: plus(abertura, 48), ator: { nome: "Sistema", setor: "Automação" } });
      }
      if (spec.status === "AGUARDANDO_ASSINATURA") return p;

      const tAss = plus(abertura, hAss);
      p = T.assinar(
         p,
         { at: tAss, ator: { nome: RENATA.nome, setor: RENATA.setor } },
         spec.presencial ? "PRESENCIAL" : "DIGITAL",
         `177.${40 + i}.${(i * 13) % 255}.${(i * 29) % 255}`,
      );
      if (spec.conferida)
         p = T.conferirDocumento(p, { at: plus(tAss, 1.5), ator: { nome: i % 2 ? ALINE.nome : RENATA.nome, setor: RENATA.setor } });

      if (spec.lembreteCoord) p = T.lembrarCoordenacao(p, { at: plus(tAss, 24), ator: { nome: "Sistema", setor: "Automação" } });
      if (spec.status === "AGUARDANDO_COORDENACAO") return p;

      const tDec = plus(tAss, hDec);
      const coordAtor = { nome: p.coordenador.nome, setor: "Coordenação de curso" };
      if (spec.status === "NEGADO") return T.decidir(p, { at: tDec, ator: coordAtor }, "NEGADO", "EMAIL", spec.motivo);
      p = T.decidir(p, { at: tDec, ator: coordAtor }, "APROVADO", spec.canalSistema ? "SISTEMA" : "EMAIL");
      if (spec.status === "AGUARDANDO_EFETIVACAO") return p;

      const tEfe = plus(tDec, hEfe);
      p = T.efetivar(p, { at: tEfe, ator: respAtor });
      if (spec.status === "AGUARDANDO_AVA") {
         const n = spec.integradas ?? 0;
         p.disciplinas.slice(0, n).forEach((d, k) => {
            p = T.marcarDisciplina(p, { at: plus(tEfe, 1 + k * 0.2), ator: ingrid }, d.codigo, true);
         });
         return p;
      }

      return T.concluirAva(p, { at: plus(tEfe, hAva), ator: ingrid });
   });
}
