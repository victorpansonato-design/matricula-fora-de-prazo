import { entradaVigente, useEntradas } from "@/features/prazos";
import { AutoHeight } from "@/features/popups/components/auto-height";
import { EQUIPE, useAbrirProcesso } from "@/features/processos";
import { NAVY, protocoloPreview, TEMA_META, TEMAS_ORDEM, variaveisUsadas } from "@/features/popups/lib/popup.utils";
import type { PopupBotao, PopupId, PopupTema } from "@/features/popups/types/popup.schema";
import { cn } from "@/lib/utils";
import { Check, ImageIcon, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;
const VERDE = "#1f9d55";

export type Dispositivo = "desktop" | "celular";
export type MotivoFechamento = "nao" | "navegar" | "respondido";

type Etapa = "inicio" | "confirmar" | "enviando" | "sucesso";

const FLUXO: Record<PopupId, { confirmar: { titulo: string; texto: string }; sucesso: { titulo: string; texto: string } }> = {
   VINCULO_ENCERRADO: {
      confirmar: {
         titulo: "Confirmar rematrícula fora de prazo?",
         texto: "Vamos enviar para o seu e-mail a declaração de matrícula fora de prazo. A rematrícula só é efetivada depois da aprovação da coordenação do seu curso.",
      },
      sucesso: {
         titulo: "Pedido registrado",
         texto: "Enviamos para o seu e-mail a declaração de matrícula fora de prazo. Assine para seguirmos com a análise da coordenação.",
      },
   },
   VINCULO_NAO_RENOVADO: {
      confirmar: {
         titulo: "Confirmar pedido de retorno ao curso?",
         texto: "A equipe de Análises (Retorno ao Curso) vai entrar em contato pelo e-mail e celular cadastrados para orientar o seu retorno no próximo período.",
      },
      sucesso: {
         titulo: "Pedido de retorno registrado",
         texto: "A equipe de Análises (Retorno ao Curso) vai entrar em contato com você para combinar os próximos passos do retorno no próximo período.",
      },
   },
};

interface PopupCardBase {
   popupId: PopupId;
   tema: PopupTema;
   titulo: string;
   mensagem: string;
   botoes: PopupBotao[];
   dispositivo: Dispositivo;
}

interface PopupCardEditor extends PopupCardBase {
   modo: "editar";
   readOnly?: boolean;
   vars: Record<string, string>;
   onTema: (tema: PopupTema) => void;
   onTitulo: (titulo: string) => void;
   onMensagem: (mensagem: string) => void;
   onBotao: (index: number, rotulo: string) => void;
}

interface PopupCardAluno extends PopupCardBase {
   modo: "aluno";
   onFechar: (motivo: MotivoFechamento) => void;
}

export type PopupCardProps = PopupCardEditor | PopupCardAluno;

/** Veteranos EAD com pré-matrícula removida na limpeza (quem responde o popup no portal). */
const ALUNOS_PORTAL = [
   {
      nome: "MARINA COSTA PEIXOTO",
      curso: "BACHARELADO EM ADMINISTRAÇÃO",
      serie: "3º SEMESTRE",
      unidade: "POLO JUNDIAÍ - CENTRO",
      celular: "(11) 97412-3308",
   },
   {
      nome: "RENAN DUARTE FALCÃO",
      curso: "TECNOLOGIA EM LOGÍSTICA",
      serie: "2º SEMESTRE",
      unidade: "POLO ITUPEVA",
      celular: "(11) 98820-1147",
   },
   {
      nome: "JÉSSICA MOURA TEIXEIRA",
      curso: "LICENCIATURA EM PEDAGOGIA",
      serie: "5º SEMESTRE",
      unidade: "POLO VÁRZEA PAULISTA",
      celular: "(11) 99305-6621",
   },
   {
      nome: "ALAN FERREIRA BASTOS",
      curso: "TECNOLOGIA EM ANÁLISE E DESENVOLVIMENTO DE SISTEMAS",
      serie: "4º SEMESTRE",
      unidade: "POLO LOUVEIRA",
      celular: "(11) 97781-0452",
   },
];

/**
 * Card do popup no visual do construtor do portal (Aluno Online e App).
 * `editar`: campos clicáveis, cores, contador. `aluno`: fluxo completo de resposta.
 */
export function PopupCard(props: PopupCardProps) {
   const { popupId, tema, dispositivo, modo } = props;
   const meta = TEMA_META[tema];
   const celular = dispositivo === "celular";
   const [etapa, setEtapa] = useState<Etapa>("inicio");
   const [protocolo, setProtocolo] = useState("");
   const fluxo = FLUXO[popupId];
   const sucesso = etapa === "sucesso";

   function responder(botao: PopupBotao) {
      if (props.modo !== "aluno") return;
      if (botao.acao === "APENAS_NAVEGAR") props.onFechar("navegar");
      else setEtapa("confirmar");
   }

   const abrirProcesso = useAbrirProcesso();
   const { data: entradas } = useEntradas();

   function confirmar() {
      setEtapa("enviando");
      const entrada = entradas ? entradaVigente(entradas, "EAD") : undefined;
      // "Seguir com rematrícula fora de prazo" abre o processo real (tipo REMATRICULA, origem Portal/App).
      if (popupId === "VINCULO_ENCERRADO" && entrada) {
         const aluno = ALUNOS_PORTAL[Math.floor(Math.random() * ALUNOS_PORTAL.length)]!;
         const ra = `25${String(Math.floor(Math.random() * 99999)).padStart(5, "0")}`;
         abrirProcesso.mutate(
            {
               ra,
               nome: aluno.nome,
               email: `${ra}@escolas.anchieta.br`,
               celular: aluno.celular,
               curso: aluno.curso,
               modalidade: "EAD",
               serie: aluno.serie,
               unidade: aluno.unidade,
               tipo: "REMATRICULA",
               origem: celular ? "APP_ALUNO" : "PORTAL_ALUNO",
               responsavel: EQUIPE.SECRETARIA[0]!,
               entrada,
            },
            {
               onSuccess: processo => {
                  setProtocolo(processo.id);
                  setEtapa("sucesso");
               },
               onError: () => setEtapa("confirmar"),
            },
         );
         return;
      }
      window.setTimeout(() => {
         setProtocolo(protocoloPreview());
         setEtapa("sucesso");
      }, 900);
   }

   const Icon = meta.Icon;

   return (
      <div
         className={cn(
            "overflow-hidden bg-white text-left font-sans shadow-[0_24px_60px_-18px_rgba(15,23,42,0.45),0_2px_6px_rgba(15,23,42,0.08)]",
            celular ? "w-full max-w-[300px] rounded-[20px]" : "w-[420px] max-w-full rounded-[24px]",
         )}
      >
         {/* Topo com degradê do tema */}
         <motion.div
            className={cn("relative flex justify-center", celular ? "h-[96px]" : "h-[110px]")}
            initial={false}
            animate={{ background: `linear-gradient(180deg, ${sucesso ? "#dcf3e6" : meta.tinta} 0%, #ffffff 100%)` }}
            transition={{ duration: 0.35, ease: EASE }}
         >
            <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[12px] font-medium text-[#1f2430] shadow-[0_1px_3px_rgba(15,23,42,0.12)]">
               <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                     key={sucesso ? "ok" : tema}
                     className="inline-flex items-center gap-1.5"
                     initial={{ opacity: 0 }}
                     animate={{ opacity: 1 }}
                     exit={{ opacity: 0 }}
                     transition={{ duration: 0.18 }}
                  >
                     {sucesso ? (
                        <Check className="size-3.5" style={{ color: VERDE }} strokeWidth={2.8} />
                     ) : (
                        <Icon className="size-3.5" style={{ color: meta.icone }} strokeWidth={2.4} />
                     )}
                     {sucesso ? "Respondido" : meta.label}
                  </motion.span>
               </AnimatePresence>
            </span>
            {modo === "editar" ? (
               <span className="absolute right-4 top-4 inline-flex cursor-default items-center gap-1.5 rounded-full border border-dashed border-[#c5cad4] bg-white/70 px-2.5 py-1 text-[12px] font-medium text-[#6b7280]">
                  <ImageIcon className="size-3.5" />
                  Imagem
               </span>
            ) : null}
            <motion.span
               className={cn("absolute grid place-items-center rounded-full text-white", celular ? "bottom-1 size-12" : "bottom-2 size-14")}
               initial={false}
               animate={{ backgroundColor: sucesso ? VERDE : meta.icone }}
               transition={{ duration: 0.35, ease: EASE }}
               style={{ boxShadow: "0 6px 16px -6px rgba(15,23,42,0.35)" }}
            >
               <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                     key={sucesso ? "ok" : tema}
                     initial={{ opacity: 0, scale: 0.6 }}
                     animate={{ opacity: 1, scale: 1 }}
                     exit={{ opacity: 0, scale: 0.6 }}
                     transition={{ duration: 0.22, ease: EASE }}
                  >
                     {sucesso ? (
                        <Check className="size-7" strokeWidth={2.6} />
                     ) : (
                        <Icon className={celular ? "size-6" : "size-7"} strokeWidth={2.2} />
                     )}
                  </motion.span>
               </AnimatePresence>
            </motion.span>
         </motion.div>

         <AutoHeight>
            <AnimatePresence mode="wait" initial={false}>
               <motion.div
                  key={etapa === "enviando" ? "confirmar" : etapa}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: EASE }}
                  className={cn(celular ? "px-5 pb-5 pt-3" : "px-7 pb-6 pt-3")}
               >
                  {etapa === "inicio" ? <Inicio {...props} responder={responder} /> : null}
                  {etapa === "confirmar" || etapa === "enviando" ? (
                     <Confirmacao
                        titulo={fluxo.confirmar.titulo}
                        texto={fluxo.confirmar.texto}
                        enviando={etapa === "enviando"}
                        celular={celular}
                        onNao={() => props.modo === "aluno" && props.onFechar("nao")}
                        onSim={confirmar}
                     />
                  ) : null}
                  {etapa === "sucesso" ? (
                     <Sucesso
                        titulo={fluxo.sucesso.titulo}
                        texto={fluxo.sucesso.texto}
                        protocolo={protocolo}
                        celular={celular}
                        onOk={() => props.modo === "aluno" && props.onFechar("respondido")}
                     />
                  ) : null}
               </motion.div>
            </AnimatePresence>
         </AutoHeight>
      </div>
   );
}

