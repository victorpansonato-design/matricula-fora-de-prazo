import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { StatusBadge } from "@/features/processos/components/status-badge";
import { useProcessoSheet } from "@/features/processos/hooks/use-processo-sheet";
import { useProcessosVisiveis } from "@/features/processos/hooks/use-processos-visiveis";
import { matchBusca } from "@/features/processos/lib/processo.utils";
import { navigationFor } from "@/config/navigation";
import { changeTheme } from "@/lib/theme-transition";
import { useNavigate } from "react-router-dom";
import { Search, SunMoon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

/** Busca rápida por RA, nome ou protocolo (Ctrl K). */
export function BuscaProcesso() {
   const [open, setOpen] = useState(false);
   const [busca, setBusca] = useState("");
   const { data, persona } = useProcessosVisiveis();
   const navegar = useNavigate();
   const destinos = navigationFor(persona.perfil).flatMap(grupo => grupo.items);
   function concluir(acao: () => void) {
      setOpen(false);
      setBusca("");
      acao();
   }
   const sheet = useProcessoSheet();

   useEffect(() => {
      const onKey = (e: KeyboardEvent) => {
         if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
            if (document.querySelector('[data-state="open"][role="dialog"]') && !open) return;
            e.preventDefault();
            setOpen(o => !o);
         }
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
   }, [open]);

   const resultados = useMemo(() => (data ?? []).filter(p => matchBusca(p, busca)).slice(0, 12), [data, busca]);

   return (
      <>
         <button
            type="button"
            onClick={() => setOpen(true)}
            className="group hidden h-9 w-full max-w-sm cursor-pointer items-center gap-2 rounded-full border border-border bg-surface px-3.5 text-sm text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground md:flex"
         >
            <Search className="size-4" />
            <span className="flex-1 text-left">Buscar processos e ações…</span>
            <kbd className="rounded border border-border bg-card px-1.5 font-mono text-xs">Ctrl K</kbd>
         </button>
         <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Buscar processo"
            className="grid size-9 cursor-pointer place-items-center rounded-full text-muted-foreground hover:bg-muted md:hidden"
         >
            <Search className="size-4" />
         </button>

         <CommandDialog
            open={open}
            onOpenChange={next => {
               setOpen(next);
               if (!next) setBusca("");
            }}
            title="Buscar processo"
            description="RA, nome do aluno ou protocolo"
         >
            <CommandInput placeholder="RA, nome, protocolo ou ação…" value={busca} onValueChange={setBusca} />
            <CommandList className="max-h-[420px]">
               <CommandEmpty>Nenhum resultado. Tente um RA, nome ou ação.</CommandEmpty>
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
                           <span className="block truncate text-xs text-muted-foreground">
                              {p.id} · {p.curso}
                           </span>
                        </span>
                        <StatusBadge status={p.status} size="sm" />
                     </CommandItem>
                  ))}
               </CommandGroup>
               <CommandGroup heading="Ir para">
                  {destinos.map(item => (
                     <CommandItem key={item.path} value={`Abrir ${item.label}`} onSelect={() => concluir(() => navegar(item.path))}>
                        <item.icon />
                        {item.label}
                     </CommandItem>
                  ))}
               </CommandGroup>
               <CommandGroup heading="Aparência">
                  {(["light", "dark"] as const).map(t => (
                     <CommandItem key={t} onSelect={() => concluir(() => changeTheme(t))}>
                        <SunMoon />
                        Usar tema {t === "light" ? "claro" : "escuro"}
                     </CommandItem>
                  ))}
               </CommandGroup>
            </CommandList>
         </CommandDialog>
      </>
   );
}
