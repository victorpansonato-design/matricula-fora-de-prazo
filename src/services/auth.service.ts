import { PERFIS_ORDEM, PERSONAS } from "@/config/perfis";
import api from "@/services/api";
import { latency } from "@/services/local-db/local-db";
import type { AuthUser } from "@/types/auth.types";

class AuthService {
   /**
    * Endpoint: GET /funcionarios/me?destination=<url>
    * Resposta esperada: ApiResponse<AuthUser> com `perfis[]` do usuário neste sistema.
    * Enquanto a integração com o SSO não é ligada, a sessão é resolvida localmente.
    */
   async me(): Promise<AuthUser> {
      await latency(120, 240);
      const admin = PERSONAS.ADMIN;
      return { usuario: admin.usuario, nome: admin.nome, email: admin.email, setor: admin.setor, perfis: PERFIS_ORDEM };
   }

   async logout(): Promise<void> {
      await api.post("/logout");
   }
}

export const authService = new AuthService();
