import { EASE } from "@/features/origens/lib/origem.utils";
import { motion } from "motion/react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** Anima a altura quando o conteúdo do mesmo modal muda de etapa. Usa a altura de layout (funciona dentro de quadro escalado). */
export function AutoHeight({ children, className }: { children: ReactNode; className?: string }) {
   const innerRef = useRef<HTMLDivElement>(null);
   const [height, setHeight] = useState<number | "auto">("auto");

   useLayoutEffect(() => {
      const el = innerRef.current;
      if (!el) return;
      const observer = new ResizeObserver(() => setHeight(el.offsetHeight));
      observer.observe(el);
      return () => observer.disconnect();
   }, []);

   return (
      <motion.div
         className={className}
         initial={false}
         animate={{ height }}
         transition={{ duration: 0.32, ease: EASE }}
         style={{ overflow: "hidden" }}
      >
         <div ref={innerRef}>{children}</div>
      </motion.div>
   );
}
