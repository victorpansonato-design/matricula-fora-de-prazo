import type { Modalidade } from "@/features/prazos";
import { CURSOS, UNIDADES } from "@/features/processos";
import type { AlunoImpactado, Execucao, SituacaoAluno } from "@/features/vinculos/types/execucao.schema";
import { pick, seededRandom } from "@/services/local-db/local-db";
import { addMinutes, format, parseISO } from "date-fns";

const PRIMEIROS = [
   "ADRIANA",
   "ALEXANDRE",
   "ALICE",
   "ANA BEATRIZ",
   "ANA JÚLIA",
   "ANDERSON",
   "ANTÔNIO",
   "ARTHUR",
   "BÁRBARA",
   "BRENDA",
   "BRUNA",
   "CAIO",
   "CARLOS EDUARDO",
   "CAROLINE",
   "CÍNTIA",
   "CLÁUDIA",
   "CRISTIANO",
   "DANIELA",
   "DAVI",
   "DÉBORA",
   "DOUGLAS",
   "EDSON",
   "ELAINE",
   "EMANUELLE",
   "ÉRICA",
   "EVANDRO",
   "FABIANA",
   "FÁBIO",
   "FLÁVIA",
   "GABRIELA",
   "GEOVANA",
   "GISELE",
   "GIOVANNI",
   "HELENA",
   "HUGO",
   "ISADORA",
   "JAQUELINE",
   "JÉSSICA",
   "JOÃO VITOR",
   "JONATHAN",
   "JOSÉ CARLOS",
   "JULIANO",
   "KAIQUE",
   "KELLY",
   "LAÍS",
   "LAURA",
   "LEANDRO",
   "LÍVIA",
   "LORENA",
   "LUCAS GABRIEL",
   "LUIZ FERNANDO",
   "MAICON",
   "MANUELA",
   "MARCELA",
   "MARCOS",
   "MARIA EDUARDA",
   "MAYARA",
   "MICHELE",
   "MILENA",
   "NATHALIA",
   "NICOLAS",
   "PATRÍCIA",
   "PAULO",
   "PRISCILA",
   "RAFAELA",
   "REBECA",
   "RENAN",
   "RICARDO",
   "ROBERTA",
   "SABRINA",
   "SAMUEL",
   "SIMONE",
   "TATIANE",
   "THAÍS",
   "TIAGO",
   "VALÉRIA",
   "VANESSA",
   "VICTOR HUGO",
   "VIVIANE",
   "WAGNER",
];

const SOBRENOMES = [
   "ABREU",
   "AGUIAR",
   "ALVES",
   "AMARAL",
   "ANTUNES",
   "AZEVEDO",
   "BARROS",
   "BASTOS",
   "BATISTA",
   "BELTRAME",
   "BRAGA",
   "BRITO",
   "CABRAL",
   "CALDEIRA",
   "CAMPOS",
   "CARDOSO",
   "CARNEIRO",
   "CASTRO",
   "CAVALCANTI",
   "COELHO",
   "CORDEIRO",
   "COSTA",
   "CRUZ",
   "DIAS",
   "DOMINGUES",
   "ESTEVES",
   "FARIA",
   "FERRAZ",
   "FIGUEIREDO",
   "FONSECA",
   "FRANCO",
   "GALVÃO",
   "GARCIA",
   "GUIMARÃES",
   "LACERDA",
   "LEITE",
   "LIMA",
   "MACEDO",
   "MAGALHÃES",
   "MARQUES",
   "MATOS",
   "MEDEIROS",
   "MELO",
   "MIRANDA",
   "MORAES",
   "NOGUEIRA",
   "NOVAES",
   "PACHECO",
   "PAIVA",
   "PASSOS",
   "PEIXOTO",
   "PIRES",
   "QUEIROZ",
   "REZENDE",
   "RIBEIRO",
   "SAMPAIO",
   "SANTANA",
   "SILVEIRA",
   "SOARES",
   "TOLEDO",
   "TORRES",
   "VASCONCELOS",
   "VAZ",
   "VIANA",
];

interface RunSpec {
   id: string;
   tipo: Execucao["tipo"];
   entradaId: string;
   entradaCodigo: string;
   entradaNome: string;
   data: string;
   parcelas: string[];
   /** Até quando houve respostas ao popup (hora local). */
   respostasAte: string;
   situacoes: Partial<Record<SituacaoAluno, number>>;
}

type Random = () => number;

