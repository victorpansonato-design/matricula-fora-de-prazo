import logo from "@/assets/icons/icone_header.png";
import { AutoHeight } from "@/features/origens/components/auto-height";
import { FrameModal, Spinner } from "@/features/origens/components/frame-modal";
import { agoraLocal, EASE, emailInstitucional, gerarRa, horaAgora } from "@/features/origens/lib/origem.utils";
import { entradaVigente, getFaseEntrada, modalidadesLabel, type Entrada } from "@/features/prazos";
import { EQUIPE, useAbrirProcesso, type Processo } from "@/features/processos";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
   ArrowRight,
   BarChart3,
   Bell,
   CalendarClock,
   Check,
   ChevronDown,
   CircleCheck,
   Copy,
   FileText,
   GraduationCap,
   Inbox,
   Info,
   LayoutGrid,
   Link2,
   Lock,
   MessageSquareText,
   Moon,
   MoreHorizontal,
   PanelLeft,
   Plus,
   Search,
   Snowflake,
   Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";

const BAND = "#1565c0";
const NAVY = "#0f2a5f";
const GREEN = "#166534";
const PURPLE = "#5b2a86";

const ANALISTA = EQUIPE.ANALISES_TRANSFERENCIA[0];
const PROTOCOLO_CENTRAL = "AN-2026-004817";
const CANDIDATA = { nome: "MARIANA SOUZA ALVES", celular: "(11) 97215-6640" };
const CURSO = "BACHARELADO EM ADMINISTRAÇÃO";
const UNIDADE = "CAMPUS JUNDIAÍ";

type Aba = "analise" | "documentos" | "dados" | "proposta";
type EtapaModal = "efetivar" | "aviso" | "sucesso" | "efetivado";
type Canal = "WhatsApp" | "Telefone" | "Presencial" | "E-mail";

interface Observacao {
   id: string;
   texto: string;
   autor: string;
   hora: string;
}

