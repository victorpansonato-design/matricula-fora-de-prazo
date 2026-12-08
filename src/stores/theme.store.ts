import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type Theme = "dark" | "light" | "system";
export type ResolvedTheme = Exclude<Theme, "system">;

type ThemeState = {
   theme: Theme;
   setTheme: (theme: Theme) => void;
   toggleTheme: () => void;
};

export const useThemeStore = create<ThemeState>()(
   persist(
      (set, get) => ({
         theme: "system",
         setTheme: theme => set({ theme }),
         toggleTheme: () => {
            const { theme, setTheme } = get();
            setTheme(theme === "dark" ? "light" : "dark");
         },
      }),
      {
         name: "app-theme",
         storage: createJSONStorage(() => localStorage),
      },
   ),
);

const mediaQuery =
   typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia("(prefers-color-scheme: dark)") : null;

/** Converte a preferência salva no tema que está na tela. */
export function resolveTheme(theme: Theme): ResolvedTheme {
   if (theme !== "system") return theme;
   return mediaQuery?.matches ? "dark" : "light";
}

function subscribeSystemTheme(onChange: () => void) {
   mediaQuery?.addEventListener?.("change", onChange);
   return () => mediaQuery?.removeEventListener?.("change", onChange);
}

/** Tema efetivo, inclusive quando a preferência segue o sistema operacional. */
export function useResolvedTheme(): ResolvedTheme {
   const theme = useThemeStore(store => store.theme);
   const prefersDark = useSyncExternalStore(subscribeSystemTheme, () => mediaQuery?.matches ?? false, () => false);
   if (theme !== "system") return theme;
   return prefersDark ? "dark" : "light";
}

if (typeof window !== "undefined") {
   function applyTheme(theme: Theme) {
      const root = document.documentElement;
      const resolved = resolveTheme(theme);
      root.classList.remove("light", "dark");
      root.classList.add(resolved);
      root.style.colorScheme = resolved;
   }

   applyTheme(useThemeStore.getState().theme);
   useThemeStore.subscribe(state => applyTheme(state.theme));
   mediaQuery?.addEventListener?.("change", () => {
      if (useThemeStore.getState().theme === "system") {
         applyTheme("system");
      }
   });
}
