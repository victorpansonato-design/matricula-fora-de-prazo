import type { ComunicacaoId, ComunicacaoVars } from "@/features/comunicacoes/types/comunicacao-id";

/** Chave de variável interpolável ({{CHAVE}}). */
export type VarKey = keyof ComunicacaoVars;

/** Quem recebe a comunicação. */
export type Destinatario = "ALUNO" | "COORDENACAO" | "RESPONSAVEL" | "AVA" | "SECRETARIA";

/** Canal de envio. */
export type Canal = "EMAIL" | "PUSH";

export type Prioridade = "ALTA" | "NORMAL";

/** Decisão da coordenação pelos botões do e-mail. */
export type Decisao = "APROVADO" | "NEGADO";

/**
 * Bloco do corpo do e-mail. O modelo respeita as limitações do motor de envio
 * (markdown simples): parágrafos com **negrito**, *itálico* e [links](url),
 * listas simples, linhas "Rótulo: valor", citação, anexo e - só na
 * coordenação - os dois botões de decisão.
 */
export type Bloco =
   | { tipo: "paragrafo"; texto: string }
   | { tipo: "link"; texto: string; url: string }
   | { tipo: "lista"; itens: string[] }
   | { tipo: "dados"; linhas: { rotulo: string; valor: string }[] }
   | { tipo: "citacao"; titulo?: string; texto: string }
   | { tipo: "acoes"; aprovarUrl: string; negarUrl: string }
   | { tipo: "anexo"; nome: string; tamanho: string }
   | { tipo: "assinatura"; linhas: string[]; nota?: string };

export interface EmailModelo {
   assunto: string;
   preheader: string;
   prioridade: Prioridade;
   remetenteNome: string;
   remetenteEmail: string;
   /** Nome do destinatário (aceita {{VARS}}). */
   paraNome: string;
   /** E-mail do destinatário (aceita {{VARS}}). */
   paraEmail: string;
   blocos: Bloco[];
}

export interface PushModelo {
   /** Título do aviso (lista e topo da folha). */
   titulo: string;
   /** Texto curto do card na lista de Avisos. */
   corpo: string;
   /** Texto completo exibido ao abrir o aviso. Parágrafos separados por linha em branco. */
   detalhe: string;
   /** Linha final em destaque ao abrir o aviso. */
   link: { texto: string; url: string };
}

export interface ComunicacaoModelo {
   id: ComunicacaoId;
   destinatario: Destinatario;
   /** Título curto para listas. */
   nome: string;
   /** Quando é disparada. */
   gatilho: string;
   email?: EmailModelo;
   push?: PushModelo;
}
