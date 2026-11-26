import type { Processo } from "@/features/processos/types/processo.schema";
import { formatDate, formatDateTime } from "@/lib/format";
import { easeOut, motionTiming } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { BadgeCheck, PenLine } from "lucide-react";
import { motion } from "motion/react";

/**
 * Declaração de matrícula fora de prazo — mesmo texto e diagramação do modelo
 * oficial da Secretaria Acadêmica (Centro Universitário Padre Anchieta).
 */
export function DeclaracaoDocumento({ processo, className }: { processo: Processo; className?: string }) {
   const { aluno, curso, declaracao } = processo;
   const assinada = !!declaracao.assinadaEm;

   return (
      <div
         className={cn("relative mx-auto w-full max-w-[560px] rounded-md border border-border bg-white text-[#111] shadow-md", className)}
      >
         <div className="px-5 pt-7 pb-7 font-serif text-[13px] leading-[1.75] sm:px-10 sm:pt-9 sm:pb-10">
            <p className="text-center text-[13.5px] font-bold tracking-wide">CENTRO UNIVERSITÁRIO PADRE ANCHIETA</p>
            <p className="mt-10 text-center text-[15px] font-bold tracking-[0.55em]">DECLARAÇÃO</p>

            <p className="mt-10 sm:text-justify sm:indent-10">
               Eu, <strong>{aluno.nome}</strong>, R.A. Nº <strong>{aluno.ra}</strong>, declaro, para os devidos fins, que estou ciente que,
               por ter sido autorizada e efetuada a minha matrícula fora de prazo no curso de <strong>{curso}</strong> tenho conhecimento de
               que já foram ministrados conteúdos e atividades no âmbito das disciplinas e assumo total responsabilidade no acompanhamento
               de todo o desenvolvimento dos conteúdos e das atividades que ainda serão ministrados.
            </p>
            <p className="mt-4 sm:text-justify sm:indent-10">
               Declaro, ainda, que tenho ciência de que não será dada qualquer atividade para reposição dos conteúdos ministrados e para
               compensação de notas ou pontos anteriores à data de deferimento da minha matrícula.
            </p>

            <p className="mt-10">
               Ciente em: <span className="font-mono tabular">{assinada ? formatDate(declaracao.assinadaEm) : "___/____/_____"}</span>.
            </p>

            <div className="mt-12 flex flex-col items-center">
               <div className="relative flex h-10 w-72 max-w-full items-end justify-center">
                  {assinada && declaracao.assinatura === "DIGITAL" ? (
                     <motion.span
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: motionTiming.enter, ease: easeOut }}
                        className="pb-1 font-[cursive] text-[20px] italic text-[#1f3f94]"
                     >
                        {aluno.nome
                           .split(" ")
                           .slice(0, 1)
                           .concat(aluno.nome.split(" ").slice(-1))
                           .map(n => n.charAt(0) + n.slice(1).toLowerCase())
                           .join(" ")}
                     </motion.span>
                  ) : null}
               </div>
               <div className="w-72 max-w-full border-t border-[#111]" />
               <p className="mt-1 text-center text-[12.5px] font-bold">- {aluno.nome} -</p>
            </div>
         </div>

         {assinada ? (
            <motion.div
               initial={{ opacity: 0, scale: 0.96 }}
               animate={{ opacity: 1, scale: 1 }}
               transition={{ duration: motionTiming.enter, ease: easeOut }}
               className="mx-6 mb-6 flex items-start gap-3 rounded-md border border-[#1f3f94]/25 bg-[#eef2fa] px-4 py-3 font-sans text-[11.5px] leading-snug text-[#1f3f94]"
            >
               <BadgeCheck className="mt-0.5 size-4 shrink-0" />
               <div>
                  <p className="font-semibold">
                     {declaracao.assinatura === "DIGITAL"
                        ? "Assinado eletronicamente pelo aluno"
                        : "Assinatura presencial registrada pela Secretaria Acadêmica"}
                  </p>
                  <p className="mt-0.5 font-mono text-[10.5px] tabular opacity-80">
                     {formatDateTime(declaracao.assinadaEm)}
                     {declaracao.ip ? ` · IP ${declaracao.ip}` : ""} · Protocolo {processo.id}
                  </p>
               </div>
            </motion.div>
         ) : (
            <div className="mx-6 mb-6 flex items-center gap-2 rounded-md border border-dashed border-[#c9a227] bg-[#fdf6dc] px-4 py-2.5 font-sans text-[11.5px] text-[#6b5314]">
               <PenLine className="size-3.5" />
               Aguardando assinatura do aluno · enviada em {formatDateTime(declaracao.enviadaEm)}
            </div>
         )}
      </div>
   );
}
