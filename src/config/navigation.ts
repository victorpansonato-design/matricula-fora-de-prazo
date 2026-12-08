import type { Perfil } from "@/config/perfis";
import {
   CalendarRange,
   FileSignature,
   FolderKanban,
   GraduationCap,
   LayoutDashboard,
   type LucideIcon,
   Mails,
   PlugZap,
   ShieldCheck,
   UserX,
} from "lucide-react";

export interface NavItem {
   label: string;
   path: string;
   icon: LucideIcon;
   perfis: Perfil[] | "TODOS";
   /** Contador exibido ao lado (chave resolvida no layout). */
   badge?: "aprovacoes" | "ava" | "documentos";
}

export interface NavSection {
   label: string;
   items: NavItem[];
}

export const NAVIGATION: NavSection[] = [
   {
      label: "Trabalho",
      items: [
         {
            label: "Painel",
            path: "/painel",
            icon: LayoutDashboard,
            perfis: ["ADMIN", "CAPTACAO", "ANALISES", "SECRETARIA", "SUPORTE", "AVA"],
         },
         { label: "Processos", path: "/processos", icon: FolderKanban, perfis: "TODOS" },
         { label: "Aprovações", path: "/aprovacoes", icon: ShieldCheck, perfis: ["ADMIN", "AVA"], badge: "aprovacoes" },
         { label: "Integração AVA", path: "/integracao-ava", icon: GraduationCap, perfis: ["ADMIN", "AVA"], badge: "ava" },
         { label: "Declarações", path: "/documentos", icon: FileSignature, perfis: ["ADMIN", "SECRETARIA", "AVA"], badge: "documentos" },
      ],
   },
   {
      label: "Configuração",
      items: [
         {
            label: "Calendário",
            path: "/calendario",
            icon: CalendarRange,
            perfis: ["ADMIN", "SECRETARIA", "CAPTACAO", "ANALISES", "SUPORTE", "AVA"],
         },
         // Inclui os popups do portal (o endereço /popups redireciona para cá).
         { label: "Vínculos encerrados", path: "/vinculos", icon: UserX, perfis: ["ADMIN", "SECRETARIA", "SUPORTE", "AVA"] },
         { label: "Comunicações", path: "/comunicacoes", icon: Mails, perfis: "TODOS" },
         { label: "Sistemas de origem", path: "/sistemas-origem", icon: PlugZap, perfis: ["ADMIN", "CAPTACAO", "ANALISES", "SECRETARIA"] },
      ],
   },
];

export const HOME_POR_PERFIL: Record<Perfil, string> = {
   ADMIN: "/painel",
   CAPTACAO: "/painel",
   ANALISES: "/painel",
   SECRETARIA: "/painel",
   SUPORTE: "/processos",
   AVA: "/integracao-ava",
};

export function navigationFor(perfil: Perfil): NavSection[] {
   return NAVIGATION.map(section => ({
      ...section,
      items: section.items.filter(item => item.perfis === "TODOS" || item.perfis.includes(perfil)),
   })).filter(section => section.items.length > 0);
}

export function canAccess(perfil: Perfil, pathname: string): boolean {
   const all = NAVIGATION.flatMap(s => s.items);
   const item = all.find(i => pathname === i.path || pathname.startsWith(`${i.path}/`));
   return !item || item.perfis === "TODOS" || item.perfis.includes(perfil);
}
