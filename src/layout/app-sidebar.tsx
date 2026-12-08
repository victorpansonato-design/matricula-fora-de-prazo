import { AnimatePresence, motion } from "motion/react";
import { useCallback, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { Check, ChevronsUpDown, LogOut, Moon, Sun } from "lucide-react";

import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuLabel,
   DropdownMenuSeparator,
   DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
   Sidebar,
   SidebarContent,
   SidebarFooter,
   SidebarGroup,
   SidebarGroupContent,
   SidebarMenu,
   SidebarRail,
   useSidebar,
} from "@/components/ui/sidebar";
import { HOME_POR_PERFIL, navigationFor } from "@/config/navigation";
import { PERFIS_ORDEM, PERSONAS, type Perfil } from "@/config/perfis";
import { useContadoresMenu } from "@/features/processos";
import { useAuth } from "@/hooks/use-auth";
import { initials } from "@/lib/format";
import { easeOut, motionTiming } from "@/lib/motion";
import { changeTheme } from "@/lib/theme-transition";
import { ITEM_MOTION_TRANSITION, isPathActive } from "@/layout/sidebar/sidebar.constants";
import { SidebarNavigationItem, SidebarSectionLabel } from "@/layout/sidebar/sidebar-navigation-item";
import { usePerfilStore } from "@/stores/perfil.store";
import { useResolvedTheme } from "@/stores/theme.store";

import { SystemLogo } from "./system-logo";

/** Contadores do menu nas cores das etapas do painel; Declarações mantém o selo neutro. */
const COR_CONTADOR: Partial<Record<"aprovacoes" | "ava" | "documentos", string>> = {
   aprovacoes: "var(--etapa-aprovado)",
   ava: "var(--etapa-ava)",
};

export function AppSidebar() {
   const { pathname } = useLocation();
   const { isMobile, setOpenMobile, state } = useSidebar();
   const { user, logout } = useAuth();
   const perfil = usePerfilStore(s => s.perfil);
   const collapsed = !isMobile && state === "collapsed";
   const sections = useMemo(() => navigationFor(perfil), [perfil]);
   const contadores = useContadoresMenu();

   const handleNavigate = useCallback(() => {
      if (isMobile) setOpenMobile(false);
   }, [isMobile, setOpenMobile]);

   return (
      <Sidebar collapsible="icon" variant="inset">
         <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="flex h-full min-h-0 flex-col"
         >
            <SystemLogo />

            <SidebarContent className="gap-2 px-2 py-3 group-data-[collapsible=icon]:px-1">
               <nav aria-label="Navegação principal" className="flex flex-col gap-2">
                  <AnimatePresence initial={false} mode="popLayout">
                     {sections.map(section => (
                        <motion.div
                           key={`${perfil}-${section.label}`}
                           layout
                           initial={{ opacity: 0, x: -6 }}
                           animate={{ opacity: 1, x: 0 }}
                           exit={{ opacity: 0, x: -6 }}
                           transition={ITEM_MOTION_TRANSITION}
                        >
                           <SidebarGroup className="px-2 py-1 group-data-[collapsible=icon]:px-0">
                              <SidebarSectionLabel collapsed={collapsed}>{section.label}</SidebarSectionLabel>
                              <SidebarGroupContent>
                                 <SidebarMenu>
                                    {section.items.map(item => (
                                       <SidebarNavigationItem
                                          key={item.path}
                                          active={isPathActive(pathname, item.path)}
                                          collapsed={collapsed}
                                          icon={item.icon}
                                          isMobile={isMobile}
                                          label={item.label}
                                          onNavigate={handleNavigate}
                                          path={item.path}
                                          count={item.badge ? contadores[item.badge] : undefined}
                                          countColor={item.badge ? COR_CONTADOR[item.badge] : undefined}
                                       />
                                    ))}
                                 </SidebarMenu>
                              </SidebarGroupContent>
                           </SidebarGroup>
                        </motion.div>
                     ))}
                  </AnimatePresence>
               </nav>
            </SidebarContent>

            <SidebarFooter className="gap-2 border-t border-sidebar-border p-3 group-data-[collapsible=icon]:px-1.5">
               {user ? <PerfilCard collapsed={collapsed} name={user.nome} onLogout={() => void logout()} /> : null}
               <ThemeToggle collapsed={collapsed} />
            </SidebarFooter>
         </motion.div>

         <SidebarRail />
      </Sidebar>
   );
}

