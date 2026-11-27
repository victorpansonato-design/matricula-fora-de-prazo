import logo from "@/assets/brand/unianchieta-logo-transparente.png";
import icon from "@/assets/icons/icone_header.png";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { X } from "lucide-react";
import { Link } from "react-router-dom";

export function SystemLogo() {
   const { isMobile, setOpenMobile, state } = useSidebar();
   const collapsed = !isMobile && state === "collapsed";
   return (
      <div className={collapsed ? "flex justify-center py-4" : "flex items-start justify-between px-5 pb-3 pt-6"}>
         <Link to="/" aria-label={collapsed ? "UniAnchieta · ir para o início" : undefined} onClick={() => { if (isMobile) setOpenMobile(false); }}>
            {collapsed ? <img src={icon} width={32} height={32} alt="" /> : <>
               <img src={logo} width={136} height={34} alt="UniAnchieta" className="h-auto w-[136px]" />
               <span className="mt-3 block text-sm font-semibold">Matrícula fora de prazo</span>
               <span className="block text-xs text-muted-foreground">Simulação local</span>
            </>}
         </Link>
         {isMobile && <Button aria-label="Fechar menu" variant="ghost" size="icon" onClick={() => setOpenMobile(false)}><X /></Button>}
      </div>
   );
}
