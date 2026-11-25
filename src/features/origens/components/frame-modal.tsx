import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";

/** Modal da própria tela clonada: fica dentro do quadro (escala junto) e anima com mola. */
export function FrameModal({
   open,
   onDismiss,
   width = 480,
   children,
}: {
   open: boolean;
   onDismiss?: () => void;
   width?: number;
   children: ReactNode;
}) {
   return (
      <AnimatePresence>
         {open ? (
            <motion.div
               key="overlay"
               className="absolute inset-0 z-40 flex items-center justify-center bg-[#0f172a]/55 p-8 backdrop-blur-[2px]"
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               transition={{ duration: 0.22, ease: "easeOut" }}
               onMouseDown={e => {
                  if (e.target === e.currentTarget) onDismiss?.();
               }}
            >
               <motion.div
                  role="dialog"
                  aria-modal="true"
                  className="max-w-full rounded-2xl bg-white font-sans text-left text-[#1f2937] shadow-[0_30px_80px_-20px_rgba(15,23,42,0.5)]"
                  style={{ width }}
                  initial={{ opacity: 0, scale: 0.94, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 8 }}
                  transition={{ type: "spring", stiffness: 340, damping: 30, mass: 0.9 }}
               >
                  {children}
               </motion.div>
            </motion.div>
         ) : null}
      </AnimatePresence>
   );
}

export function Spinner({ className }: { className?: string }) {
   return (
      <motion.span
         className={`block size-4 rounded-full border-2 border-current/30 border-t-current ${className ?? ""}`}
         animate={{ rotate: 360 }}
         transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
         aria-label="Carregando"
      />
   );
}
