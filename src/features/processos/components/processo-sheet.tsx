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
import { codigoEntrada, MODALIDADE_LABEL } from "@/features/prazos";
import { useProcessoAction } from "@/features/processos/api/processo.mutations";
import { useProcesso } from "@/features/processos/api/processo.queries";
import { nomeExibicao, textoAcademico } from "@/features/processos/components/apresentacao-processo";
import { DeclaracaoDocumento } from "@/features/processos/components/declaracao-documento";
import { DisciplinasChecklist } from "@/features/processos/components/disciplinas-checklist";
import { EnvioPreviewDialog, type EnvioSelecionado } from "@/features/processos/components/envios-list";
import { Historico } from "@/features/processos/components/historico";
import { ProcessoStepper } from "@/features/processos/components/processo-stepper";
import { ProximaAcao } from "@/features/processos/components/proxima-acao";
import { StatusBadge, TempoNaEtapa } from "@/features/processos/components/status-badge";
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
            className="w-full gap-0 overflow-hidden p-0 sm:max-w-[860px]"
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
                     <SheetDescription>Protocolo nº: {id}</SheetDescription>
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

/** Fato do cabeçalho: rótulo legível em cima, valor em destaque embaixo. */
function Fato({ label, children, acao }: { label: string; children: ReactNode; acao?: ReactNode }) {
   return (
      <div className="min-w-0">
         <dt className="text-sm text-muted-foreground">{label}</dt>
         <dd className="mt-0.5 flex min-h-7 min-w-0 items-center gap-1 text-[15px] leading-snug font-semibold text-foreground">
            <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
            {acao}
         </dd>
      </div>
   );
}

function Info({ label, children }: { label: string; children: ReactNode }) {
   return (
      <div className="min-w-0">
         <dt className="text-sm text-muted-foreground">{label}</dt>
         <dd className="mt-0.5 text-sm font-medium text-foreground [overflow-wrap:anywhere]">{children}</dd>
      </div>
   );
}

function Contato({
   papel,
   nome,
   detalhe,
   email,
   celular,
   copiar,
}: {
   papel: string;
   nome: string;
   detalhe?: string;
   email: string;
   celular?: string;
   copiar: ReactNode;
}) {
   return (
      <li className="flex min-w-0 flex-col gap-1 rounded-xl border border-border bg-card p-4">
         <p className="text-sm text-muted-foreground">{papel}</p>
         <p className="text-[15px] leading-snug font-semibold text-foreground [overflow-wrap:anywhere]">{nome}</p>
         {detalhe ? <p className="text-sm text-muted-foreground">{detalhe}</p> : null}
         <div className="mt-1 flex min-w-0 items-center gap-1">
            <a
               className="min-w-0 text-sm text-primary underline-offset-2 [overflow-wrap:anywhere] hover:underline"
               href={`mailto:${email}`}
            >
               {email}
            </a>
            {copiar}
         </div>
         {celular ? (
            <a
               className="inline-flex min-h-7 w-fit items-center gap-1.5 text-sm text-primary underline-offset-2 hover:underline"
               href={`tel:${celular.replace(/[^+\d]/g, "")}`}
            >
               <Phone aria-hidden className="size-3.5" /> {celular}
            </a>
         ) : null}
      </li>
   );
}

