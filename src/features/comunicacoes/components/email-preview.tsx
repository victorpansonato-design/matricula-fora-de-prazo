import { Check, ChevronDown, FileText, Mail, X } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { DecisaoLanding } from "@/features/comunicacoes/components/decisao-landing";
import { EmailBanner } from "@/features/comunicacoes/components/email-banner";
import { LinksDeExemplo } from "@/features/comunicacoes/components/links-de-exemplo";
import { RichText } from "@/features/comunicacoes/components/rich-text";
import { getComunicacao } from "@/features/comunicacoes/lib/catalogo";
import { dataOutlook, parseDataEnvio } from "@/features/comunicacoes/lib/datas";
import { renderTemplate } from "@/features/comunicacoes/lib/render";
import type { Bloco, Decisao } from "@/features/comunicacoes/types/comunicacao";
import type { ComunicacaoId, ComunicacaoVars } from "@/features/comunicacoes/types/comunicacao-id";
import { cn } from "@/lib/utils";

export interface EmailPreviewProps {
   id: ComunicacaoId;
   vars: ComunicacaoVars;
   raw?: boolean;
   onDecision?: (decisao: Decisao, motivo?: string) => Promise<unknown> | void;
   somenteLeitura?: boolean;
   className?: string;
}

export function EmailPreview({ id, vars, raw = false, onDecision, somenteLeitura = !onDecision, className }: EmailPreviewProps) {
   const email = getComunicacao(id).email;
   const [agora] = useState(() => new Date());
   const [decisao, setDecisao] = useState<Decisao>();
   const [pendente, setPendente] = useState(false);
   const [recibo, setRecibo] = useState<{ motivo?: string }>();
   const [erro, setErro] = useState<string>();
   const [exemplo, setExemplo] = useState(true);
   const enviando = useRef(false);
   const registrada = useRef(false);
   const anterior = useRef<HTMLElement | null>(null);
   const cabecalho = useRef<HTMLHeadingElement | null>(null);
   const t = (texto: string) => (
      <RichText text={texto} vars={vars} raw={raw} classes={{ link: "font-semibold text-primary underline underline-offset-2" }} />
   );

   async function registrar(escolha: Decisao, motivo?: string) {
      if (enviando.current || somenteLeitura || registrada.current) return;
      enviando.current = true;
      setPendente(true);
      setErro(undefined);
      try {
         await onDecision?.(escolha, motivo);
         registrada.current = true;
         setRecibo({ motivo });
      } catch (falha) {
         setErro(falha instanceof Error ? falha.message : "A decisão não foi registrada. Tente novamente.");
      } finally {
         enviando.current = false;
         setPendente(false);
      }
   }

   function abrir(escolha: Decisao, origem: HTMLElement) {
      if (somenteLeitura || enviando.current || recibo) return;
      anterior.current = origem;
      setExemplo(!onDecision);
      setDecisao(escolha);
      setErro(undefined);
      if (escolha === "APROVADO") void registrar(escolha);
   }

   if (!email) return null;
   const data = raw ? "{{DATA_ENVIO}}" : dataOutlook(parseDataEnvio(vars.DATA_ENVIO, agora));
   const acoes = (
      <div className="space-y-2">
         <div className="flex flex-wrap gap-2">
            <Button disabled={somenteLeitura || !!recibo} className="min-h-11 min-w-28" onClick={e => abrir("APROVADO", e.currentTarget)}>
               <Check aria-hidden />
               Aprovar
            </Button>
            <Button
               disabled={somenteLeitura || !!recibo}
               variant="outline"
               className="min-h-11 min-w-28"
               onClick={e => abrir("NEGADO", e.currentTarget)}
            >
               <X aria-hidden />
               Negar
            </Button>
         </div>
         {(somenteLeitura || recibo) && (
            <p className="text-sm text-muted-foreground" role="status">
               {recibo ? "Decisão registrada nesta simulação." : "Este envio está disponível para consulta."}
            </p>
         )}
      </div>
   );

   return (
      <article
         className={cn("min-w-0 overflow-hidden rounded-xl border border-border bg-card text-card-foreground", className)}
         aria-label="Prévia do e-mail no Outlook"
      >
         <header className="grid gap-2 border-b border-border px-4 py-4 sm:px-6">
            <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
               <Mail aria-hidden className="size-4 text-[#2472a4] dark:text-[#7dc5ff]" />
               Outlook{email.prioridade === "ALTA" && <span>· Prioridade alta</span>}
            </p>
            <h3 ref={cabecalho} tabIndex={-1} className="text-lg leading-tight font-semibold [overflow-wrap:anywhere]">
               {t(email.assunto)}
            </h3>
            <details>
               <summary className="inline-flex min-h-8 cursor-pointer list-none flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground [&::-webkit-details-marker]:hidden">
                  {email.remetenteNome}
                  <span aria-hidden>→</span>
                  <span className="sr-only">para</span>
                  {t(email.paraNome)}
                  <ChevronDown aria-hidden className="size-4" />
               </summary>
               <dl className="mt-1 grid grid-cols-[max-content_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm [overflow-wrap:anywhere]">
                  <dt>De</dt>
                  <dd>{email.remetenteEmail}</dd>
                  <dt>Para</dt>
                  <dd>{t(email.paraEmail)}</dd>
                  <dt>Data</dt>
                  <dd>{data}</dd>
                  <dt>Prévia</dt>
                  <dd>{t(email.preheader)}</dd>
               </dl>
            </details>
         </header>
         <LinksDeExemplo>
            <div className="bg-muted/40">
               <div className="mx-auto max-w-[600px] bg-card text-left text-[16px] leading-[1.5] [font-family:Arial,Helvetica,sans-serif] [overflow-wrap:anywhere]">
                  <EmailBanner />
                  <div className="space-y-4 px-4 py-5 sm:px-6">
                     {email.blocos.map((bloco, i) => (
                        <BlocoView key={i} bloco={bloco} vars={vars} raw={raw} t={t} acoes={acoes} />
                     ))}
                  </div>
               </div>
            </div>
         </LinksDeExemplo>
         {decisao && (
            <DecisaoLanding
               decisao={decisao}
               vars={vars}
               raw={raw}
               concluida={!!recibo}
               exemplo={exemplo}
               motivo={recibo?.motivo}
               pendente={pendente}
               erro={erro}
               onConfirmar={motivo => registrar(decisao, motivo)}
               onVoltar={() => {
                  if (!enviando.current) setDecisao(undefined);
               }}
               onRestaurarFoco={() => {
                  if (anterior.current?.matches(":enabled")) anterior.current.focus();
                  else cabecalho.current?.focus();
               }}
            />
         )}
      </article>
   );
}

