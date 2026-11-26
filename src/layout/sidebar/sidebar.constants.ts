import { enterTransition } from "@/lib/motion";

export const ITEM_MOTION_TRANSITION = enterTransition;
export const SECTION_MOTION_TRANSITION = enterTransition;

export function isPathActive(currentPath: string, targetPath: string, exact = false): boolean {
   if (exact) return currentPath === targetPath;

   const normalizedTarget = targetPath === "/" ? targetPath : targetPath.replace(/\/+$/, "");
   return currentPath === normalizedTarget || (normalizedTarget !== "/" && currentPath.startsWith(`${normalizedTarget}/`));
}
