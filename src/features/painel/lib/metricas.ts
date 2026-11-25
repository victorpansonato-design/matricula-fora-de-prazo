import type { Processo } from "@/features/processos";

function horasEntre(a: string | null | undefined, b: string | null | undefined): number | null {
   if (!a || !b) return null;
   return (new Date(b).getTime() - new Date(a).getTime()) / 3_600_000;
}

function media(valores: (number | null)[]): number | null {
   const v = valores.filter((x): x is number => x !== null && x >= 0);
   if (!v.length) return null;
   return v.reduce((acc, x) => acc + x, 0) / v.length;
}

export interface TempoEtapa {
   key: string;
   label: string;
   horas: number | null;
   sla: number;
   amostra: number;
}

/** Tempo médio (horas corridas) que cada etapa levou nos processos que já passaram por ela. */
export function temposMedios(processos: Processo[]): TempoEtapa[] {
   const assin = processos.map(p => horasEntre(p.declaracao.enviadaEm, p.declaracao.assinadaEm));
   const coord = processos.map(p => horasEntre(p.coordenacao.notificadoEm, p.coordenacao.decididoEm));
   const efet = processos.map(p => (p.coordenacao.decisao === "APROVADO" ? horasEntre(p.coordenacao.decididoEm, p.efetivacao?.em) : null));
   const ava = processos.map(p => horasEntre(p.ava.recebidoEm, p.ava.concluidoEm));
   const count = (arr: (number | null)[]) => arr.filter(x => x !== null).length;
   return [
      { key: "assinatura", label: "Assinatura do aluno", horas: media(assin), sla: 48, amostra: count(assin) },
      { key: "coordenacao", label: "Decisão da coordenação", horas: media(coord), sla: 24, amostra: count(coord) },
      { key: "efetivacao", label: "Efetivação", horas: media(efet), sla: 24, amostra: count(efet) },
      { key: "ava", label: "Integração AVA", horas: media(ava), sla: 24, amostra: count(ava) },
   ];
}

/** Tempo total médio da abertura à liberação do acesso. */
export function cicloMedio(processos: Processo[]): number | null {
   return media(processos.map(p => horasEntre(p.abertoEm, p.ava.concluidoEm)));
}