interface BlocoViewProps {
   bloco: Bloco;
   vars: ComunicacaoVars;
   raw: boolean;
   t: (texto: string) => ReactNode;
   acoes: ReactNode;
}

function BlocoView({ bloco, vars, raw, t, acoes }: BlocoViewProps) {
   switch (bloco.tipo) {
      case "paragrafo":
         return <p>{t(bloco.texto)}</p>;
      case "link":
         return (
            <table role="presentation" cellPadding={0} cellSpacing={0}>
               <tbody>
                  <tr>
                     <td style={{ backgroundColor: "#24448b", borderRadius: 6, border: "1px solid #24448b" }}>
                        <a
                           href={renderTemplate(bloco.url, vars, { raw })}
                           style={{
                              display: "inline-block",
                              border: "solid #24448b",
                              borderWidth: "10px 18px",
                              borderRadius: 6,
                              backgroundColor: "#24448b",
                              color: "white",
                              fontWeight: 700,
                              lineHeight: "24px",
                              textDecoration: "none",
                           }}
                        >
                           {t(bloco.texto)}
                        </a>
                     </td>
                  </tr>
               </tbody>
            </table>
         );
      case "lista": {
         const itens = raw ? bloco.itens : bloco.itens.flatMap(item => renderTemplate(item, vars).split("\n").filter(Boolean));
         return (
            <ul className="list-disc space-y-1 pl-5">
               {itens.map((item, i) => (
                  <li key={i}>{t(item)}</li>
               ))}
            </ul>
         );
      }
      case "dados":
         return (
            <dl className="space-y-1">
               {bloco.linhas.map(linha => (
                  <div key={linha.rotulo} className="flex flex-wrap gap-x-2">
                     <dt className="text-muted-foreground">{linha.rotulo}</dt>
                     <dd className="whitespace-pre-line">{t(linha.valor)}</dd>
                  </div>
               ))}
            </dl>
         );
      case "citacao":
         return (
            <blockquote className="border-l-2 border-border pl-4">
               {bloco.titulo && <p className="mb-2 font-semibold">{bloco.titulo}</p>}
               <p>{t(bloco.texto)}</p>
            </blockquote>
         );
      case "acoes":
         return acoes;
      case "anexo":
         return (
            <p className="flex flex-wrap items-center gap-2 text-sm">
               <FileText aria-hidden className="size-4" />
               <span>Anexo · {t(bloco.nome)}</span>
               <span className="text-muted-foreground">{bloco.tamanho}</span>
            </p>
         );
      case "assinatura":
         return (
            <footer className="pt-3">
               {bloco.linhas.map((linha, i) => (
                  <p key={i}>{t(linha)}</p>
               ))}
               {bloco.nota && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t(bloco.nota)}</p>}
            </footer>
         );
   }
}
