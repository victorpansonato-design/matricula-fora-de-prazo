import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/ui/section-heading";
import { rotuloEntrada, type Entrada } from "@/features/prazos";
import { NAVY } from "@/features/popups/lib/popup.utils";
import type { PopupForm } from "@/features/popups/types/popup.schema";
import { EQUIPE, ORIGEM_LABEL, STATUS_META, TIPO_META } from "@/features/processos";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ArrowRight, CornerDownRight } from "lucide-react";
import type { ReactNode } from "react";

interface Efeito {
   gatilho: ReactNode;
   texto: ReactNode;
   tags?: string[];
   nivel?: 0 | 1;
}

function Chip({ children, variante }: { children: ReactNode; variante: "primario" | "secundario" | "neutro" }) {
   return (
      <span
         className={cn(
            "inline-flex max-w-full items-center rounded-lg px-2.5 py-1 text-[12px] font-semibold leading-tight",
            variante === "primario" && "text-white",
            variante === "secundario" && "border border-border bg-card text-primary",
            variante === "neutro" && "border border-border bg-muted text-foreground",
         )}
         style={variante === "primario" ? { backgroundColor: NAVY } : undefined}
      >
         <span className="line-clamp-2">{children}</span>
      </span>
   );
}

/** Mapa de cada botão do popup para o efeito no sistema. */
export function PopupEfeitos({ form, entrada, fim }: { form: PopupForm; entrada: Entrada | undefined; fim: string }) {
   const primario = form.botoes.find(b => b.estilo === "PRIMARIO");
   const navegar = form.botoes.find(b => b.acao === "APENAS_NAVEGAR");
   const ate = formatDate(fim);
   const status = STATUS_META.AGUARDANDO_ASSINATURA.label;
   const origens = `${ORIGEM_LABEL.PORTAL_ALUNO} ou ${ORIGEM_LABEL.APP_ALUNO}`;

   const efeitos: Efeito[] =
      form.id === "VINCULO_ENCERRADO"
         ? [
              {
                 gatilho: <Chip variante="primario">{primario?.rotulo}</Chip>,
                 texto: "Pede confirmação (Sim / Não) dentro do próprio popup.",
              },
              {
                 nivel: 1,
                 gatilho: <Chip variante="primario">Sim</Chip>,
                 texto: (
                    <>
                       Abre processo de <strong>{TIPO_META.REMATRICULA.label.toLowerCase()} fora de prazo</strong> (origem {origens}) com
                       status <strong>{status}</strong> na entrada {entrada ? rotuloEntrada(entrada) : "vigente"}. Envia a declaração de matrícula fora de
                       prazo por e-mail e push. Responsável: {TIPO_META.REMATRICULA.setor} ({EQUIPE.SECRETARIA[0].nome}). O popup não
                       aparece mais.
                    </>
                 ),
                 tags: ["Processo aberto", "E-mail + push"],
              },
              {
                 nivel: 1,
                 gatilho: <Chip variante="neutro">Não</Chip>,
                 texto: `Fecha o popup sem abrir processo. Volta no próximo acesso, até ${ate}.`,
              },
              {
                 gatilho: <Chip variante="secundario">{navegar?.rotulo}</Chip>,
                 texto: `Registra a resposta no histórico do aluno e libera o portal só para consulta: notas, boletos e documentos. A rematrícula continua bloqueada e o popup volta no próximo acesso, até ${ate}.`,
                 tags: ["Somente leitura"],
              },
           ]
         : [
              {
                 gatilho: <Chip variante="primario">{primario?.rotulo}</Chip>,
                 texto: "Pede confirmação (Sim / Não) dentro do próprio popup.",
              },
              {
                 nivel: 1,
                 gatilho: <Chip variante="primario">Sim</Chip>,
                 texto: (
                    <>
                       Abre processo de <strong>{TIPO_META.RETORNO_AO_CURSO.label.toLowerCase()}</strong> (origem {origens}) na fila de{" "}
                       {TIPO_META.RETORNO_AO_CURSO.setor} · Retorno ao Curso ({EQUIPE.ANALISES_RETORNO[0].nome}), que entra em contato com o
                       aluno para o próximo período. O aluno recebe a confirmação por e-mail e push. O popup não aparece mais.
                    </>
                 ),
                 tags: ["Processo aberto", "Contato da equipe"],
              },
              {
                 nivel: 1,
                 gatilho: <Chip variante="neutro">Não</Chip>,
                 texto: `Fecha o popup sem abrir processo. Volta no próximo acesso, até ${ate}.`,
              },
              {
                 gatilho: <Chip variante="secundario">{navegar?.rotulo}</Chip>,
                 texto: `Registra a resposta e mantém o portal em modo consulta: notas, boletos, documentos e histórico. O vínculo segue encerrado e o popup volta no próximo acesso, até ${ate}.`,
                 tags: ["Somente leitura"],
              },
           ];

   return (
      <section className="rounded-xl border border-border bg-card p-5">
         <SectionHeading
            title="O que acontece em cada resposta"
            hint="Efeito de cada botão no sistema. É o contrato que a TI implementa no portal e no app."
         />
         <ul className="mt-4 flex flex-col divide-y divide-border">
            {efeitos.map((e, i) => (
               <li
                  key={i}
                  className={cn(
                     "grid gap-2 py-3 md:grid-cols-[minmax(0,300px)_20px_1fr] md:items-start md:gap-3",
                     e.nivel === 1 && "md:pl-6",
                  )}
               >
                  <div className="flex min-w-0 items-center gap-1.5">
                     {e.nivel === 1 ? <CornerDownRight className="size-3.5 shrink-0 text-muted-foreground" /> : null}
                     {e.gatilho}
                  </div>
                  <ArrowRight className="mt-1.5 hidden size-4 text-muted-foreground md:block" />
                  <div className="flex flex-col gap-1.5">
                     <p className="text-[13px] leading-relaxed text-foreground">{e.texto}</p>
                     {e.tags ? (
                        <div className="flex flex-wrap gap-1.5">
                           {e.tags.map(t => (
                              <Badge key={t} size="sm" tone={t === "Somente leitura" ? "neutral" : "primary"} dot>
                                 {t}
                              </Badge>
                           ))}
                        </div>
                     ) : null}
                  </div>
               </li>
            ))}
         </ul>
      </section>
   );
}
