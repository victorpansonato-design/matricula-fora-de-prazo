import type { Modalidade } from "@/features/prazos";
import type { Origem, Pessoa, Status, TipoProcesso } from "@/features/processos/types/processo.schema";

/* ------------------------------------------------------------------ */
/* Tipos de processo, origens e status                                 */
/* ------------------------------------------------------------------ */

export interface TipoMeta {
   label: string;
   curto: string;
   setor: string;
   /** Onde a matrícula é efetivada depois da aprovação. */
   sistemaEfetivacao: string;
}

export const TIPO_META: Record<TipoProcesso, TipoMeta> = {
   MATRICULA_CALOURO: { label: "Matrícula de calouro", curto: "Calouro", setor: "Captação", sistemaEfetivacao: "Sistema de Matrículas" },
   RETORNO_AO_CURSO: { label: "Retorno ao curso", curto: "Retorno", setor: "Análises", sistemaEfetivacao: "Central acadêmica (Análises)" },
   PORTADOR_DE_DIPLOMA: {
      label: "Portador de diploma",
      curto: "Portador",
      setor: "Análises",
      sistemaEfetivacao: "Central acadêmica (Análises)",
   },
   TRANSFERENCIA_EXTERNA: {
      label: "Transferência externa",
      curto: "Transf. externa",
      setor: "Análises",
      sistemaEfetivacao: "Central acadêmica (Análises)",
   },
   TRANSFERENCIA_INTERNA: {
      label: "Transferência interna",
      curto: "Transf. interna",
      setor: "Análises",
      sistemaEfetivacao: "Central acadêmica (Análises)",
   },
   REMATRICULA: {
      label: "Rematrícula",
      curto: "Rematrícula",
      setor: "Secretaria Acadêmica",
      sistemaEfetivacao: "Portal do Aluno (rematrícula reaberta)",
   },
   // Aluno com débito que fechou acordo na Negociação Online depois do prazo de matrícula.
   NEGOCIACAO_ONLINE: {
      label: "Negociação online",
      curto: "Negociação",
      setor: "Secretaria Acadêmica",
      sistemaEfetivacao: "Portal do Aluno (após o acordo na Negociação Online)",
   },
};

/** Cor de cada tipo (escala azul da rosca do painel; tokens `--tipo-*` em public/anchieta-tokens.css). */
export const TIPO_COR: Record<TipoProcesso, string> = {
   MATRICULA_CALOURO: "var(--tipo-calouro)",
   REMATRICULA: "var(--tipo-rematricula)",
   RETORNO_AO_CURSO: "var(--tipo-retorno)",
   PORTADOR_DE_DIPLOMA: "var(--tipo-portador)",
   TRANSFERENCIA_EXTERNA: "var(--tipo-transf-externa)",
   TRANSFERENCIA_INTERNA: "var(--tipo-transf-interna)",
   NEGOCIACAO_ONLINE: "var(--tipo-negociacao)",
};

export const TIPOS_ORDEM: TipoProcesso[] = [
   "MATRICULA_CALOURO",
   "RETORNO_AO_CURSO",
   "PORTADOR_DE_DIPLOMA",
   "TRANSFERENCIA_EXTERNA",
   "TRANSFERENCIA_INTERNA",
   "REMATRICULA",
   "NEGOCIACAO_ONLINE",
];

export const ORIGEM_LABEL: Record<Origem, string> = {
   SISTEMA_MATRICULAS: "Sistema de Matrículas",
   SISTEMA_ANALISES: "Central acadêmica",
   PORTAL_ALUNO: "Portal do Aluno",
   APP_ALUNO: "App do Aluno",
   SECRETARIA: "Secretaria Acadêmica",
};

export type Tone = "neutral" | "primary" | "success" | "warning" | "danger";

export interface StatusMeta {
   label: string;
   tone: Tone;
   /** Quem precisa agir agora. */
   comQuem: string;
   /** Etapa no stepper (0–4). -1 = fora do fluxo. */
   etapa: number;
}

export const STATUS_META: Record<Status, StatusMeta> = {
   AGUARDANDO_ASSINATURA: { label: "Aguardando assinatura", tone: "neutral", comQuem: "Aluno", etapa: 0 },
   AGUARDANDO_COORDENACAO: { label: "Aguardando coordenação", tone: "warning", comQuem: "Coordenação", etapa: 1 },
   AGUARDANDO_EFETIVACAO: { label: "Aprovado · efetivar", tone: "primary", comQuem: "Responsável", etapa: 2 },
   AGUARDANDO_AVA: { label: "Integração AVA", tone: "primary", comQuem: "Integração AVA", etapa: 3 },
   CONCLUIDO: { label: "Concluído", tone: "success", comQuem: "-", etapa: 4 },
   NEGADO: { label: "Negado", tone: "danger", comQuem: "-", etapa: -1 },
   CANCELADO: { label: "Cancelado", tone: "neutral", comQuem: "-", etapa: -1 },
};

