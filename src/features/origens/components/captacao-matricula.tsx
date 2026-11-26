import logo from "@/assets/icons/icone_header.png";
import { FrameModal, Spinner } from "@/features/origens/components/frame-modal";
import { EASE, emailInstitucional, formatBRL, gerarRa, tituloCase } from "@/features/origens/lib/origem.utils";
import { entradaVigente, getFaseEntrada, MODALIDADE_LABEL, modalidadesLabel, type Entrada } from "@/features/prazos";
import { cursosPorModalidade, EQUIPE, UNIDADES, useAbrirProcesso, type Processo } from "@/features/processos";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ArrowRight, CalendarClock, CalendarDays, Check, ChevronDown, Copy, Gift, MapPin, Plus, UserRound } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

/** Azul institucional da graduação. */
const BLUE = "#1f3f94";
const BLUE_SOFT = "#eaf0fb";

type Formato = "EAD" | "HIBRIDO";
const MENSALIDADE: Record<Formato, number> = { EAD: 389, HIBRIDO: 689 };

const CAPTADORA = EQUIPE.CAPTACAO[0];
const USUARIO = CAPTADORA.email.split("@")[0];

type EtapaModal = "aviso" | "sucesso" | "regular";

/** Clone da página “Matrícula em Graduação” (Sistema de Matrículas), usada também pela Captação logada. */
export function CaptacaoMatricula({ entradas }: { entradas: Entrada[] }) {
   const navigate = useNavigate();
   const abrir = useAbrirProcesso();

   const [ra, setRa] = useState(() => gerarRa());
   const [formato, setFormato] = useState<Formato>("EAD");
   const [curso, setCurso] = useState("BACHARELADO EM ADMINISTRAÇÃO");
   const [polo, setPolo] = useState(UNIDADES.EAD[0] ?? "");
   const [nome, setNome] = useState("LARISSA MENDES CARVALHO");
   const [email, setEmail] = useState(() => emailInstitucional(ra));
   const [cpf, setCpf] = useState("412.873.598-06");
   const [nascimento, setNascimento] = useState("14/03/2004");
   const [genero, setGenero] = useState("Feminino");
   const [celular, setCelular] = useState("(11) 98472-3316");
   const [necessidades, setNecessidades] = useState("Nenhuma");
   const [parcelas, setParcelas] = useState("6");
   const [opcoesAbertas, setOpcoesAbertas] = useState(true);
   const [cupom, setCupom] = useState("");
   const [cupomMsg, setCupomMsg] = useState<string | null>(null);
   const [termo, setTermo] = useState(false);
   const [erros, setErros] = useState<string[]>([]);
   const [modal, setModal] = useState<EtapaModal | null>(null);
   const [processo, setProcesso] = useState<Processo | null>(null);

   const entrada = entradaVigente(entradas, formato);
   const cursos = cursosPorModalidade(formato);
   const valor = MENSALIDADE[formato];
   const entradaLabel = entrada ? `${modalidadesLabel(entrada)} ${entrada.codigo}` : "";

   function trocarFormato(next: Formato) {
      setFormato(next);
      if (!cursosPorModalidade(next).some(c => c.nome === curso)) setCurso(cursosPorModalidade(next)[0]?.nome ?? "");
      setPolo(UNIDADES[next][0] ?? "");
   }

   function garantirVaga() {
      const faltando = [
         nome.trim().split(/\s+/).length < 2 ? "nome" : null,
         /^\S+@\S+\.\S+$/.test(email) ? null : "email",
         celular.replace(/\D/g, "").length < 10 ? "celular" : null,
         cpf.replace(/\D/g, "").length !== 11 ? "cpf" : null,
      ].filter((v): v is string => v !== null);
      setErros(faltando);
      if (faltando.length > 0) return;
      setModal(entrada && getFaseEntrada(entrada) === "FORA_DE_PRAZO" ? "aviso" : "regular");
   }

   function iniciarProcesso() {
      if (!entrada || abrir.isPending) return;
      abrir.mutate(
         {
            ra,
            nome: nome.trim().toUpperCase(),
            email,
            celular,
            curso,
            modalidade: formato,
            serie: "1º SEMESTRE",
            unidade: polo,
            tipo: "MATRICULA_CALOURO",
            origem: "SISTEMA_MATRICULAS",
            responsavel: CAPTADORA,
            entrada: { id: entrada.id, codigo: entrada.codigo, fimForaDePrazo: entrada.fimForaDePrazo },
         },
         {
            onSuccess: p => {
               setProcesso(p);
               setModal("sucesso");
            },
         },
      );
   }

   function recusar() {
      setModal(null);
      toast("Matrícula não finalizada", { description: "Nenhum processo foi aberto." });
   }

   function fechar() {
      const novoRa = gerarRa();
      if (email === emailInstitucional(ra)) setEmail(emailInstitucional(novoRa));
      setRa(novoRa);
      setTermo(false);
      setModal(null);
   }

   return (
      <div className="relative min-h-[1060px] bg-[#f3f5f9] pb-14 font-sans text-[#1f2937]">
         <div className="absolute inset-x-0 top-0 h-[290px]" style={{ background: `linear-gradient(135deg, ${BLUE} 0%, #183478 100%)` }} />

         <div className="relative mx-auto max-w-[1120px] px-3 pt-5 @2xl:px-8 @2xl:pt-7">
            {/* Cabeçalho */}
            <div className="flex flex-wrap items-center gap-3 text-white @xl:gap-5">
               <div className="flex items-center gap-2.5">
                  <img src={logo} alt="" className="h-10 w-auto" />
                  <span className="text-[15px] font-semibold leading-tight">
                     Grupo
                     <br />
                     Anchieta
                  </span>
               </div>
               <span className="hidden h-11 w-px bg-white/30 @xl:block" />
               <div>
                  <h1 className="text-[24px] font-bold leading-tight">Matrícula em Graduação</h1>
                  <p className="text-[14px] text-white/80">Escolha seu curso e conclua sua matrícula online</p>
               </div>
            </div>

            <div className="mt-5 grid @4xl:mt-10 @4xl:grid-cols-[minmax(0,1fr)_340px] items-start gap-6">
               {/* Formulário */}
               <div className="rounded-xl bg-white p-4 @2xl:p-7 shadow-[0_8px_30px_-12px_rgba(15,23,42,0.25)]">
                  <div className="flex items-start gap-3 rounded-lg bg-[#ffc107] px-4 py-3 text-[13px] leading-relaxed text-[#3d2f00]">
                     <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-black/10">
                        <UserRound className="size-4" />
                     </span>
                     <p>
                        As matrículas efetuadas nesta página serão vinculadas ao usuário <strong>{CAPTADORA.nome}</strong> ({USUARIO}). Para
                        não vincular a nenhum usuário, abra em guia anônima ou desconecte-se do{" "}
                        <span className="cursor-pointer font-medium underline underline-offset-2">Funcionário Online</span>.
                     </p>
                  </div>

                  {/* Etapa 1 */}
                  <div className="mt-7">
                     <EtapaHeader numero={1} feita titulo="Curso e condições" subtitulo="Curso, formato e condições de pagamento" />
                     <div className="mt-4 @2xl:pl-11">
                        <div className="grid @xl:grid-cols-[150px_minmax(0,1fr)] gap-3 rounded-lg border border-[#e3e7ee] p-4">
                           <Campo label="Formato" obrigatorio>
                              <NativeSelect value={formato} onChange={v => trocarFormato(v as Formato)}>
                                 <option value="EAD">{MODALIDADE_LABEL.EAD}</option>
                                 <option value="HIBRIDO">{MODALIDADE_LABEL.HIBRIDO}</option>
                              </NativeSelect>
                           </Campo>
                           <Campo label="Curso" obrigatorio>
                              <NativeSelect value={curso} onChange={setCurso}>
                                 {cursos.map(c => (
                                    <option key={c.nome} value={c.nome}>
                                       {c.nome}
                                    </option>
                                 ))}
                              </NativeSelect>
                           </Campo>
                           <div className="col-span-2">
                              <Campo label={formato === "EAD" ? "Polo" : "Unidade"} obrigatorio>
                                 <NativeSelect value={polo} onChange={setPolo}>
                                    {UNIDADES[formato].map(u => (
                                       <option key={u} value={u}>
                                          {tituloCase(u)}
                                       </option>
                                    ))}
                                 </NativeSelect>
                              </Campo>
                           </div>
                        </div>
                        <button
                           type="button"
                           className="mt-3 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#b9c4da] text-[14px] font-medium transition-colors hover:bg-[#f6f8fc]"
                           style={{ color: BLUE }}
                        >
                           <Plus className="size-4" />
                           Adicionar outro curso
                        </button>
                        <p className="mt-2 text-center text-[12px] text-[#8a93a3]">Limite de 5 cursos por matrícula</p>
                     </div>
                  </div>

                  {/* Etapa 2 */}
                  <div className="mt-8">
                     <EtapaHeader numero={2} titulo="Dados pessoais" subtitulo="Identificação e contato" />
                     <div className="mt-4 grid @xl:grid-cols-2 gap-x-4 gap-y-4 @2xl:pl-11">
                        <div className="col-span-2">
                           <Campo label="Nome completo" obrigatorio erro={erros.includes("nome") ? "Informe nome e sobrenome." : undefined}>
                              <TextInput value={nome} onChange={v => setNome(v.toUpperCase())} invalido={erros.includes("nome")} />
                           </Campo>
                        </div>
                        <div className="col-span-2">
                           <Campo
                              label="E-mail"
                              obrigatorio
                              ajuda="O boleto e os dados de acesso serão enviados para este e-mail."
                              erro={erros.includes("email") ? "Informe um e-mail válido." : undefined}
                           >
                              <TextInput value={email} onChange={setEmail} invalido={erros.includes("email")} />
                           </Campo>
                        </div>
                        <Campo label="CPF" obrigatorio erro={erros.includes("cpf") ? "CPF incompleto." : undefined}>
                           <TextInput value={cpf} onChange={setCpf} invalido={erros.includes("cpf")} />
                        </Campo>
                        <Campo label="Data de nascimento" obrigatorio>
                           <TextInput
                              value={nascimento}
                              onChange={setNascimento}
                              icone={<CalendarDays className="size-4 text-[#8a93a3]" />}
                           />
                        </Campo>
                        <Campo label="Gênero" obrigatorio>
                           <NativeSelect value={genero} onChange={setGenero}>
                              <option>Feminino</option>
                              <option>Masculino</option>
                              <option>Não binário</option>
                              <option>Prefiro não informar</option>
                           </NativeSelect>
                        </Campo>
                        <Campo label="Celular" obrigatorio erro={erros.includes("celular") ? "Informe o celular com DDD." : undefined}>
                           <TextInput value={celular} onChange={setCelular} invalido={erros.includes("celular")} />
                        </Campo>
                        <div className="col-span-2">
                           <Campo label="Necessidades especiais (opcional)">
                              <NativeSelect value={necessidades} onChange={setNecessidades}>
                                 <option>Nenhuma</option>
                                 <option>Deficiência visual</option>
                                 <option>Deficiência auditiva</option>
                                 <option>Deficiência física</option>
                                 <option>TEA</option>
                                 <option>Outra</option>
                              </NativeSelect>
                           </Campo>
                        </div>
                     </div>
                  </div>
               </div>

               {/* Resumo */}
               <div className="rounded-xl bg-white p-4 @2xl:p-6 shadow-[0_8px_30px_-12px_rgba(15,23,42,0.25)]">
                  <div className="flex items-center justify-between">
                     <h2 className="text-[16px] font-semibold text-[#111827]">Resumo da matrícula</h2>
                     <span
                        className="rounded-full px-2.5 py-0.5 text-[12px] font-medium"
                        style={{ backgroundColor: BLUE_SOFT, color: BLUE }}
                     >
                        1 curso
                     </span>
                  </div>

                  <div className="mt-5 flex gap-3">
                     <span
                        className="grid size-6 shrink-0 place-items-center rounded-full text-[12px] font-semibold text-white"
                        style={{ backgroundColor: BLUE }}
                     >
                        1
                     </span>
                     <div className="min-w-0">
                        <AnimatePresence mode="wait" initial={false}>
                           <motion.p
                              key={curso}
                              initial={{ opacity: 0, y: 3 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -3 }}
                              transition={{ duration: 0.18, ease: EASE }}
                              className="text-[14px] font-semibold leading-snug text-[#111827]"
                           >
                              {curso}
                           </motion.p>
                        </AnimatePresence>
                        <p className="mt-0.5 text-[12.5px] text-[#6b7280]">{MODALIDADE_LABEL[formato]} · Noturno</p>
                        <p className="mt-1 flex items-center gap-1 text-[12.5px] text-[#6b7280]">
                           <MapPin className="size-3.5" />
                           {tituloCase(polo)}
                        </p>
                        <div className="mt-2 flex items-baseline gap-3">
                           <span className="text-[18px] font-bold text-[#111827]">{formatBRL(valor)}</span>
                           <span className="cursor-pointer text-[12.5px] font-medium hover:underline" style={{ color: BLUE }}>
                              → Ver mensalidades
                           </span>
                        </div>
                     </div>
                  </div>

                  <div className="mt-4 rounded-lg border border-[#e3e7ee]">
                     <button
                        type="button"
                        onClick={() => setOpcoesAbertas(o => !o)}
                        className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-[13px] font-semibold text-[#374151]"
                     >
                        Opções do curso
                        <motion.span animate={{ rotate: opcoesAbertas ? 180 : 0 }} transition={{ duration: 0.25, ease: EASE }}>
                           <ChevronDown className="size-4 text-[#8a93a3]" />
                        </motion.span>
                     </button>
                     <AnimatePresence initial={false}>
                        {opcoesAbertas ? (
                           <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.28, ease: EASE }}
                              className="overflow-hidden"
                           >
                              <div className="flex flex-col gap-3 border-t border-[#eef0f4] px-4 pb-4 pt-3">
                                 <Campo label="Parcelamento" obrigatorio>
                                    <NativeSelect value={parcelas} onChange={setParcelas}>
                                       {[1, 2, 3, 4, 5, 6].map(n => (
                                          <option key={n} value={String(n)}>
                                             {n} {n === 1 ? "parcela" : "parcelas"}
                                          </option>
                                       ))}
                                    </NativeSelect>
                                 </Campo>
                                 <Campo label="1ª mensalidade">
                                    <TextInput value={formatBRL(valor)} onChange={() => undefined} readOnly />
                                 </Campo>
                              </div>
                           </motion.div>
                        ) : null}
                     </AnimatePresence>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-[13px] text-[#4b5563]">
                     <span>Valor do curso</span>
                     <span className="font-medium text-[#111827]">{formatBRL(valor)}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-[#eef0f4] pt-3">
                     <span className="text-[14px] font-semibold text-[#111827]">Total da matrícula</span>
                     <span className="text-[22px] font-bold" style={{ color: BLUE }}>
                        {formatBRL(valor)}
                     </span>
                  </div>

                  <div className="mt-5">
                     <Campo label="Cupom de desconto" erro={cupomMsg ?? undefined}>
                        <div className="flex gap-2">
                           <TextInput
                              value={cupom}
                              onChange={v => {
                                 setCupom(v.toUpperCase());
                                 setCupomMsg(null);
                              }}
                              placeholder="Digite o cupom"
                           />
                           <button
                              type="button"
                              disabled={!cupom.trim()}
                              onClick={() => setCupomMsg("Cupom não encontrado para este curso.")}
                              className="h-11 shrink-0 cursor-pointer rounded-lg border px-4 text-[13px] font-semibold transition-colors hover:bg-[#f6f8fc] disabled:cursor-default disabled:opacity-50"
                              style={{ borderColor: BLUE, color: BLUE }}
                           >
                              Aplicar
                           </button>
                        </div>
                     </Campo>
                  </div>

                  <div className="mt-4 rounded-lg border border-[#e3e7ee] bg-[#f8fafc] p-3.5">
                     <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-[13px] font-semibold text-[#111827]">
                           <Gift className="size-4" style={{ color: BLUE }} />
                           Cupom de indicação
                        </span>
                        <span
                           className="rounded-full px-2 py-0.5 text-[11px] font-medium"
                           style={{ backgroundColor: BLUE_SOFT, color: BLUE }}
                        >
                           Cupom automático
                        </span>
                     </div>
                     <p className="mt-1.5 text-[12px] leading-snug text-[#6b7280]">
                        Aplicado sozinho quando o candidato chega por um link de indicação.
                     </p>
                  </div>

                  <label className="mt-5 flex cursor-pointer items-start gap-2.5 text-[13px] text-[#374151]">
                     <span
                        className={cn(
                           "mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-[5px] border-2 transition-colors duration-150",
                           termo ? "border-transparent" : "border-[#b9c1cf] bg-white",
                        )}
                        style={termo ? { backgroundColor: BLUE } : undefined}
                     >
                        <AnimatePresence>
                           {termo ? (
                              <motion.span
                                 initial={{ scale: 0.4, opacity: 0 }}
                                 animate={{ scale: 1, opacity: 1 }}
                                 exit={{ scale: 0.4, opacity: 0 }}
                              >
                                 <Check className="size-3 text-white" strokeWidth={3.5} />
                              </motion.span>
                           ) : null}
                        </AnimatePresence>
                     </span>
                     <input type="checkbox" className="sr-only" checked={termo} onChange={e => setTermo(e.target.checked)} />
                     <span>
                        Li e aceito o <span className="font-medium underline underline-offset-2">termo de matrícula</span>
                     </span>
                  </label>

                  <motion.button
                     type="button"
                     disabled={!termo}
                     onClick={garantirVaga}
                     whileTap={termo ? { scale: 0.985 } : undefined}
                     animate={{ opacity: termo ? 1 : 0.5 }}
                     transition={{ duration: 0.2 }}
                     className="mt-4 flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-[16px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(31,63,148,0.7)] transition-[filter] hover:brightness-110 disabled:cursor-not-allowed disabled:hover:brightness-100"
                     style={{ backgroundColor: BLUE }}
                  >
                     Garantir minha vaga
                     <ArrowRight className="size-5" />
                  </motion.button>
                  <AnimatePresence mode="wait" initial={false}>
                     <motion.p
                        key={termo ? "ok" : "termo"}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="mt-2 text-center text-[12px] text-[#8a93a3]"
                     >
                        {termo ? "Tudo certo para concluir a matrícula" : "Aceite o termo para concluir a matrícula"}
                     </motion.p>
                  </AnimatePresence>
               </div>
            </div>
         </div>

         <FrameModal
            open={modal !== null}
            titulo={modal === "aviso" ? "Matrícula fora de prazo" : "Resultado da matrícula"}
            width={500}
            onDismiss={abrir.isPending ? undefined : modal === "aviso" ? recusar : fechar}
         >
            <>
               <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                     key={modal ?? "vazio"}
                     initial={{ opacity: 0, y: 8 }}
                     animate={{ opacity: 1, y: 0 }}
                     exit={{ opacity: 0, y: -6 }}
                     transition={{ duration: 0.22, ease: EASE }}
                     className="p-7"
                  >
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
                        <SucessoProcesso
                           processo={processo}
                           onFechar={fechar}
                           onAcompanhar={() => navigate(`/processos?id=${processo.id}`)}
                        />
                     ) : null}
                     {modal === "regular" ? (
                        <div className="flex flex-col items-center text-center">
                           <span className="grid size-12 place-items-center rounded-full text-white" style={{ backgroundColor: BLUE }}>
                              <Check className="size-6" strokeWidth={2.6} />
                           </span>
                           <h3 className="mt-4 text-[20px] font-bold text-[#111827]">Matrícula enviada</h3>
                           <p className="mt-2 text-[14px] leading-relaxed text-[#4b5563]">
                              O boleto e os dados de acesso foram enviados para {email}.
                           </p>
                           <button
                              type="button"
                              onClick={fechar}
                              className="mt-6 h-11 w-full cursor-pointer rounded-lg text-[14px] font-semibold text-white"
                              style={{ backgroundColor: BLUE }}
                           >
                              Fechar
                           </button>
                        </div>
                     ) : null}
                  </motion.div>
               </AnimatePresence>
            </>
         </FrameModal>
      </div>
   );
}