/** Clone da “Central acadêmica” (Análises): protocolo de portador de diploma pronto para efetivar. */
export function CentralAcademica({ entradas }: { entradas: Entrada[] }) {
   const navigate = useNavigate();
   const abrir = useAbrirProcesso();
   const entrada = entradaVigente(entradas, "HIBRIDO");
   const entradaLabel = entrada ? `${modalidadesLabel(entrada)} ${entrada.codigo}` : "";

   const [aba, setAba] = useState<Aba>("proposta");
   const [modal, setModal] = useState<EtapaModal | null>(null);
   const [canal, setCanal] = useState<Canal>("WhatsApp");
   const [aceiteEm, setAceiteEm] = useState("");
   const [processo, setProcesso] = useState<Processo | null>(null);
   const [obs, setObs] = useState<Observacao[]>([]);
   const [toastMsg, setToastMsg] = useState<{ id: number; titulo: string; texto: string } | null>(null);

   useEffect(() => {
      if (!toastMsg) return;
      const t = window.setTimeout(() => setToastMsg(null), 4500);
      return () => window.clearTimeout(t);
   }, [toastMsg]);

   function abrirEfetivar() {
      setAceiteEm(agoraLocal());
      setCanal("WhatsApp");
      setModal("efetivar");
   }

   function confirmarEfetivacao() {
      setModal(entrada && getFaseEntrada(entrada) === "FORA_DE_PRAZO" ? "aviso" : "efetivado");
   }

   function recusar() {
      setModal(null);
      setToastMsg({
         id: Date.now(),
         titulo: "Matrícula não efetivada",
         texto: "Nenhum processo foi aberto. O protocolo segue em conversa.",
      });
   }

   function iniciarProcesso() {
      if (!entrada) return;
      const ra = gerarRa();
      abrir.mutate(
         {
            ra,
            nome: CANDIDATA.nome,
            email: emailInstitucional(ra),
            celular: CANDIDATA.celular,
            curso: CURSO,
            modalidade: "HIBRIDO",
            serie: "3º SEMESTRE",
            unidade: UNIDADE,
            tipo: "PORTADOR_DE_DIPLOMA",
            origem: "SISTEMA_ANALISES",
            responsavel: ANALISTA,
            entrada: { id: entrada.id, codigo: entrada.codigo, fimForaDePrazo: entrada.fimForaDePrazo },
         },
         {
            onSuccess: p => {
               setProcesso(p);
               setModal("sucesso");
               setObs(o => [
                  {
                     id: p.id,
                     texto: `Matrícula fora de prazo iniciada (protocolo ${p.id}). Aceite por ${canal}. Declaração enviada à candidata; aguardando assinatura e coordenação.`,
                     autor: ANALISTA.nome,
                     hora: horaAgora(),
                  },
                  ...o,
               ]);
               setToastMsg({
                  id: Date.now(),
                  titulo: `Processo ${p.id} aberto`,
                  texto: "Matrícula fora de prazo · declaração enviada à candidata.",
               });
            },
         },
      );
   }

   return (
      <div className="relative flex min-h-[1000px] bg-[#f5f6fa] font-sans text-[#1f2937]">
         {/* Trilho de ícones */}
         <aside className="flex w-16 shrink-0 flex-col items-center gap-2 border-r border-[#e6e8ee] bg-white py-4">
            <span className="grid size-9 place-items-center rounded-xl text-white" style={{ backgroundColor: BAND }}>
               <GraduationCap className="size-5" />
            </span>
            <div className="mt-4 flex flex-col gap-1.5">
               {[LayoutGrid, Inbox, Users, BarChart3].map((Icon, i) => (
                  <span
                     key={i}
                     className={cn(
                        "grid size-10 place-items-center rounded-xl",
                        i === 1 ? "bg-[#eef3fb] text-[#1565c0]" : "text-[#9aa3b2] hover:bg-[#f3f5f9]",
                     )}
                  >
                     <Icon className="size-[18px]" />
                  </span>
               ))}
            </div>
            <span className="mt-auto grid size-9 place-items-center rounded-full bg-[#e8eaf6] text-[12px] font-semibold text-[#3949ab]">
               FL
            </span>
         </aside>

         <div className="flex min-w-0 flex-1 flex-col">
            {/* Barra superior */}
            <header className="flex h-14 items-center gap-4 border-b border-[#e6e8ee] bg-white px-5">
               <PanelLeft className="size-[18px] text-[#6b7280]" />
               <div className="flex items-center gap-2">
                  <img src={logo} alt="" className="h-7 w-auto" />
                  <span className="text-[14px] font-semibold text-[#111827]">Grupo Anchieta</span>
               </div>
               <span className="h-5 w-px bg-[#e6e8ee]" />
               <span className="text-[13.5px] font-medium text-[#4b5563]">Central acadêmica</span>
               <div className="ml-4 flex h-9 w-[380px] items-center gap-2 rounded-full border border-[#e3e6ec] bg-[#f7f8fa] px-3.5 text-[13px] text-[#9aa3b2]">
                  <Search className="size-4" />
                  <span className="flex-1">Busca rápida por aluno ou protocolo...</span>
                  <kbd className="rounded-md border border-[#e3e6ec] bg-white px-1.5 py-0.5 font-sans text-[11px] text-[#6b7280]">
                     Ctrl K
                  </kbd>
               </div>
               <div className="ml-auto flex items-center gap-3">
                  <span className="flex items-center gap-1 text-[13px] text-[#4b5563]">
                     Ciclo <strong className="font-semibold text-[#111827]">todos</strong>
                     <ChevronDown className="size-3.5" />
                  </span>
                  <span className="flex h-9 items-center gap-1.5 rounded-lg border border-[#e3e6ec] px-3 text-[13px] font-medium text-[#111827]">
                     <FileText className="size-4" />
                     Novo protocolo
                  </span>
                  <span className="relative grid size-9 place-items-center rounded-lg text-[#4b5563]">
                     <Bell className="size-[18px]" />
                     <span className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-[#e53935] text-[10px] font-bold text-white">
                        2
                     </span>
                  </span>
                  <Moon className="size-[18px] text-[#4b5563]" />
               </div>
            </header>

            <main className="flex flex-col gap-4 p-6">
               {/* Faixa do protocolo */}
               <div className="rounded-2xl px-6 py-5 text-white" style={{ backgroundColor: BAND }}>
                  <div className="flex items-start justify-between gap-4">
                     <div>
                        <p className="text-[12.5px] text-white/80">
                           Administração · Híbrido · Portador de diploma · Ciclo {entrada?.codigo ?? "2026/4"}
                        </p>
                        <h1 className="mt-1.5 text-[24px] font-bold tracking-tight">{CANDIDATA.nome}</h1>
                        <p className="mt-0.5 text-[13px] text-white/80">Protocolo {PROTOCOLO_CENTRAL} · Campus Jundiaí</p>
                     </div>
                     <div className="flex items-center gap-1.5">
                        <span className="flex items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1.5 font-mono text-[11.5px]">
                           <Link2 className="size-3.5" />
                           central.anchieta.br/p/{PROTOCOLO_CENTRAL}
                        </span>
                        <span className="grid size-7 place-items-center rounded-lg bg-white/15">
                           <Copy className="size-3.5" />
                        </span>
                     </div>
                  </div>
               </div>

               {/* Situação + etapas + próximo passo */}
               <section className="rounded-2xl border border-[#e6e8ee] bg-white p-5">
                  <div className="flex items-center gap-3">
                     <span
                        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-semibold text-white"
                        style={{ backgroundColor: GREEN }}
                     >
                        <span className="size-1.5 rounded-full bg-white" />
                        Em conversa
                     </span>
                     <span className="text-[13px] text-[#4b5563]">
                        Com <strong className="font-semibold text-[#111827]">{ANALISTA.nome}</strong>
                     </span>
                     <span className="ml-auto text-[12px] text-[#8a93a3]">Atualizado hoje, 17:38</span>
                  </div>

                  <Stepper />

                  <div className="mt-5 flex items-center gap-4 rounded-xl border border-[#cdebd7] bg-[#ecf8f0] px-5 py-4">
                     <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#15803d]">Próximo passo</p>
                        <p className="mt-0.5 text-[15px] font-bold text-[#111827]">Candidato respondeu</p>
                        <p className="text-[12.5px] text-[#4b5563]">{ANALISTA.nome} · faltam 16 h</p>
                     </div>
                     <motion.button
                        type="button"
                        onClick={abrirEfetivar}
                        whileTap={{ scale: 0.98 }}
                        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full pl-4 pr-3 text-[13.5px] font-semibold text-white shadow-[0_8px_18px_-8px_rgba(22,101,52,0.8)] transition-[filter] hover:brightness-110"
                        style={{ backgroundColor: GREEN }}
                     >
                        Efetivar matrícula
                        <kbd className="rounded bg-white/20 px-1.5 py-0.5 font-sans text-[11px] font-semibold">E</kbd>
                        <ArrowRight className="size-4" />
                     </motion.button>
                     <span className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#cfd8d2] bg-white px-3.5 text-[13px] font-medium text-[#374151]">
                        <MoreHorizontal className="size-4" />
                        Mais ações
                     </span>
                  </div>
               </section>

               {/* Abas */}
               <div className="flex gap-1.5">
                  {(
                     [
                        ["analise", "Análise"],
                        ["documentos", "Documentos 3/3"],
                        ["dados", "Dados"],
                        ["proposta", "Proposta"],
                     ] as const
                  ).map(([valor, rotulo]) => (
                     <button
                        key={valor}
                        type="button"
                        onClick={() => setAba(valor)}
                        className={cn(
                           "relative h-9 cursor-pointer rounded-full px-4 text-[13px] font-medium transition-colors",
                           aba === valor ? "text-white" : "bg-white text-[#4b5563] ring-1 ring-[#e3e6ec] hover:text-[#111827]",
                        )}
                     >
                        {aba === valor ? (
                           <motion.span
                              layoutId="central-aba"
                              className="absolute inset-0 rounded-full bg-[#111827]"
                              transition={{ duration: 0.28, ease: EASE }}
                           />
                        ) : null}
                        <span className="relative">{rotulo}</span>
                     </button>
                  ))}
               </div>

               <div className="grid grid-cols-[minmax(0,1fr)_360px] items-start gap-4">
                  <AnimatePresence mode="wait" initial={false}>
                     <motion.div
                        key={aba}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2, ease: EASE }}
                        className="flex min-w-0 flex-col gap-4"
                     >
                        {aba === "proposta" ? <Proposta /> : null}
                        {aba === "analise" ? <AnaliseAba /> : null}
                        {aba === "documentos" ? <DocumentosAba /> : null}
                        {aba === "dados" ? <DadosAba /> : null}
                     </motion.div>
                  </AnimatePresence>
                  <ObservacoesCard
                     obs={obs}
                     onAdd={texto => setObs(o => [{ id: String(Date.now()), texto, autor: ANALISTA.nome, hora: horaAgora() }, ...o])}
                  />
               </div>
            </main>
         </div>

         {/* Modal: efetivar → fora de prazo → protocolo */}
         <FrameModal
            open={modal !== null}
            width={520}
            onDismiss={modal === "efetivar" ? () => setModal(null) : modal === "aviso" && !abrir.isPending ? recusar : undefined}
         >
            <AutoHeight>
               <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                     key={modal ?? "vazio"}
                     initial={{ opacity: 0, x: 14 }}
                     animate={{ opacity: 1, x: 0 }}
                     exit={{ opacity: 0, x: -14 }}
                     transition={{ duration: 0.24, ease: EASE }}
                     className="p-6"
                  >
                     {modal === "efetivar" ? (
                        <EfetivarForm
                           canal={canal}
                           onCanal={setCanal}
                           aceiteEm={aceiteEm}
                           onAceiteEm={setAceiteEm}
                           onCancelar={() => setModal(null)}
                           onConfirmar={confirmarEfetivacao}
                        />
                     ) : null}
                     {modal === "aviso" && entrada ? (
                        <AvisoForaDePrazo
                           entradaLabel={entradaLabel}
                           fimRegular={formatDate(entrada.fimMatriculaRegular)}
                           pending={abrir.isPending}
                           onNao={recusar}
                           onSim={iniciarProcesso}
                        />
                     ) : null}
                     {modal === "sucesso" && processo ? (
                        <Sucesso
                           processo={processo}
                           onFechar={() => setModal(null)}
                           onAcompanhar={() => navigate(`/processos?id=${processo.id}`)}
                        />
                     ) : null}
                     {modal === "efetivado" ? (
                        <div className="flex flex-col">
                           <IconBox tone="green">
                              <CircleCheck className="size-5" />
                           </IconBox>
                           <h3 className="mt-4 text-[18px] font-bold text-[#111827]">Matrícula enviada ao ERP</h3>
                           <p className="mt-1 text-[13.5px] text-[#6b7280]">A candidata recebe a confirmação com o RA pelo WhatsApp.</p>
                           <div className="mt-6 flex justify-end">
                              <PillButton onClick={() => setModal(null)}>Fechar</PillButton>
                           </div>
                        </div>
                     ) : null}
                  </motion.div>
               </AnimatePresence>
            </AutoHeight>
         </FrameModal>

         {/* Toast da Central */}
         <div className="pointer-events-none absolute bottom-6 right-6 z-50">
            <AnimatePresence>
               {toastMsg ? (
                  <motion.div
                     key={toastMsg.id}
                     initial={{ opacity: 0, y: 16, scale: 0.97 }}
                     animate={{ opacity: 1, y: 0, scale: 1 }}
                     exit={{ opacity: 0, y: 10, scale: 0.98 }}
                     transition={{ type: "spring", stiffness: 380, damping: 30 }}
                     className="pointer-events-auto flex w-[360px] items-start gap-3 rounded-xl bg-[#1f2937] px-4 py-3.5 text-white shadow-[0_18px_40px_-12px_rgba(0,0,0,0.5)]"
                  >
                     <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-white/15">
                        <Check className="size-3.5" strokeWidth={3} />
                     </span>
                     <div className="min-w-0">
                        <p className="text-[13.5px] font-semibold">{toastMsg.titulo}</p>
                        <p className="mt-0.5 text-[12.5px] text-white/70">{toastMsg.texto}</p>
                     </div>
                  </motion.div>
               ) : null}
            </AnimatePresence>
         </div>
      </div>
   );
}

