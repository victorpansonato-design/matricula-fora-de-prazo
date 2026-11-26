import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { FieldLabel } from "@/components/ui/field-label";
import { RefId } from "@/components/ui/ref-id";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ComunicacaoPreview } from "@/features/comunicacoes";
import { MODALIDADE_LABEL } from "@/features/prazos";
import { useProcessoAction } from "@/features/processos/api/processo.mutations";
import { useProcesso } from "@/features/processos/api/processo.queries";
import { DecisaoDialog } from "@/features/processos/components/decisao-dialog";
import { DeclaracaoDocumento } from "@/features/processos/components/declaracao-documento";
import { DisciplinasChecklist } from "@/features/processos/components/disciplinas-checklist";
import { EnviosList } from "@/features/processos/components/envios-list";
import { Historico } from "@/features/processos/components/historico";
import { ProcessoStepper } from "@/features/processos/components/processo-stepper";
import { ProximaAcao } from "@/features/processos/components/proxima-acao";
import { OrigemLabel, StatusBadge } from "@/features/processos/components/status-badge";
import { useProcessoSheet } from "@/features/processos/hooks/use-processo-sheet";
import { STATUS_ATIVOS, TIPO_META } from "@/features/processos/lib/catalogo";
import { processoVars } from "@/features/processos/lib/processo.utils";
import type { Processo } from "@/features/processos/types/processo.schema";
import { formatDate, formatDateTime } from "@/lib/format";
import { useCan } from "@/stores/perfil.store";
import { Copy, FileX2, FolderCheck, Loader2, Mail, MoreHorizontal, Phone, XCircle } from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";

/** Detalhe do processo em painel lateral. Abre em qualquer tela via `?id=<protocolo>`. */
export function ProcessoSheet() {
   const { id, close } = useProcessoSheet();
   const { data: processo, isLoading, isFetching, refetch } = useProcesso(id);
   const acionador = useRef<HTMLElement | null>(null);

   return (
      <Sheet open={!!id} onOpenChange={open => !open && close()}>
         <SheetContent
            side="right"
            className="w-full gap-0 overflow-y-auto p-0 sm:max-w-[760px]"
            onOpenAutoFocus={() => {
               acionador.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
            }}
            onCloseAutoFocus={event => {
               event.preventDefault();
               const origem = acionador.current;
               if (origem?.isConnected && origem !== document.body && origem.getClientRects().length) origem.focus();
               else (document.getElementById("busca-processos") ?? document.querySelector("main[tabindex]"))?.focus();
            }}
         >
            {processo ? (
               <ProcessoDetalhe key={processo.id} processo={processo} />
            ) : (
               <>
                  <SheetHeader className="sr-only">
                     <SheetTitle>Detalhes do processo</SheetTitle>
                     <SheetDescription>Consulta pelo protocolo {id}.</SheetDescription>
                  </SheetHeader>
                  {isLoading ? (
                     <div className="space-y-4 p-6" role="status">
                        <span className="sr-only">Carregando processo</span>
                        <Skeleton className="h-5 w-40" />
                        <Skeleton className="h-8 w-4/5 max-w-80" />
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-28 w-full" />
                        <Skeleton className="h-64 w-full" />
                     </div>
                  ) : (
                     <div className="p-6">
                        <EmptyState
                           tone="error"
                           icon={FileX2}
                           title="Não foi possível abrir o processo"
                           hint={`Confira o protocolo ${id} e tente novamente.`}
                           actions={
                              <Button variant="outline" onClick={() => void refetch()} disabled={isFetching}>
                                 {isFetching ? "Carregando…" : "Tentar novamente"}
                              </Button>
                           }
                        />
                     </div>
                  )}
               </>
            )}
         </SheetContent>
      </Sheet>
   );
}

function Dado({ label, children, mono }: { label: string; children: React.ReactNode; mono?: boolean }) {
   return (
      <div className="min-w-0">
         <dt className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">{label}</dt>
         <dd className={mono ? "mt-0.5 truncate font-mono text-[13px] tabular" : "mt-0.5 truncate text-sm"}>{children}</dd>
      </div>
   );
}