function embaralhar<T>(random: Random, lista: T[]): T[] {
   const copia = [...lista];
   for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [copia[i], copia[j]] = [copia[j] as T, copia[i] as T];
   }
   return copia;
}

function listaDeSituacoes(random: Random, spec: RunSpec): SituacaoAluno[] {
   const lista = Object.entries(spec.situacoes).flatMap(([s, n]) => Array.from({ length: n ?? 0 }, () => s as SituacaoAluno));
   return embaralhar(random, lista);
}

/** Momento da resposta: entre 6 h depois da execução e o limite, sempre em horário de uso (7h–23h). */
function momentoResposta(random: Random, spec: RunSpec): string {
   const inicio = parseISO(`${spec.data}T06:00:00`);
   const fim = parseISO(spec.respostasAte);
   const janela = Math.max(60, (fim.getTime() - inicio.getTime()) / 60_000);
   // Mais respostas nos primeiros dias depois da execução.
   const t = addMinutes(inicio, Math.floor(Math.pow(random(), 1.8) * janela));
   if (t.getHours() < 7) t.setHours(7 + Math.floor(random() * 14));
   return format(t, "yyyy-MM-dd'T'HH:mm:ss");
}

function criarGeradorDeAlunos(random: Random) {
   const nomes = new Set<string>();
   const ras = new Set<string>();

   function nomeUnico(): string {
      for (;;) {
         const s1 = pick(random, SOBRENOMES);
         const s2 = pick(random, SOBRENOMES);
         if (s1 === s2) continue;
         const nome = `${pick(random, PRIMEIROS)} ${s1} ${s2}`;
         if (!nomes.has(nome)) {
            nomes.add(nome);
            return nome;
         }
      }
   }

   function raUnico(serie: number): string {
      // Veteranos: ingressaram entre 2021 e 2025, coerente com a série.
      const ano = Math.max(21, Math.min(25, 26 - Math.ceil(serie / 2)));
      for (;;) {
         const ra = `${ano}${String(Math.floor(random() * 100000)).padStart(5, "0")}`;
         if (!ras.has(ra)) {
            ras.add(ra);
            return ra;
         }
      }
   }

   return (modalidades: Modalidade[]): Omit<AlunoImpactado, "boletosRemovidos" | "situacao" | "respondidoEm" | "protocolo"> => {
      const modalidade: Modalidade = modalidades.length > 1 ? (random() < 0.7 ? "EAD" : "HIBRIDO") : (modalidades[0] ?? "PRESENCIAL");
      const curso = pick(
         random,
         CURSOS.filter(c => c.modalidades.includes(modalidade)),
      );
      const serie = 2 + Math.floor(random() * Math.max(1, curso.semestres - 1));
      return {
         ra: raUnico(serie),
         nome: nomeUnico(),
         curso: curso.nome,
         serie: `${serie}º SEMESTRE`,
         modalidade,
         unidade: pick(random, UNIDADES[modalidade]),
      };
   };
}

function comSituacao(
   random: Random,
   spec: RunSpec,
   base: ReturnType<ReturnType<typeof criarGeradorDeAlunos>>,
   situacao: SituacaoAluno,
): AlunoImpactado {
   const respondeu = situacao === "APENAS_NAVEGAR" || situacao === "RETORNO_PROXIMO_PERIODO";
   const boletos = spec.tipo === "LIMPEZA_PRE_MATRICULA" ? 1 + Math.floor(random() * spec.parcelas.length) : 0;
   return { ...base, boletosRemovidos: boletos, situacao, respondidoEm: respondeu ? momentoResposta(random, spec) : null, protocolo: null };
}

const EADH_NOME = "EAD e Híbrido";

