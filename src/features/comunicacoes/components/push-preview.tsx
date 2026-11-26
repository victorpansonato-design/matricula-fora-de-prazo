import { ChevronLeft, Mail, Wifi } from "lucide-react";
import { useId, useLayoutEffect, useRef, useState } from "react";

import { LinksDeExemplo } from "@/features/comunicacoes/components/links-de-exemplo";
import { RichText } from "@/features/comunicacoes/components/rich-text";
import { getComunicacao } from "@/features/comunicacoes/lib/catalogo";
import { dataAviso, parseDataEnvio } from "@/features/comunicacoes/lib/datas";
import { renderTemplate } from "@/features/comunicacoes/lib/render";
import type { PushModelo } from "@/features/comunicacoes/types/comunicacao";
import type { ComunicacaoId, ComunicacaoVars } from "@/features/comunicacoes/types/comunicacao-id";
import { cn } from "@/lib/utils";

const anteriores: (PushModelo & { key: string; dias: number })[] = [
   {
      key: "carreiras",
      dias: 1,
      titulo: "Vagas de estágio",
      corpo: "Veja as novas oportunidades no Portal de Carreiras.",
      detalhe:
         "Novas vagas de estágio e emprego foram publicadas no Portal de Carreiras. Atualize seu currículo e candidate-se pelo portal.",
      link: { texto: "Consultar vagas", url: "https://carreiras.anchieta.br" },
   },
   {
      key: "english-lab",
      dias: 6,
      titulo: "The English Lab",
      corpo: "Encontro on-line de conversação em inglês, amanhã às 19h30.",
      detalhe:
         "Amanhã tem The English Lab, encontro gratuito de conversação com professores da UniAnchieta. Começamos às 19h30, no horário de Brasília.",
      link: { texto: "Inscrever-se no encontro", url: "https://eventos.anchieta.br/english-lab" },
   },
];

export interface PushPreviewProps {
   id: ComunicacaoId;
   vars: ComunicacaoVars;
   raw?: boolean;
   className?: string;
}

export function PushPreview({ id, vars, raw = false, className }: PushPreviewProps) {
   const push = getComunicacao(id).push;
   const [agora] = useState(() => new Date());
   const [aberto, setAberto] = useState<string | null>("atual");
   const nome = useId();
   const titulo = useRef<HTMLHeadingElement>(null);
   const origem = useRef<HTMLButtonElement | null>(null);
   const focoSolicitado = useRef(false);
   const retorno = useRef<HTMLHeadingElement>(null);

   useLayoutEffect(() => {
      if (!focoSolicitado.current) return;
      (aberto ? titulo.current : (origem.current ?? retorno.current))?.focus();
      focoSolicitado.current = false;
   }, [aberto]);

   if (!push) return null;
   const base = parseDataEnvio(vars.DATA_ENVIO, agora);
   const avisos = [{ ...push, key: "atual", dias: 0 }, ...anteriores];
   const aviso = avisos.find(item => item.key === aberto);
   const t = (s: string) => <RichText text={s} vars={vars} raw={raw} />;
   function voltar() {
      focoSolicitado.current = true;
      setAberto(null);
   }

   return (
      <div className={cn("mx-auto w-full max-w-[390px] rounded-[2rem] bg-[#182238] p-1.5 shadow-lg", className)}>
         <section
            aria-label="Prévia dos avisos no app do aluno"
            className="relative min-h-[34rem] overflow-hidden rounded-[1.75rem] bg-[#0b1120] pb-5 text-white"
            onKeyDown={e => {
               if (e.key === "Escape" && aviso && !(e.target instanceof HTMLElement && e.target.closest('[role="dialog"]'))) {
                  e.stopPropagation();
                  voltar();
               }
            }}
         >
            <div aria-hidden className="flex items-center justify-between bg-[#172d63] px-6 pt-3 text-sm font-semibold">
               <span>17:24</span>
               <Wifi className="size-4" />
            </div>
            <header className="grid grid-cols-[44px_minmax(0,1fr)_44px] items-center bg-[#172d63] px-3 py-3">
               {aviso && (
                  <button
                     type="button"
                     className="grid size-11 place-content-center rounded-full hover:bg-white/10"
                     onClick={voltar}
                     aria-label="Voltar aos avisos"
                  >
                     <ChevronLeft aria-hidden />
                  </button>
               )}
               <h3 ref={retorno} tabIndex={-1} className="col-start-2 row-start-1 text-center font-semibold">
                  Avisos
               </h3>
            </header>
            <div hidden={!!aviso} className="space-y-2 p-3">
               {avisos.map(item => (
                  <button
                     key={item.key}
                     type="button"
                     aria-label={`Abrir aviso: ${renderTemplate(item.titulo, vars, { raw })}`}
                     className="block w-full rounded-xl bg-[#202a3d] p-4 text-left hover:bg-[#2c3950]"
                     onClick={e => {
                        origem.current = e.currentTarget;
                        focoSolicitado.current = true;
                        setAberto(item.key);
                     }}
                  >
                     <span className="flex gap-2 font-semibold">
                        <Mail aria-hidden className="mt-0.5 size-4 shrink-0 text-[#a3d4ff]" />
                        {t(item.titulo)}
                     </span>
                     <span className="mt-1 block text-xs text-[#becade]">{dataAviso(base, item.dias)}</span>
                     <span className="mt-2 block text-sm leading-relaxed text-[#e2e9f5]">{t(item.corpo)}</span>
                  </button>
               ))}
            </div>
            {aviso && (
               <section aria-labelledby={nome} className="space-y-4 px-5 py-6">
                  <div className="inline-flex size-10 items-center justify-center rounded-xl bg-[#20385e] text-[#a3d4ff]">
                     <Mail aria-hidden className="size-5" />
                  </div>
                  <div>
                     <h4 id={nome} ref={titulo} tabIndex={-1} className="text-xl leading-tight font-semibold">
                        {t(aviso.titulo)}
                     </h4>
                     <p className="mt-1 text-sm text-[#becade]">{dataAviso(base, aviso.dias)}</p>
                  </div>
                  <p>{t("Olá, {{PRIMEIRO_NOME}}!")}</p>
                  {aviso.detalhe.split("\n\n").map((p, i) => (
                     <p key={i} className="text-base leading-relaxed text-[#e2e9f5]">
                        {t(p)}
                     </p>
                  ))}
                  <LinksDeExemplo>
                     <a
                        className="inline-flex min-h-11 items-center rounded-lg bg-[#c1ddff] px-4 text-sm font-semibold text-[#132444]"
                        href={renderTemplate(aviso.link.url, vars, { raw })}
                     >
                        {t(aviso.link.texto)}
                     </a>
                  </LinksDeExemplo>
               </section>
            )}
            <div aria-hidden className="mx-auto mt-6 h-1 w-20 rounded-full bg-[#9daac2]" />
         </section>
      </div>
   );
}
