import { Fragment, useMemo, type ReactNode } from "react";

import { parseInline, renderTemplate, type Inline } from "@/features/comunicacoes/lib/render";
import type { ComunicacaoVars } from "@/features/comunicacoes/types/comunicacao-id";
import { cn } from "@/lib/utils";

export interface RichTextClasses {
   bold?: string;
   italic?: string;
   link?: string;
   chip?: string;
}

interface RichTextProps {
   text: string;
   vars: ComunicacaoVars;
   raw?: boolean;
   classes?: RichTextClasses;
}

/** Chip de variável ({{CHAVE}}) exibido quando "Mostrar variáveis" está ativo. */
export function VarChip({ name, className }: { name: string; className?: string }) {
   return (
      <span
         className={cn(
            "mx-px inline-block rounded-[4px] bg-accent-soft px-1 py-px align-baseline font-mono text-[0.8em] leading-[1.35] font-medium whitespace-nowrap text-warning-foreground not-italic ring-1 ring-accent/50",
            className,
         )}
      >
         {`{{${name}}}`}
      </span>
   );
}

function renderNodes(nodes: Inline[], classes: RichTextClasses | undefined, path: string): ReactNode[] {
   return nodes.map((node, index) => {
      const key = `${path}.${index}`;
      switch (node.t) {
         case "text":
            return <Fragment key={key}>{node.v}</Fragment>;
         case "var":
            return <VarChip key={key} name={node.key} className={classes?.chip} />;
         case "b":
            return (
               <strong key={key} className={cn("font-semibold", classes?.bold)}>
                  {renderNodes(node.c, classes, key)}
               </strong>
            );
         case "i":
            return (
               <em key={key} className={cn("italic", classes?.italic)}>
                  {renderNodes(node.c, classes, key)}
               </em>
            );
         case "a":
            return (
               <a key={key} href={node.href} title={node.href} onClick={e => e.preventDefault()} className={classes?.link}>
                  {renderNodes(node.c, classes, key)}
               </a>
            );
      }
   });
}

/**
 * Texto com o markdown inline aceito pelo motor de envio (**negrito**,
 * *itálico*, [link](url)) e variáveis {{CHAVE}} - substituídas pelos valores
 * ou exibidas como chips quando `raw`.
 */
export function RichText({ text, vars, raw = false, classes }: RichTextProps) {
   const nodes = useMemo(() => parseInline(renderTemplate(text, vars, { raw })), [text, vars, raw]);
   return <>{renderNodes(nodes, classes, "n")}</>;
}
