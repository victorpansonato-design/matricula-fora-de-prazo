import logo from "@/assets/icons/icone_header.png";
import { AutoHeight } from "@/features/popups/components/auto-height";
import type { Dispositivo, MotivoFechamento } from "@/features/popups/components/popup-card";
import { cn } from "@/lib/utils";
import { Bell, BookOpen, CalendarDays, FileText, Home, MessageCircle, Receipt, RotateCcw, Signal, Wifi } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;
const SLATE = "#5d6171";
const PORTAL_BLUE = "#1f3f94";

const FECHADO_TEXTO: Record<MotivoFechamento, string> = {
   nao: "O aluno respondeu “Não”. O popup fecha e volta no próximo acesso.",
   navegar: "Escolha registrada. O portal segue em modo consulta e o popup volta no próximo acesso.",
   respondido: "Pedido registrado. O popup não aparece mais para este aluno.",
};

interface PopupStageProps {
   modo: "editar" | "aluno";
   dispositivo: Dispositivo;
   /** Motivo do fechamento no modo aluno (`null` = popup aberto). */
   fechado: MotivoFechamento | null;
   onReabrir: () => void;
   children: ReactNode;
}

/** Palco escuro do construtor. No modo aluno, mostra o portal (ou o app) esmaecido por trás. */
export function PopupStage({ modo, dispositivo, fechado, onReabrir, children }: PopupStageProps) {
   const aluno = modo === "aluno";
   const celular = dispositivo === "celular";
   const aberto = fechado === null;

   const card = (
      <AnimatePresence mode="wait" initial={false}>
         {aberto ? (
            <motion.div
               key="card"
               className="relative z-10 flex w-full justify-center"
               initial={{ opacity: 0, scale: 0.94, y: 12 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.95, y: 8 }}
               transition={{ type: "spring", stiffness: 320, damping: 30, mass: 0.9 }}
            >
               {children}
            </motion.div>
         ) : null}
      </AnimatePresence>
   );

   const aviso = (
      <AnimatePresence>
         {!aberto && fechado ? (
            <motion.div
               key="aviso"
               className={cn("absolute inset-x-0 z-20 flex justify-center px-4", celular ? "bottom-6" : "bottom-6")}
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0, transition: { delay: 0.18, duration: 0.28, ease: EASE } }}
               exit={{ opacity: 0, y: 6, transition: { duration: 0.15 } }}
            >
               <div className="flex max-w-md items-center gap-3 rounded-xl bg-[#111827]/90 px-4 py-3 text-[12.5px] leading-snug text-white shadow-lg backdrop-blur">
                  <span className="min-w-0">{FECHADO_TEXTO[fechado]}</span>
                  <button
                     type="button"
                     onClick={onReabrir}
                     className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1.5 font-medium transition-colors hover:bg-white/25"
                  >
                     <RotateCcw className="size-3.5" />
                     {fechado === "respondido" ? "Rever popup" : "Próximo acesso"}
                  </button>
               </div>
            </motion.div>
         ) : null}
      </AnimatePresence>
   );

   return (
      <div className="relative overflow-hidden rounded-xl" style={{ backgroundColor: SLATE }}>
         <AutoHeight duration={0.35}>
            <AnimatePresence mode="wait" initial={false}>
               <motion.div
                  key={`${modo}-${dispositivo}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25, ease: EASE }}
               >
                  {!aluno ? (
                     <div className="flex min-h-[560px] items-center justify-center px-6 py-12">{card}</div>
                  ) : celular ? (
                     <div className="flex min-h-[680px] items-center justify-center px-4 py-8">
                        <PhoneFrame escurecido={aberto}>
                           <div className="absolute inset-0 z-10 flex items-center justify-center px-3.5">{card}</div>
                           {aviso}
                        </PhoneFrame>
                     </div>
                  ) : (
                     <div className="p-4">
                        <div className="relative min-h-[620px] overflow-hidden rounded-lg">
                           <PortalDesktop />
                           <Escurecer ativo={aberto} />
                           <div className="absolute inset-0 z-10 flex items-center justify-center overflow-y-auto px-6 py-10">{card}</div>
                           {aviso}
                        </div>
                     </div>
                  )}
               </motion.div>
            </AnimatePresence>
         </AutoHeight>
      </div>
   );
}

function Escurecer({ ativo }: { ativo: boolean }) {
   return (
      <motion.div
         className="pointer-events-none absolute inset-0 z-[5] bg-[#0b1020]"
         initial={false}
         animate={{ opacity: ativo ? 0.5 : 0 }}
         transition={{ duration: 0.3, ease: EASE }}
      />
   );
}

/* ------------------------------------------------------------------ */
/* Aluno Online (desktop) por trás do popup                            */
/* ------------------------------------------------------------------ */

const MENU = [
   { label: "Início", Icon: Home },
   { label: "Notas e faltas", Icon: BookOpen },
   { label: "Boletos", Icon: Receipt },
   { label: "Documentos", Icon: FileText },
   { label: "Calendário", Icon: CalendarDays },
   { label: "Atendimento", Icon: MessageCircle },
];

function PortalDesktop() {
   return (
      <div className="absolute inset-0 flex flex-col bg-[#f3f5f9] font-sans">
         <div className="flex h-14 shrink-0 items-center gap-3 px-5 text-white" style={{ backgroundColor: PORTAL_BLUE }}>
            <img src={logo} alt="" className="h-7 w-auto" />
            <span className="text-[14px] font-semibold">Aluno Online</span>
            <span className="ml-auto flex items-center gap-4">
               <Bell className="size-4 opacity-80" />
               <span className="grid size-8 place-items-center rounded-full bg-white/20 text-[12px] font-semibold">GT</span>
            </span>
         </div>
         <div className="flex min-h-0 flex-1">
            <div className="hidden w-48 shrink-0 flex-col gap-1 border-r border-[#e5e8ef] bg-white p-3 md:flex">
               {MENU.map(({ label, Icon }, i) => (
                  <span
                     key={label}
                     className={cn(
                        "flex items-center gap-2.5 rounded-lg px-3 py-2 text-[12.5px]",
                        i === 0 ? "bg-[#eef2fb] font-semibold text-[#1f3f94]" : "text-[#4b5563]",
                     )}
                  >
                     <Icon className="size-4" />
                     {label}
                  </span>
               ))}
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-4 p-6">
               <div>
                  <p className="text-[18px] font-semibold text-[#111827]">Olá, Gabrielly</p>
                  <p className="text-[12.5px] text-[#6b7280]">BACHARELADO EM ADMINISTRAÇÃO · EAD · RA 2318457</p>
               </div>
               <div className="grid grid-cols-3 gap-3">
                  {["Média geral", "Boletos em aberto", "Frequência"].map(t => (
                     <div key={t} className="rounded-xl border border-[#e5e8ef] bg-white p-4">
                        <p className="text-[11.5px] text-[#6b7280]">{t}</p>
                        <div className="mt-3 h-5 w-16 rounded bg-[#e8ebf2]" />
                     </div>
                  ))}
               </div>
               <div className="flex-1 rounded-xl border border-[#e5e8ef] bg-white p-4">
                  <p className="text-[12.5px] font-semibold text-[#111827]">Disciplinas do período</p>
                  <div className="mt-4 flex flex-col gap-3">
                     {[78, 64, 70, 52, 60].map((w, i) => (
                        <div key={i} className="flex items-center gap-3">
                           <span className="size-7 rounded-lg bg-[#eef2fb]" />
                           <span className="h-2.5 rounded bg-[#e8ebf2]" style={{ width: `${w}%` }} />
                        </div>
                     ))}
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
}

/* ------------------------------------------------------------------ */
/* App do aluno (celular)                                              */
/* ------------------------------------------------------------------ */

function PhoneFrame({ escurecido, children }: { escurecido: boolean; children: ReactNode }) {
   return (
      <div className="relative h-[620px] w-[304px] shrink-0 rounded-[46px] bg-[#0e1014] p-[10px] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)] ring-1 ring-white/10">
         <div className="relative h-full w-full overflow-hidden rounded-[36px] bg-[#f3f5f9] font-sans">
            {/* Status bar */}
            <div
               className="relative z-0 flex h-9 items-center justify-between px-6 text-[11px] font-semibold text-white"
               style={{ backgroundColor: PORTAL_BLUE }}
            >
               <span>9:41</span>
               <span className="absolute left-1/2 top-2 h-5 w-20 -translate-x-1/2 rounded-full bg-[#0e1014]" />
               <span className="flex items-center gap-1">
                  <Signal className="size-3" />
                  <Wifi className="size-3" />
                  <span className="ml-0.5 h-2.5 w-5 rounded-[3px] border border-white/80 p-[1px]">
                     <span className="block h-full w-3/4 rounded-[1px] bg-white" />
                  </span>
               </span>
            </div>
            <div className="flex items-center gap-2 px-4 pb-4 pt-2 text-white" style={{ backgroundColor: PORTAL_BLUE }}>
               <img src={logo} alt="" className="h-6 w-auto" />
               <span className="text-[13px] font-semibold">Anchieta</span>
               <Bell className="ml-auto size-4 opacity-80" />
            </div>
            <div className="flex flex-col gap-3 p-4">
               <p className="text-[15px] font-semibold text-[#111827]">Olá, Gabrielly</p>
               <div className="grid grid-cols-2 gap-2.5">
                  {["Notas", "Boletos", "Documentos", "Calendário"].map(t => (
                     <div key={t} className="rounded-xl border border-[#e5e8ef] bg-white p-3">
                        <span className="block size-6 rounded-lg bg-[#eef2fb]" />
                        <p className="mt-2 text-[11.5px] font-medium text-[#374151]">{t}</p>
                     </div>
                  ))}
               </div>
               <div className="rounded-xl border border-[#e5e8ef] bg-white p-3">
                  <div className="h-2.5 w-2/3 rounded bg-[#e8ebf2]" />
                  <div className="mt-2 h-2.5 w-1/2 rounded bg-[#e8ebf2]" />
               </div>
            </div>
            <Escurecer ativo={escurecido} />
            {children}
         </div>
      </div>
   );
}
