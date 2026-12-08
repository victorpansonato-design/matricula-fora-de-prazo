import { BellOff, Wifi } from "lucide-react";
import { AnimatePresence, motion, useDragControls } from "motion/react";
import { useState, type ReactNode } from "react";

import { RichText, type RichTextClasses } from "@/features/comunicacoes/components/rich-text";
import { useFitScale } from "@/features/comunicacoes/hooks/use-fit-scale";
import { getComunicacao } from "@/features/comunicacoes/lib/catalogo";
import { dataAviso, parseDataEnvio } from "@/features/comunicacoes/lib/datas";
import type { PushModelo } from "@/features/comunicacoes/types/comunicacao";
import type { ComunicacaoId, ComunicacaoVars } from "@/features/comunicacoes/types/comunicacao-id";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;
const PHONE_W = 390;
const PHONE_H = 820;
const IOS_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui, sans-serif';

const RICH: RichTextClasses = { bold: "font-semibold text-white", link: "font-medium text-[#0a84ff]" };

interface Aviso extends PushModelo {
   key: string;
   data: string;
}

/** Avisos institucionais anteriores, para a lista parecer a do app. */
const AVISOS_ANTERIORES: (PushModelo & { key: string; diasAtras: number })[] = [
   {
      key: "carreiras",
      diasAtras: 1,
      titulo: "Tem vaga nova pra você!",
      corpo: "Novas vagas de estágio foram publicadas no **Portal de Carreiras** da UniAnchieta. [Clique aqui](https://carreiras.anchieta.br) e candidate-se.",
      detalhe:
         "Novas vagas de **estágio** e **emprego** foram publicadas no Portal de Carreiras, com oportunidades em empresas parceiras da região.\n\nAtualize seu currículo e candidate-se pelo próprio portal.",
      link: { texto: "Clique aqui e confira as vagas.", url: "https://carreiras.anchieta.br" },
   },
   {
      key: "english-lab",
      diasAtras: 6,
      titulo: "AMANHÃ: THE ENGLISH LAB - 19h30 (horário de Brasília)",
      corpo: "Participe do **The English Lab**, encontro online e gratuito para praticar conversação em inglês. [Clique aqui](https://eventos.anchieta.br/english-lab) para se inscrever.",
      detalhe:
         "Amanhã tem **The English Lab**: um encontro online e gratuito para praticar conversação em inglês com professores da UniAnchieta.\n\n**Horário:** 19h30 (horário de Brasília).",
      link: { texto: "Clique aqui e garanta sua vaga.", url: "https://eventos.anchieta.br/english-lab" },
   },
];

export interface PushPreviewProps {
   id: ComunicacaoId;
   vars: ComunicacaoVars;
   /** Mostra os tokens {{CHAVE}} em vez dos valores. */
   raw?: boolean;
   className?: string;
}