function ProcessoDetalhe({ processo: p }: { processo: Processo }) {
   const [tab, setTab] = useState("resumo");
   const disciplinasTab = useRef<HTMLButtonElement>(null);
   const [decidir, setDecidir] = useState<"APROVADO" | "NEGADO" | null>(null);
   const [emailCoord, setEmailCoord] = useState(false);
   const [cancelar, setCancelar] = useState(false);
   const canConferir = useCan("documento.conferir");
   const canCancelar = useCan("processo.cancelar");
   const action = useProcessoAction();
   const ativo = STATUS_ATIVOS.includes(p.status);

   const copiar = (texto: string, label: string) => {
      void navigator.clipboard?.writeText(texto);
      toast.success(`${label} copiado`, { description: texto });
   };

   return (
      <div className="flex min-h-full flex-col">
         <SheetHeader className="gap-3 border-b border-border px-6 pb-5 pt-6">
            <div className="flex flex-wrap items-center gap-2 pr-8">
               <RefId value={p.id} />
               <StatusBadge status={p.status} size="sm" />
               <span className="text-xs text-muted-foreground">· {TIPO_META[p.tipo].label}</span>
            </div>
            <div>
               <SheetTitle className="font-display text-[22px] font-medium leading-tight">{p.aluno.nome}</SheetTitle>
               <SheetDescription className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                  <button
                     type="button"
                     onClick={() => copiar(p.aluno.ra, "RA")}
                     className="inline-flex cursor-pointer items-center gap-1 font-mono font-medium text-foreground tabular hover:text-primary"
                  >
                     RA {p.aluno.ra} <Copy className="size-3 opacity-50" />
                  </button>
                  <span>·</span>
                  <span>{p.curso}</span>
               </SheetDescription>
               <p className="mt-1 text-xs text-muted-foreground">
                  {p.serie} · {MODALIDADE_LABEL[p.modalidade]} · {p.unidade} · Entrada {p.entradaCodigo}
               </p>
            </div>
            <div className="pt-2">
               <ProcessoStepper processo={p} />
            </div>
         </SheetHeader>

         <div className="space-y-5 px-4 py-5 sm:px-6">
            <ProximaAcao
               processo={p}
               onDecidir={setDecidir}
               onAbrirEmailCoordenacao={() => setEmailCoord(true)}
               onIrParaDisciplinas={() => {
                  setTab("disciplinas");
                  disciplinasTab.current?.focus();
               }}
            />

            <Tabs value={tab} onValueChange={setTab} className="gap-4">
               <div className="flex min-w-0 items-start justify-between gap-2 sm:items-center">
                  <TabsList
                     aria-label="Detalhes do processo"
                     className="grid h-auto min-w-0 flex-1 grid-cols-2 sm:h-9 sm:flex-none sm:inline-flex"
                  >
                     <TabsTrigger value="resumo">Resumo</TabsTrigger>
                     <TabsTrigger value="declaracao">Declaração</TabsTrigger>
                     <TabsTrigger value="historico">Histórico</TabsTrigger>
                     <TabsTrigger value="comunicacoes">
                        E-mails e push <span className="font-mono text-[10px] text-muted-foreground">{p.envios.length}</span>
                     </TabsTrigger>
                     <TabsTrigger ref={disciplinasTab} value="disciplinas">
                        Disciplinas
                     </TabsTrigger>
                  </TabsList>
                  {ativo && canCancelar ? (
                     <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                           <Button variant="ghost" size="icon" className="size-9 shrink-0" aria-label="Mais ações">
                              <MoreHorizontal className="size-4" />
                           </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                           <DropdownMenuItem onSelect={() => setCancelar(true)} className="text-destructive focus:text-destructive">
                              <XCircle className="size-4" /> Cancelar processo
                           </DropdownMenuItem>
                        </DropdownMenuContent>
                     </DropdownMenu>
                  ) : null}
               </div>

               <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
               >
                  <TabsContent value="resumo" className="space-y-5">
                     <dl className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-xl border border-border p-4 sm:grid-cols-3">
                        <Dado label="Tipo">{TIPO_META[p.tipo].label}</Dado>
                        <Dado label="Origem">
                           <OrigemLabel origem={p.origem} />
                        </Dado>
                        <Dado label="Aberto em" mono>
                           {formatDateTime(p.abertoEm)}
                        </Dado>
                        <Dado label="Responsável">{p.responsavel.nome}</Dado>
                        <Dado label="Setor">{p.responsavel.setor}</Dado>
                        <Dado label="Prazo final" mono>
                           {formatDate(p.prazoFinal)}
                        </Dado>
                        <Dado label="Coordenação">{p.coordenador.nome}</Dado>
                        <Dado label="E-mail da coordenação" mono>
                           {p.coordenador.email}
                        </Dado>
                        <Dado label="Efetivação em">{TIPO_META[p.tipo].sistemaEfetivacao}</Dado>
                     </dl>

                     <div className="grid gap-3 sm:grid-cols-2">
                        <div className="flex items-center gap-3 rounded-lg border border-border px-3.5 py-3">
                           <Mail className="size-4 text-muted-foreground" />
                           <div className="min-w-0">
                              <p className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground">E-mail do aluno</p>
                              <p className="truncate font-mono text-[13px]">{p.aluno.email}</p>
                           </div>
                        </div>
                        <div className="flex items-center gap-3 rounded-lg border border-border px-3.5 py-3">
                           <Phone className="size-4 text-muted-foreground" />
                           <div className="min-w-0">
                              <p className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground">Celular</p>
                              <p className="truncate font-mono text-[13px] tabular">{p.aluno.celular}</p>
                           </div>
                        </div>
                     </div>

                     <p className="text-xs leading-relaxed text-muted-foreground">
                        O responsável é fixo durante todo o processo (vinculado à comissão de quem iniciou a matrícula) e é quem recebe os
                        avisos de aprovação.
                     </p>
                  </TabsContent>

                  <TabsContent value="declaracao" className="space-y-4">
                     <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="text-xs text-muted-foreground">
                           {p.declaracao.conferidaEm ? (
                              <span className="inline-flex items-center gap-1.5 text-success">
                                 <FolderCheck className="size-3.5" /> Conferida por {p.declaracao.conferidaPor} em{" "}
                                 {formatDateTime(p.declaracao.conferidaEm)}
                              </span>
                           ) : p.declaracao.assinadaEm ? (
                              "Assinada · aguardando conferência da Secretaria Acadêmica"
                           ) : (
                              "Ainda não assinada"
                           )}
                        </div>
                        {canConferir && p.declaracao.assinadaEm && !p.declaracao.conferidaEm ? (
                           <Button
                              size="sm"
                              variant="outline"
                              disabled={action.isPending}
                              onClick={() => action.mutate({ id: p.id, action: { type: "conferir" } })}
                           >
                              {action.isPending ? <Loader2 className="size-4 animate-spin" /> : <FolderCheck className="size-4" />}
                              Conferir e arquivar
                           </Button>
                        ) : null}
                     </div>
                     <div className="rounded-xl bg-muted/60 p-4 sm:p-6">
                        <DeclaracaoDocumento processo={p} />
                     </div>
                  </TabsContent>

                  <TabsContent value="historico">
                     <Historico eventos={p.eventos} />
                  </TabsContent>

                  <TabsContent value="comunicacoes" className="space-y-3">
                     <p className="text-xs text-muted-foreground">
                        Tudo o que o sistema enviou neste processo. Clique para ver exatamente o que chegou.
                     </p>
                     <EnviosList processo={p} />
                  </TabsContent>

                  <TabsContent value="disciplinas" className="space-y-3">
                     {p.status === "AGUARDANDO_ASSINATURA" ||
                     p.status === "AGUARDANDO_COORDENACAO" ||
                     p.status === "AGUARDANDO_EFETIVACAO" ? (
                        <Callout tone="info" variant="inline">
                           Estas disciplinas entram na fila da Integração AVA depois da efetivação da matrícula.
                        </Callout>
                     ) : null}
                     <DisciplinasChecklist processo={p} />
                  </TabsContent>
               </motion.div>
            </Tabs>
         </div>

         <DecisaoDialog processo={decidir ? p : null} decisao={decidir ?? "APROVADO"} onOpenChange={open => !open && setDecidir(null)} />

         <Dialog open={emailCoord} onOpenChange={setEmailCoord}>
            <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-[860px]">
               <DialogHeader>
                  <DialogTitle>E-mail enviado à coordenação</DialogTitle>
                  <DialogDescription>Os botões Aprovar e Negar registram a decisão direto neste processo.</DialogDescription>
               </DialogHeader>
               <ComunicacaoPreview
                  id="COORD_SOLICITACAO"
                  canal="EMAIL"
                  vars={{ ...processoVars(p), DATA_ENVIO: formatDateTime(p.coordenacao.notificadoEm ?? p.atualizadoEm) }}
                  onDecision={
                     p.status === "AGUARDANDO_COORDENACAO"
                        ? (decisao: "APROVADO" | "NEGADO", motivo?: string) =>
                             action.mutate({ id: p.id, action: { type: "decidir", decisao, canal: "EMAIL", motivo } })
                        : undefined
                  }
               />
            </DialogContent>
         </Dialog>

         <CancelarDialog open={cancelar} onOpenChange={setCancelar} processo={p} />
      </div>
   );
}

