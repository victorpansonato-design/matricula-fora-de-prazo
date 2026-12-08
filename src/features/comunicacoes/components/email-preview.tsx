import {
   ChevronDown,
   Forward,
   Info,
   LayoutGrid,
   MoreHorizontal,
   NotebookPen,
   Reply,
   ReplyAll,
   Smile,
   Sun,
   type LucideIcon,
} from "lucide-react";
import { useRef, useState, type ReactNode } from "react";

import { DecisaoLanding } from "@/features/comunicacoes/components/decisao-landing";
import { EmailBanner } from "@/features/comunicacoes/components/email-banner";
import { LinksDeExemplo } from "@/features/comunicacoes/components/links-de-exemplo";
import { RichText, VarChip, type RichTextClasses } from "@/features/comunicacoes/components/rich-text";
import { getComunicacao } from "@/features/comunicacoes/lib/catalogo";
import { dataOutlook, parseDataEnvio } from "@/features/comunicacoes/lib/datas";
import { renderTemplate } from "@/features/comunicacoes/lib/render";
import type { Bloco, Decisao } from "@/features/comunicacoes/types/comunicacao";
import type { ComunicacaoId, ComunicacaoVars } from "@/features/comunicacoes/types/comunicacao-id";
import { cn } from "@/lib/utils";

/* Paleta e tipografia do Outlook (painel de leitura) - claro e escuro acompanham o tema do app. */
const OL = {
   pane: "bg-white text-[#242424] border-[#e0e0e0] dark:bg-[#292929] dark:text-white dark:border-[#3d3d3d]",
   font: "[font-family:'Segoe_UI_Variable','Segoe_UI',system-ui,sans-serif]",
   muted: "text-[#616161] dark:text-[#adadad]",
   divider: "bg-[#e0e0e0] dark:bg-[#4a4a4a]",
   hover: "hover:bg-[#f5f5f5] dark:hover:bg-[#383838]",
   outline: "border-[#d1d1d1] dark:border-[#5c5c5c]",
   link: "text-[#0f6cbd] underline underline-offset-2 decoration-1 dark:text-[#c7b8ff]",
};

const RICH: RichTextClasses = { link: OL.link };

export interface EmailPreviewProps {
   id: ComunicacaoId;
   vars: ComunicacaoVars;
   /** Mostra os tokens {{CHAVE}} em vez dos valores. */
   raw?: boolean;
   /**
    * Quando informado, APROVAR/NEGAR do e-mail da coordenação registram a
    * decisão (NEGADO traz o motivo). A página de confirmação só mostra sucesso
    * depois que o registro termina.
    */
   onDecision?: (decisao: Decisao, motivo?: string) => Promise<unknown> | void;
   /** Envio já registrado: os botões ficam visíveis, mas não decidem de novo. */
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
   const enviando = useRef(false);
   const anterior = useRef<HTMLElement | null>(null);
   const assunto = useRef<HTMLHeadingElement | null>(null);

   async function registrar(escolha: Decisao, motivo?: string) {
      if (enviando.current || somenteLeitura || recibo) return;
      enviando.current = true;
      setPendente(true);
      setErro(undefined);
      try {
         await onDecision?.(escolha, motivo);
         setRecibo({ motivo });
      } catch (falha) {
         setErro(falha instanceof Error ? falha.message : "A decisão não foi registrada. Tente novamente.");
      } finally {
         enviando.current = false;
         setPendente(false);
      }
   }

   function decidir(escolha: Decisao, origem: HTMLElement) {
      if (somenteLeitura || enviando.current || recibo) return;
      anterior.current = origem;
      setDecisao(escolha);
      setErro(undefined);
      if (escolha === "APROVADO") void registrar(escolha);
   }

   if (!email) return null;

   const t = (text: string) => <RichText text={text} vars={vars} raw={raw} classes={RICH} />;
   const anexos = email.blocos.filter((b): b is Extract<Bloco, { tipo: "anexo" }> => b.tipo === "anexo");
   const alta = email.prioridade === "ALTA";
   const remetenteInicial = email.remetenteNome.trim().charAt(0).toUpperCase();
   const data = raw ? <VarChip name="DATA_ENVIO" /> : dataOutlook(parseDataEnvio(vars.DATA_ENVIO, agora));
   const bloqueado = somenteLeitura || !!recibo;