const RUNS = {
   limpezaEadh3: {
      id: "LIMP-EADH-2026-3",
      tipo: "LIMPEZA_PRE_MATRICULA",
      entradaId: "EADH-2026-3",
      entradaCodigo: "2026/3",
      entradaNome: `${EADH_NOME} · Julho/2026`,
      data: "2026-08-08",
      parcelas: ["07/2026", "08/2026", "09/2026"],
      respostasAte: "2026-08-28T22:00:00",
      situacoes: { SEM_ACESSO: 52, VISUALIZOU: 18, APENAS_NAVEGAR: 59 },
   },
   encerramentoEadh3: {
      id: "ENC-EADH-2026-3",
      tipo: "ENCERRAMENTO_NAO_RENOVACAO",
      entradaId: "EADH-2026-3",
      entradaCodigo: "2026/3",
      entradaNome: `${EADH_NOME} · Julho/2026`,
      data: "2026-08-29",
      parcelas: [],
      respostasAte: "2026-09-25T22:00:00",
      situacoes: { SEM_ACESSO: 21, VISUALIZOU: 8, APENAS_NAVEGAR: 13, RETORNO_PROXIMO_PERIODO: 10 },
   },
   limpezaPres2: {
      id: "LIMP-PRES-2026-2",
      tipo: "LIMPEZA_PRE_MATRICULA",
      entradaId: "PRES-2026-2",
      entradaCodigo: "2026/2",
      entradaNome: "Presencial · Agosto/2026",
      data: "2026-08-22",
      parcelas: ["07/2026", "08/2026", "09/2026", "10/2026", "11/2026", "12/2026"],
      respostasAte: "2026-09-18T22:00:00",
      situacoes: { SEM_ACESSO: 34, VISUALIZOU: 16, APENAS_NAVEGAR: 44 },
   },
   encerramentoPres2: {
      id: "ENC-PRES-2026-2",
      tipo: "ENCERRAMENTO_NAO_RENOVACAO",
      entradaId: "PRES-2026-2",
      entradaCodigo: "2026/2",
      entradaNome: "Presencial · Agosto/2026",
      data: "2026-09-19",
      parcelas: [],
      respostasAte: "2026-10-16T22:00:00",
      situacoes: { SEM_ACESSO: 17, VISUALIZOU: 6, APENAS_NAVEGAR: 11, RETORNO_PROXIMO_PERIODO: 7 },
   },
   limpezaEadh4: {
      id: "LIMP-EADH-2026-4",
      tipo: "LIMPEZA_PRE_MATRICULA",
      entradaId: "EADH-2026-4",
      entradaCodigo: "2026/4",
      entradaNome: `${EADH_NOME} · Outubro/2026`,
      data: "2026-11-21",
      parcelas: ["10/2026", "11/2026", "12/2026"],
      respostasAte: "2026-11-24T22:30:00",
      situacoes: { SEM_ACESSO: 60, VISUALIZOU: 34, APENAS_NAVEGAR: 44 },
   },
} satisfies Record<string, RunSpec>;

function execucao(spec: RunSpec, alunos: AlunoImpactado[]): Execucao {
   return {
      id: spec.id,
      tipo: spec.tipo,
      entradaId: spec.entradaId,
      entradaCodigo: spec.entradaCodigo,
      entradaNome: spec.entradaNome,
      executadaEm: `${spec.data}T00:00:00`,
      parcelas: spec.parcelas,
      alunos,
   };
}

/** Gera uma limpeza e, quando houver, o encerramento seguinte com parte dos mesmos alunos. */
function gerarCiclo(
   random: Random,
   gerar: ReturnType<typeof criarGeradorDeAlunos>,
   limpeza: RunSpec,
   modalidades: Modalidade[],
   encerramento?: RunSpec,
) {
   const situacoesLimpeza = listaDeSituacoes(random, limpeza);
   const bases = situacoesLimpeza.map(() => gerar(modalidades));
   const alunosLimpeza = bases.map((base, i) => comSituacao(random, limpeza, base, situacoesLimpeza[i] as SituacaoAluno));
   const execucoes = [execucao(limpeza, alunosLimpeza)];

   if (encerramento) {
      const situacoesEnc = listaDeSituacoes(random, encerramento);
      const encerrados = embaralhar(random, bases).slice(0, situacoesEnc.length);
      execucoes.push(
         execucao(
            encerramento,
            encerrados.map((base, i) => comSituacao(random, encerramento, base, situacoesEnc[i] as SituacaoAluno)),
         ),
      );
   }
   return execucoes;
}

/**
 * Carga inicial das execuções dos jobs de limpeza e encerramento.
 * Os pedidos de rematrícula fora de prazo NÃO ficam aqui: vêm do slice `processos`
 * e são incorporados em `useExecucoes()`, para os números baterem com o resto do sistema.
 */
export function seedExecucoes(): Execucao[] {
   const random = seededRandom(20261121);
   const gerar = criarGeradorDeAlunos(random);
   return [
      ...gerarCiclo(random, gerar, RUNS.limpezaEadh3, ["EAD", "HIBRIDO"], RUNS.encerramentoEadh3),
      ...gerarCiclo(random, gerar, RUNS.limpezaPres2, ["PRESENCIAL"], RUNS.encerramentoPres2),
      ...gerarCiclo(random, gerar, RUNS.limpezaEadh4, ["EAD", "HIBRIDO"]),
   ];
}