/* ------------------------------------------------------------------ */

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
   const passos = [
      "O candidato recebe a declaração de matrícula fora de prazo para assinar",
      "A coordenação do curso aprova por e-mail",
      "Você é avisada para efetivar a matrícula",
   ];
   return (
      <div className="flex flex-col">
         <span className="grid size-12 place-items-center rounded-full" style={{ backgroundColor: BLUE_SOFT, color: BLUE }}>
            <CalendarClock className="size-6" />
         </span>
         <h3 className="mt-4 text-[20px] font-bold text-[#111827]">Matrícula fora de prazo</h3>
         <p className="mt-2 text-[14px] leading-relaxed text-[#4b5563]">
            O prazo de matrícula da entrada <strong className="text-[#111827]">{entradaLabel}</strong> encerrou em{" "}
            <strong className="text-[#111827]">{fimRegular}</strong>. Deseja dar início ao processo de matrícula fora de prazo?
         </p>
         <ol className="mt-5 flex flex-col gap-2.5 rounded-xl bg-[#f6f8fc] p-4">
            {passos.map((p, i) => (
               <li key={p} className="flex items-start gap-2.5 text-[13px] text-[#374151]">
                  <span
                     className="grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-semibold text-white"
                     style={{ backgroundColor: BLUE }}
                  >
                     {i + 1}
                  </span>
                  {p}
               </li>
            ))}
         </ol>
         <div className="mt-6 flex justify-end gap-2.5">
            <button
               type="button"
               onClick={onNao}
               disabled={pending}
               className="h-11 cursor-pointer rounded-lg border bg-white px-6 text-[14px] font-semibold transition-colors hover:bg-[#f6f8fc] disabled:cursor-default disabled:opacity-50"
               style={{ borderColor: BLUE, color: BLUE }}
            >
               Não
            </button>
            <button
               type="button"
               onClick={onSim}
               disabled={pending}
               className="inline-flex h-11 min-w-[190px] cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-[14px] font-semibold text-white transition-[filter] hover:brightness-110 disabled:cursor-default"
               style={{ backgroundColor: BLUE }}
            >
               {pending ? (
                  <>
                     <Spinner />
                     Iniciando processo
                  </>
               ) : (
                  "Sim, iniciar processo"
               )}
            </button>
         </div>
      </div>
   );
}

