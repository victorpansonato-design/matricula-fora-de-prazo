import { useThemeStore } from "@/stores/theme.store";
import { beforeEach, describe, expect, it } from "vitest";

describe("theme.store", () => {
   beforeEach(() => {
      localStorage.clear();
      document.documentElement.className = "";
      document.documentElement.style.colorScheme = "";
      useThemeStore.setState({ theme: "system" });
   });

   it("inicia com o tema padrao ou configurado", () => {
      expect(useThemeStore.getState().theme).toBe("system");
   });

   it("altera o tema para dark", () => {
      useThemeStore.getState().setTheme("dark");
      expect(useThemeStore.getState().theme).toBe("dark");
      expect(document.documentElement.classList.contains("dark")).toBe(true);
      expect(document.documentElement.classList.contains("light")).toBe(false);
      expect(document.documentElement.style.colorScheme).toBe("dark");
   });

   it("altera o tema para light", () => {
      useThemeStore.getState().setTheme("light");
      expect(useThemeStore.getState().theme).toBe("light");
      expect(document.documentElement.classList.contains("light")).toBe(true);
      expect(document.documentElement.classList.contains("dark")).toBe(false);
      expect(document.documentElement.style.colorScheme).toBe("light");
   });

   it("alterna entre temas com toggleTheme", () => {
      useThemeStore.getState().setTheme("light");
      useThemeStore.getState().toggleTheme();
      expect(useThemeStore.getState().theme).toBe("dark");

      useThemeStore.getState().toggleTheme();
      expect(useThemeStore.getState().theme).toBe("light");
   });
});