function CancelarDialog({ open, onOpenChange, processo }: { open: boolean; onOpenChange: (o: boolean) => void; processo: Processo }) {
   const [motivo, setMotivo] = useState("");
   const action = useProcessoAction();
   const valido = motivo.trim().length >= 10;
   return (
      <Dialog open={open} onOpenChange={onOpenChange}>
         <DialogContent className="sm:max-w-[460px]">
            <DialogHeader>
               <DialogTitle>Cancelar processo {processo.id}?</DialogTitle>
               <DialogDescription>
                  O processo sai das filas e não pode ser reaberto. Para seguir depois, abra um novo processo.
               </DialogDescription>
            </DialogHeader>
            <div className="grid gap-2">
               <FieldLabel htmlFor="motivo-cancelamento" required>
                  Motivo
               </FieldLabel>
               <Textarea
                  id="motivo-cancelamento"
                  rows={3}
                  value={motivo}
                  onChange={e => setMotivo(e.target.value)}
                  placeholder="Ex.: aluno desistiu pelo atendimento (ticket 6213682)."
               />
            </div>
            <DialogFooter>
               <Button variant="outline" onClick={() => onOpenChange(false)}>
                  Voltar
               </Button>
               <Button
                  variant="destructive"
                  disabled={!valido || action.isPending}
                  onClick={() =>
                     action.mutate(
                        { id: processo.id, action: { type: "cancelar", motivo: motivo.trim() } },
                        { onSuccess: () => onOpenChange(false) },
                     )
                  }
               >
                  {action.isPending ? <Loader2 className="size-4 animate-spin" /> : <XCircle className="size-4" />}
                  Cancelar processo
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