function SucessoProcesso({ processo, onFechar, onAcompanhar }: { processo: Processo; onFechar: () => void; onAcompanhar: () => void }) {
   const [copiado, setCopiado] = useState(false);
   return (
      <div className="flex flex-col">
         <motion.span
            className="grid size-12 place-items-center rounded-full text-white"
            style={{ backgroundColor: BLUE }}
            initial={{ scale: 0.6 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 18 }}
         >
            <Check className="size-6" strokeWidth={2.6} />
         </motion.span>
         <h3 className="mt-4 text-[20px] font-bold text-[#111827]">Processo iniciado</h3>
         <div className="mt-3 flex items-center justify-between rounded-xl border border-[#e3e7ee] bg-[#f6f8fc] px-4 py-3">
            <div>
               <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8a93a3]">Protocolo</p>
               <p className="font-mono text-[17px] font-semibold text-[#111827]">{processo.id}</p>
            </div>
            <button
               type="button"
               onClick={() => {
                  void navigator.clipboard?.writeText(processo.id);
                  setCopiado(true);
               }}
               className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium transition-colors hover:bg-white"
               style={{ color: BLUE }}
            >
               {copiado ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
               {copiado ? "Copiado" : "Copiar"}
            </button>
         </div>
         <p className="mt-3 text-[13px] text-[#6b7280]">
            {processo.aluno.nome} · RA {processo.aluno.ra}
         </p>
         <p className="mt-2 text-[14px] leading-relaxed text-[#4b5563]">
            A declaração foi enviada para o e-mail do candidato. A vaga fica reservada até a decisão da coordenação.
         </p>
         <div className="mt-6 flex justify-end gap-2.5">
            <button
               type="button"
               onClick={onFechar}
               className="h-11 cursor-pointer rounded-lg border border-[#d5dae3] bg-white px-6 text-[14px] font-semibold text-[#374151] transition-colors hover:bg-[#f6f8fc]"
            >
               Fechar
            </button>
            <button
               type="button"
               onClick={onAcompanhar}
               className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg px-5 text-[14px] font-semibold text-white transition-[filter] hover:brightness-110"
               style={{ backgroundColor: BLUE }}
            >
               Acompanhar processo
               <ArrowRight className="size-4" />
            </button>
         </div>
      </div>
   );
}