   return (
      <article
         aria-label="Prévia do e-mail no Outlook"
         className={cn("@container relative overflow-clip rounded-xl border shadow-sm", OL.pane, OL.font, className)}
      >
         {/* Assunto */}
         <div className="flex items-start gap-2 px-5 pt-5">
            {alta ? (
               <span
                  className="mt-[3px] shrink-0 text-[19px] leading-none font-black text-[#c50f1f] dark:text-[#f1707b]"
                  title="Prioridade alta"
               >
                  !
               </span>
            ) : null}
            <h3 ref={assunto} tabIndex={-1} className="min-w-0 text-[19px] leading-snug font-semibold break-words outline-none">
               {t(email.assunto)}
            </h3>
         </div>

         {alta ? (
            <div className="mx-5 mt-3 flex items-center gap-2 rounded-[4px] bg-[#f5f5f5] px-3 py-1.5 text-[13px] text-[#424242] dark:bg-[#333333] dark:text-[#d6d6d6]">
               <Info className="size-3.5 shrink-0" aria-hidden />
               Esta mensagem foi enviada com prioridade Alta.
            </div>
         ) : null}

         {/* Cabeçalho da mensagem */}
         <div className="flex gap-3 px-5 pt-4 pb-3">
            <div className="relative size-10 shrink-0">
               <span className="grid size-10 place-items-center rounded-full bg-[#5c2d91] text-[16px] font-semibold text-white">
                  {remetenteInicial}
               </span>
               <span
                  className="absolute -right-px -bottom-px size-3 rounded-full border-2 border-white bg-[#8a8886] dark:border-[#292929]"
                  aria-hidden
               />
            </div>
            <div className="min-w-0 flex-1">
               <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                  <div className="min-w-0">
                     <p className="truncate text-[15px] leading-5 font-semibold" title={email.remetenteEmail}>
                        {email.remetenteNome}
                     </p>
                     <p className={cn("mt-0.5 flex min-w-0 items-center gap-1.5 text-[13px]", OL.muted)}>
                        <span>Para:</span>
                        <span className="grid size-3.5 shrink-0 place-items-center rounded-full bg-[#6bb700]" aria-hidden>
                           <svg viewBox="0 0 10 10" className="size-2">
                              <path
                                 d="M2 5.2 4.1 7.2 8 3"
                                 fill="none"
                                 stroke="white"
                                 strokeWidth="1.6"
                                 strokeLinecap="round"
                                 strokeLinejoin="round"
                              />
                           </svg>
                        </span>
                        <span className="truncate text-[#242424] dark:text-white">{t(email.paraNome)}</span>
                     </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                     <OutlookToolbar />
                     <p className={cn("text-[12px] tabular-nums", OL.muted)}>{data}</p>
                  </div>
               </div>
            </div>
         </div>

         {/* Anexos */}
         {anexos.length > 0 ? (
            <div className="flex flex-wrap gap-2 px-5 pb-3">
               {anexos.map(a => (
                  <AttachmentChip key={a.nome} nome={t(a.nome)} extensao={a.nome.split(".").pop() ?? ""} tamanho={a.tamanho} />
               ))}
            </div>
         ) : null}

         {/* Corpo */}
         <div className="px-3 pb-6 @md:px-5">
            <LinksDeExemplo>
               <div className="@container mx-auto max-w-[640px] overflow-hidden rounded-[10px] border border-[#d6d6d6] bg-white text-[#242424] dark:border-[#5a5a5a] dark:bg-[#1f1f1f] dark:text-[#f0f0f0]">
                  <EmailBanner />
                  <div className="space-y-4 px-5 py-6 text-[15px] leading-[1.6] [font-family:Arial,Helvetica,sans-serif] @md:px-7 @md:py-7">
                     {email.blocos.map((bloco, index) => (
                        <BlocoView
                           key={index}
                           bloco={bloco}
                           vars={vars}
                           raw={raw}
                           t={t}
                           bloqueado={bloqueado}
                           registrada={!!recibo}
                           somenteLeitura={somenteLeitura}
                           onDecidir={decidir}
                        />
                     ))}
                  </div>
               </div>
            </LinksDeExemplo>
            <div className="mx-auto mt-4 flex max-w-[640px] gap-2">
               <OutlineAction icon={Reply} label="Responder" />
               <OutlineAction icon={Forward} label="Encaminhar" />
            </div>
         </div>

         {/* Página de confirmação da decisão */}
         {decisao ? (
            <DecisaoLanding
               decisao={decisao}
               vars={vars}
               raw={raw}
               concluida={!!recibo}
               exemplo={!onDecision}
               motivo={recibo?.motivo}
               pendente={pendente}
               erro={erro}
               onConfirmar={motivo => registrar(decisao, motivo)}
               onVoltar={() => {
                  if (!enviando.current) setDecisao(undefined);
               }}
               onRestaurarFoco={() => {
                  if (anterior.current?.matches(":enabled")) anterior.current.focus();
                  else assunto.current?.focus();
               }}
            />
         ) : null}
      </article>
   );
}

