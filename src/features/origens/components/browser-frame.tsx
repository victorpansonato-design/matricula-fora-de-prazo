import { Lock, RotateCw } from "lucide-react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

interface BrowserFrameProps {
   url: string;
   /** Largura em que a tela original foi desenhada; o conteúdo é escalado para caber. */
   designWidth: number;
   children: ReactNode;
}

/** Janela de navegador com a tela do sistema de origem, escalada para a largura disponível. */
export function BrowserFrame({ url, designWidth, children }: BrowserFrameProps) {
   const outerRef = useRef<HTMLDivElement>(null);
   const innerRef = useRef<HTMLDivElement>(null);
   const [box, setBox] = useState({ scale: 1, height: 0 });

   useLayoutEffect(() => {
      const outer = outerRef.current;
      const inner = innerRef.current;
      if (!outer || !inner) return;
      const medir = () => {
         const scale = Math.min(1, outer.clientWidth / designWidth);
         setBox({ scale, height: inner.offsetHeight * scale });
      };
      const observer = new ResizeObserver(medir);
      observer.observe(outer);
      observer.observe(inner);
      return () => observer.disconnect();
   }, [designWidth]);

   return (
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-elevated">
         <div className="flex h-10 items-center gap-3 border-b border-border bg-muted/70 px-3.5">
            <span className="flex gap-1.5" aria-hidden>
               <span className="size-3 rounded-full bg-[#ff5f57]" />
               <span className="size-3 rounded-full bg-[#febc2e]" />
               <span className="size-3 rounded-full bg-[#28c840]" />
            </span>
            <RotateCw className="size-3.5 text-muted-foreground" aria-hidden />
            <div className="flex h-7 min-w-0 flex-1 items-center gap-2 rounded-md border border-border bg-background px-3 text-xs text-muted-foreground">
               <Lock className="size-3 shrink-0" aria-hidden />
               <span className="truncate font-mono text-[11.5px]">{url}</span>
            </div>
         </div>
         <div ref={outerRef} className="relative w-full overflow-clip" style={{ height: box.height || undefined }}>
            <div ref={innerRef} style={{ width: designWidth, transform: `scale(${box.scale})`, transformOrigin: "top left" }}>
               {children}
            </div>
         </div>
      </div>
   );
}