export const STATUS_ATIVOS: Status[] = ["AGUARDANDO_ASSINATURA", "AGUARDANDO_COORDENACAO", "AGUARDANDO_EFETIVACAO", "AGUARDANDO_AVA"];
export const STATUS_ORDEM: Status[] = [...STATUS_ATIVOS, "CONCLUIDO", "NEGADO", "CANCELADO"];

export const ETAPAS = [
   { key: "declaracao", label: "Declaração", hint: "Aluno assina" },
   { key: "coordenacao", label: "Coordenação", hint: "Aprova por e-mail" },
   { key: "efetivacao", label: "Efetivação", hint: "Responsável efetiva" },
   { key: "ava", label: "AVA", hint: "Integração manual" },
   { key: "concluido", label: "Acesso liberado", hint: "Aluno notificado" },
] as const;

/** SLA de resposta da coordenação (horas corridas). */
export const SLA_COORDENACAO_HORAS = 24;
/** SLA da integração no AVA (horas corridas). */
export const SLA_AVA_HORAS = 24;
/** Lembrete automático de assinatura (horas). */
export const SLA_ASSINATURA_HORAS = 48;

/* ------------------------------------------------------------------ */
/* Cursos, coordenações e disciplinas                                  */
/* ------------------------------------------------------------------ */

export interface CursoInfo {
   nome: string;
   modalidades: Modalidade[];
   sigla: string;
   coordenador: Pessoa;
   semestres: number;
   disciplinas: [string, string][];
}

function coord(nome: string, slug: string): Pessoa {
   return { nome, email: `coord.${slug}@anchieta.br`, setor: "Coordenação de curso" };
}

const MARCELO = { nome: "Prof. Me. Marcelo Antunes", email: "coord.administracao@anchieta.br", setor: "Coordenação de curso" };

