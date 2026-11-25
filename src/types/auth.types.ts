import type { Perfil } from "@/config/perfis";

export interface AuthUser {
   usuario: string;
   nome: string;
   email: string;
   setor?: string;
   /** Perfis liberados para o usuário no sistema. */
   perfis?: Perfil[];
}

export interface AuthContextData {
   user: AuthUser | null;
   isLoading: boolean;
   isAuthenticated: boolean;
   logout: () => Promise<void>;
}