function ProcessoDetalhe({ processo: p }: { processo: Processo }) {
   const [tab, setTab] = useState("resumo");
   const [envio, setEnvio] = useState<EnvioSelecionado | null>(null);
   const [cancelar, setCancelar] = useState(false);
   const [clipboard, setClipboard] = useState("");
   const disciplinasTab = useRef<HTMLButtonElement>(null);
   const declaracaoStatus = useRef<HTMLParagraphElement>(null);
   const corpo = useRef<HTMLDivElement>(null);
   const abas = useRef<HTMLDivElement>(null);
   const titulo = useRef<HTMLHeadingElement>(null);
   const menu = useRef<HTMLButtonElement>(null);
   const arquivando = useRef(false);
   const canConferir = useCan("documento.conferir");
   const canCancelar = useCan("processo.cancelar");
   const action = useProcessoAction();
   const ativo = STATUS_ATIVOS.includes(p.status);

   const trocarTab = (valor: string) => {
      setTab(valor);
      // Mantém as abas à vista: se a leitura já passou delas, volta até o topo das abas.
      const topoAbas = abas.current?.offsetTop ?? 0;
      if (corpo.current && corpo.current.scrollTop > topoAbas) corpo.current.scrollTo({ top: topoAbas });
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
         className="-my-1 size-7 shrink-0 text-muted-foreground hover:text-foreground"
         onClick={() => void copy(texto, label)}
         aria-label={`Copiar ${label}`}
      >
         <Copy data-icon="inline-start" />
      </Button>
   );

   return (
      <div className="flex min-h-0 flex-1 flex-col">
         <div ref={corpo} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <SheetHeader className="gap-0 px-5 pt-6 pb-5 sm:px-8">
               <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pr-10">
                  <StatusBadge status={p.status} className="rounded-full bg-surface px-3 py-1 ring-1 ring-border" />
                  <TempoNaEtapa processo={p} />
                  {ativo && canCancelar ? (
                     <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                           <Button
                              ref={menu}
                              variant="ghost"
                              size="icon"
                              className="-my-1 ml-auto size-9 shrink-0"
                              aria-label="Mais ações do processo"
                           >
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
               <SheetTitle
                  ref={titulo}
                  data-passaporte-titulo
                  tabIndex={-1}
                  className="mt-4 pr-6 text-2xl leading-tight font-bold tracking-tight sm:text-[28px]"
               >
                  {nomeExibicao(p.aluno.nome)}
               </SheetTitle>
               <SheetDescription className="mt-1 text-base leading-snug text-foreground/80">{textoAcademico(p.curso)}</SheetDescription>

               <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 rounded-xl border border-border bg-surface px-4 py-3.5 md:grid-cols-4">
                  <Fato label="RA" acao={botaoCopiar("RA", p.aluno.ra)}>
                     <span className="tabular">{p.aluno.ra}</span>
                  </Fato>
                  <Fato label="Tipo">{TIPO_META[p.tipo].label}</Fato>
                  <Fato label="Série e modalidade">
                     {textoAcademico(p.serie)} · {MODALIDADE_LABEL[p.modalidade]}
                  </Fato>
                  <Fato label="Entrada">
                     <span className="tabular">{codigoEntrada(p.entradaCodigo, p.modalidade)}</span>
                  </Fato>
               </dl>
            </SheetHeader>

            <div className="px-5 sm:px-8">
               <ProximaAcao
                  processo={p}
                  onAbrirEmailCoordenacao={() =>
                     setEnvio(p.envios.find(e => e.templateId === "COORD_SOLICITACAO" && e.canal === "EMAIL") ?? "COORD_SOLICITACAO")
                  }
                  onIrParaDisciplinas={() => {
                     trocarTab("disciplinas");
                     disciplinasTab.current?.focus();
                  }}
               />
            </div>

            <Tabs value={tab} onValueChange={trocarTab} className="mt-6 gap-0">
               <div ref={abas} className="sticky top-0 z-10 border-b border-border bg-background/95 px-4 py-2.5 backdrop-blur-sm sm:px-8">
                  <TabsList
                     aria-label="Seções do processo"
                     className="scrollbar-none h-auto w-full min-w-0 justify-start overflow-x-auto bg-surface sm:w-fit"
                  >
                     <TabsTrigger value="resumo" className="min-h-9 shrink-0 flex-none px-2 text-sm min-[400px]:px-3 sm:px-3.5">
                        Resumo
                     </TabsTrigger>
                     <TabsTrigger value="declaracao" className="min-h-9 shrink-0 flex-none px-2 text-sm min-[400px]:px-3 sm:px-3.5">
                        Declaração
                     </TabsTrigger>
                     <TabsTrigger
                        ref={disciplinasTab}
                        value="disciplinas"
                        className="min-h-9 shrink-0 flex-none px-2 text-sm min-[400px]:px-3 sm:px-3.5"
                     >
                        Disciplinas
                     </TabsTrigger>
                     <TabsTrigger value="historico" className="min-h-9 shrink-0 flex-none px-2 text-sm min-[400px]:px-3 sm:px-3.5">
                        Histórico
                     </TabsTrigger>
                  </TabsList>
               </div>

               <div className="px-5 pt-5 pb-8 sm:px-8">
                  <TabsContent value="resumo" className="flex-col gap-7 data-[state=active]:flex">
                     <section aria-labelledby="resumo-andamento">
                        <h3 id="resumo-andamento" className="mb-3 text-base font-bold">
                           Andamento
                        </h3>
                        <ProcessoStepper processo={p} />
                     </section>

                     <section aria-labelledby="resumo-matricula">
                        <h3 id="resumo-matricula" className="mb-3 text-base font-bold">
                           Matrícula
                        </h3>
                        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
                           <Info label="Unidade">{textoAcademico(p.unidade)}</Info>
                           <Info label="Origem">{ORIGEM_LABEL[p.origem]}</Info>
                           <div className="min-w-0">
                              <dt className="text-sm text-muted-foreground">Protocolo nº</dt>
                              <dd className="mt-0.5 flex min-w-0 items-center gap-1 text-sm font-medium text-foreground tabular">
                                 {p.id}
                                 {botaoCopiar("protocolo", p.id)}
                              </dd>
                           </div>
                           <Info label="Aberto em">
                              <time dateTime={p.abertoEm}>{formatDate(p.abertoEm)}</time>
                           </Info>
                           <Info label="Prazo final">
                              <time dateTime={p.prazoFinal}>{formatDate(p.prazoFinal)}</time>
                           </Info>
                        </dl>
                     </section>

                     <section aria-labelledby="resumo-pessoas">
                        <h3 id="resumo-pessoas" className="mb-3 text-base font-bold">
                           Pessoas
                        </h3>
                        <ul className="grid gap-3 md:grid-cols-3">
                           <Contato
                              papel="Aluno"
                              nome={nomeExibicao(p.aluno.nome)}
                              email={p.aluno.email}
                              celular={p.aluno.celular}
                              copiar={botaoCopiar("e-mail do aluno", p.aluno.email)}
                           />
                           <Contato
                              papel="Coordenação"
                              nome={p.coordenador.nome}
                              email={p.coordenador.email}
                              copiar={botaoCopiar("e-mail da coordenação", p.coordenador.email)}
                           />
                           <Contato
                              papel="Responsável"
                              nome={p.responsavel.nome}
                              detalhe={p.responsavel.setor}
                              email={p.responsavel.email}
                              copiar={botaoCopiar("e-mail do responsável", p.responsavel.email)}
                           />
                        </ul>
                     </section>
                  </TabsContent>

                  <TabsContent value="declaracao" className="flex-col gap-3 data-[state=active]:flex">
                     <div className="flex flex-wrap items-center justify-between gap-2">
                        <p ref={declaracaoStatus} tabIndex={-1} role="status" className="text-sm font-medium text-foreground">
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
                        <p className="text-sm text-foreground">As disciplinas entram na fila da Integração AVA depois da efetivação.</p>
                     ) : null}
                     <DisciplinasChecklist processo={p} />
                  </TabsContent>

                  <TabsContent value="historico" className="flex-col gap-4 data-[state=active]:flex">
                     <p className="text-sm text-muted-foreground">Tudo o que aconteceu no processo, do mais recente ao mais antigo.</p>
                     <Historico processo={p} onVerEnvio={setEnvio} />
                  </TabsContent>
               </div>
            </Tabs>
         </div>

         <p role="status" className="sr-only">
            {clipboard}
         </p>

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