export const CURSOS: CursoInfo[] = [
   {
      nome: "BACHARELADO EM ADMINISTRAÇÃO",
      sigla: "ADM",
      modalidades: ["PRESENCIAL", "HIBRIDO", "EAD"],
      coordenador: MARCELO,
      semestres: 8,
      disciplinas: [
         ["ADM0112", "TEORIA GERAL DA ADMINISTRAÇÃO"],
         ["ADM0231", "GESTÃO DE PESSOAS"],
         ["ADM0245", "MATEMÁTICA FINANCEIRA"],
         ["ADM0318", "ADMINISTRAÇÃO MERCADOLÓGICA"],
         ["ADM0327", "LOGÍSTICA EMPRESARIAL"],
         ["ADM0410", "ESTATÍSTICA APLICADA"],
      ],
   },
   {
      nome: "BACHARELADO EM CIÊNCIAS CONTÁBEIS",
      sigla: "CCO",
      modalidades: ["HIBRIDO", "EAD"],
      coordenador: { ...MARCELO, email: "coord.contabeis@anchieta.br" },
      semestres: 8,
      disciplinas: [
         ["CCO0104", "CONTABILIDADE BÁSICA"],
         ["CCO0219", "CONTABILIDADE DE CUSTOS"],
         ["CCO0226", "LEGISLAÇÃO TRIBUTÁRIA"],
         ["CCO0331", "ANÁLISE DAS DEMONSTRAÇÕES CONTÁBEIS"],
         ["CCO0342", "AUDITORIA CONTÁBIL"],
         ["CCO0415", "CONTABILIDADE PÚBLICA"],
      ],
   },
   {
      nome: "LICENCIATURA EM PEDAGOGIA",
      sigla: "PED",
      modalidades: ["EAD"],
      coordenador: coord("Profa. Dra. Luciana Bertolini", "pedagogia"),
      semestres: 8,
      disciplinas: [
         ["PED0108", "FUNDAMENTOS DA EDUCAÇÃO"],
         ["PED0215", "PSICOLOGIA DA EDUCAÇÃO"],
         ["PED0224", "DIDÁTICA"],
         ["PED0317", "ALFABETIZAÇÃO E LETRAMENTO"],
         ["PED0329", "EDUCAÇÃO INCLUSIVA"],
         ["PED0412", "GESTÃO ESCOLAR"],
      ],
   },
   {
      nome: "TECNOLOGIA EM ANÁLISE E DESENVOLVIMENTO DE SISTEMAS",
      sigla: "ADS",
      modalidades: ["EAD", "HIBRIDO"],
      coordenador: coord("Prof. Me. Rodrigo Saraiva", "ads"),
      semestres: 5,
      disciplinas: [
         ["ADS0103", "ALGORITMOS E LÓGICA DE PROGRAMAÇÃO"],
         ["ADS0117", "BANCO DE DADOS"],
         ["ADS0209", "PROGRAMAÇÃO ORIENTADA A OBJETOS"],
         ["ADS0221", "ENGENHARIA DE SOFTWARE"],
         ["ADS0304", "DESENVOLVIMENTO WEB"],
         ["ADS0316", "COMPUTAÇÃO EM NUVEM"],
      ],
   },
   {
      nome: "TECNOLOGIA EM GESTÃO DE RECURSOS HUMANOS",
      sigla: "GRH",
      modalidades: ["EAD"],
      coordenador: coord("Profa. Ma. Silvia Carvalho", "rh"),
      semestres: 4,
      disciplinas: [
         ["GRH0102", "COMPORTAMENTO ORGANIZACIONAL"],
         ["GRH0114", "RECRUTAMENTO E SELEÇÃO"],
         ["GRH0207", "DIREITO DO TRABALHO"],
         ["GRH0218", "REMUNERAÇÃO E BENEFÍCIOS"],
         ["GRH0303", "TREINAMENTO E DESENVOLVIMENTO"],
      ],
   },
   {
      nome: "TECNOLOGIA EM LOGÍSTICA",
      sigla: "LOG",
      modalidades: ["EAD"],
      coordenador: coord("Prof. Me. André Valadares", "logistica"),
      semestres: 4,
      disciplinas: [
         ["LOG0106", "FUNDAMENTOS DE LOGÍSTICA"],
         ["LOG0119", "GESTÃO DE ESTOQUES"],
         ["LOG0211", "TRANSPORTES E DISTRIBUIÇÃO"],
         ["LOG0225", "CADEIA DE SUPRIMENTOS"],
         ["LOG0308", "LOGÍSTICA REVERSA"],
      ],
   },
   {
      nome: "BACHARELADO EM ENFERMAGEM",
      sigla: "ENF",
      modalidades: ["PRESENCIAL", "HIBRIDO"],
      coordenador: coord("Profa. Dra. Cristiane Moretti", "enfermagem"),
      semestres: 10,
      disciplinas: [
         ["ENF0111", "ANATOMIA HUMANA"],
         ["ENF0123", "FISIOLOGIA HUMANA"],
         ["ENF0216", "SEMIOLOGIA E SEMIOTÉCNICA"],
         ["ENF0229", "FARMACOLOGIA"],
         ["ENF0314", "SAÚDE COLETIVA"],
         ["ENF0402", "ENFERMAGEM EM CLÍNICA MÉDICA"],
      ],
   },
   {
      nome: "BACHARELADO EM EDUCAÇÃO FÍSICA",
      sigla: "EDF",
      modalidades: ["PRESENCIAL", "HIBRIDO"],
      coordenador: coord("Prof. Me. Thiago Brambilla", "educacaofisica"),
      semestres: 8,
      disciplinas: [
         ["EDF0105", "CINESIOLOGIA"],
         ["EDF0118", "FISIOLOGIA DO EXERCÍCIO"],
         ["EDF0212", "TREINAMENTO ESPORTIVO"],
         ["EDF0227", "ATIVIDADE FÍSICA E SAÚDE"],
         ["EDF0319", "MUSCULAÇÃO"],
      ],
   },
   {
      nome: "BACHARELADO EM DIREITO",
      sigla: "DIR",
      modalidades: ["PRESENCIAL"],
      coordenador: coord("Prof. Dr. Henrique Lazzarini", "direito"),
      semestres: 10,
      disciplinas: [
         ["DIR0109", "INTRODUÇÃO AO ESTUDO DO DIREITO"],
         ["DIR0121", "DIREITO CONSTITUCIONAL I"],
         ["DIR0214", "DIREITO CIVIL - OBRIGAÇÕES"],
         ["DIR0236", "DIREITO PENAL I"],
         ["DIR0318", "DIREITO PROCESSUAL CIVIL"],
         ["DIR0427", "DIREITO EMPRESARIAL"],
      ],
   },
   {
      nome: "BACHARELADO EM BIOMEDICINA",
      sigla: "BIO",
      modalidades: ["PRESENCIAL"],
      coordenador: coord("Profa. Dra. Mariana Pellegrini", "biomedicina"),
      semestres: 8,
      disciplinas: [
         ["BIO0107", "BIOLOGIA CELULAR"],
         ["BIO0115", "QUÍMICA GERAL"],
         ["BIO0231", "BIOQUÍMICA"],
         ["BIO0244", "MICROBIOLOGIA"],
         ["BIO0312", "IMUNOLOGIA"],
         ["BIO0326", "HEMATOLOGIA CLÍNICA"],
      ],
   },
   {
      nome: "BACHARELADO EM PSICOLOGIA",
      sigla: "PSI",
      modalidades: ["PRESENCIAL"],
      coordenador: coord("Profa. Dra. Beatriz Fontana", "psicologia"),
      semestres: 10,
      disciplinas: [
         ["PSI0104", "HISTÓRIA DA PSICOLOGIA"],
         ["PSI0128", "NEUROCIÊNCIAS"],
         ["PSI0217", "PSICOLOGIA DO DESENVOLVIMENTO"],
         ["PSI0235", "TEORIAS DA PERSONALIDADE"],
         ["PSI0322", "PSICOPATOLOGIA"],
      ],
   },
   {
      nome: "BACHARELADO EM ENGENHARIA CIVIL",
      sigla: "ECV",
      modalidades: ["PRESENCIAL"],
      coordenador: coord("Prof. Me. Fábio Zanetti", "engenhariacivil"),
      semestres: 10,
      disciplinas: [
         ["ECV0112", "CÁLCULO DIFERENCIAL E INTEGRAL I"],
         ["ECV0126", "DESENHO TÉCNICO"],
         ["ECV0218", "RESISTÊNCIA DOS MATERIAIS"],
         ["ECV0233", "TOPOGRAFIA"],
         ["ECV0321", "MECÂNICA DOS SOLOS"],
      ],
   },
];