/* ------------------------------------------------------------------ */

const editableBase =
   "w-full resize-none rounded-lg bg-transparent text-center outline-none transition-colors [field-sizing:content] placeholder:text-[#9ca3af] hover:bg-[#f5f6f8] focus:bg-[#f5f6f8] focus:ring-2 focus:ring-[#1e3a8a]/15 disabled:hover:bg-transparent";

function Inicio(props: PopupCardProps & { responder: (b: PopupBotao) => void }) {
   const { titulo, mensagem, botoes, tema, dispositivo } = props;
   const celular = dispositivo === "celular";

   if (props.modo === "editar") {
      const usadas = variaveisUsadas(mensagem);
      return (
         <div className="flex flex-col">
            <div className="mt-3 flex items-center justify-center gap-2">
               {TEMAS_ORDEM.map(t => (
                  <button
                     key={t}
                     type="button"
                     disabled={props.readOnly}
                     onClick={() => props.onTema(t)}
                     aria-label={TEMA_META[t].label}
                     aria-pressed={t === tema}
                     className="grid size-5 cursor-pointer place-items-center rounded-full transition-transform duration-150 hover:scale-110 disabled:cursor-default disabled:hover:scale-100"
                  >
                     <motion.span
                        className="block size-3.5 rounded-full"
                        style={{ backgroundColor: TEMA_META[t].dot }}
                        initial={false}
                        animate={{
                           boxShadow:
                              t === tema ? `0 0 0 2px #ffffff, 0 0 0 4px ${TEMA_META[t].dot}` : "0 0 0 0px #ffffff, 0 0 0 0px #ffffff",
                        }}
                        transition={{ duration: 0.2, ease: EASE }}
                     />
                  </button>
               ))}
               <span className="ml-1 text-[12px] font-medium text-[#4b5563]">{TEMA_META[tema].label}</span>
            </div>

            <textarea
               rows={1}
               value={titulo}
               maxLength={120}
               disabled={props.readOnly}
               onChange={e => props.onTitulo(e.target.value)}
               placeholder="Escreva o título"
               aria-label="Título do popup"
               className={cn(editableBase, "mt-3 px-2 py-1 font-bold leading-snug text-[#111827]", celular ? "text-[16px]" : "text-[18px]")}
            />
            <textarea
               rows={2}
               value={mensagem}
               maxLength={1000}
               disabled={props.readOnly}
               onChange={e => props.onMensagem(e.target.value)}
               placeholder="Escreva a mensagem"
               aria-label="Mensagem do popup"
               className={cn(editableBase, "mt-1 px-2 py-1 leading-relaxed text-[#4b5563]", celular ? "text-[13px]" : "text-[14px]")}
            />
            <div className="mt-1 flex items-start justify-between gap-3 px-2">
               <div className="flex min-w-0 flex-wrap gap-1">
                  {usadas.map(v => (
                     <span key={v} className="rounded-md bg-[#eef2ff] px-1.5 py-0.5 font-mono text-[10.5px] text-[#1e3a8a]">
                        {`{{${v}}}`} = {props.vars[v] ?? "?"}
                     </span>
                  ))}
               </div>
               <span className="shrink-0 text-[11px] tabular-nums text-[#9ca3af]">{mensagem.length}/1000</span>
            </div>

            <div className="mt-5 flex flex-col gap-2">
               {botoes.map((botao, i) => (
                  <BotaoShell key={botao.acao} botao={botao} celular={celular}>
                     <textarea
                        rows={1}
                        value={botao.rotulo}
                        maxLength={60}
                        disabled={props.readOnly}
                        onChange={e => props.onBotao(i, e.target.value)}
                        aria-label={`Texto do botão ${i + 1}`}
                        className="w-full cursor-text resize-none bg-transparent text-center font-semibold leading-tight outline-none [field-sizing:content] placeholder:opacity-60"
                        placeholder="Texto do botão"
                     />
                  </BotaoShell>
               ))}
            </div>
            <div className="mt-3 flex">
               <button
                  type="button"
                  disabled
                  title="Este popup já tem as respostas que o sistema reconhece"
                  className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#c5cad4] px-3 py-1.5 text-[12px] font-medium text-[#6b7280] disabled:cursor-not-allowed"
               >
                  <Plus className="size-3.5" />
                  Adicionar botão
               </button>
            </div>
         </div>
      );
   }

   return (
      <div className="flex flex-col">
         <h3 className={cn("mt-4 text-center font-bold leading-snug text-[#111827]", celular ? "text-[16px]" : "text-[18px]")}>
            {titulo || " "}
         </h3>
         <p className={cn("mt-2 whitespace-pre-line text-center leading-relaxed text-[#4b5563]", celular ? "text-[13px]" : "text-[14px]")}>
            {mensagem}
         </p>
         <div className="mt-5 flex flex-col gap-2">
            {botoes.map(botao => (
               <BotaoShell key={botao.acao} botao={botao} celular={celular} onClick={() => props.responder(botao)}>
                  <span className="font-semibold">{botao.rotulo}</span>
               </BotaoShell>
            ))}
         </div>
      </div>
   );
}