/* ------------------------------------------------------------------ */
/* Partes da tela                                                      */
/* ------------------------------------------------------------------ */

const ETAPAS: { label: string; data?: string; estado: "feito" | "atual" | "pendente" }[] = [
   { label: "Protocolo", data: "13/11", estado: "feito" },
   { label: "Documentos", data: "13/11", estado: "feito" },
   { label: "Pré-análise", data: "25/11", estado: "feito" },
   { label: "Em análise", data: "25/11", estado: "feito" },
   { label: "Proposta", estado: "atual" },
   { label: "Matriculado", estado: "pendente" },
];

function Stepper() {
   return (
      <ol className="mt-5 flex items-start">
         {ETAPAS.map((e, i) => (
            <li key={e.label} className="relative flex flex-1 flex-col items-center text-center">
               {i > 0 ? (
                  <span
                     className={cn("absolute right-1/2 top-[7px] h-0.5 w-full", e.estado === "pendente" ? "bg-[#e3e6ec]" : "bg-[#1565c0]")}
                     aria-hidden
                  />
               ) : null}
               <span className="relative grid size-4 place-items-center">
                  {e.estado === "atual" ? (
                     <motion.span
                        className="absolute inset-0 rounded-full bg-[#1565c0]/30"
                        animate={{ scale: [1, 1.9, 1], opacity: [0.6, 0, 0.6] }}
                        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                     />
                  ) : null}
                  <span
                     className={cn(
                        "relative size-4 rounded-full border-2",
                        e.estado === "pendente" ? "border-[#cfd5df] bg-white" : "border-[#1565c0]",
                        e.estado === "feito" && "bg-[#1565c0]",
                        e.estado === "atual" && "bg-white",
                     )}
                  />
               </span>
               <span className={cn("mt-2 text-[12.5px] font-semibold", e.estado === "pendente" ? "text-[#9aa3b2]" : "text-[#111827]")}>
                  {e.label}
               </span>
               <span className="text-[11.5px] text-[#8a93a3]">{e.data ?? (e.estado === "atual" ? "Em andamento" : " ")}</span>
            </li>
         ))}
      </ol>
   );
}

