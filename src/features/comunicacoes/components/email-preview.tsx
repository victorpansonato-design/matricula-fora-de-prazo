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
import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";

import { DecisaoLanding } from "@/features/comunicacoes/components/decisao-landing";
import { EmailBanner } from "@/features/comunicacoes/components/email-banner";
import { MotivoNegativaForm } from "@/features/comunicacoes/components/motivo-negativa-form";
import { RichText, VarChip, type RichTextClasses } from "@/features/comunicacoes/components/rich-text";
import { getComunicacao } from "@/features/comunicacoes/lib/catalogo";
import { dataOutlook, parseDataEnvio } from "@/features/comunicacoes/lib/datas";
import { renderTemplate } from "@/features/comunicacoes/lib/render";
import type { Bloco, Decisao } from "@/features/comunicacoes/types/comunicacao";
import type { ComunicacaoId, ComunicacaoVars } from "@/features/comunicacoes/types/comunicacao-id";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

/* Paleta do Outlook (painel de leitura) - claro e escuro acompanham o tema do app. */
const OL = {
   pane: "bg-white text-[#242424] border-[#e0e0e0] dark:bg-[#292929] dark:text-white dark:border-[#3d3d3d]",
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
    * decisão (NEGADO traz o motivo). Sem ele, a prévia mostra a página de
    * confirmação que a coordenação vê ao clicar.
    */
   onDecision?: (decisao: Decisao, motivo?: string) => void;
   className?: string;
}

export function EmailPreview({ id, vars, raw = false, onDecision, className }: EmailPreviewProps) {
   const [landing, setLanding] = useState<Decisao | null>(null);
   const [negando, setNegando] = useState(false);
   const [agora] = useState(() => new Date());

   const email = getComunicacao(id).email;
   if (!email) return null;

   const t = (text: string) => <RichText text={text} vars={vars} raw={raw} classes={RICH} />;
   const anexos = email.blocos.filter((b): b is Extract<Bloco, { tipo: "anexo" }> => b.tipo === "anexo");
   const alta = email.prioridade === "ALTA";
   const remetenteInicial = email.remetenteNome.trim().charAt(0).toUpperCase();
   const data = raw ? <VarChip name="DATA_ENVIO" /> : dataOutlook(parseDataEnvio(vars.DATA_ENVIO, agora));

   const decidir = (decisao: Decisao) => {
      if (onDecision && decisao === "NEGADO") {
         setNegando(true);
         return;
      }
      onDecision?.("APROVADO");
      setLanding(decisao);
   };

   return (
      <div className={cn("@container relative overflow-clip rounded-xl border shadow-sm", OL.pane, className)}>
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
            <h3 className="min-w-0 text-[19px] leading-snug font-semibold break-words">{t(email.assunto)}</h3>
         </div>

         {alta ? (
            <div className="mx-5 mt-3 flex items-center gap-2 rounded-[4px] bg-[#f5f5f5] px-3 py-1.5 text-[12px] text-[#424242] dark:bg-[#333333] dark:text-[#d6d6d6]">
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
                     <p className={cn("text-[12px] tabular", OL.muted)}>{data}</p>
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
            <div className="@container mx-auto max-w-[640px] overflow-hidden rounded-[10px] border border-[#d6d6d6] dark:border-[#5a5a5a]">
               <EmailBanner />
               <div className="space-y-4 px-5 py-6 text-[14.5px] leading-[1.6] @md:px-7 @md:py-7">
                  {email.blocos.map((bloco, index) => (
                     <BlocoView
                        key={index}
                        bloco={bloco}
                        vars={vars}
                        raw={raw}
                        t={t}
                        negando={negando}
                        onDecidir={decidir}
                        onCancelarNegativa={() => setNegando(false)}
                        onConfirmarNegativa={motivo => {
                           setNegando(false);
                           onDecision?.("NEGADO", motivo);
                           setLanding("NEGADO");
                        }}
                     />
                  ))}
               </div>
            </div>
            <div className="mx-auto mt-4 flex max-w-[640px] gap-2">
               <OutlineAction icon={Reply} label="Responder" />
               <OutlineAction icon={Forward} label="Encaminhar" />
            </div>
         </div>

         {/* Página de confirmação da decisão (galeria) */}
         <AnimatePresence>
            {landing ? (
               <motion.div
                  key="landing"
                  className="absolute inset-0 z-10 bg-black/35 px-3 py-6 backdrop-blur-[2px] @md:px-8"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22, ease: EASE }}
                  onClick={e => {
                     if (e.target === e.currentTarget) setLanding(null);
                  }}
               >
                  <motion.div
                     className="sticky top-20 mx-auto w-full max-w-[560px]"
                     initial={{ opacity: 0, y: 18, scale: 0.97 }}
                     animate={{ opacity: 1, y: 0, scale: 1 }}
                     exit={{ opacity: 0, y: 12, scale: 0.98 }}
                     transition={{ duration: 0.32, ease: EASE }}
                  >
                     <DecisaoLanding decisao={landing} vars={vars} raw={raw} onVoltar={() => setLanding(null)} />
                  </motion.div>
               </motion.div>
            ) : null}
         </AnimatePresence>
      </div>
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
      >
         <Icon className="size-4" aria-hidden />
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
   negando: boolean;
   onDecidir: (decisao: Decisao) => void;
   onCancelarNegativa: () => void;
   onConfirmarNegativa: (motivo: string) => void;
}

function BlocoView({ bloco, vars, raw, t, negando, onDecidir, onCancelarNegativa, onConfirmarNegativa }: BlocoViewProps) {
   switch (bloco.tipo) {
      case "paragrafo":
         return <p>{t(bloco.texto)}</p>;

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
               {bloco.titulo ? <p className="mb-1 text-[12.5px] font-bold tracking-[0.02em]">{bloco.titulo}</p> : null}
               <p className="text-justify">{t(bloco.texto)}</p>
            </blockquote>
         );

      case "acoes":
         return (
            <div className="pt-1 pb-1">
               <div className="flex flex-wrap gap-3">
                  <button
                     type="button"
                     onClick={() => onDecidir("APROVADO")}
                     className="inline-block rounded-[6px] bg-[#1e7b3c] px-7 py-2.5 text-[14px] font-bold tracking-[0.04em] text-white transition-[filter] hover:brightness-110 focus-visible:ring-2 focus-visible:ring-[#1e7b3c]/50 focus-visible:outline-none"
                  >
                     APROVAR
                  </button>
                  <button
                     type="button"
                     onClick={() => onDecidir("NEGADO")}
                     aria-expanded={negando}
                     className="inline-block rounded-[6px] bg-[#c42b1c] px-7 py-2.5 text-[14px] font-bold tracking-[0.04em] text-white transition-[filter] hover:brightness-110 focus-visible:ring-2 focus-visible:ring-[#c42b1c]/50 focus-visible:outline-none"
                  >
                     NEGAR
                  </button>
               </div>
               <AnimatePresence initial={false}>
                  {negando ? (
                     <motion.div
                        key="negativa"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: EASE }}
                        className="overflow-hidden"
                     >
                        <div className="mt-4 max-w-[460px] rounded-lg border border-border bg-card p-4 text-foreground shadow-sm">
                           <MotivoNegativaForm onCancel={onCancelarNegativa} onConfirm={onConfirmarNegativa} />
                        </div>
                     </motion.div>
                  ) : null}
               </AnimatePresence>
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
               {bloco.nota ? <p className={cn("mt-4 text-[12.5px] italic", OL.muted)}>{t(bloco.nota)}</p> : null}
            </div>
         );
   }
}
