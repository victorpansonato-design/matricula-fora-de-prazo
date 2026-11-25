import { can, PERSONAS, type Perfil, type Permissao } from "@/config/perfis";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type PerfilState = {
   perfil: Perfil;
   setPerfil: (perfil: Perfil) => void;
};

/** Perfil ativo (visão) do usuário logado. UI transversal → Zustand. */
export const usePerfilStore = create<PerfilState>()(
   persist(
      set => ({
         perfil: "ADMIN",
         setPerfil: perfil => set({ perfil }),
      }),
      { name: "mfp-perfil", storage: createJSONStorage(() => localStorage) },
   ),
);

export function usePersona() {
   const perfil = usePerfilStore(s => s.perfil);
   return PERSONAS[perfil];
}

export function useCan(permissao: Permissao): boolean {
   const perfil = usePerfilStore(s => s.perfil);
   return can(perfil, permissao);
}
