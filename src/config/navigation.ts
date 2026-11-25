import type { Perfil } from "@/config/perfis";
import {
   CalendarRange,
   FileSignature,
   FolderKanban,
   GraduationCap,
   LayoutDashboard,
   type LucideIcon,
   Mails,
   MonitorSmartphone,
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
      label: "Operação",
      items: [
         { label: "Painel", path: "/painel", icon: LayoutDashboard, perfis: ["ADMIN", "CAPTACAO", "ANALISES", "SECRETARIA", "SUPORTE"] },
         { label: "Processos", path: "/processos", icon: FolderKanban, perfis: "TODOS" },
         { label: "Aprovações", path: "/aprovacoes", icon: ShieldCheck, perfis: ["ADMIN", "COORDENACAO"], badge: "aprovacoes" },
         { label: "Integração AVA", path: "/integracao-ava", icon: GraduationCap, perfis: ["ADMIN", "AVA"], badge: "ava" },
         { label: "Declarações", path: "/documentos", icon: FileSignature, perfis: ["ADMIN", "SECRETARIA"], badge: "documentos" },
         { label: "Vínculos encerrados", path: "/vinculos", icon: UserX, perfis: ["ADMIN", "SECRETARIA", "SUPORTE"] },
      ],
   },
   {
      label: "Prazos",
      items: [
         {
            label: "Calendário de entradas",
            path: "/calendario",
            icon: CalendarRange,
            perfis: ["ADMIN", "SECRETARIA", "CAPTACAO", "ANALISES", "SUPORTE"],
         },
      ],
   },
   {
      label: "Pontos de contato",
      items: [
         { label: "E-mails e push", path: "/comunicacoes", icon: Mails, perfis: "TODOS" },
         { label: "Popups do portal", path: "/popups", icon: MonitorSmartphone, perfis: ["ADMIN", "SECRETARIA", "SUPORTE"] },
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
   COORDENACAO: "/aprovacoes",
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