/* ------------------------------------------------------------------ */

function OutlookToolbar() {
   const iconBtn = cn("grid size-7 place-items-center rounded-[4px] transition-colors", OL.hover);
   const labelBtn = cn("inline-flex h-7 items-center gap-1.5 rounded-[4px] px-1.5 text-[13px] transition-colors", OL.hover);
   return (
      <div className="flex items-center gap-0.5" aria-hidden>
         <span className={iconBtn}>
            <Sun className="size-4" />
         </span>
         <span className={iconBtn}>
            <Smile className="size-4" />
         </span>
         <span className={labelBtn}>
            <Reply className="size-4" />
            <span className="hidden @3xl:inline">Responder</span>
         </span>
         <span className={labelBtn}>
            <ReplyAll className="size-4" />
            <span className="hidden @3xl:inline">Responder a todos</span>
         </span>
         <span className={labelBtn}>
            <Forward className="size-4" />
            <span className="hidden @3xl:inline">Encaminhar</span>
         </span>
         <span className={cn("mx-1 hidden h-5 w-px @lg:block", OL.divider)} />
         <span className={cn(iconBtn, "hidden @lg:grid")}>
            <LayoutGrid className="size-4 text-[#0f6cbd] dark:text-[#6cb8f6]" />
         </span>
         <span className={cn(iconBtn, "hidden @lg:grid")}>
            <NotebookPen className="size-4 text-[#7719aa] dark:text-[#c08ee8]" />
         </span>
         <span className={iconBtn}>
            <MoreHorizontal className="size-4" />
         </span>
      </div>
   );
}

function AttachmentChip({ nome, extensao, tamanho }: { nome: ReactNode; extensao: string; tamanho: string }) {
   const ext = extensao.toLowerCase();
   const cor = ext === "pdf" ? "#d13438" : ext === "xlsx" || ext === "csv" ? "#107c41" : "#0f6cbd";
   return (
      <div className={cn("flex w-[260px] max-w-full items-center gap-2.5 rounded-[4px] border px-2.5 py-1.5", OL.outline)}>
         <svg viewBox="0 0 24 28" className="h-7 w-6 shrink-0" aria-hidden>
            <path d="M3 1h12l6 6v19a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z" fill="white" stroke="#c8c8c8" />
            <path d="M15 1v5a1 1 0 0 0 1 1h5" fill="#e8e8e8" stroke="#c8c8c8" />
            <rect x="0" y="13" width="17" height="9" rx="1.5" fill={cor} />
            <text x="8.5" y="20" textAnchor="middle" fontSize="6" fontWeight={700} fill="white" fontFamily="system-ui, sans-serif">
               {ext.toUpperCase().slice(0, 4)}
            </text>
         </svg>
         <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-[13px]">{nome}</p>
            <p className={cn("text-[12px]", OL.muted)}>{tamanho}</p>
         </div>
         <ChevronDown className={cn("size-4 shrink-0", OL.muted)} aria-hidden />
      </div>
   );
}