function BotaoShell({
   botao,
   celular,
   onClick,
   children,
}: {
   botao: PopupBotao;
   celular: boolean;
   onClick?: () => void;
   children: ReactNode;
}) {
   const primario = botao.estilo === "PRIMARIO";
   const className = cn(
      "flex w-full flex-col items-center justify-center rounded-xl px-4 text-center leading-tight transition-colors",
      celular ? "min-h-11 py-2.5 text-[13px]" : "min-h-12 py-3 text-[14px]",
      primario ? "text-white" : "border border-[#d5d9e2] bg-white text-[#1e3a8a]",
      onClick && (primario ? "cursor-pointer hover:brightness-110" : "cursor-pointer hover:bg-[#f5f7fb]"),
   );
   const style = primario ? { backgroundColor: NAVY } : undefined;
   const apoio = botao.apoio ? (
      <span className={cn("mt-0.5 text-[11.5px] font-normal", primario ? "text-white/75" : "text-[#6b7280]")}>{botao.apoio}</span>
   ) : null;

   if (!onClick) {
      return (
         <div className={className} style={style}>
            {children}
            {apoio}
         </div>
      );
   }
   return (
      <motion.button
         type="button"
         onClick={onClick}
         whileHover={{ y: -1 }}
         whileTap={{ scale: 0.985 }}
         transition={{ duration: 0.15, ease: EASE }}
         className={className}
         style={style}
      >
         {children}
         {apoio}
      </motion.button>
   );
}

