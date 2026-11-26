import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { ArrowLeft, ArrowRight, Check, ChevronRight, Clock3, ListChecks } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

const pedidos = [
   { nome: "Ana Costa", curso: "Administração", ra: "2600041", horas: 19 },
   { nome: "Bruno Melo", curso: "Ciências Contábeis", ra: "2600042", horas: 8 },
   { nome: "Cecília Lima", curso: "Administração", ra: "2600043", horas: 4 },
];

function Prototipo({ modo }: { modo: "expediente" | "mesa" | "trilha" }) {
   const [atual, setAtual] = useState(0);
   const [detalhe, setDetalhe] = useState(false);
   const p = pedidos[atual]!;
   function selecionar(i: number) { setAtual(i); setDetalhe(true); }
   return (
      <div className="flex min-w-0 flex-1 flex-col gap-4">
         {modo === "mesa" ? (
            <div className="rounded-xl bg-primary p-5 text-primary-foreground">
               <p className="text-sm">Pedido {atual + 1} de {pedidos.length}</p>
               <p className="mt-8 text-3xl font-semibold tracking-tight">{p.nome}</p>
               <p className="my-2">{p.curso}</p>
               <div className="mt-5 flex flex-wrap gap-2">
                  <Button variant="outline" className="text-foreground" onClick={() => setDetalhe(true)}>Conferir pedido</Button>
                  <Button variant="ghost" aria-label="Próximo pedido" onClick={() => { setAtual((atual + 1) % pedidos.length); setDetalhe(false); }}><ArrowRight /></Button>
               </div>
            </div>
         ) : (
            <div className={modo === "trilha" ? "border-l-2 border-accent pl-4" : "divide-y divide-border"}>
               {pedidos.map((item, i) => (
                  <button type="button" key={item.ra} onClick={() => selecionar(i)} className="flex min-h-16 w-full items-center gap-3 rounded-sm px-1 text-left hover:bg-surface">
                     {modo === "trilha" && <Clock3 className="size-4 shrink-0 text-primary" />}
                     <span className="min-w-0 flex-1">
                        {modo === "trilha" && <span className="block text-xs text-muted-foreground">Aguardando há {item.horas} h</span>}
                        <strong className="block font-semibold">{item.nome}</strong>
                        <span className="text-sm text-muted-foreground">{item.curso}</span>
                     </span>
                     {modo === "expediente" && <span className="text-xs tabular">{item.horas} h</span>}
                     <ChevronRight className="size-4" />
                  </button>
               ))}
            </div>
         )}
         {detalhe && (
            <div role="region" aria-label="Cabeçalho do processo simulado" className="rounded-lg bg-surface p-4">
               <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs">RA {p.ra}</span>
                  <Button size="sm" variant="ghost" onClick={() => setDetalhe(false)}>Fechar</Button>
               </div>
               {modo === "trilha" && <p className="mt-3 text-sm text-muted-foreground">Há {p.horas} h · Encaminhado para decisão</p>}
               {modo === "mesa" && <p className="mt-3 text-sm font-semibold text-primary">Decidir este pedido</p>}
               <h3 className={modo === "mesa" ? "mt-1 text-3xl font-semibold" : "mt-2 text-xl font-semibold"}>{p.nome}</h3>
               <p className="text-sm">{p.curso}</p>
               <p className="mt-3 flex items-center gap-2 text-sm text-primary"><ListChecks className="size-4" /> Com a coordenação · decidir</p>
            </div>
         )}
      </div>
   );
}

export default function DirecoesPage() {
   return <div className="grid gap-7">
      <PageHeader title="Direções de interface" description="Três formas de conferir os mesmos pedidos. Os dados e as interações são demonstrativos." />
      <div className="grid items-start gap-6 xl:grid-cols-3">
         {([
            ["expediente", "Expediente", "Compare a fila por aluno e tempo de espera."],
            ["mesa", "Mesa de decisão", "Concentre a leitura em um pedido por vez."],
            ["trilha", "Trilha de prazos", "Comece pelo pedido que espera há mais tempo."],
         ] as const).map(([modo, nome, texto]) => <section key={modo} className="grid gap-5 rounded-xl bg-card p-5 shadow-card">
            <header><h2 className="text-xl font-semibold">{nome}</h2><p className="mt-1 text-sm text-muted-foreground">{texto}</p></header>
            <Prototipo modo={modo} />
            {modo === "expediente" && <p className="flex items-center gap-2 text-sm"><Check className="size-4" /> Direção adotada</p>}
         </section>)}
      </div><Link to="/laboratorio" className="flex min-h-11 items-center gap-2 text-primary"><ArrowLeft className="size-4"/> Laboratório</Link>
   </div>;
}
