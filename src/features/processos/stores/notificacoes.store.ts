import type { Perfil } from "@/config/perfis";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type NotificacoesState = {
   /** Até quando (ISO) as notificações de cada perfil foram lidas. */
   lidoAte: Partial<Record<Perfil, string>>;
   marcarLidas: (perfil: Perfil) => void;
};

export const useNotificacoesStore = create<NotificacoesState>()(
   persist(
      set => ({
         lidoAte: {},
         marcarLidas: perfil => set(s => ({ lidoAte: { ...s.lidoAte, [perfil]: new Date().toISOString() } })),
      }),
      { name: "mfp-notificacoes", storage: createJSONStorage(() => localStorage) },
   ),
);
