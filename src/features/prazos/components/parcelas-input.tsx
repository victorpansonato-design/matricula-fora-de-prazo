import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState, type KeyboardEvent } from "react";

const COMPETENCIA = /^(0[1-9]|1[0-2])\/(20\d{2})$/;

function ordenar(lista: string[]): string[] {
   const chave = (c: string) => `${c.slice(3)}${c.slice(0, 2)}`;
   return [...lista].sort((a, b) => chave(a).localeCompare(chave(b)));
}

/** Máscara MM/AAAA enquanto digita. */
function mascarar(valor: string): string {
   const digitos = valor.replace(/\D/g, "").slice(0, 6);
   return digitos.length > 2 ? `${digitos.slice(0, 2)}/${digitos.slice(2)}` : digitos;
}

interface ParcelasInputProps {
   id?: string;
   value: string[];
   onChange: (value: string[]) => void;
   invalid?: boolean;
}

/** Campo de chips para competências (MM/AAAA). Enter adiciona; Backspace no campo vazio remove a última. */
export function ParcelasInput({ id, value, onChange, invalid }: ParcelasInputProps) {
   const [texto, setTexto] = useState("");
   const [erro, setErro] = useState<string | null>(null);

   function adicionar() {
      const competencia = texto.trim();
      if (!competencia) return;
      if (!COMPETENCIA.test(competencia)) {
         setErro("Use o formato MM/AAAA");
         return;
      }
      if (value.includes(competencia)) {
         setErro(`${competencia} já está na lista`);
         return;
      }
      onChange(ordenar([...value, competencia]));
      setTexto("");
      setErro(null);
   }

   function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
      if (event.key === "Enter" || event.key === ",") {
         event.preventDefault();
         adicionar();
      } else if (event.key === "Backspace" && !texto && value.length > 0) {
         onChange(value.slice(0, -1));
      }
   }

   return (
      <div>
         <div
            className={cn(
               "flex min-h-10 w-full flex-wrap items-center gap-1.5 rounded-md border bg-background px-2 py-1.5 text-sm ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
               invalid || erro ? "border-destructive" : "border-border",
            )}
         >
            <AnimatePresence initial={false}>
               {value.map(p => (
                  <motion.span
                     key={p}
                     layout
                     initial={{ opacity: 0, scale: 0.9 }}
                     animate={{ opacity: 1, scale: 1 }}
                     exit={{ opacity: 0, scale: 0.9 }}
                     transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                     className="inline-flex items-center gap-1 rounded-full bg-primary-soft py-0.5 pr-1 pl-2.5 font-mono text-xs text-primary tabular"
                  >
                     {p}
                     <button
                        type="button"
                        onClick={() => onChange(value.filter(v => v !== p))}
                        className="grid size-4 cursor-pointer place-items-center rounded-full hover:bg-primary/15 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        aria-label={`Remover ${p}`}
                     >
                        <X className="size-3" aria-hidden />
                     </button>
                  </motion.span>
               ))}
            </AnimatePresence>
            <input
               id={id}
               value={texto}
               inputMode="numeric"
               onChange={e => {
                  setTexto(mascarar(e.target.value));
                  setErro(null);
               }}
               onKeyDown={onKeyDown}
               onBlur={adicionar}
               placeholder={value.length ? "" : "MM/AAAA e Enter"}
               className="h-7 min-w-28 flex-1 bg-transparent px-1 font-mono text-sm outline-none placeholder:font-sans placeholder:text-muted-foreground"
               aria-describedby={id ? `${id}-hint` : undefined}
            />
         </div>
         <p id={id ? `${id}-hint` : undefined} className={cn("mt-1.5 text-xs", erro ? "text-destructive" : "text-muted-foreground")}>
            {erro ?? "Competências cujos boletos são removidos junto com a pré-matrícula."}
         </p>
      </div>
   );
}
