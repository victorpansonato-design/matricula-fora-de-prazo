import { AsyncState } from "@/components/ui/async-state";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Skeleton } from "@/components/ui/skeleton";
import { useEntradas } from "@/features/prazos";
import { contarSituacoes, entradaRotulo, proximaExecucao, semPedido, TIPO_EXECUCAO_LABEL } from "@/features/vinculos/lib/execucao.utils";
import type { ExecucaoDetalhada } from "@/features/vinculos/types/execucao.schema";
import { daysUntil, formatDate, formatDayMonth, formatNumber } from "@/lib/format";
import { CalendarClock } from "lucide-react";

interface ProximaExecucaoProps {
   execucoes: ExecucaoDetalhada[];
   selecionada: string;
   onVerAlunos: (execucaoId: string) => void;
}

function emDias(data: string): string {
   const dias = daysUntil(data);
   if (dias <= 0) return "hoje";
   if (dias === 1) return "amanhã";
   return `em ${dias} dias`;
}

/** Próximo job do calendário e quantos alunos ele deve atingir. */
export function ProximaExecucao({ execucoes, selecionada, onVerAlunos }: ProximaExecucaoProps) {
   const { data: entradas, isLoading, isError } = useEntradas();
   const proxima = entradas ? proximaExecucao(entradas) : null;

   return (
      <AsyncState
         isLoading={isLoading}
         isError={isError}
         isEmpty={!proxima}
         loading={<Skeleton className="h-[72px] rounded-lg bg-muted" />}
         error={null}
         empty={null}
      >
         {proxima ? <Conteudo proxima={proxima} execucoes={execucoes} selecionada={selecionada} onVerAlunos={onVerAlunos} /> : null}
      </AsyncState>
   );
}

function Conteudo({
   proxima,
   execucoes,
   selecionada,
   onVerAlunos,
}: ProximaExecucaoProps & { proxima: NonNullable<ReturnType<typeof proximaExecucao>> }) {
   const { entrada, tipo, data } = proxima;
   const rotulo = entradaRotulo({ entradaNome: entrada.nome, entradaCodigo: entrada.codigo });
   const titulo = (
      <>
         Próxima execução · {TIPO_EXECUCAO_LABEL[tipo]} · {formatDate(data)} <span className="font-normal">({emDias(data)})</span>
      </>
   );

   if (tipo === "LIMPEZA_PRE_MATRICULA") {
      return (
         <Callout icon={CalendarClock} title={titulo}>
            {rotulo}: pré-matrículas não confirmadas até {formatDate(entrada.fimRematriculaRegular)} serão removidas
            {entrada.parcelasRemovidas.length > 0 ? `, com os boletos de ${entrada.parcelasRemovidas.join(", ")}` : ""}. O popup passa a
            aparecer no portal no mesmo dia.
         </Callout>
      );
   }

   const limpeza = execucoes.find(e => e.tipo === "LIMPEZA_PRE_MATRICULA" && e.entradaId === entrada.id);
   if (!limpeza) {
      return (
         <Callout icon={CalendarClock} title={titulo}>
            {rotulo}: quem não renovar até {formatDate(entrada.fimForaDePrazo)} terá o vínculo encerrado por não renovação.
         </Callout>
      );
   }

   const c = contarSituacoes(limpeza.alunos);
   const pendentes = semPedido(c);

   return (
      <Callout icon={CalendarClock} tone="warning" title={titulo}>
         <span className="block">
            {rotulo}: <strong className="font-semibold tabular">{formatNumber(pendentes)} alunos</strong> da limpeza de{" "}
            {formatDayMonth(limpeza.executadaEm)} ainda não pediram rematrícula ({formatNumber(c.SEM_ACESSO)} sem acesso ao portal,{" "}
            {formatNumber(c.VISUALIZOU)} viram o popup sem responder e {formatNumber(c.APENAS_NAVEGAR)} escolheram apenas navegar). O fora
            de prazo vai até {formatDate(entrada.fimForaDePrazo)}.
         </span>
         {limpeza.id !== selecionada ? (
            <Button variant="link" className="mt-1 h-auto p-0 text-sm text-current underline" onClick={() => onVerAlunos(limpeza.id)}>
               Ver esses alunos
            </Button>
         ) : null}
      </Callout>
   );
}
