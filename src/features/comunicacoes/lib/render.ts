import type { ComunicacaoVars } from "@/features/comunicacoes/types/comunicacao-id";
import type { VarKey } from "@/features/comunicacoes/types/comunicacao";

const TOKEN = /\{\{([A-Z_]+)\}\}/g;

export interface RenderOptions {
   /** Mantém os tokens {{CHAVE}} visíveis em vez de substituí-los. */
   raw?: boolean;
}

/**
 * Substitui {{CHAVE}} pelos valores de `vars`. Variáveis sem valor permanecem
 * como token (a prévia as destaca). Com `raw`, o texto volta intacto.
 */
export function renderTemplate(text: string, vars: ComunicacaoVars, { raw = false }: RenderOptions = {}): string {
   if (raw) return text;
   return text.replace(TOKEN, (match, key: string) => {
      const value = vars[key as VarKey];
      return value != null && value !== "" ? value : match;
   });
}

/** Chaves {{CHAVE}} presentes no texto, na ordem em que aparecem (sem repetição). */
export function extrairVariaveis(...texts: string[]): VarKey[] {
   const found = new Set<VarKey>();
   for (const text of texts) {
      for (const match of text.matchAll(TOKEN)) found.add(match[1] as VarKey);
   }
   return [...found];
}

/* ------------------------------------------------------------------ */
/* Markdown inline (o mesmo subconjunto aceito pelo motor de envio)    */
/* ------------------------------------------------------------------ */

export type Inline =
   | { t: "text"; v: string }
   | { t: "var"; key: string }
   | { t: "b"; c: Inline[] }
   | { t: "i"; c: Inline[] }
   | { t: "a"; c: Inline[]; href: string };

// Ordem importa: negrito antes de itálico; itálico pode conter negrito.
const INLINE = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|\*((?:\*\*[^*]+\*\*|[^*\n])+?)\*(?!\*)|\{\{([A-Z_]+)\}\}/g;

/** Converte **negrito**, *itálico*, [link](url) e {{VAR}} em nós. */
export function parseInline(text: string): Inline[] {
   const nodes: Inline[] = [];
   let last = 0;
   for (const m of text.matchAll(INLINE)) {
      const start = m.index ?? 0;
      if (start > last) nodes.push({ t: "text", v: text.slice(last, start) });
      if (m[1] !== undefined) nodes.push({ t: "b", c: parseInline(m[1]) });
      else if (m[2] !== undefined && m[3] !== undefined) nodes.push({ t: "a", c: parseInline(m[2]), href: m[3] });
      else if (m[4] !== undefined) nodes.push({ t: "i", c: parseInline(m[4]) });
      else if (m[5] !== undefined) nodes.push({ t: "var", key: m[5] });
      last = start + m[0].length;
   }
   if (last < text.length) nodes.push({ t: "text", v: text.slice(last) });
   return nodes;
}