export function cursoInfo(nome: string): CursoInfo | undefined {
   return CURSOS.find(c => c.nome === nome);
}

export function cursosPorModalidade(modalidade: Modalidade): CursoInfo[] {
   return CURSOS.filter(c => c.modalidades.includes(modalidade));
}

export function seriesDoCurso(curso: CursoInfo | undefined): string[] {
   const total = curso?.semestres ?? 8;
   return Array.from({ length: total }, (_, i) => `${i + 1}º SEMESTRE`);
}

export const UNIDADES: Record<Modalidade, string[]> = {
   PRESENCIAL: ["CAMPUS JUNDIAÍ"],
   HIBRIDO: ["CAMPUS JUNDIAÍ", "UNIDADE VÁRZEA PAULISTA"],
   EAD: ["POLO JUNDIAÍ - CENTRO", "POLO VÁRZEA PAULISTA", "POLO CAMPO LIMPO PAULISTA", "POLO ITUPEVA", "POLO LOUVEIRA", "POLO CAJAMAR"],
};

/* ------------------------------------------------------------------ */
/* Equipe (responsáveis fixos por comissão)                            */
/* ------------------------------------------------------------------ */

export const EQUIPE = {
   CAPTACAO: [
      { nome: "Juliana Ferreira", email: "juliana.ferreira@anchieta.br", setor: "Captação" },
      { nome: "Camila Rocha", email: "camila.rocha@anchieta.br", setor: "Captação" },
      { nome: "Rafael Moura", email: "rafael.moura@anchieta.br", setor: "Captação" },
   ],
   ANALISES_RETORNO: [
      { nome: "Patrícia Lopes", email: "patricia.lopes@anchieta.br", setor: "Análises" },
      { nome: "Débora Nunes", email: "debora.nunes@anchieta.br", setor: "Análises" },
   ],
   ANALISES_TRANSFERENCIA: [
      { nome: "Fernanda Leme", email: "fernanda.leme@anchieta.br", setor: "Análises" },
      { nome: "Bruna Teixeira", email: "bruna.teixeira@anchieta.br", setor: "Análises" },
   ],
   SECRETARIA: [
      { nome: "Renata Campos", email: "renata.campos@anchieta.br", setor: "Secretaria Acadêmica" },
      { nome: "Aline Souza", email: "aline.souza@anchieta.br", setor: "Secretaria Acadêmica" },
   ],
   AVA: { nome: "Ingrid Macan", email: "ingrid.macan@anchieta.br", setor: "Integração AVA" },
} satisfies Record<string, Pessoa[] | Pessoa>;

export const SISTEMA = { nome: "Sistema", setor: "Automação" };
