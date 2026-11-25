import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/ui/section-heading";
import type { ReactNode } from "react";

const REQUISICAO = `{
  "ra": "2604187",
  "nome": "LARISSA MENDES CARVALHO",
  "email": "2604187@escolas.anchieta.br",
  "celular": "(11) 98472-3316",
  "curso": "BACHARELADO EM ADMINISTRAÇÃO",
  "modalidade": "EAD",              // PRESENCIAL | HIBRIDO | EAD
  "serie": "1º SEMESTRE",
  "unidade": "POLO JUNDIAÍ - CENTRO",
  "tipo": "MATRICULA_CALOURO",      // ou PORTADOR_DE_DIPLOMA, RETORNO_AO_CURSO...
  "origem": "SISTEMA_MATRICULAS",   // ou SISTEMA_ANALISES
  "responsavel": {                  // colaborador logado (comissão)
    "nome": "Juliana Ferreira",
    "email": "juliana.ferreira@anchieta.br",
    "setor": "Captação"
  },
  "entradaId": "EADH-2026-4"
}`;

const RESPOSTA = `{
  "success": true,
  "data": {
    "id": "MFP-26-104231",          // protocolo
    "status": "AGUARDANDO_ASSINATURA",
    "prazoFinal": "2026-12-05",
    "coordenador": { "nome": "...", "email": "..." },
    "declaracao": { "enviadaEm": "2026-11-25T17:41:09" }
  }
}`;

function Bloco({ titulo, badge, children }: { titulo: string; badge: ReactNode; children: string }) {
   return (
      <div className="flex min-w-0 flex-col gap-2">
         <div className="flex items-center gap-2">
            {badge}
            <span className="font-mono text-[12.5px] font-medium text-foreground">{titulo}</span>
         </div>
         <pre className="overflow-x-auto rounded-lg border border-border bg-surface p-4 font-mono text-[11.5px] leading-relaxed text-foreground">
            {children}
         </pre>
      </div>
   );
}

/** Contrato que os sistemas de origem chamam para abrir o processo. */
export function ContratoIntegracao() {
   return (
      <section className="rounded-xl border border-border bg-card p-5">
         <SectionHeading
            title="Contrato de integração"
            hint="O que o Sistema de Matrículas e a Central acadêmica chamam quando a pessoa responde “Sim” no aviso de fora de prazo."
         />
         <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Bloco
               titulo="/processos"
               badge={
                  <Badge tone="primary" variant="solid" size="sm">
                     POST
                  </Badge>
               }
            >
               {REQUISICAO}
            </Bloco>
            <Bloco
               titulo="201 Created"
               badge={
                  <Badge tone="success" size="sm">
                     Resposta
                  </Badge>
               }
            >
               {RESPOSTA}
            </Bloco>
         </div>
         <ul className="mt-4 flex flex-col gap-1.5 text-[13px] leading-relaxed text-muted-foreground">
            <li>
               <strong className="font-medium text-foreground">409</strong> quando já existe processo em andamento para o mesmo RA na mesma
               entrada: o sistema de origem mostra o protocolo existente em vez de abrir outro.
            </li>
            <li>
               O aviso só aparece quando a data atual passa do <span className="font-mono text-[12px]">fimMatriculaRegular</span> da entrada
               (consulta em <span className="font-mono text-[12px]">GET /entradas</span>).
            </li>
            <li>
               Depois da aprovação, o sistema de origem envia <span className="font-mono text-[12px]">POST /processos/:id/efetivacao</span>{" "}
               quando a matrícula for efetivada.
            </li>
         </ul>
      </section>
   );
}
