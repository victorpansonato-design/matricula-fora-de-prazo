import type { ComunicacaoVars } from "@/features/comunicacoes";
import { codigoEntrada, MODALIDADE_LABEL } from "@/features/prazos";
import { ORIGEM_LABEL, SLA_ASSINATURA_HORAS, SLA_AVA_HORAS, SLA_COORDENACAO_HORAS, TIPO_META } from "@/features/processos/lib/catalogo";
import type { Processo } from "@/features/processos/types/processo.schema";
import { firstName, formatDate, formatDateTime, hoursSince } from "@/lib/format";

/** Desde quando o processo está parado na etapa atual. */
export function etapaDesde(p: Processo): string {
   switch (p.status) {
      case "AGUARDANDO_ASSINATURA":
         return p.declaracao.enviadaEm;
      case "AGUARDANDO_COORDENACAO":
         return p.coordenacao.notificadoEm ?? p.atualizadoEm;
      case "AGUARDANDO_EFETIVACAO":
         return p.coordenacao.decididoEm ?? p.atualizadoEm;
      case "AGUARDANDO_AVA":
         return p.ava.recebidoEm ?? p.atualizadoEm;
      default:
         return p.atualizadoEm;
   }
}

export interface SlaInfo {
   horas: number;
   limite: number | null;
   vencido: boolean;
   /** 0–1 do consumo do SLA. */
   consumo: number;
}

export function slaDoProcesso(p: Processo): SlaInfo {
   const horas = hoursSince(etapaDesde(p));
   const limite =
      p.status === "AGUARDANDO_COORDENACAO"
         ? SLA_COORDENACAO_HORAS
         : p.status === "AGUARDANDO_AVA"
           ? SLA_AVA_HORAS
           : p.status === "AGUARDANDO_ASSINATURA"
             ? SLA_ASSINATURA_HORAS
             : p.status === "AGUARDANDO_EFETIVACAO"
               ? 24
               : null;
   return { horas, limite, vencido: limite !== null && horas >= limite, consumo: limite ? Math.min(1, horas / limite) : 0 };
}

export function formatHoras(horas: number): string {
   if (horas < 1) return "menos de 1 h";
   if (horas < 48) return `${horas} h`;
   const dias = Math.floor(horas / 24);
   return `${dias} dias`;
}

/** Variáveis para interpolar nos modelos de e-mail e push. */
export function processoVars(p: Processo): ComunicacaoVars {
   const meta = TIPO_META[p.tipo];
   return {
      NOME_ALUNO: p.aluno.nome,
      PRIMEIRO_NOME: firstName(p.aluno.nome),
      RA: p.aluno.ra,
      EMAIL_ALUNO: p.aluno.email,
      CURSO: p.curso,
      SERIE: p.serie,
      MODALIDADE: MODALIDADE_LABEL[p.modalidade],
      UNIDADE: p.unidade,
      ENTRADA: codigoEntrada(p.entradaCodigo, p.modalidade),
      TIPO: meta.label,
      ORIGEM: ORIGEM_LABEL[p.origem],
      PROTOCOLO: p.id,
      COORDENADOR: p.coordenador.nome,
      EMAIL_COORDENADOR: p.coordenador.email,
      RESPONSAVEL: p.responsavel.nome,
      EMAIL_RESPONSAVEL: p.responsavel.email,
      SETOR_RESPONSAVEL: p.responsavel.setor,
      SISTEMA_EFETIVACAO: meta.sistemaEfetivacao,
      DATA_SOLICITACAO: formatDateTime(p.abertoEm),
      DATA_ASSINATURA: formatDateTime(p.declaracao.assinadaEm),
      DATA_DECISAO: formatDateTime(p.coordenacao.decididoEm),
      PRAZO_FINAL: formatDate(p.prazoFinal),
      MOTIVO: p.coordenacao.motivo ?? p.cancelamento?.motivo ?? "",
      DISCIPLINAS: p.disciplinas.map(d => `${d.codigo} - ${d.nome}`).join("\n"),
      HORAS_AGUARDANDO: String(hoursSince(p.coordenacao.notificadoEm ?? p.abertoEm)),
   };
}

export function matchBusca(p: Processo, busca: string): boolean {
   if (!busca) return true;
   const q = busca.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
   const alvo = `${p.aluno.ra} ${p.aluno.nome} ${p.id} ${p.curso} ${p.responsavel.nome}`.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
   return alvo.includes(q);
}
