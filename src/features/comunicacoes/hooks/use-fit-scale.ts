import { useLayoutEffect, useRef, useState } from "react";

/** Escala (≤ 1) para um elemento de largura fixa caber na largura do contêiner. */
export function useFitScale<T extends HTMLElement>(baseWidth: number) {
   const ref = useRef<T>(null);
   const [scale, setScale] = useState(1);

   useLayoutEffect(() => {
      const el = ref.current;
      if (!el || typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver(([entry]) => {
         const width = entry?.contentRect.width ?? baseWidth;
         setScale(Math.min(1, width / baseWidth));
      });
      observer.observe(el);
      return () => observer.disconnect();
   }, [baseWidth]);

   return { ref, scale };
}
