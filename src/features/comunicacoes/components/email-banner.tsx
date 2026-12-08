import logo from "@/assets/brand/unianchieta-logo-email-360w.png";
import { cn } from "@/lib/utils";

/** Logo real da UniAnchieta (PNG transparente com contorno branco; funciona sobre o azul). */
export function UniAnchietaLogo({ className }: { className?: string }) {
   return <img src={logo} width={180} height={45} alt="UniAnchieta" className={cn("block h-[45px] w-auto", className)} />;
}

/** Balão amarelo "Grupo Anchieta: tradição e inovação!". */
function SpeechBubble() {
   return (
      <div className="relative shrink-0 rounded-full bg-[#f2b630] px-4 py-1.5 leading-[1.15] text-[#1d1d1b] shadow-[0_2px_0_rgba(0,0,0,0.12)]">
         <div className="text-[11.5px] font-medium">Grupo Anchieta:</div>
         <div className="text-[13px] font-extrabold tracking-[-0.01em]">tradição e inovação!</div>
         <svg className="absolute right-6 -bottom-[8px]" width="14" height="10" viewBox="0 0 14 10" aria-hidden>
            <path d="M0 0 H13 L12.5 10 Z" fill="#f2b630" />
         </svg>
      </div>
   );
}

/**
 * Cabeçalho institucional do e-mail: faixa azul com linhas curvas, logo real e
 * filete amarelo. A cor de fundo e o texto alternativo sobrevivem ao bloqueio de imagens.
 */
export function EmailBanner({ bolha = true }: { bolha?: boolean }) {
   return (
      <div className="relative isolate flex h-[105px] items-center justify-between gap-4 overflow-hidden border-b-[3px] border-[#f6c735] bg-[#2a4693] px-6">
         <svg className="absolute inset-0 -z-10 size-full" viewBox="0 0 640 105" preserveAspectRatio="none" aria-hidden>
            <g fill="none" stroke="#7f9be6" strokeWidth="1.2" strokeOpacity="0.45" vectorEffect="non-scaling-stroke">
               <path d="M-20 82 C 120 18, 260 124, 420 52 S 600 8, 680 62" vectorEffect="non-scaling-stroke" />
               <path d="M-20 98 C 140 42, 300 132, 460 72 S 620 30, 680 88" vectorEffect="non-scaling-stroke" />
               <path d="M170 -10 C 230 40, 330 30, 392 115" vectorEffect="non-scaling-stroke" />
               <path d="M372 -10 C 428 52, 556 38, 660 104" vectorEffect="non-scaling-stroke" />
               <path d="M-10 30 C 80 60, 160 -4, 260 26" vectorEffect="non-scaling-stroke" strokeOpacity="0.3" />
            </g>
         </svg>
         <UniAnchietaLogo className="h-[38px] @md:h-[45px]" />
         {bolha ? (
            <div className="hidden @sm:block">
               <SpeechBubble />
            </div>
         ) : null}
      </div>
   );
}
