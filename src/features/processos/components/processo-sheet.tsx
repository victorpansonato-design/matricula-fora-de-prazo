import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DelayedLoading } from "@/components/ui/async-state";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { MODALIDADE_LABEL } from "@/features/prazos";
import { useProcessoAction } from "@/features/processos/api/processo.mutations";
import { useProcesso } from "@/features/processos/api/processo.queries";
import { nomeExibicao, textoAcademico } from "@/features/processos/components/apresentacao-processo";
import { DecisaoDialog } from "@/features/processos/components/decisao-dialog";
import { DeclaracaoDocumento } from "@/features/processos/components/declaracao-documento";
import { DisciplinasChecklist } from "@/features/processos/components/disciplinas-checklist";
import { EnvioPreviewDialog, type EnvioSelecionado } from "@/features/processos/components/envios-list";
import { Historico } from "@/features/processos/components/historico";
import { ProcessoStepper } from "@/features/processos/components/processo-stepper";
import { ProximaAcao } from "@/features/processos/components/proxima-acao";
import { StatusBadge } from "@/features/processos/components/status-badge";
import { useProcessoSheet } from "@/features/processos/hooks/use-processo-sheet";
import { visivelPara } from "@/features/processos/hooks/use-processos-visiveis";
import { ORIGEM_LABEL, STATUS_ATIVOS, TIPO_META } from "@/features/processos/lib/catalogo";
import type { Processo } from "@/features/processos/types/processo.schema";
import { formatDate, formatDateTime } from "@/lib/format";
import { useCan, usePersona } from "@/stores/perfil.store";
import { AlertTriangle, Copy, FileX2, FolderCheck, MoreHorizontal, Phone, XCircle } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";

