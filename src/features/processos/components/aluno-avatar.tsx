import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Iniciais do aluno num círculo. A cor vem de quem usa (ex.: tom da etapa);
 * sem cor, usa o azul suave da marca. Decorativo: o nome sempre aparece ao lado.
 */
export function AlunoAvatar({ nome, cor, className }: { nome: string; cor?: string; className?: string }) {
   return (
      <span
         aria-hidden
         className={cn(
            "grid size-10 shrink-0 place-items-center rounded-full text-sm font-semibold",
            !cor && "bg-primary-soft text-primary",
            className,
         )}
         style={
            cor
               ? { background: `color-mix(in oklab, ${cor} 16%, var(--card))`, color: `color-mix(in oklab, ${cor} 80%, var(--foreground))` }
               : undefined
         }
      >
         {initials(nome)}
      </span>
   );
}
