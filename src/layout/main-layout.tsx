import { useEffect, useRef } from "react";

import { movement } from "@/lib/motion";
import { motion, useReducedMotion } from "motion/react";
import { Link, Outlet, useLocation } from "react-router-dom";

import marca from "@/assets/brand/unianchieta-logo-transparente.png";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { isComunicacaoId } from "@/features/comunicacoes";
import { BuscaProcesso, Notificacoes, ProcessoSheet } from "@/features/processos";
import { AppSidebar } from "@/layout/app-sidebar";
import { NavTitle } from "@/layout/nav-title";
import { usePerfilStore } from "@/stores/perfil.store";

export default function MainLayout() {
   const { pathname, search } = useLocation();
   const id = new URLSearchParams(search).get("id");
   const migrandoModelo = pathname === "/comunicacoes" && id !== null && isComunicacaoId(id);
   const reduced = useReducedMotion();
   const perfil = usePerfilStore(s => s.perfil);
   const canvasRef = useRef<HTMLDivElement>(null);

   // Reposiciona o scroll após a mudança de rota.
   useEffect(() => {
      canvasRef.current?.scrollTo({ top: 0, behavior: "instant" });
   }, [pathname]);

   return (
      <TooltipProvider delayDuration={250}>
         <SidebarProvider className="h-svh overflow-hidden">
            <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-canvas focus:p-3">Ir para o conteúdo</a>
            <AppSidebar />

            <SidebarInset
               tabIndex={-1}
               className="overflow-hidden bg-canvas text-canvas-foreground md:border md:border-border md:peer-data-[variant=inset]:shadow-elevated"
            >
               <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-5">
                  <SidebarTrigger className="-ml-1 cursor-pointer text-muted-foreground hover:text-foreground" />
                  <div className="h-5 w-px bg-border" aria-hidden />
                  <Link to="/" aria-label="UniAnchieta · início" className="flex min-h-11 shrink-0 items-center sm:hidden">
                     <img src={marca} width={98} height={25} alt="UniAnchieta" />
                  </Link>
                  <NavTitle />
                  <div className="ml-auto flex flex-1 items-center justify-end gap-2">
                     <BuscaProcesso />
                     <Notificacoes />
                  </div>
               </header>

               <div ref={canvasRef} id="conteudo" tabIndex={-1} className="flex-1 overflow-y-auto overscroll-contain">
                  <div className="px-5 pb-12 pt-2 md:px-8">
                     <motion.div
                        key={`${perfil}-${pathname}`}
                        {...movement(Boolean(reduced))}
                        className="mx-auto max-w-[1440px]"
                     >
                        <Outlet />
                     </motion.div>
                  </div>
               </div>
            </SidebarInset>

            {!migrandoModelo && <ProcessoSheet />}
         </SidebarProvider>
      </TooltipProvider>
   );
}