/* ------------------------------------------------------------------ */
/* Primitivos da página (visual próprio do Sistema de Matrículas)      */
/* ------------------------------------------------------------------ */

function EtapaHeader({ numero, titulo, subtitulo, feita }: { numero: number; titulo: string; subtitulo: string; feita?: boolean }) {
   return (
      <div>
         <div className="flex items-center gap-3">
            {feita ? (
               <span className="grid size-8 shrink-0 place-items-center rounded-full text-white" style={{ backgroundColor: BLUE }}>
                  <Check className="size-4" strokeWidth={3} />
               </span>
            ) : (
               <span
                  className="grid size-8 shrink-0 place-items-center rounded-full border-2 text-[14px] font-bold"
                  style={{ borderColor: BLUE, color: BLUE }}
               >
                  {numero}
               </span>
            )}
            <h2 className="text-[16px] font-semibold text-[#111827]">{titulo}</h2>
            <span className="h-px flex-1 bg-[#e5e8ee]" />
            {feita ? (
               <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-medium"
                  style={{ backgroundColor: BLUE_SOFT, color: BLUE }}
               >
                  <Check className="size-3" strokeWidth={3} />
                  Completo
               </span>
            ) : null}
         </div>
         <p className="mt-0.5 @2xl:pl-11 text-[13px] text-[#6b7280]">{subtitulo}</p>
      </div>
   );
}

