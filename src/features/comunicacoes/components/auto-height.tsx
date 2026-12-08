import { motion, useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Acompanha a altura do conteúdo com uma mola contínua: ao trocar de modelo
 * ou de canal, a moldura cresce ou encolhe sem pulos e sem "teleporte".
 */
export function AutoHeight({ children, className }: { children: ReactNode; className?: string }) {
   const ref = useRef<HTMLDivElement>(null);
   const [altura, setAltura] = useState<number | "auto">("auto");
   const reduzir = useReducedMotion();

   useLayoutEffect(() => {
      const el = ref.current;
      if (!el || typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver(([entry]) => {
         if (entry) setAltura(entry.contentRect.height);
      });
      observer.observe(el);
      return () => observer.disconnect();
   }, []);

   return (
      <motion.div
         className={cn("overflow-hidden", className)}
         initial={false}
         animate={{ height: altura }}
         transition={reduzir ? { duration: 0 } : { type: "spring", stiffness: 210, damping: 32, mass: 1 }}
      >
         <div ref={ref} className="relative">
            {children}
         </div>
      </motion.div>
   );
}
