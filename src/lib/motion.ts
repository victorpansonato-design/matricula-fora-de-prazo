/** Durações em segundos para os componentes Motion. */
export const motionTiming = { micro: 0.12, enter: 0.2, exit: 0.14, expressive: 0.26 } as const;
export const easeOut = [0.22, 1, 0.36, 1] as const;
export const enterTransition = { duration: motionTiming.enter, ease: easeOut } as const;

// Em listas longas cada item deve estar disponível assim que os dados chegarem.
export function movement(reduced: boolean, offset = 6) {
   return { initial: { opacity: 0, y: reduced ? 0 : offset }, animate: { opacity: 1, y: 0 },
      transition: { duration: reduced ? motionTiming.micro : motionTiming.enter, ease: easeOut } };
}

/** Revelação circular da troca de tema (Web Animations API, em milissegundos). */
export const themeReveal = { duration: 650, easing: "cubic-bezier(.87, .12, 0, .78)" } as const;