function Campo({
   label,
   obrigatorio,
   ajuda,
   erro,
   children,
}: {
   label: string;
   obrigatorio?: boolean;
   ajuda?: string;
   erro?: string;
   children: ReactNode;
}) {
   return (
      <label className="flex flex-col gap-1.5">
         <span className="text-[13px] font-medium text-[#374151]">
            {label}
            {obrigatorio ? <span className="ml-0.5 text-[#dc2626]">*</span> : null}
         </span>
         {children}
         <AnimatePresence mode="wait" initial={false}>
            {erro ? (
               <motion.span
                  key="erro"
                  initial={{ opacity: 0, y: -2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  role="alert"
                  className="text-[12px] text-[#b91c1c]"
               >
                  {erro}
               </motion.span>
            ) : ajuda ? (
               <motion.span
                  key="ajuda"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-[12px] text-[#8a93a3]"
               >
                  {ajuda}
               </motion.span>
            ) : null}
         </AnimatePresence>
      </label>
   );
}

const inputBase =
   "h-11 w-full rounded-lg border bg-white px-3 text-[14px] text-[#111827] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#a0a8b6] focus:border-[#1f3f94] focus:ring-[3px] focus:ring-[#1f3f94]/15";

function TextInput({
   value,
   onChange,
   invalido,
   icone,
   placeholder,
   readOnly,
}: {
   value: string;
   onChange: (v: string) => void;
   invalido?: boolean;
   icone?: ReactNode;
   placeholder?: string;
   readOnly?: boolean;
}) {
   return (
      <div className="relative w-full">
         <input
            value={value}
            placeholder={placeholder}
            readOnly={readOnly}
            onChange={e => onChange(e.target.value)}
            className={cn(
               inputBase,
               invalido ? "border-[#dc2626]" : "border-[#d9dee7]",
               icone && "pr-10",
               readOnly && "bg-[#f8fafc] text-[#4b5563]",
            )}
         />
         {icone ? <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">{icone}</span> : null}
      </div>
   );
}

function NativeSelect({ value, onChange, children }: { value: string; onChange: (v: string) => void; children: ReactNode }) {
   return (
      <div className="relative w-full">
         <select
            value={value}
            onChange={e => onChange(e.target.value)}
            className={cn(inputBase, "cursor-pointer appearance-none border-[#d9dee7] pr-9")}
         >
            {children}
         </select>
         <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#8a93a3]" />
      </div>
   );
}
