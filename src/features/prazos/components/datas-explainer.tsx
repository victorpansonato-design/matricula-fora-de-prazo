import { SectionHeading } from "@/components/ui/section-heading";
import { CalendarX2, Hourglass, MonitorSmartphone, Trash2, UserX } from "lucide-react";
import type { ComponentType } from "react";

interface Item {
   icon: ComponentType<{ className?: string }>;
   quando: string;
   oQue: string;
   job?: boolean;
}

const ITENS: Item[] = [
   {
      icon: MonitorSmartphone,
      quando: "Fim da matrícula",
      oQue: "No dia seguinte, o botão “Finalizar matrícula” dos sistemas de origem passa a abrir o pedido de fora de prazo.",
   },
   {
      icon: CalendarX2,
      quando: "Fim da rematrícula",
      oQue: "Último dia para o veterano confirmar a rematrícula pelo portal, sem aprovação.",
   },
   {
      icon: Trash2,
      quando: "Limpeza (D+1)",
      oQue: "O job remove pré-matrículas não confirmadas e os boletos das parcelas listadas. O popup aparece no portal.",
      job: true,
   },
   {
      icon: Hourglass,
      quando: "Fim do fora de prazo",
      oQue: "Último dia para pedir. Cada pedido passa pela coordenação e pela integração manual no AVA.",
   },
   {
      icon: UserX,
      quando: "Encerramento (D+1)",
      oQue: "Quem não renovou tem o vínculo encerrado por não renovação e recebe o aviso por e-mail.",
      job: true,
   },
];

/** Resumo do efeito de cada data do calendário. */
export function DatasExplainer() {
   return (
      <section className="rounded-xl border border-border bg-surface p-5">
         <SectionHeading title="O que acontece em cada data" hint="Os prazos existem por causa da integração manual com o AVA." />
         <ol className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {ITENS.map((item, i) => (
               <li key={item.quando} className="flex gap-3 lg:flex-col lg:gap-2.5">
                  <span
                     className="grid size-8 shrink-0 place-items-center rounded-lg border border-border bg-card text-muted-foreground"
                     aria-hidden
                  >
                     <item.icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                     <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                        <span className="font-mono text-[11px] text-muted-foreground tabular">{i + 1}</span>
                        {item.quando}
                        {item.job ? (
                           <span className="rounded-[3px] bg-muted px-1 py-px text-[10px] font-medium text-muted-foreground">
                              automático
                           </span>
                        ) : null}
                     </p>
                     <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.oQue}</p>
                  </div>
               </li>
            ))}
         </ol>
      </section>
   );
}
