import { motion } from "motion/react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Anima a altura do conteúdo quando ele muda (troca de etapas dentro do mesmo card). */
export function AutoHeight({ children, className, duration = 0.32 }: { children: ReactNode; className?: string; duration?: number }) {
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
         transition={{ duration, ease: EASE }}
         style={{ overflow: "hidden" }}
      >
         <div ref={innerRef}>{children}</div>
      </motion.div>
   );
}
