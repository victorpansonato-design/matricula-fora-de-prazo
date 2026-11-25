import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { StatusBadge } from "@/features/processos/components/status-badge";
import { useProcessoSheet } from "@/features/processos/hooks/use-processo-sheet";
import { useProcessosVisiveis } from "@/features/processos/hooks/use-processos-visiveis";
import { matchBusca } from "@/features/processos/lib/processo.utils";
import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

/** Busca rápida por RA, nome ou protocolo (Ctrl K). */
export function BuscaProcesso() {
   const [open, setOpen] = useState(false);
   const [busca, setBusca] = useState("");
   const { data } = useProcessosVisiveis();
   const sheet = useProcessoSheet();

   useEffect(() => {
      const onKey = (e: KeyboardEvent) => {
         if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            setOpen(o => !o);
         }
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
   }, []);

   const resultados = useMemo(() => (data ?? []).filter(p => matchBusca(p, busca)).slice(0, 12), [data, busca]);

   return (
      <>
         <button
            type="button"
            onClick={() => setOpen(true)}
            className="group hidden h-9 w-full max-w-sm cursor-pointer items-center gap-2 rounded-full border border-border bg-surface px-3.5 text-sm text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground md:flex"
         >
            <Search className="size-4" />
            <span className="flex-1 text-left">Buscar por RA, nome ou protocolo…</span>
            <kbd className="rounded border border-border bg-card px-1.5 font-mono text-[10px]">Ctrl K</kbd>
         </button>
         <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Buscar processo"
            className="grid size-9 cursor-pointer place-items-center rounded-full text-muted-foreground hover:bg-muted md:hidden"
         >
            <Search className="size-4" />
         </button>

         <CommandDialog open={open} onOpenChange={setOpen} title="Buscar processo" description="RA, nome do aluno ou protocolo">
            <CommandInput placeholder="Digite o RA, nome ou protocolo…" value={busca} onValueChange={setBusca} />
            <CommandList className="max-h-[420px]">
               <CommandEmpty>Nenhum processo encontrado.</CommandEmpty>
               <CommandGroup heading={busca ? "Resultados" : "Atualizados recentemente"}>
                  {resultados.map(p => (
                     <CommandItem
                        key={p.id}
                        value={`${p.aluno.ra} ${p.aluno.nome} ${p.id}`}
                        onSelect={() => {
                           setOpen(false);
                           setBusca("");
                           sheet.open(p.id);
                        }}
                        className="flex items-center gap-3 py-2.5"
                     >
                        <span className="w-16 font-mono text-xs text-primary tabular">{p.aluno.ra}</span>
                        <span className="min-w-0 flex-1">
                           <span className="block truncate text-sm font-medium">{p.aluno.nome}</span>
                           <span className="block truncate text-[11px] text-muted-foreground">
                              {p.id} · {p.curso}
                           </span>
                        </span>
                        <StatusBadge status={p.status} size="sm" />
                     </CommandItem>
                  ))}
               </CommandGroup>
            </CommandList>
         </CommandDialog>
      </>
   );
}