/** Tela "Avisos" do app do aluno (iPhone), com o aviso do modelo no topo e aberto. */
export function PushPreview({ id, vars, raw = false, className }: PushPreviewProps) {
   const push = getComunicacao(id).push;
   const [agora] = useState(() => new Date());
   const [aberto, setAberto] = useState<string | null>("atual");
   const { ref, scale } = useFitScale<HTMLDivElement>(PHONE_W);

   if (!push) return null;

   const base = parseDataEnvio(vars.DATA_ENVIO, agora);
   const avisos: Aviso[] = [
      { key: "atual", ...push, data: dataAviso(base) },
      ...AVISOS_ANTERIORES.map(({ diasAtras, ...aviso }) => ({ ...aviso, data: dataAviso(base, diasAtras) })),
   ];
   const avisoAberto = avisos.find(a => a.key === aberto) ?? null;

   return (
      <div ref={ref} className={cn("relative w-full", className)} style={{ height: PHONE_H * scale }}>
         <div
            className="absolute top-0 left-1/2"
            style={{ width: PHONE_W, height: PHONE_H, transform: `translateX(-50%) scale(${scale})`, transformOrigin: "top center" }}
         >
            <PhoneFrame>
               <div className="relative flex h-full flex-col bg-black" style={{ fontFamily: IOS_FONT }}>
                  <div
                     className="pointer-events-none absolute inset-x-0 top-0 h-[300px]"
                     style={{ background: "linear-gradient(180deg, #0c2766 0%, #0a1d4d 30%, rgba(4,10,28,0.6) 62%, #000 100%)" }}
                     aria-hidden
                  />
                  <StatusBar />
                  <header className="relative z-10 mt-[54px] flex h-[44px] shrink-0 items-center justify-center">
                     <h4 className="text-[17px] font-semibold tracking-[-0.01em] text-[#d1d1d6]">Avisos</h4>
                  </header>

                  <div className="relative z-10 flex-1 space-y-3 overflow-y-auto px-4 pt-2 pb-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                     {avisos.map(aviso => (
                        <motion.div
                           key={aviso.key}
                           role="button"
                           tabIndex={0}
                           aria-label={`Abrir aviso: ${aviso.titulo}`}
                           whileTap={{ scale: 0.985 }}
                           transition={{ duration: 0.18, ease: EASE }}
                           onClick={() => setAberto(aviso.key)}
                           onKeyDown={e => {
                              if (e.key === "Enter" || e.key === " ") {
                                 e.preventDefault();
                                 setAberto(aviso.key);
                              }
                           }}
                           className="block w-full cursor-pointer rounded-2xl bg-[#1f1f21] p-4 text-left transition-colors hover:bg-[#262628] focus-visible:ring-2 focus-visible:ring-[#0a84ff]/60 focus-visible:outline-none"
                        >
                           <div className="flex min-w-0 items-center gap-2">
                              <EnvelopeIcon className="size-[18px] shrink-0" />
                              <p className="min-w-0 truncate text-[16px] font-semibold text-white">
                                 <RichText text={aviso.titulo} vars={vars} raw={raw} classes={RICH} />
                              </p>
                           </div>
                           <p className="mt-0.5 text-[13px] text-[#8e8e93] tabular">{aviso.data}</p>
                           <p className="mt-2 line-clamp-5 text-[15px] leading-[1.38] text-[#d1d1d6]">
                              <RichText text={aviso.corpo} vars={vars} raw={raw} classes={RICH} />
                           </p>
                        </motion.div>
                     ))}
                  </div>

                  <div
                     className="pointer-events-none absolute bottom-2 left-1/2 z-50 h-[5px] w-[134px] -translate-x-1/2 rounded-full bg-white/85"
                     aria-hidden
                  />

                  {/* initial={false}: ao trocar de modelo a folha já chega aberta; só o conteúdo faz crossfade. */}
                  <AnimatePresence initial={false}>
                     {avisoAberto ? (
                        <AvisoSheet key={avisoAberto.key} aviso={avisoAberto} vars={vars} raw={raw} onClose={() => setAberto(null)} />
                     ) : null}
                  </AnimatePresence>
               </div>
            </PhoneFrame>
         </div>
      </div>
   );
}

/* ------------------------------------------------------------------ */

function AvisoSheet({ aviso, vars, raw, onClose }: { aviso: Aviso; vars: ComunicacaoVars; raw: boolean; onClose: () => void }) {
   const controls = useDragControls();
   const paragrafos = aviso.detalhe.split("\n\n");

   return (
      <div className="absolute inset-0 z-30">
         <motion.div
            className="absolute inset-0 bg-black/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
            onClick={onClose}
            aria-hidden
         />
         <motion.div
            role="dialog"
            aria-label={aviso.titulo}
            className="absolute inset-x-0 bottom-0 flex h-[55%] flex-col rounded-t-[28px] border-t border-white/10 bg-[#3a3a3c]/75 shadow-[0_-12px_40px_rgba(0,0,0,0.45)] backdrop-blur-2xl backdrop-saturate-150"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 36, mass: 0.9 }}
            drag="y"
            dragControls={controls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.75 }}
            onDragEnd={(_, info) => {
               if (info.offset.y > 90 || info.velocity.y > 600) onClose();
            }}
         >
            <div className="shrink-0 cursor-grab touch-none pt-2 pb-2 active:cursor-grabbing" onPointerDown={e => controls.start(e)}>
               <div className="mx-auto h-[5px] w-9 rounded-full bg-white/35" />
            </div>
            <div className="flex-1 overflow-y-auto px-6 pt-2 pb-12 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
               <h5
                  className="cursor-grab touch-none text-[22px] leading-[1.2] font-semibold tracking-[-0.01em] text-white active:cursor-grabbing"
                  onPointerDown={e => controls.start(e)}
               >
                  <RichText text={aviso.titulo} vars={vars} raw={raw} classes={RICH} />
               </h5>
               <p className="mt-1.5 text-[14px] text-[#8e8e93] tabular">{aviso.data}</p>
               <div className="mt-4 space-y-3 text-[16px] leading-[1.42] text-[#e5e5ea]">
                  <p>
                     <RichText text="Olá, {{PRIMEIRO_NOME}}!" vars={vars} raw={raw} classes={RICH} />
                  </p>
                  {paragrafos.map((p, i) => (
                     <p key={i}>
                        <RichText text={p} vars={vars} raw={raw} classes={RICH} />
                     </p>
                  ))}
                  <p className="font-semibold text-[#0a84ff]">
                     <RichText text={aviso.link.texto} vars={vars} raw={raw} classes={RICH} />
                  </p>
               </div>
            </div>
         </motion.div>
      </div>
   );
}

