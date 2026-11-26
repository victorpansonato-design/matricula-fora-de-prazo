import { AsyncState } from "@/components/ui/async-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useProcessoAction } from "@/features/processos/api/processo.mutations";
import { SlaTag, StatusBadge } from "@/features/processos/components/status-badge";
import { useProcessoSheet } from "@/features/processos/hooks/use-processo-sheet";
import { useProcessosVisiveis } from "@/features/processos/hooks/use-processos-visiveis";
import type { Processo } from "@/features/processos/types/processo.schema";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { FileCheck2, FileClock, FolderCheck, Loader2, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";

type Aba = "conferir" | "assinatura" | "arquivadas";

const ABAS: { value: Aba; label: string; filtro: (p: Processo) => boolean }[] = [
   {
      value: "conferir",
      label: "Para conferir",
      filtro: p => !!p.declaracao.assinadaEm && !p.declaracao.conferidaEm && p.status !== "CANCELADO",
   },
   { value: "assinatura", label: "Aguardando assinatura", filtro: p => p.status === "AGUARDANDO_ASSINATURA" },
   { value: "arquivadas", label: "Arquivadas", filtro: p => !!p.declaracao.conferidaEm },
];

/** Controle documental da Secretaria Acadêmica sobre as declarações de ciência. */
export function DeclaracoesBoard() {
   const { data, isLoading, isError, refetch } = useProcessosVisiveis();
   const [aba, setAba] = useState<Aba>("conferir");
   const action = useProcessoAction();
   const sheet = useProcessoSheet();
   const atual = ABAS.find(a => a.value === aba)!;
   const lista = useMemo(
      () => (data ?? []).filter(atual.filtro).sort((a, b) => b.atualizadoEm.localeCompare(a.atualizadoEm)),
      [data, atual],
   );
   const emAndamento = action.isPending ? action.variables?.id : null;

   return (
      <div className="space-y-4">
         <div className="flex flex-wrap gap-2">
            {ABAS.map(a => {
               const count = (data ?? []).filter(a.filtro).length;
               const ativo = a.value === aba;
               return (
                  <button
                     key={a.value}
                     type="button"
                     onClick={() => setAba(a.value)}
                     className={cn(
                        "relative cursor-pointer rounded-full px-3.5 py-1.5 text-sm transition-colors",
                        ativo ? "text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground",
                     )}
                  >
                     {ativo ? (
                        <motion.span
                           layoutId="declaracoes-aba"
                           className="absolute inset-0 rounded-full bg-primary"
                           transition={{ type: "spring", stiffness: 500, damping: 38 }}
                        />
                     ) : null}
                     <span className="relative flex items-center gap-2">
                        {a.label}
                        <span className="font-mono text-[11px] opacity-80">{count}</span>
                     </span>
                  </button>
               );
            })}
         </div>

         <AsyncState
            isLoading={isLoading}
            isError={isError}
            onRetry={refetch}
            isEmpty={lista.length === 0}
            className="min-h-60"
            loading={<Skeleton className="h-72 w-full rounded-xl" />}
            empty={
               <EmptyState
                  icon={aba === "conferir" ? FileCheck2 : FileClock}
                  title={
                     aba === "conferir"
                        ? "Tudo conferido"
                        : aba === "assinatura"
                          ? "Nenhuma declaração pendente de assinatura"
                          : "Nenhuma declaração arquivada"
                  }
               />
            }
         >
            <div className="overflow-hidden rounded-xl border border-border">
               <Table>
                  <TableHeader className="bg-surface">
                     <TableRow className="hover:bg-transparent">
                        <TableHead className="pl-4">Aluno</TableHead>
                        <TableHead>Curso</TableHead>
                        <TableHead>{aba === "assinatura" ? "Enviada em" : "Assinatura"}</TableHead>
                        <TableHead className="hidden md:table-cell">Processo</TableHead>
                        <TableHead className="pr-4 text-right">Ação</TableHead>
                     </TableRow>
                  </TableHeader>
                  <TableBody>
                     <AnimatePresence initial={false}>
                        {lista.map(p => (
                           <motion.tr
                              key={p.id}
                              layout="position"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="border-b border-border transition-colors hover:bg-surface"
                           >
                              <TableCell className="py-3 pl-4">
                                 <button type="button" onClick={() => sheet.open(p.id)} className="cursor-pointer text-left">
                                    <span className="block font-medium hover:text-primary">{p.aluno.nome}</span>
                                    <span className="font-mono text-[11.5px] text-muted-foreground tabular">RA {p.aluno.ra}</span>
                                 </button>
                              </TableCell>
                              <TableCell className="max-w-[240px] truncate py-3 text-[13px]">{p.curso}</TableCell>
                              <TableCell className="py-3 text-xs">
                                 {aba === "assinatura" ? (
                                    <span className="flex flex-col gap-1">
                                       <span className="font-mono tabular">{formatDateTime(p.declaracao.enviadaEm)}</span>
                                       <SlaTag processo={p} />
                                    </span>
                                 ) : (
                                    <span className="flex flex-col gap-1">
                                       <span className="font-mono tabular">{formatDateTime(p.declaracao.assinadaEm)}</span>
                                       <Badge
                                          tone={p.declaracao.assinatura === "DIGITAL" ? "primary" : "neutral"}
                                          size="sm"
                                          className="w-fit"
                                       >
                                          {p.declaracao.assinatura === "DIGITAL" ? "Eletrônica" : "Presencial"}
                                       </Badge>
                                    </span>
                                 )}
                              </TableCell>
                              <TableCell className="hidden py-3 md:table-cell">
                                 <StatusBadge status={p.status} size="sm" />
                              </TableCell>
                              <TableCell className="py-3 pr-4 text-right">
                                 {aba === "conferir" ? (
                                    <Button
                                       size="sm"
                                       variant="outline"
                                       disabled={emAndamento === p.id}
                                       onClick={() => action.mutate({ id: p.id, action: { type: "conferir" } })}
                                    >
                                       {emAndamento === p.id ? (
                                          <Loader2 className="size-4 animate-spin" />
                                       ) : (
                                          <FolderCheck className="size-4" />
                                       )}
                                       Conferir e arquivar
                                    </Button>
                                 ) : aba === "assinatura" ? (
                                    <div className="flex justify-end gap-2">
                                       <Button
                                          size="sm"
                                          variant="ghost"
                                          disabled={emAndamento === p.id}
                                          onClick={() => action.mutate({ id: p.id, action: { type: "reenviar-declaracao" } })}
                                       >
                                          <RotateCcw className="size-4" /> Reenviar
                                       </Button>
                                       <Button
                                          size="sm"
                                          variant="outline"
                                          disabled={emAndamento === p.id}
                                          onClick={() => action.mutate({ id: p.id, action: { type: "assinar-presencial" } })}
                                       >
                                          {emAndamento === p.id ? <Loader2 className="size-4 animate-spin" /> : null}
                                          Assinou presencialmente
                                       </Button>
                                    </div>
                                 ) : (
                                    <span className="text-xs text-muted-foreground">
                                       {p.declaracao.conferidaPor} · {formatDateTime(p.declaracao.conferidaEm)}
                                    </span>
                                 )}
                              </TableCell>
                           </motion.tr>
                        ))}
                     </AnimatePresence>
                  </TableBody>
               </Table>
            </div>
         </AsyncState>
      </div>
   );
}
