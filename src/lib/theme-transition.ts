import { flushSync } from "react-dom";

import { themeReveal } from "@/lib/motion";
import { resolveTheme, type Theme, useThemeStore } from "@/stores/theme.store";

type Origin = { x: number; y: number };

// Sem ponto de clique (teclado, busca rápida), a revelação parte do controle de tema da barra lateral.
function fallbackOrigin(): Origin {
   const rect = document.querySelector("[data-theme-toggle]")?.getBoundingClientRect();
   const visible = rect && rect.width > 0 && rect.right > 0 && rect.left < innerWidth && rect.bottom > 0 && rect.top < innerHeight;
   if (visible) return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
   return { x: innerWidth / 2, y: innerHeight / 2 };
}

/**
 * Troca o tema revelando o novo em um círculo que nasce no ponto de origem
 * (o clique ou o controle de tema) e cresce até cobrir a tela.
 * Sem View Transitions ou com movimento reduzido, a troca é imediata.
 */
export function changeTheme(next: Theme, origin?: Origin) {
   const { theme, setTheme } = useThemeStore.getState();
   if (next === theme) return;

   const apply = () => flushSync(() => setTheme(next));
   const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
   if (resolveTheme(theme) === resolveTheme(next) || typeof document.startViewTransition !== "function" || reduced) {
      apply();
      return;
   }

   const { x, y } = origin ?? fallbackOrigin();
   const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
   const root = document.documentElement;

   root.setAttribute("data-theme-transition", "");
   const transition = document.startViewTransition(apply);
   transition.finished.catch(() => {}).finally(() => root.removeAttribute("data-theme-transition"));
   transition.ready
      .then(() => {
         root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            { duration: themeReveal.duration, easing: themeReveal.easing, pseudoElement: "::view-transition-new(root)" },
         );
      })
      .catch(() => {});
}
