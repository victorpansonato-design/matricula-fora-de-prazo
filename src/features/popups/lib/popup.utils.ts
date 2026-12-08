import { codigosEntrada, type Entrada } from "@/features/prazos";
import type { Condicao, Frequencia, OndeAparece, Popup, PopupId, PopupRegras, PopupTema } from "@/features/popups/types/popup.schema";
import { formatDate } from "@/lib/format";
import { addDays, format, parseISO } from "date-fns";
import { CircleAlert, Info, Megaphone, TriangleAlert, type LucideIcon } from "lucide-react";

/* ------------------------------------------------------------------ */
/* Cores do construtor (fixas: é o visual que o aluno vê no portal)    */
/* ------------------------------------------------------------------ */

export interface TemaMeta {
   label: string;
   /** Cor da bolinha no seletor. */
   dot: string;
   /** Cor do círculo do ícone. */
   icone: string;
   /** Início do degradê do topo do card. */
   tinta: string;
   Icon: LucideIcon;
}

export const TEMA_META: Record<PopupTema, TemaMeta> = {
   ATENCAO: { label: "Atenção", dot: "#f4c430", icone: "#e0a800", tinta: "#fff6d6", Icon: Megaphone },
   INFORMATIVO: { label: "Informativo", dot: "#1e3a8a", icone: "#1e3a8a", tinta: "#e6ecfb", Icon: Info },
   AVISO: { label: "Aviso", dot: "#c2611f", icone: "#c2611f", tinta: "#fdeadb", Icon: CircleAlert },
   IMPORTANTE: { label: "Importante", dot: "#d93a2b", icone: "#dc3b2f", tinta: "#fde4e2", Icon: TriangleAlert },
};

export const TEMAS_ORDEM: PopupTema[] = ["ATENCAO", "INFORMATIVO", "AVISO", "IMPORTANTE"];

/** Azul-marinho dos botões do portal. */
export const NAVY = "#1e3a8a";

/* ------------------------------------------------------------------ */
/* Opções das regras                                                   */
/* ------------------------------------------------------------------ */

export const ONDE_APARECE_LABEL: Record<OndeAparece, string> = {
   PORTAL: "Portal (Aluno Online)",
   APP: "App do aluno",
   PORTAL_E_APP: "Portal (Aluno Online) e App",
};

export const FREQUENCIA_LABEL: Record<Frequencia, string> = {
   UMA_VEZ: "Uma vez",
   UMA_VEZ_POR_DIA: "Uma vez por dia",
   A_CADA_ACESSO: "A cada acesso",
   A_CADA_ACESSO_ATE_RESPONDER: "A cada acesso, até o aluno responder",
};

export function condicaoLabel(condicao: Condicao, entrada: Entrada | undefined): string {
   switch (condicao) {
      case "SEM_CONDICAO":
         return "Sem condição (sempre)";
      case "PRE_MATRICULA_REMOVIDA":
         return `Pré-matrícula removida na limpeza de ${formatDate(entrada?.limpezaEm)}`;
      case "VINCULO_NAO_RENOVADO":
         return `Vínculo encerrado por não renovação em ${formatDate(entrada?.encerramentoVinculoEm)}`;
   }
}

export function condicaoHint(condicao: Condicao, entrada: Entrada | undefined): string {
   switch (condicao) {
      case "SEM_CONDICAO":
         return "Sem condição, o popup aparece para todo o público selecionado.";
      case "PRE_MATRICULA_REMOVIDA":
         return `Só aparece para quem teve a pré-matrícula e os boletos removidos pela rotina de ${formatDate(entrada?.limpezaEm)}.`;
      case "VINCULO_NAO_RENOVADO":
         return `Só aparece para quem teve o vínculo encerrado pela rotina de ${formatDate(entrada?.encerramentoVinculoEm)}.`;
   }
}

export const FACULDADES = ["UniAnchieta · Presencial", "UniAnchieta · Híbrido", "UniAnchieta · EAD (polos)"];

export const SITUACOES = [
   "Pré-matrícula removida",
   "Rematrícula pendente",
   "Vínculo encerrado · não renovação",
   "Matrícula ativa",
   "Matrícula trancada",
   "Formando",
];

/* ------------------------------------------------------------------ */
/* Datas e variáveis                                                   */
/* ------------------------------------------------------------------ */

/** Janela padrão de cada popup, a partir do calendário da entrada. */
export function janelaPadrao(id: PopupId, entrada: Entrada | undefined): { inicio: string; fim: string } | null {
   if (!entrada) return null;
   if (id === "VINCULO_ENCERRADO") return { inicio: entrada.limpezaEm, fim: entrada.fimForaDePrazo };
   return { inicio: entrada.encerramentoVinculoEm, fim: format(addDays(parseISO(entrada.encerramentoVinculoEm), 60), "yyyy-MM-dd") };
}

/** Datas efetivas: as salvas no popup ou, se vazias, as do calendário. */
export function janelaEfetiva(id: PopupId, regras: PopupRegras, entrada: Entrada | undefined): { inicio: string; fim: string } {
   const padrao = janelaPadrao(id, entrada);
   return { inicio: regras.dataInicio ?? padrao?.inicio ?? "", fim: regras.dataFim ?? padrao?.fim ?? "" };
}

export const VARIAVEIS = ["fimForaDePrazo", "limpezaEm", "encerramentoVinculoEm", "entrada"] as const;

export function variaveisDaEntrada(entrada: Entrada | undefined): Record<(typeof VARIAVEIS)[number], string> {
   return {
      fimForaDePrazo: formatDate(entrada?.fimForaDePrazo),
      limpezaEm: formatDate(entrada?.limpezaEm),
      encerramentoVinculoEm: formatDate(entrada?.encerramentoVinculoEm),
      entrada: entrada ? codigosEntrada(entrada) : "-",
   };
}

export function interpolar(texto: string, vars: Record<string, string>): string {
   return texto.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, nome: string) => vars[nome] ?? match);
}

/** Variáveis usadas no texto (para a legenda do editor). */
export function variaveisUsadas(texto: string): string[] {
   return Array.from(new Set(Array.from(texto.matchAll(/\{\{\s*(\w+)\s*\}\}/g), m => m[1] ?? ""))).filter(Boolean);
}

/** Protocolo exibido na pré-visualização (o real vem do POST /processos). */
export function protocoloPreview(): string {
   return String(1_000_000 + Math.floor(Math.random() * 9_000_000));
}

export function popupAtivo(
   popup: Popup,
   entrada: Entrada | undefined,
   hoje = format(new Date(), "yyyy-MM-dd"),
): "ATIVO" | "AGENDADO" | "ENCERRADO" {
   const { inicio, fim } = janelaEfetiva(popup.id, popup.regras, entrada);
   if (inicio && hoje < inicio) return "AGENDADO";
   if (fim && hoje > fim) return "ENCERRADO";
   return "ATIVO";
}