function OutlineAction({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
   return (
      <span
         className={cn("inline-flex h-8 items-center gap-1.5 rounded-[4px] border px-3 text-[13px] font-semibold select-none", OL.outline)}
         aria-hidden
      >
         <Icon className="size-4" />
         {label}
      </span>
   );
}

/* ------------------------------------------------------------------ */
/* Blocos do corpo                                                     */
/* ------------------------------------------------------------------ */

interface BlocoViewProps {
   bloco: Bloco;
   vars: ComunicacaoVars;
   raw: boolean;
   t: (text: string) => ReactNode;
   bloqueado: boolean;
   registrada: boolean;
   somenteLeitura: boolean;
   onDecidir: (decisao: Decisao, origem: HTMLElement) => void;
}

function BlocoView({ bloco, vars, raw, t, bloqueado, registrada, somenteLeitura, onDecidir }: BlocoViewProps) {
   switch (bloco.tipo) {
      case "paragrafo":
         return <p>{t(bloco.texto)}</p>;

      case "link":
         // Botão "bulletproof": tabela + borda grossa funcionam também no Outlook para Windows.
         return (
            <table role="presentation" cellPadding={0} cellSpacing={0} className="my-1">
               <tbody>
                  <tr>
                     <td style={{ backgroundColor: "#24448b", borderRadius: 6 }}>
                        <a
                           href={renderTemplate(bloco.url, vars, { raw })}
                           style={{
                              display: "inline-block",
                              border: "solid #24448b",
                              borderWidth: "11px 22px",
                              borderRadius: 6,
                              backgroundColor: "#24448b",
                              color: "#ffffff",
                              fontWeight: 700,
                              lineHeight: "22px",
                              textDecoration: "none",
                           }}
                        >
                           {renderTemplate(bloco.texto, vars, { raw })}
                        </a>
                     </td>
                  </tr>
               </tbody>
            </table>
         );

      case "lista": {
         // {{DISCIPLINAS}} e afins chegam com várias linhas: cada linha vira um item.
         const itens = raw ? bloco.itens : bloco.itens.flatMap(item => renderTemplate(item, vars).split("\n").filter(Boolean));
         return (
            <ul className="list-disc space-y-1 pl-6 marker:text-current">
               {itens.map((item, i) => (
                  <li key={i}>{t(item)}</li>
               ))}
            </ul>
         );
      }

      case "dados":
         return (
            <div className="space-y-0.5">
               {bloco.linhas.map(linha => (
                  <p key={linha.rotulo} className="whitespace-pre-line">
                     <strong className="font-semibold">{linha.rotulo}:</strong> {t(linha.valor)}
                  </p>
               ))}
            </div>
         );

      case "citacao":
         return (
            <blockquote className="border-l-[3px] border-[#c8c8c8] pl-4 text-[#424242] dark:border-[#5c5c5c] dark:text-[#d4d4d4]">
               {bloco.titulo ? <p className="mb-1 text-[13px] font-bold tracking-[0.02em]">{bloco.titulo}</p> : null}
               <p>{t(bloco.texto)}</p>
            </blockquote>
         );

      case "acoes":
         return (
            <div className="py-1">
               <div className="flex flex-wrap gap-3">
                  <button
                     type="button"
                     disabled={bloqueado}
                     onClick={e => onDecidir("APROVADO", e.currentTarget)}
                     aria-label="Aprovar"
                     className="inline-block min-h-11 rounded-[6px] bg-[#1e7b3c] px-7 py-2.5 text-[14px] font-bold tracking-[0.04em] text-white transition-[filter,opacity] hover:brightness-110 focus-visible:ring-2 focus-visible:ring-[#1e7b3c]/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:brightness-100"
                  >
                     APROVAR
                  </button>
                  <button
                     type="button"
                     disabled={bloqueado}
                     onClick={e => onDecidir("NEGADO", e.currentTarget)}
                     aria-label="Negar"
                     className="inline-block min-h-11 rounded-[6px] bg-[#c42b1c] px-7 py-2.5 text-[14px] font-bold tracking-[0.04em] text-white transition-[filter,opacity] hover:brightness-110 focus-visible:ring-2 focus-visible:ring-[#c42b1c]/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:brightness-100"
                  >
                     NEGAR
                  </button>
               </div>
               {registrada || somenteLeitura ? (
                  <p className="mt-2 text-[13px] text-[#616161] dark:text-[#adadad]" role="status">
                     {registrada ? "Decisão registrada nesta simulação." : "Envio já registrado: disponível só para consulta."}
                  </p>
               ) : null}
            </div>
         );

      case "anexo":
         // Anexos aparecem na faixa de anexos do Outlook, acima do corpo.
         return null;

      case "assinatura":
         return (
            <div className="pt-2">
               {bloco.linhas.map((linha, i) => (
                  <p key={i}>{t(linha)}</p>
               ))}
               {bloco.nota ? <p className="mt-4 text-[13px] text-[#616161] italic dark:text-[#adadad]">{t(bloco.nota)}</p> : null}
            </div>
         );
   }
}