function Confirmacao({
   titulo,
   texto,
   enviando,
   celular,
   onNao,
   onSim,
}: {
   titulo: string;
   texto: string;
   enviando: boolean;
   celular: boolean;
   onNao: () => void;
   onSim: () => void;
}) {
   return (
      <div className="flex flex-col">
         <h3 className={cn("mt-4 text-center font-bold leading-snug text-[#111827]", celular ? "text-[16px]" : "text-[18px]")}>{titulo}</h3>
         <p className={cn("mt-2 text-center leading-relaxed text-[#4b5563]", celular ? "text-[13px]" : "text-[14px]")}>{texto}</p>
         <div className="mt-5 grid grid-cols-2 gap-2">
            <motion.button
               type="button"
               onClick={onNao}
               disabled={enviando}
               whileTap={{ scale: 0.98 }}
               className="h-12 cursor-pointer rounded-xl border border-[#d5d9e2] bg-white text-[14px] font-semibold text-[#1e3a8a] transition-colors hover:bg-[#f5f7fb] disabled:cursor-default disabled:opacity-60"
            >
               Não
            </motion.button>
            <motion.button
               type="button"
               onClick={onSim}
               disabled={enviando}
               whileTap={{ scale: 0.98 }}
               className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl text-[14px] font-semibold text-white transition-[filter] hover:brightness-110 disabled:cursor-default"
               style={{ backgroundColor: NAVY }}
            >
               {enviando ? (
                  <motion.span
                     className="block size-4 rounded-full border-2 border-white/40 border-t-white"
                     animate={{ rotate: 360 }}
                     transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                     aria-label="Enviando"
                  />
               ) : (
                  "Sim"
               )}
            </motion.button>
         </div>
      </div>
   );
}

function Sucesso({
   titulo,
   texto,
   protocolo,
   celular,
   onOk,
}: {
   titulo: string;
   texto: string;
   protocolo: string;
   celular: boolean;
   onOk: () => void;
}) {
   return (
      <div className="flex flex-col">
         <h3 className={cn("mt-4 text-center font-bold leading-snug text-[#111827]", celular ? "text-[16px]" : "text-[18px]")}>{titulo}</h3>
         <div className="mx-auto mt-3 inline-flex items-center gap-2 rounded-lg bg-[#f1f5f9] px-3 py-1.5">
            <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#6b7280]">Protocolo</span>
            <span className="font-mono text-[13px] font-semibold text-[#111827]">{protocolo}</span>
         </div>
         <p className={cn("mt-3 text-center leading-relaxed text-[#4b5563]", celular ? "text-[13px]" : "text-[14px]")}>{texto}</p>
         <motion.button
            type="button"
            onClick={onOk}
            whileTap={{ scale: 0.98 }}
            className="mt-5 h-12 w-full cursor-pointer rounded-xl text-[14px] font-semibold text-white transition-[filter] hover:brightness-110"
            style={{ backgroundColor: NAVY }}
         >
            Entendi
         </motion.button>
      </div>
   );
}
