import { MODALIDADE_LABEL, rotuloEntrada, type Entrada, type Modalidade } from "@/features/prazos";
import type { Processo } from "@/features/processos";
import type { AlunoVinculo, Execucao, ExecucaoDetalhada, SituacaoAluno, TipoExecucao } from "@/features/vinculos/types/execucao.schema";
import { format } from "date-fns";

export type Tone = "neutral" | "primary" | "success" | "warning" | "danger";

export const TIPO_EXECUCAO_LABEL: Record<TipoExecucao, string> = {
   LIMPEZA_PRE_MATRICULA: "Limpeza de pré-matrícula",
   ENCERRAMENTO_NAO_RENOVACAO: "Encerramento por não renovação",
};

export interface SituacaoMeta {
   label: string;
   tone: Tone;
   descricao: string;
}

export const SITUACAO_META: Record<SituacaoAluno, SituacaoMeta> = {
   SEM_ACESSO: {
      label: "Sem acesso ao portal",
      tone: "neutral",
      descricao: "Não entrou no portal desde a execução, então ainda não viu o popup.",
   },
   VISUALIZOU: {
      label: "Viu o popup, sem resposta",
      tone: "warning",
      descricao: "Abriu o portal, viu o popup e fechou sem escolher uma opção.",
   },
   SOLICITOU_FORA_DE_PRAZO: {
      label: "Pediu rematrícula fora de prazo",
      tone: "primary",
      descricao: "Escolheu seguir com a rematrícula. O processo foi aberto e segue para a coordenação.",
   },
   APENAS_NAVEGAR: { label: "Apenas navegar", tone: "neutral", descricao: "Escolheu só navegar no portal, sem rematrícula." },
   RETORNO_PROXIMO_PERIODO: { label: "Retorno no próximo período", tone: "success", descricao: "Pediu para voltar na próxima entrada." },
};

export const SITUACOES_ORDEM: SituacaoAluno[] = [
   "SOLICITOU_FORA_DE_PRAZO",
   "RETORNO_PROXIMO_PERIODO",
   "APENAS_NAVEGAR",
   "VISUALIZOU",
   "SEM_ACESSO",
];

/** "EAD e Híbrido · Outubro/2026" + "2026/4" → "Híbrido 2026/24 · EAD 2026/74" */
export function entradaRotulo(execucao: Pick<Execucao, "entradaNome" | "entradaCodigo">): string {
   const grupo = execucao.entradaNome.split(" · ")[0] ?? execucao.entradaNome;
   const modalidades = (Object.keys(MODALIDADE_LABEL) as Modalidade[]).filter(m => grupo.includes(MODALIDADE_LABEL[m]));
   return modalidades.length ? rotuloEntrada({ codigo: execucao.entradaCodigo, modalidades }) : `${grupo} ${execucao.entradaCodigo}`;
}

/** Quantidade de boletos removidos para um aluno vindo de processo (determinística pelo RA). */
function boletosPorRa(ra: string, parcelas: number): number {
   if (parcelas === 0) return 0;
   return 1 + (Number(ra.slice(-3)) % parcelas);
}

function alunoDoProcesso(execucao: Execucao, p: Processo): AlunoVinculo {
   return {
      ra: p.aluno.ra,
      nome: p.aluno.nome,
      curso: p.curso,
      serie: p.serie,
      modalidade: p.modalidade,
      unidade: p.unidade,
      boletosRemovidos: execucao.tipo === "LIMPEZA_PRE_MATRICULA" ? boletosPorRa(p.aluno.ra, execucao.parcelas.length) : 0,
      situacao: "SOLICITOU_FORA_DE_PRAZO",
      respondidoEm: p.abertoEm,
      protocolo: p.id,
      processoStatus: p.status,
   };
}

/**
 * Incorpora os pedidos reais de rematrícula fora de prazo de cada entrada.
 * - Limpeza: todos os processos de rematrícula da entrada (o aluno pediu depois de ter a pré-matrícula removida).
 * - Encerramento: só os pedidos negados ou cancelados (quem foi aprovado renovou o vínculo).
 */
export function comPedidosDeForaDePrazo(execucoes: Execucao[], processos: Processo[]): ExecucaoDetalhada[] {
   return execucoes.map(execucao => {
      const pedidos = processos.filter(
         p =>
            p.tipo === "REMATRICULA" &&
            p.entradaId === execucao.entradaId &&
            (execucao.tipo === "LIMPEZA_PRE_MATRICULA" || p.status === "NEGADO" || p.status === "CANCELADO"),
      );
      const rasComPedido = new Set(pedidos.map(p => p.aluno.ra));
      const demais: AlunoVinculo[] = execucao.alunos
         .filter(a => a.situacao !== "SOLICITOU_FORA_DE_PRAZO" && !rasComPedido.has(a.ra))
         .map(a => ({ ...a, processoStatus: null }));
      const alunos = [...pedidos.map(p => alunoDoProcesso(execucao, p)), ...demais].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
      return { ...execucao, alunos };
   });
}

export function contarSituacoes(alunos: AlunoVinculo[]): Record<SituacaoAluno, number> {
   const total: Record<SituacaoAluno, number> = {
      SEM_ACESSO: 0,
      VISUALIZOU: 0,
      SOLICITOU_FORA_DE_PRAZO: 0,
      APENAS_NAVEGAR: 0,
      RETORNO_PROXIMO_PERIODO: 0,
   };
   for (const a of alunos) total[a.situacao] += 1;
   return total;
}

/** Alunos que ainda não pediram para continuar (vão ter o vínculo encerrado se não regularizarem). */
export function semPedido(contagem: Record<SituacaoAluno, number>): number {
   return contagem.SEM_ACESSO + contagem.VISUALIZOU + contagem.APENAS_NAVEGAR;
}

export interface ProximaExecucao {
   tipo: TipoExecucao;
   data: string;
   entrada: Entrada;
}

/** Próximo job agendado pelo calendário (limpeza D+1 ou encerramento D+1). */
export function proximaExecucao(entradas: Entrada[], hoje = format(new Date(), "yyyy-MM-dd")): ProximaExecucao | null {
   const agenda: ProximaExecucao[] = entradas.flatMap(entrada => [
      { tipo: "LIMPEZA_PRE_MATRICULA" as const, data: entrada.limpezaEm, entrada },
      { tipo: "ENCERRAMENTO_NAO_RENOVACAO" as const, data: entrada.encerramentoVinculoEm, entrada },
   ]);
   return agenda.filter(a => a.data > hoje).sort((a, b) => a.data.localeCompare(b.data))[0] ?? null;
}

export function normalizar(texto: string): string {
   return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
}
