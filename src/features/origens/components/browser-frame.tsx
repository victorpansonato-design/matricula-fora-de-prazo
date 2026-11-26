import { Lock } from "lucide-react";
import type { ReactNode } from "react";

export function BrowserFrame({ url, children }: { url: string; children: ReactNode }) {
   return (
      <section
         aria-label={`Simulação de ${url.split("/")[0]}`}
         className="@container min-w-0 overflow-hidden rounded-xl border border-border bg-card"
      >
         <div className="flex min-h-10 items-center gap-2 border-b border-border bg-muted px-4 text-xs text-muted-foreground">
            <Lock className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{url}</span>
         </div>
         {children}
      </section>
   );
}