function PhoneFrame({ children }: { children: ReactNode }) {
   return (
      <div className="relative size-full rounded-[58px] bg-[#1a1a1c] p-[3px] shadow-[0_40px_80px_-24px_rgba(8,20,60,0.45),0_0_0_1px_rgba(0,0,0,0.5)]">
         {/* Botões laterais */}
         <span className="absolute top-[120px] -left-[3px] h-8 w-[3px] rounded-l bg-[#2c2c2e]" aria-hidden />
         <span className="absolute top-[176px] -left-[3px] h-14 w-[3px] rounded-l bg-[#2c2c2e]" aria-hidden />
         <span className="absolute top-[244px] -left-[3px] h-14 w-[3px] rounded-l bg-[#2c2c2e]" aria-hidden />
         <span className="absolute top-[196px] -right-[3px] h-20 w-[3px] rounded-r bg-[#2c2c2e]" aria-hidden />
         <div className="size-full rounded-[55px] bg-black p-[9px]">
            <div className="relative size-full overflow-hidden rounded-[47px] bg-black antialiased">
               {children}
               {/* Dynamic Island */}
               <div
                  className="pointer-events-none absolute top-[11px] left-1/2 z-50 h-[34px] w-[120px] -translate-x-1/2 rounded-full bg-black"
                  aria-hidden
               />
            </div>
         </div>
      </div>
   );
}

function StatusBar() {
   return (
      <div className="absolute inset-x-0 top-0 z-40 flex h-[54px] items-center justify-between px-8 pt-1.5 text-white" aria-hidden>
         <div className="flex items-center gap-1.5">
            <span className="text-[16px] font-semibold tracking-[-0.01em] tabular">17:24</span>
            <BellOff className="size-[14px]" strokeWidth={2.6} />
         </div>
         <div className="flex items-center gap-[6px]">
            <svg viewBox="0 0 18 12" className="h-[11px] w-[17px]" fill="white">
               <rect x="0" y="8" width="3" height="4" rx="0.8" />
               <rect x="5" y="5.5" width="3" height="6.5" rx="0.8" />
               <rect x="10" y="3" width="3" height="9" rx="0.8" />
               <rect x="15" y="0" width="3" height="12" rx="0.8" />
            </svg>
            <Wifi className="size-[16px]" strokeWidth={2.8} />
            <span className="flex items-center gap-px">
               <span className="grid h-[13px] min-w-[25px] place-items-center rounded-[4px] bg-white px-[3px] text-[10.5px] leading-none font-bold text-black tabular">
                  68
               </span>
               <span className="h-[4px] w-[1.5px] rounded-r-sm bg-white/60" />
            </span>
         </div>
      </div>
   );
}

function EnvelopeIcon({ className }: { className?: string }) {
   return (
      <svg viewBox="0 0 24 24" className={className} fill="white" aria-hidden>
         <path d="M2 6.5A2.5 2.5 0 0 1 4.5 4h15A2.5 2.5 0 0 1 22 6.5v.35l-10 6.2-10-6.2z" />
         <path d="M2 9.2v8.3A2.5 2.5 0 0 0 4.5 20h15a2.5 2.5 0 0 0 2.5-2.5V9.2l-9.47 5.87a1 1 0 0 1-1.06 0z" />
      </svg>
   );
}
