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
      {
         name: "mfp-perfil",
         storage: createJSONStorage(() => localStorage),
         // Perfil salvo que deixou de existir (ex.: Coordenação, que agora decide só pelo e-mail) volta para o padrão.
         merge: (salvo, atual) => {
            const perfil = (salvo as Partial<PerfilState> | undefined)?.perfil;
            return perfil && perfil in PERSONAS ? { ...atual, perfil } : atual;
         },
      },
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