function Painel({ children, className }: { children: ReactNode; className?: string }) {
   return <section className={cn("rounded-2xl border border-[#e6e8ee] bg-white p-5", className)}>{children}</section>;
}

function Proposta() {
   return (
      <>
         <Painel>
            <div className="flex items-center justify-between gap-3">
               <h2 className="text-[15px] font-semibold text-[#111827]">Resumo para o candidato</h2>
               <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef4ff] px-2.5 py-1 text-[12px] font-medium text-[#1e40af]">
                  <Snowflake className="size-3.5" />
                  Congelado em hoje, 17:37, na conclusão da análise
               </span>
            </div>
            <div className="mt-5 grid grid-cols-[220px_minmax(0,1fr)] gap-6">
               <div>
                  <p className="text-[12px] font-medium text-[#6b7280]">Aproveitamento</p>
                  <p className="mt-1 text-[36px] font-bold leading-none tracking-tight text-[#111827]">18,2%</p>
                  <p className="mt-2 text-[12.5px] text-[#6b7280]">540 h dispensadas ÷ 2.960 h do curso</p>
               </div>
               <div className="grid grid-cols-4 gap-2">
                  {(
                     [
                        ["8", "Dispensa"],
                        ["37", "Regular"],
                        ["0", "DP"],
                        ["0", "ADAP"],
                     ] as const
                  ).map(([n, l]) => (
                     <div key={l} className="rounded-xl bg-[#f6f7fa] px-3 py-3">
                        <p className="text-[22px] font-bold leading-none text-[#111827]">{n}</p>
                        <p className="mt-1.5 text-[11.5px] text-[#6b7280]">{l}</p>
                     </div>
                  ))}
               </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-6 border-t border-[#eef0f4] pt-4">
               <div>
                  <p className="text-[12px] font-medium text-[#6b7280]">Período de ingresso</p>
                  <p className="mt-0.5 text-[14px] font-semibold text-[#111827]">3º período</p>
               </div>
               <div>
                  <p className="flex items-center gap-1 text-[12px] font-medium text-[#6b7280]">
                     Conclusão do curso <Info className="size-3.5" />
                  </p>
                  <p className="mt-0.5 text-[14px] font-semibold text-[#111827]">Previsão: 6 semestres (estimativa)</p>
                  <p className="text-[12px] text-[#8a93a3]">Depende da oferta de disciplinas.</p>
               </div>
            </div>
         </Painel>
         <Painel>
            <h2 className="text-[15px] font-semibold text-[#111827]">Condição financeira</h2>
            <div className="mt-4 grid grid-cols-3 gap-4">
               {(
                  [
                     ["Mensalidade", "R$ 989,00"],
                     ["Desconto", "15%"],
                     ["Bolsa", "Sem bolsa"],
                  ] as const
               ).map(([l, v]) => (
                  <div key={l}>
                     <p className="text-[12px] font-medium text-[#6b7280]">{l}</p>
                     <p className="mt-0.5 text-[16px] font-semibold text-[#111827]">{v}</p>
                  </div>
               ))}
            </div>
         </Painel>
      </>
   );
}

function AnaliseAba() {
   return (
      <Painel>
         <h2 className="text-[15px] font-semibold text-[#111827]">Análise curricular</h2>
         <p className="mt-1 text-[13px] text-[#6b7280]">Concluída por {ANALISTA.nome} em 25/11. Diploma de Tecnologia em Logística.</p>
         <ul className="mt-4 divide-y divide-[#eef0f4] text-[13px]">
            {(
               [
                  ["TEORIA GERAL DA ADMINISTRAÇÃO", "Dispensa"],
                  ["MATEMÁTICA FINANCEIRA", "Dispensa"],
                  ["LOGÍSTICA EMPRESARIAL", "Dispensa"],
                  ["GESTÃO DE PESSOAS", "Regular"],
               ] as const
            ).map(([d, s]) => (
               <li key={d} className="flex items-center justify-between py-2.5">
                  <span className="text-[#111827]">{d}</span>
                  <span
                     className={cn(
                        "rounded-full px-2 py-0.5 text-[11.5px] font-medium",
                        s === "Dispensa" ? "bg-[#ecf8f0] text-[#15803d]" : "bg-[#f3f4f6] text-[#4b5563]",
                     )}
                  >
                     {s}
                  </span>
               </li>
            ))}
         </ul>
      </Painel>
   );
}

function DocumentosAba() {
   return (
      <Painel>
         <h2 className="text-[15px] font-semibold text-[#111827]">Documentos</h2>
         <ul className="mt-3 divide-y divide-[#eef0f4] text-[13px]">
            {["Diploma de graduação", "Histórico escolar da graduação", "RG e CPF"].map(d => (
               <li key={d} className="flex items-center justify-between py-2.5">
                  <span className="flex items-center gap-2 text-[#111827]">
                     <FileText className="size-4 text-[#9aa3b2]" />
                     {d}
                  </span>
                  <span className="flex items-center gap-1 text-[12px] font-medium text-[#15803d]">
                     <CircleCheck className="size-3.5" /> Aprovado
                  </span>
               </li>
            ))}
         </ul>
      </Painel>
   );
}

function DadosAba() {
   return (
      <Painel>
         <h2 className="text-[15px] font-semibold text-[#111827]">Dados do candidato</h2>
         <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 text-[13px]">
            {(
               [
                  ["Nome", CANDIDATA.nome],
                  ["Celular", CANDIDATA.celular],
                  ["Curso pretendido", CURSO],
                  ["Formato", "Híbrido · Noturno"],
                  ["Unidade", "Campus Jundiaí"],
                  ["Forma de ingresso", "Portador de diploma"],
               ] as const
            ).map(([k, v]) => (
               <div key={k}>
                  <dt className="text-[12px] text-[#6b7280]">{k}</dt>
                  <dd className="font-medium text-[#111827]">{v}</dd>
               </div>
            ))}
         </dl>
      </Painel>
   );
}

function ObservacoesCard({ obs, onAdd }: { obs: Observacao[]; onAdd: (texto: string) => void }) {
   const [tab, setTab] = useState<"obs" | "msg" | "hist">("obs");
   const [editando, setEditando] = useState(false);
   const [texto, setTexto] = useState("");

   return (
      <section className="overflow-hidden rounded-2xl border border-[#e6e8ee] bg-white">
         <div className="px-5 py-4 text-white" style={{ backgroundColor: PURPLE }}>
            <h2 className="text-[15px] font-semibold">Observações do protocolo</h2>
            <p className="text-[12px] text-white/75">Mais recentes primeiro</p>
         </div>
         <div className="flex gap-4 border-b border-[#eef0f4] px-5">
            {(
               [
                  ["obs", "Observações"],
                  ["msg", "Mensagens"],
                  ["hist", "Histórico"],
               ] as const
            ).map(([v, l]) => (
               <button
                  key={v}
                  type="button"
                  onClick={() => setTab(v)}
                  className={cn(
                     "relative cursor-pointer py-3 text-[13px] font-medium",
                     tab === v ? "text-[#5b2a86]" : "text-[#6b7280] hover:text-[#111827]",
                  )}
               >
                  {l}
                  {tab === v ? (
                     <motion.span
                        layoutId="central-obs-tab"
                        className="absolute inset-x-0 -bottom-px h-0.5 rounded-full"
                        style={{ backgroundColor: PURPLE }}
                     />
                  ) : null}
               </button>
            ))}
         </div>
         <div className="p-5">
            <div className="flex items-center justify-between">
               <span className="flex items-center gap-1.5 text-[12px] text-[#6b7280]">
                  <Lock className="size-3.5" />
                  Só a equipe vê
               </span>
               <button
                  type="button"
                  onClick={() => {
                     setTab("obs");
                     setEditando(true);
                  }}
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-3 text-[12.5px] font-semibold text-white transition-[filter] hover:brightness-110"
                  style={{ backgroundColor: PURPLE }}
               >
                  <Plus className="size-3.5" />
                  Adicionar observação
               </button>
            </div>

            <AnimatePresence initial={false}>
               {editando && tab === "obs" ? (
                  <motion.div
                     initial={{ height: 0, opacity: 0 }}
                     animate={{ height: "auto", opacity: 1 }}
                     exit={{ height: 0, opacity: 0 }}
                     transition={{ duration: 0.25, ease: EASE }}
                     className="overflow-hidden"
                  >
                     <div className="pt-3">
                        <textarea
                           autoFocus
                           value={texto}
                           onChange={e => setTexto(e.target.value)}
                           rows={3}
                           placeholder="Escreva a observação para a equipe"
                           className="w-full resize-none rounded-lg border border-[#d9dee7] p-3 text-[13px] outline-none focus:border-[#5b2a86] focus:ring-[3px] focus:ring-[#5b2a86]/15"
                        />
                        <div className="mt-2 flex justify-end gap-2">
                           <button
                              type="button"
                              onClick={() => {
                                 setEditando(false);
                                 setTexto("");
                              }}
                              className="h-8 cursor-pointer px-3 text-[12.5px] font-medium text-[#4b5563]"
                           >
                              Cancelar
                           </button>
                           <button
                              type="button"
                              disabled={!texto.trim()}
                              onClick={() => {
                                 onAdd(texto.trim());
                                 setTexto("");
                                 setEditando(false);
                              }}
                              className="h-8 cursor-pointer rounded-lg px-3 text-[12.5px] font-semibold text-white disabled:cursor-default disabled:opacity-50"
                              style={{ backgroundColor: PURPLE }}
                           >
                              Salvar
                           </button>
                        </div>
                     </div>
                  </motion.div>
               ) : null}
            </AnimatePresence>

            <AnimatePresence mode="wait" initial={false}>
               <motion.div
                  key={tab}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  className="mt-4"
               >
                  {tab === "obs" && obs.length > 0 ? (
                     <ul className="flex flex-col gap-3">
                        <AnimatePresence initial={false}>
                           {obs.map(o => (
                              <motion.li
                                 key={o.id}
                                 layout
                                 initial={{ opacity: 0, y: -6 }}
                                 animate={{ opacity: 1, y: 0 }}
                                 transition={{ duration: 0.24, ease: EASE }}
                                 className="rounded-xl bg-[#f7f3fb] p-3"
                              >
                                 <p className="text-[12px] font-semibold text-[#5b2a86]">
                                    {o.autor} · hoje, {o.hora}
                                 </p>
                                 <p className="mt-1 text-[13px] leading-snug text-[#374151]">{o.texto}</p>
                              </motion.li>
                           ))}
                        </AnimatePresence>
                     </ul>
                  ) : (
                     <div className="flex flex-col items-center py-8 text-center">
                        <span className="grid size-10 place-items-center rounded-full bg-[#f3f4f6] text-[#9aa3b2]">
                           <MessageSquareText className="size-5" />
                        </span>
                        <p className="mt-3 max-w-[240px] text-[13px] leading-snug text-[#6b7280]">
                           {tab === "obs"
                              ? "Nenhuma observação neste protocolo. Registre aqui o que a equipe precisa saber."
                              : tab === "msg"
                                ? "Nenhuma mensagem trocada com o candidato por aqui."
                                : "O histórico registra cada mudança de etapa do protocolo."}
                        </p>
                     </div>
                  )}
               </motion.div>
            </AnimatePresence>
         </div>
      </section>
   );
}

/* ------------------------------------------------------------------ */
/* Conteúdo do modal                                                   */
/* ------------------------------------------------------------------ */

function IconBox({ tone, children }: { tone: "blue" | "amber" | "green"; children: ReactNode }) {
   const cores = { blue: "bg-[#e8f0fe] text-[#1565c0]", amber: "bg-[#fff4e5] text-[#b45309]", green: "bg-[#e7f6ec] text-[#15803d]" };
   return <span className={cn("grid size-11 place-items-center rounded-xl", cores[tone])}>{children}</span>;
}

function PillButton({ onClick, disabled, children }: { onClick: () => void; disabled?: boolean; children: ReactNode }) {
   return (
      <button
         type="button"
         onClick={onClick}
         disabled={disabled}
         className="inline-flex h-10 min-w-[150px] cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-[13.5px] font-semibold text-white transition-[filter] hover:brightness-125 disabled:cursor-default disabled:opacity-50"
         style={{ backgroundColor: NAVY }}
      >
         {children}
      </button>
   );
}

function TextButton({ onClick, disabled, children }: { onClick: () => void; disabled?: boolean; children: ReactNode }) {
   return (
      <button
         type="button"
         onClick={onClick}
         disabled={disabled}
         className="h-10 cursor-pointer rounded-full px-4 text-[13.5px] font-medium text-[#4b5563] transition-colors hover:bg-[#f3f4f6] hover:text-[#111827] disabled:cursor-default disabled:opacity-50"
      >
         {children}
      </button>
   );
}

const CANAIS: Canal[] = ["WhatsApp", "Telefone", "Presencial", "E-mail"];

function EfetivarForm({
   canal,
   onCanal,
   aceiteEm,
   onAceiteEm,
   onCancelar,
   onConfirmar,
}: {
   canal: Canal;
   onCanal: (c: Canal) => void;
   aceiteEm: string;
   onAceiteEm: (v: string) => void;
   onCancelar: () => void;
   onConfirmar: () => void;
}) {
   const futuro = aceiteEm > agoraLocal();
   const invalido = !aceiteEm || futuro;
   return (
      <div className="flex flex-col">
         <div className="flex items-start gap-3">
            <IconBox tone="blue">
               <GraduationCap className="size-5" />
            </IconBox>
            <div>
               <h3 className="text-[18px] font-bold text-[#111827]">Efetivar matrícula</h3>
               <p className="text-[13px] text-[#6b7280]">Registre como e quando o candidato aceitou a proposta.</p>
            </div>
         </div>

         <p className="mt-6 text-[13px] font-medium text-[#374151]">
            Canal do aceite <span className="text-[#dc2626]">*</span>
         </p>
         <div className="mt-1.5 flex rounded-full bg-[#f1f3f7] p-1">
            {CANAIS.map(c => (
               <button
                  key={c}
                  type="button"
                  onClick={() => onCanal(c)}
                  className={cn(
                     "relative h-8 flex-1 cursor-pointer rounded-full text-[13px] font-medium",
                     canal === c ? "text-[#111827]" : "text-[#6b7280]",
                  )}
               >
                  {canal === c ? (
                     <motion.span
                        layoutId="central-canal"
                        className="absolute inset-0 rounded-full bg-white shadow-[0_1px_3px_rgba(15,23,42,0.15)]"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                     />
                  ) : null}
                  <span className="relative">{c}</span>
               </button>
            ))}
         </div>

         <label className="mt-5 text-[13px] font-medium text-[#374151]" htmlFor="central-aceite">
            Data e hora do aceite <span className="text-[#dc2626]">*</span>
         </label>
         <input
            id="central-aceite"
            type="datetime-local"
            value={aceiteEm}
            max={agoraLocal()}
            onChange={e => onAceiteEm(e.target.value)}
            className={cn(
               "mt-1.5 h-10 w-full rounded-lg border px-3 text-[13.5px] text-[#111827] outline-none [color-scheme:light] focus:ring-[3px]",
               futuro ? "border-[#dc2626] focus:ring-[#dc2626]/15" : "border-[#d9dee7] focus:border-[#1565c0] focus:ring-[#1565c0]/15",
            )}
         />
         <p className={cn("mt-1 text-[12px]", futuro ? "text-[#dc2626]" : "text-[#8a93a3]")}>Não pode ser no futuro.</p>

         <div className="mt-5 rounded-r-lg border-l-4 border-[#1565c0] bg-[#f1f6fe] px-3.5 py-3 text-[12.5px] leading-relaxed text-[#1e3a5f]">
            A matrícula no sistema acadêmico (ERP) é feita pelo backend ao confirmar. O candidato recebe a confirmação com o RA pelo
            WhatsApp.
         </div>

         <div className="mt-6 flex items-center justify-end gap-2">
            <TextButton onClick={onCancelar}>Cancelar</TextButton>
            <PillButton onClick={onConfirmar} disabled={invalido}>
               Efetivar matrícula
            </PillButton>
         </div>
      </div>
   );
}

function AvisoForaDePrazo({
   entradaLabel,
   fimRegular,
   pending,
   onNao,
   onSim,
}: {
   entradaLabel: string;
   fimRegular: string;
   pending: boolean;
   onNao: () => void;
   onSim: () => void;
}) {
   return (
      <div className="flex flex-col">
         <div className="flex items-start gap-3">
            <IconBox tone="amber">
               <CalendarClock className="size-5" />
            </IconBox>
            <div>
               <h3 className="text-[18px] font-bold text-[#111827]">Matrícula fora de prazo</h3>
               <p className="text-[13px] text-[#6b7280]">A entrada do curso já passou do prazo regular.</p>
            </div>
         </div>
         <p className="mt-5 text-[14px] leading-relaxed text-[#374151]">
            O prazo de matrícula da entrada <strong className="text-[#111827]">{entradaLabel}</strong> encerrou em{" "}
            <strong className="text-[#111827]">{fimRegular}</strong>. Deseja dar início ao processo de matrícula fora de prazo?
         </p>
         <div className="mt-4 rounded-r-lg border-l-4 border-[#f59e0b] bg-[#fffaf0] px-3.5 py-3 text-[12.5px] leading-relaxed text-[#5f4413]">
            A candidata recebe a declaração para assinar e a coordenação aprova por e-mail. Depois da aprovação, a efetivação volta para
            você aqui na Central.
         </div>
         <div className="mt-6 flex items-center justify-end gap-2">
            <TextButton onClick={onNao} disabled={pending}>
               Não
            </TextButton>
            <PillButton onClick={onSim} disabled={pending}>
               {pending ? (
                  <>
                     <Spinner />
                     Iniciando
                  </>
               ) : (
                  "Sim, iniciar processo"
               )}
            </PillButton>
         </div>
      </div>
   );
}

function Sucesso({ processo, onFechar, onAcompanhar }: { processo: Processo; onFechar: () => void; onAcompanhar: () => void }) {
   return (
      <div className="flex flex-col">
         <div className="flex items-start gap-3">
            <motion.span initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 18 }}>
               <IconBox tone="green">
                  <Check className="size-5" strokeWidth={2.6} />
               </IconBox>
            </motion.span>
            <div>
               <h3 className="text-[18px] font-bold text-[#111827]">Processo iniciado</h3>
               <p className="text-[13px] text-[#6b7280]">
                  {processo.aluno.nome} · RA {processo.aluno.ra}
               </p>
            </div>
         </div>
         <div className="mt-5 rounded-xl border border-[#e6e8ee] bg-[#f7f8fa] px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8a93a3]">Protocolo</p>
            <p className="font-mono text-[17px] font-semibold text-[#111827]">{processo.id}</p>
         </div>
         <p className="mt-4 text-[13.5px] leading-relaxed text-[#374151]">
            A declaração foi enviada para o e-mail da candidata. Assim que a coordenação aprovar, você recebe o aviso para efetivar a
            matrícula.
         </p>
         <div className="mt-6 flex items-center justify-end gap-2">
            <TextButton onClick={onFechar}>Fechar</TextButton>
            <PillButton onClick={onAcompanhar}>
               Acompanhar processo
               <ArrowRight className="size-4" />
            </PillButton>
         </div>
      </div>
   );
}