export function ProcessoSheet() {
   const { id, close } = useProcessoSheet();
   const { data: processo, isLoading, isFetching, refetch } = useProcesso(id);
   const persona = usePersona();
   const acionador = useRef<HTMLElement | null>(null);
   const tituloProvisorio = useRef<HTMLHeadingElement>(null);
   const carregando = isLoading || (isFetching && processo?.id !== id);

   return (
      <Sheet open={!!id} onOpenChange={open => !open && close()}>
         <SheetContent
            side="right"
            className="w-full gap-0 overflow-hidden p-0 sm:max-w-[760px]"
            onOpenAutoFocus={event => {
               acionador.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
               event.preventDefault();
               (document.querySelector<HTMLElement>("[data-passaporte-titulo]") ?? tituloProvisorio.current)?.focus();
            }}
            onCloseAutoFocus={event => {
               event.preventDefault();
               const origem = acionador.current;
               if (origem?.isConnected && origem !== document.body && origem.getClientRects().length) origem.focus();
               else (document.getElementById("busca-processos") ?? document.querySelector("main[tabindex]"))?.focus();
            }}
         >
            {processo?.id === id && visivelPara(persona, processo) ? (
               <ProcessoDetalhe key={processo.id} processo={processo} />
            ) : (
               <>
                  <SheetHeader className="gap-1.5 pr-12">
                     <SheetTitle ref={tituloProvisorio} tabIndex={-1}>
                        Detalhes do processo
                     </SheetTitle>
                     <SheetDescription>Protocolo {id}</SheetDescription>
                  </SheetHeader>
                  {carregando ? (
                     <div className="flex flex-col gap-4 p-6" role="status">
                        <span className="sr-only">Carregando processo</span>
                        <DelayedLoading>
                           <Skeleton className="h-6 w-40" />
                           <Skeleton className="h-20 w-full" />
                           <Skeleton className="h-32 w-full" />
                        </DelayedLoading>
                     </div>
                  ) : (
                     <div className="p-6">
                        <EmptyState
                           tone="error"
                           icon={FileX2}
                           title="Não foi possível abrir o processo"
                           hint="Confira o protocolo e tente novamente."
                           actions={
                              <Button variant="outline" onClick={() => void refetch()} disabled={isFetching}>
                                 Tentar novamente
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

function Dado({ label, children }: { label: string; children: ReactNode }) {
   return (
      <div className="grid min-w-0 items-baseline gap-y-0.5 py-2 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-x-5">
         <dt className="text-sm text-muted-foreground">{label}</dt>
         <dd className="min-w-0 text-sm [overflow-wrap:anywhere]">{children}</dd>
      </div>
   );
}

function ProcessoDetalhe({ processo: p }: { processo: Processo }) {
   const [tab, setTab] = useState("atividade");
   const [decidir, setDecidir] = useState<"APROVADO" | "NEGADO" | null>(null);
   const [envio, setEnvio] = useState<EnvioSelecionado | null>(null);
   const [cancelar, setCancelar] = useState(false);
   const [clipboard, setClipboard] = useState("");
   const disciplinasTab = useRef<HTMLButtonElement>(null);
   const declaracaoStatus = useRef<HTMLParagraphElement>(null);
   const corpo = useRef<HTMLDivElement>(null);
   const titulo = useRef<HTMLHeadingElement>(null);
   const menu = useRef<HTMLButtonElement>(null);
   const arquivando = useRef(false);
   const canConferir = useCan("documento.conferir");
   const canCancelar = useCan("processo.cancelar");
   const action = useProcessoAction();
   const ativo = STATUS_ATIVOS.includes(p.status);

   const trocarTab = (valor: string) => {
      setTab(valor);
      corpo.current?.scrollTo({ top: 0 });
   };

   const copy = async (value: string, label: string) => {
      try {
         setClipboard("");
         await navigator.clipboard.writeText(value);
         setClipboard(`${label} copiado.`);
      } catch {
         setClipboard(`Não foi possível copiar: ${label}.`);
      }
   };

   const botaoCopiar = (label: string, texto: string) => (
      <Button
         variant="ghost"
         size="icon"
         className="size-7 shrink-0 text-muted-foreground"
         onClick={() => void copy(texto, label)}
         aria-label={`Copiar ${label}`}
      >
         <Copy data-icon="inline-start" />
      </Button>
   );

   const proximaAcao = (
      <ProximaAcao
         processo={p}
         onDecidir={setDecidir}
         onAbrirEmailCoordenacao={() =>
            setEnvio(p.envios.find(e => e.templateId === "COORD_SOLICITACAO" && e.canal === "EMAIL") ?? "COORD_SOLICITACAO")
         }
         onIrParaDisciplinas={() => {
            trocarTab("disciplinas");
            disciplinasTab.current?.focus();
         }}
      />
   );

   return (
      <div className="flex min-h-0 flex-1 flex-col">
         <SheetHeader className="relative shrink-0 gap-2 px-4 pt-5 pr-12 pb-3 sm:px-6 sm:pr-12">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
               <span className="font-mono text-xs text-muted-foreground">{p.id}</span>
               <StatusBadge status={p.status} size="sm" />
            </div>
            <SheetTitle ref={titulo} data-passaporte-titulo tabIndex={-1} className="text-xl leading-tight font-semibold sm:text-2xl">
               {nomeExibicao(p.aluno.nome)}
            </SheetTitle>
            <SheetDescription className="text-sm leading-snug">{textoAcademico(p.curso)}</SheetDescription>
            <div className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
               <span className="font-mono">RA {p.aluno.ra}</span>
               {botaoCopiar("RA", p.aluno.ra)}
               <span>{TIPO_META[p.tipo].label}</span>
            </div>
         </SheetHeader>

         <Tabs value={tab} onValueChange={trocarTab} className="min-h-0 flex-1 gap-0">
            <div className="flex shrink-0 items-center gap-2 px-4 sm:px-6">
               <TabsList
                  aria-label="Passaporte do processo"
                  className="grid h-auto min-w-0 flex-1 grid-cols-4 bg-surface sm:flex sm:flex-none"
               >
                  <TabsTrigger value="atividade" className="min-w-0 min-h-9 px-1.5 text-xs sm:px-3 sm:text-sm">
                     Atividade
                  </TabsTrigger>
                  <TabsTrigger value="dados" className="min-w-0 min-h-9 px-1.5 text-xs sm:px-3 sm:text-sm">
                     Dados
                  </TabsTrigger>
                  <TabsTrigger value="declaracao" className="min-w-0 min-h-9 px-1.5 text-xs sm:px-3 sm:text-sm">
                     Declaração
                  </TabsTrigger>
                  <TabsTrigger ref={disciplinasTab} value="disciplinas" className="min-w-0 min-h-9 px-1.5 text-xs sm:px-3 sm:text-sm">
                     Disciplinas
                  </TabsTrigger>
               </TabsList>
               {ativo && canCancelar ? (
                  <DropdownMenu>
                     <DropdownMenuTrigger asChild>
                        <Button ref={menu} variant="ghost" size="icon" className="size-9 shrink-0" aria-label="Mais ações do processo">
                           <MoreHorizontal data-icon="inline-start" />
                        </Button>
                     </DropdownMenuTrigger>
                     <DropdownMenuContent align="end">
                        <DropdownMenuGroup>
                           <DropdownMenuItem onSelect={() => setCancelar(true)}>
                              <XCircle className="size-4" /> Cancelar processo
                           </DropdownMenuItem>
                        </DropdownMenuGroup>
                     </DropdownMenuContent>
                  </DropdownMenu>
               ) : null}
            </div>
            <div ref={corpo} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
               <TabsContent value="atividade" className="flex-col gap-5 data-[state=active]:flex">
                  {!ativo ? proximaAcao : null}
                  <ProcessoStepper processo={p} />
                  <section aria-labelledby="passaporte-atividade">
                     <h3 id="passaporte-atividade" className="mb-3 text-sm font-semibold">
                        Movimentações do processo
                     </h3>
                     <Historico processo={p} onVerEnvio={setEnvio} />
                  </section>
               </TabsContent>

               <TabsContent value="dados" className="flex-col gap-6 data-[state=active]:flex">
                  <section aria-labelledby="dados-processo">
                     <h3 id="dados-processo" className="text-base font-semibold">
                        Dados de referência
                     </h3>
                     <dl className="mt-1 divide-y divide-border">
                        <Dado label="Curso">{textoAcademico(p.curso)}</Dado>
                        <Dado label="Série e modalidade">
                           {textoAcademico(p.serie)} · {MODALIDADE_LABEL[p.modalidade]}
                        </Dado>
                        <Dado label="Unidade">{textoAcademico(p.unidade)}</Dado>
                        <Dado label="Entrada">{p.entradaCodigo}</Dado>
                        <Dado label="Tipo">{TIPO_META[p.tipo].label}</Dado>
                        <Dado label="Origem">{ORIGEM_LABEL[p.origem]}</Dado>
                        <Dado label="Abertura">
                           <time dateTime={p.abertoEm}>{formatDateTime(p.abertoEm)}</time>
                        </Dado>
                        <Dado label="Prazo final">
                           <time dateTime={p.prazoFinal}>{formatDate(p.prazoFinal)}</time>
                        </Dado>
                        <Dado label="Sistema de efetivação">{TIPO_META[p.tipo].sistemaEfetivacao}</Dado>
                     </dl>
                  </section>
                  <section aria-labelledby="dados-contatos">
                     <h3 id="dados-contatos" className="text-base font-semibold">
                        Contatos
                     </h3>
                     <dl className="mt-1 divide-y divide-border">
                        <Dado label="Responsável">
                           {p.responsavel.nome} · {p.responsavel.setor}
                           <div className="flex flex-wrap items-center gap-x-1">
                              <a className="text-primary underline [overflow-wrap:anywhere]" href={`mailto:${p.responsavel.email}`}>
                                 {p.responsavel.email}
                              </a>
                              {botaoCopiar("e-mail do responsável", p.responsavel.email)}
                           </div>
                        </Dado>
                        <Dado label="Coordenação">
                           {p.coordenador.nome}
                           <div className="flex flex-wrap items-center gap-x-1">
                              <a className="text-primary underline [overflow-wrap:anywhere]" href={`mailto:${p.coordenador.email}`}>
                                 {p.coordenador.email}
                              </a>
                              {botaoCopiar("e-mail da coordenação", p.coordenador.email)}
                           </div>
                        </Dado>
                        <Dado label="E-mail do aluno">
                           <div className="flex flex-wrap items-center gap-x-1">
                              <a className="text-primary underline [overflow-wrap:anywhere]" href={`mailto:${p.aluno.email}`}>
                                 {p.aluno.email}
                              </a>
                              {botaoCopiar("e-mail do aluno", p.aluno.email)}
                           </div>
                        </Dado>
                        <Dado label="Celular do aluno">
                           <a
                              className="inline-flex min-h-7 items-center gap-1.5 text-primary underline"
                              href={`tel:${p.aluno.celular.replace(/[^+\d]/g, "")}`}
                           >
                              <Phone aria-hidden className="size-3.5" /> {p.aluno.celular}
                           </a>
                        </Dado>
                     </dl>
                     <p className="mt-2 text-xs text-muted-foreground">
                        O responsável acompanha o processo até o fim e recebe o aviso da decisão.
                     </p>
                  </section>
               </TabsContent>

               <TabsContent value="declaracao" className="flex-col gap-3 data-[state=active]:flex">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                     <p ref={declaracaoStatus} tabIndex={-1} role="status" className="text-sm text-muted-foreground">
                        {p.declaracao.conferidaEm
                           ? `Conferida por ${p.declaracao.conferidaPor} em ${formatDateTime(p.declaracao.conferidaEm)}.`
                           : p.declaracao.assinadaEm
                             ? "Assinada · aguardando conferência da Secretaria Acadêmica."
                             : "Aguardando assinatura."}
                     </p>
                     {canConferir && p.declaracao.assinadaEm && !p.declaracao.conferidaEm ? (
                        <Button
                           size="sm"
                           variant="outline"
                           className="h-11 sm:h-9"
                           disabled={action.isPending}
                           onClick={() => {
                              if (arquivando.current) return;
                              arquivando.current = true;
                              action.mutate(
                                 { id: p.id, action: { type: "conferir" } },
                                 {
                                    onSettled: () => {
                                       arquivando.current = false;
                                    },
                                    onSuccess: () => declaracaoStatus.current?.focus(),
                                 },
                              );
                           }}
                        >
                           <FolderCheck data-icon="inline-start" /> {action.isPending ? "Arquivando…" : "Conferir e arquivar"}
                        </Button>
                     ) : null}
                  </div>
                  {action.isError ? (
                     <p className="text-sm text-destructive" role="alert">
                        Não foi possível arquivar. Tente novamente.
                     </p>
                  ) : null}
                  <DeclaracaoDocumento processo={p} />
               </TabsContent>

               <TabsContent value="disciplinas" className="flex-col gap-4 data-[state=active]:flex">
                  {ativo && p.status !== "AGUARDANDO_AVA" ? (
                     <p className="text-sm text-muted-foreground">As disciplinas entram na fila da Integração AVA depois da efetivação.</p>
                  ) : null}
                  <DisciplinasChecklist processo={p} />
               </TabsContent>
            </div>
         </Tabs>

         {ativo ? (
            <footer className="max-h-[46dvh] shrink-0 overflow-y-auto bg-background p-3 sm:px-6 sm:pb-4">{proximaAcao}</footer>
         ) : null}
         <p role="status" className="sr-only">
            {clipboard}
         </p>

         <DecisaoDialog
            processo={decidir ? p : null}
            decisao={decidir ?? "APROVADO"}
            onOpenChange={open => !open && setDecidir(null)}
            focusFallback={() => titulo.current?.focus()}
         />
         <EnvioPreviewDialog processo={p} envio={envio} onClose={() => setEnvio(null)} />
         <CancelarDialog
            key={cancelar ? p.id : "fechado"}
            open={cancelar}
            onOpenChange={setCancelar}
            processo={p}
            onRestoreFocus={() => (menu.current ?? titulo.current)?.focus()}
         />
      </div>
   );
}

function CancelarDialog({
   open,
   onOpenChange,
   processo,
   onRestoreFocus,
}: {
   open: boolean;
   onOpenChange: (o: boolean) => void;
   processo: Processo;
   onRestoreFocus: () => void;
}) {
   const [motivo, setMotivo] = useState("");
   const motivoId = useId();
   const voltarRef = useRef<HTMLButtonElement>(null);
   const gravando = useRef(false);
   const action = useProcessoAction();
   const valido = motivo.trim().length >= 10;

   return (
      <Dialog
         open={open}
         onOpenChange={value => {
            if (!action.isPending) onOpenChange(value);
         }}
      >
         <DialogContent
            className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-[460px]"
            onOpenAutoFocus={event => {
               event.preventDefault();
               voltarRef.current?.focus();
            }}
            onCloseAutoFocus={event => {
               event.preventDefault();
               onRestoreFocus();
            }}
         >
            <DialogHeader>
               <DialogTitle>Cancelar processo {processo.id}?</DialogTitle>
               <DialogDescription>O processo sai das filas. Para seguir depois, abra um novo processo.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-2">
               <Label htmlFor={motivoId}>Motivo do cancelamento</Label>
               <Textarea
                  id={motivoId}
                  rows={3}
                  value={motivo}
                  required
                  disabled={action.isPending}
                  aria-describedby={`${motivoId}-instrucao`}
                  onChange={e => setMotivo(e.target.value)}
               />
               <p id={`${motivoId}-instrucao`} className="text-sm text-muted-foreground">
                  Informe pelo menos 10 caracteres.
               </p>
               {action.isError ? (
                  <p role="alert" className="flex gap-2 text-sm text-destructive">
                     <AlertTriangle aria-hidden className="size-4" /> Não foi possível cancelar. Tente novamente.
                  </p>
               ) : null}
            </div>
            <DialogFooter>
               <Button ref={voltarRef} variant="outline" onClick={() => onOpenChange(false)} disabled={action.isPending}>
                  Voltar
               </Button>
               <Button
                  variant="destructive"
                  disabled={!valido || action.isPending}
                  onClick={() => {
                     if (gravando.current) return;
                     gravando.current = true;
                     action.mutate(
                        { id: processo.id, action: { type: "cancelar", motivo: motivo.trim() } },
                        {
                           onSettled: () => {
                              gravando.current = false;
                           },
                           onSuccess: () => onOpenChange(false),
                        },
                     );
                  }}
               >
                  <XCircle data-icon="inline-start" /> {action.isPending ? "Cancelando…" : "Cancelar processo"}
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