/** Cartão do usuário: mostra o perfil ativo e permite alternar a visão. */
function PerfilCard({ collapsed, name, onLogout }: { collapsed: boolean; name: string; onLogout: () => void }) {
   const perfil = usePerfilStore(s => s.perfil);
   const setPerfil = usePerfilStore(s => s.setPerfil);
   const navigate = useNavigate();
   const persona = PERSONAS[perfil];

   const trocar = (next: Perfil) => {
      if (next === perfil) return;
      setPerfil(next);
      navigate(HOME_POR_PERFIL[next]);
   };

   return (
      <DropdownMenu>
         <DropdownMenuTrigger asChild>
            <motion.button
               layout
               type="button"
               transition={ITEM_MOTION_TRANSITION}
               className="flex w-full cursor-pointer items-center gap-3 rounded-md bg-sidebar-accent/40 px-2.5 py-2 text-left transition-colors hover:bg-sidebar-accent group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
            >
               <motion.span
                  layout="position"
                  transition={ITEM_MOTION_TRANSITION}
                  className="grid size-9 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground"
                  aria-hidden
               >
                  <AnimatePresence mode="wait" initial={false}>
                     <motion.span
                        key={name}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.16 }}
                        className="text-xs font-semibold"
                     >
                        {initials(name)}
                     </motion.span>
                  </AnimatePresence>
               </motion.span>

               <AnimatePresence initial={false} mode="popLayout">
                  {!collapsed && (
                     <motion.span
                        key="user-details"
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -6 }}
                        transition={ITEM_MOTION_TRANSITION}
                        className="flex min-w-0 flex-1 items-center gap-2"
                     >
                        <span className="flex min-w-0 flex-1 flex-col leading-tight">
                           <span className="truncate text-sm font-medium text-sidebar-foreground">{name}</span>
                           <span className="truncate text-xs text-muted-foreground">{persona.rotulo}</span>
                        </span>
                        <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" />
                     </motion.span>
                  )}
               </AnimatePresence>
            </motion.button>
         </DropdownMenuTrigger>
         <DropdownMenuContent side="top" align="start" className="w-[290px]">
            <DropdownMenuLabel className="text-xs font-semibold  text-muted-foreground">Acessar como</DropdownMenuLabel>
            {PERFIS_ORDEM.map(p => {
               const item = PERSONAS[p];
               const active = p === perfil;
               return (
                  <DropdownMenuItem key={p} onSelect={() => trocar(p)} className="flex items-start gap-2.5 py-2">
                     <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-muted text-xs font-semibold text-muted-foreground">
                        {initials(item.nome)}
                     </span>
                     <span className="flex min-w-0 flex-1 flex-col leading-tight">
                        <span className="text-sm font-medium">{item.rotulo}</span>
                        <span className="truncate text-xs text-muted-foreground">
                           {item.nome} · {item.descricao}
                        </span>
                     </span>
                     {active ? <Check className="mt-1 size-3.5 text-primary" /> : null}
                  </DropdownMenuItem>
               );
            })}
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={onLogout} className="flex items-center gap-2 text-muted-foreground focus:text-foreground">
               <LogOut className="size-4" />
               Sair
            </DropdownMenuItem>
         </DropdownMenuContent>
      </DropdownMenu>
   );
}

/** Alterna claro e escuro: sol no tema claro, lua no escuro. A troca se revela em círculo a partir do clique. */
function ThemeToggle({ collapsed }: { collapsed: boolean }) {
   const resolved = useResolvedTheme();
   const dark = resolved === "dark";
   const atual = dark ? "Escuro" : "Claro";
   const proximo = dark ? "claro" : "escuro";

   return (
      <button
         type="button"
         data-theme-toggle=""
         onClick={event => {
            // Teclado dispara clique sem coordenadas; nesse caso a revelação parte do centro do botão.
            const origin = event.detail > 0 ? { x: event.clientX, y: event.clientY } : undefined;
            changeTheme(dark ? "light" : "dark", origin);
         }}
         className="group flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
         title={`Usar tema ${proximo}`}
      >
         <motion.span layout="position" transition={ITEM_MOTION_TRANSITION} className="grid size-4 shrink-0 place-items-center" aria-hidden>
            <AnimatePresence initial={false} mode="popLayout">
               <motion.span
                  key={resolved}
                  initial={{ opacity: 0, rotate: -90, scale: 0.4 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 90, scale: 0.4 }}
                  transition={{ duration: motionTiming.expressive, ease: easeOut }}
                  className="col-start-1 row-start-1 grid place-items-center"
               >
                  {dark ? <Moon className="size-3.5" /> : <Sun className="size-3.5" />}
               </motion.span>
            </AnimatePresence>
         </motion.span>

         <AnimatePresence initial={false} mode="popLayout">
            {!collapsed && (
               <motion.span
                  key="theme-label"
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -5 }}
                  transition={ITEM_MOTION_TRANSITION}
                  className="flex min-w-0 flex-1 items-center gap-2"
               >
                  <span className="text-left">Aparência</span>
                  <span className="ml-auto text-xs text-muted-foreground">{atual}</span>
               </motion.span>
            )}
         </AnimatePresence>
         <span className="sr-only">
            {collapsed ? `Aparência: tema ${atual.toLowerCase()}. ` : ""}Usar tema {proximo}
         </span>
      </button>
   );
}
