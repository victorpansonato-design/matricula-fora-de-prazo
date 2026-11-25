import { Badge } from "@/components/ui/badge";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Entrada } from "@/features/prazos";
import { useSavePopup } from "@/features/popups/api/popup.mutations";
import { PopupCard, type Dispositivo, type MotivoFechamento } from "@/features/popups/components/popup-card";
import { PopupEfeitos } from "@/features/popups/components/popup-efeitos";
import { PopupStage } from "@/features/popups/components/popup-stage";
import { RegrasPanel } from "@/features/popups/components/regras-panel";
import { interpolar, janelaEfetiva, popupAtivo, variaveisDaEntrada } from "@/features/popups/lib/popup.utils";
import { PopupFormSchema, type Popup, type PopupForm } from "@/features/popups/types/popup.schema";
import { formatDate, formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCan } from "@/stores/perfil.store";
import { Eye, Monitor, PencilLine, Save, Smartphone, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

const EASE = [0.22, 1, 0.36, 1] as const;

type Modo = "editar" | "aluno";

function toForm(popup: Popup): PopupForm {
   return { id: popup.id, tema: popup.tema, titulo: popup.titulo, mensagem: popup.mensagem, botoes: popup.botoes, regras: popup.regras };
}

/** Clone do construtor de popups do portal, já configurado para um popup deste sistema. */
export function PopupBuilder({ popup, entrada }: { popup: Popup; entrada: Entrada | undefined }) {
   const canEdit = useCan("popups.editar");
   const save = useSavePopup();
   const salvo = useMemo(() => toForm(popup), [popup]);
   const [draft, setDraft] = useState<PopupForm>(salvo);
   const [modo, setModo] = useState<Modo>("editar");
   const [dispositivo, setDispositivo] = useState<Dispositivo>("desktop");
   const [fechado, setFechado] = useState<MotivoFechamento | null>(null);
   const [sessao, setSessao] = useState(0);

   const dirty = JSON.stringify(draft) !== JSON.stringify(salvo);
   const vars = variaveisDaEntrada(entrada);
   const janela = janelaEfetiva(draft.id, draft.regras, entrada);
   const situacao = popupAtivo({ ...popup, regras: draft.regras }, entrada);
   const readOnly = !canEdit;

   function mudarModo(next: Modo) {
      setModo(next);
      setFechado(null);
      setSessao(s => s + 1);
   }

   function reabrir() {
      setFechado(null);
      setSessao(s => s + 1);
   }

   function salvar() {
      const parsed = PopupFormSchema.safeParse(draft);
      if (!parsed.success) {
         toast.error("Revise o popup antes de salvar", { description: parsed.error.issues[0]?.message });
         return;
      }
      save.mutate(parsed.data, { onSuccess: p => setDraft(toForm(p)) });
   }

   return (
      <div className="flex flex-col gap-4">
         {/* Barra de modo */}
         <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
               {situacao === "ATIVO" ? (
                  <Badge tone="success" dot>
                     No ar até {formatDate(janela.fim)}
                  </Badge>
               ) : situacao === "AGENDADO" ? (
                  <Badge tone="primary" dot>
                     Agendado · começa em {formatDate(janela.inicio)}
                  </Badge>
               ) : (
                  <Badge tone="neutral" dot>
                     Encerrado em {formatDate(janela.fim)}
                  </Badge>
               )}
               <span>
                  Atualizado por {popup.atualizadoPor} em {formatDateTime(popup.atualizadoEm)}
               </span>
            </div>
            <ToggleGroup type="single" value={modo} onValueChange={v => v && mudarModo(v as Modo)} aria-label="Modo do construtor">
               <ToggleGroupItem value="editar">
                  <PencilLine />
                  Editar
               </ToggleGroupItem>
               <ToggleGroupItem value="aluno">
                  <Eye />
                  Ver como o aluno
               </ToggleGroupItem>
            </ToggleGroup>
         </div>

         {/* Construtor */}
         <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-elevated">
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
               <div className="flex items-center gap-2.5">
                  <h3 className="text-[17px] font-semibold text-foreground">Editar popup</h3>
                  <AnimatePresence>
                     {dirty ? (
                        <motion.span
                           initial={{ opacity: 0, x: -4 }}
                           animate={{ opacity: 1, x: 0 }}
                           exit={{ opacity: 0, x: -4 }}
                           transition={{ duration: 0.18, ease: EASE }}
                        >
                           <Badge size="sm" tone="warning" dot>
                              Alterações não salvas
                           </Badge>
                        </motion.span>
                     ) : null}
                  </AnimatePresence>
               </div>
               <button
                  type="button"
                  onClick={() => setDraft(salvo)}
                  disabled={!dirty}
                  aria-label="Descartar alterações"
                  className="grid size-8 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-default disabled:opacity-50 disabled:hover:bg-transparent"
               >
                  <X className="size-4" />
               </button>
            </div>

            <div className="grid lg:grid-cols-[minmax(0,1fr)_340px]">
               <div className="flex min-w-0 flex-col gap-3 p-6">
                  <div className="flex items-center justify-between gap-3">
                     <AnimatePresence mode="wait" initial={false}>
                        <motion.p
                           key={modo}
                           initial={{ opacity: 0 }}
                           animate={{ opacity: 1 }}
                           exit={{ opacity: 0 }}
                           transition={{ duration: 0.18 }}
                           className="text-[13px] text-muted-foreground"
                        >
                           {modo === "editar"
                              ? "Clique no popup para editar."
                              : "Assim o aluno vê ao entrar no portal ou no app. Os botões funcionam."}
                        </motion.p>
                     </AnimatePresence>
                     <ToggleGroup
                        type="single"
                        value={dispositivo}
                        onValueChange={v => {
                           if (!v) return;
                           setDispositivo(v as Dispositivo);
                           reabrir();
                        }}
                        aria-label="Dispositivo"
                     >
                        <ToggleGroupItem value="desktop">
                           <Monitor />
                           Computador
                        </ToggleGroupItem>
                        <ToggleGroupItem value="celular">
                           <Smartphone />
                           Celular
                        </ToggleGroupItem>
                     </ToggleGroup>
                  </div>

                  <PopupStage modo={modo} dispositivo={dispositivo} fechado={modo === "aluno" ? fechado : null} onReabrir={reabrir}>
                     {modo === "editar" ? (
                        <PopupCard
                           modo="editar"
                           popupId={draft.id}
                           tema={draft.tema}
                           titulo={draft.titulo}
                           mensagem={draft.mensagem}
                           botoes={draft.botoes}
                           dispositivo={dispositivo}
                           readOnly={readOnly}
                           vars={vars}
                           onTema={tema => setDraft(d => ({ ...d, tema }))}
                           onTitulo={titulo => setDraft(d => ({ ...d, titulo }))}
                           onMensagem={mensagem => setDraft(d => ({ ...d, mensagem }))}
                           onBotao={(i, rotulo) =>
                              setDraft(d => ({ ...d, botoes: d.botoes.map((b, j) => (j === i ? { ...b, rotulo } : b)) }))
                           }
                        />
                     ) : (
                        <PopupCard
                           key={sessao}
                           modo="aluno"
                           popupId={draft.id}
                           tema={draft.tema}
                           titulo={interpolar(draft.titulo, vars)}
                           mensagem={interpolar(draft.mensagem, vars)}
                           botoes={draft.botoes}
                           dispositivo={dispositivo}
                           onFechar={setFechado}
                        />
                     )}
                  </PopupStage>
               </div>

               <aside className="border-t border-border bg-surface/50 p-6 lg:border-l lg:border-t-0">
                  <RegrasPanel
                     popupId={draft.id}
                     regras={draft.regras}
                     entrada={entrada}
                     readOnly={readOnly}
                     onChange={regras => setDraft(d => ({ ...d, regras }))}
                  />
               </aside>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-border px-6 py-4">
               <button
                  type="button"
                  onClick={() => setDraft(salvo)}
                  disabled={!dirty || save.isPending}
                  className="h-10 cursor-pointer rounded-lg bg-muted px-5 text-[13px] font-medium text-foreground transition-colors hover:bg-secondary disabled:cursor-default disabled:opacity-60"
               >
                  Cancelar
               </button>
               <SalvarButton canEdit={canEdit} pending={save.isPending} disabled={!dirty} onClick={salvar} />
            </div>
         </div>

         <PopupEfeitos form={draft} entrada={entrada} fim={janela.fim} />
      </div>
   );
}

function SalvarButton({
   canEdit,
   pending,
   disabled,
   onClick,
}: {
   canEdit: boolean;
   pending: boolean;
   disabled: boolean;
   onClick: () => void;
}) {
   const button = (
      <button
         type="button"
         onClick={onClick}
         disabled={!canEdit || disabled || pending}
         className={cn(
            "inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-primary px-5 text-[13px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90",
            "disabled:cursor-default disabled:opacity-55",
         )}
      >
         {pending ? (
            <motion.span
               className="block size-4 rounded-full border-2 border-current/30 border-t-current"
               animate={{ rotate: 360 }}
               transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
            />
         ) : (
            <Save className="size-4" />
         )}
         Salvar
      </button>
   );
   if (canEdit) return button;
   return (
      <Tooltip>
         <TooltipTrigger asChild>
            <span tabIndex={0}>{button}</span>
         </TooltipTrigger>
         <TooltipContent>Seu perfil pode ver os popups, mas só CX edita.</TooltipContent>
      </Tooltip>
   );
}
