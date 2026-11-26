import { useEffect, useRef } from "react";

import { motion } from "motion/react";
import { Outlet, useLocation } from "react-router-dom";

import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BuscaProcesso, Notificacoes, ProcessoSheet } from "@/features/processos";
import { AppSidebar } from "@/layout/app-sidebar";
import { NavTitle } from "@/layout/nav-title";
import { usePerfilStore } from "@/stores/perfil.store";

export default function MainLayout() {
   const { pathname } = useLocation();
   const perfil = usePerfilStore(s => s.perfil);
   const canvasRef = useRef<HTMLDivElement>(null);

   // Reposiciona o scroll após a mudança de rota.
   useEffect(() => {
      canvasRef.current?.scrollTo({ top: 0, behavior: "smooth" });
   }, [pathname]);

   return (
      <TooltipProvider delayDuration={250}>
         <SidebarProvider className="h-svh overflow-hidden">
            <AppSidebar />

            <SidebarInset
               tabIndex={-1}
               className="overflow-hidden bg-canvas text-canvas-foreground md:border md:border-border md:peer-data-[variant=inset]:shadow-elevated"
            >
               <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-5">
                  <SidebarTrigger className="-ml-1 cursor-pointer text-muted-foreground hover:text-foreground" />
                  <div className="h-5 w-px bg-border" aria-hidden />
                  <NavTitle />
                  <div className="ml-auto flex flex-1 items-center justify-end gap-2">
                     <BuscaProcesso />
                     <Notificacoes />
                  </div>
               </header>

               <div ref={canvasRef} className="flex-1 overflow-y-auto overscroll-contain">
                  <div className="px-5 pb-12 pt-2 md:px-8">
                     <motion.div
                        key={`${perfil}-${pathname}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="mx-auto max-w-[1440px]"
                     >
                        <Outlet />
                     </motion.div>
                  </div>
               </div>
            </SidebarInset>

            <ProcessoSheet />
         </SidebarProvider>
      </TooltipProvider>
   );
}
