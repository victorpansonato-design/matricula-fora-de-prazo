/**
 * Máquina de estados do processo de matrícula/rematrícula fora de prazo.
 *
 * Funções PURAS: recebem o processo + contexto (quando e quem) e devolvem o
 * próximo estado já com eventos de histórico e envios (e-mail/push) gerados.
 * O mesmo código alimenta o service (ações do usuário) e a carga inicial, então
 * o histórico mostrado na tela é sempre consistente com as regras.
 *
 * Fluxo:
 *   ABERTURA → AGUARDANDO_ASSINATURA → (aluno assina) → AGUARDANDO_COORDENACAO
 *   → (coordenação aprova por e-mail) → AGUARDANDO_EFETIVACAO
 *   → (responsável efetiva no sistema de origem) → AGUARDANDO_AVA
 *   → (Integração AVA dá o aceite) → CONCLUIDO
 *   Desvios: NEGADO (coordenação) · CANCELADO (responsável/secretaria)
 */
import type { ComunicacaoId } from "@/features/comunicacoes";
import type { Entrada } from "@/features/prazos";
import { cursoInfo, EQUIPE, SISTEMA, TIPO_META } from "@/features/processos/lib/catalogo";
import type {
   Canal,
   Disciplina,
   Envio,
   Evento,
   EventoTipo,
   NovoProcesso,
   Pessoa,
   Processo,
} from "@/features/processos/types/processo.schema";

export interface Ator {
   nome: string;
   setor: string;
}

export interface Ctx {
   at: string;
   ator: Ator;
}

let counter = 0;
function uid(prefix: string, at: string): string {
   counter += 1;
   return `${prefix}-${new Date(at).getTime().toString(36)}-${counter.toString(36)}`;
}

function addMinutes(iso: string, minutes: number): string {
   return new Date(new Date(iso).getTime() + minutes * 60_000).toISOString();
}

function evento(p: Processo, tipo: EventoTipo, ctx: Ctx, descricao: string, detalhe?: string): Processo {
   const novo: Evento = { id: uid("EV", ctx.at), tipo, em: ctx.at, ator: ctx.ator.nome, setor: ctx.ator.setor, descricao, detalhe };
   return { ...p, eventos: [...p.eventos, novo], atualizadoEm: ctx.at };
}

/** Situação de entrega coerente com a idade do envio. */
function situacaoPorIdade(at: string): Envio["situacao"] {
   const minutos = (Date.now() - new Date(at).getTime()) / 60_000;
   if (minutos > 180) return "LIDO";
   if (minutos > 2) return "ENTREGUE";
   return "ENVIADO";
}

function envio(p: Processo, templateId: ComunicacaoId, canais: Canal[], para: string, at: string): Processo {
   const novos: Envio[] = canais.map(canal => ({
      id: uid("EN", at),
      templateId,
      canal,
      para: canal === "PUSH" ? `App do Aluno · RA ${p.aluno.ra}` : para,
      em: at,
      situacao: situacaoPorIdade(at),
   }));
   return { ...p, envios: [...p.envios, ...novos] };
}

function disciplinasPara(curso: string, serie: string): Disciplina[] {
   const info = cursoInfo(curso);
   if (!info) return [];
   const semestre = Number.parseInt(serie, 10) || 1;
   const start = Math.min(Math.max(0, Math.floor((semestre - 1) / 2)), Math.max(0, info.disciplinas.length - 5));
   return info.disciplinas.slice(start, start + 5).map(([codigo, nome]) => ({ codigo, nome, integrada: false, integradaEm: null }));
}

/** Protocolo numérico de 7 dígitos (ex.: 1404195), no padrão dos protocolos da instituição. */
function protocolo(seq?: number): string {
   const numero = seq !== undefined ? 1_300_000 + seq : Math.floor(1_000_000 + Math.random() * 9_000_000);
   return String(numero);
}

/* ------------------------------------------------------------------ */
/* Abertura                                                            */
/* ------------------------------------------------------------------ */

export interface AbrirInput extends NovoProcesso {
   responsavel: Pessoa;
   entrada: Pick<Entrada, "id" | "codigo" | "fimForaDePrazo">;
   seq?: number;
}

export function abrir(input: AbrirInput, ctx: Ctx): Processo {
   const info = cursoInfo(input.curso);
   const meta = TIPO_META[input.tipo];
   let p: Processo = {
      id: protocolo(input.seq),
      aluno: { ra: input.ra, nome: input.nome.toUpperCase(), email: input.email, celular: input.celular },
      curso: input.curso,
      serie: input.serie,
      modalidade: input.modalidade,
      unidade: input.unidade,
      entradaId: input.entrada.id,
      entradaCodigo: input.entrada.codigo,
      prazoFinal: input.entrada.fimForaDePrazo,
      tipo: input.tipo,
      origem: input.origem,
      status: "AGUARDANDO_ASSINATURA",
      responsavel: input.responsavel,
      coordenador: info?.coordenador ?? { nome: "Coordenação do curso", email: "coordenacao@anchieta.br", setor: "Coordenação de curso" },
      abertoEm: ctx.at,
      atualizadoEm: ctx.at,
      declaracao: { enviadaEm: ctx.at, reenvios: 0, assinadaEm: null, assinatura: null, ip: null, conferidaEm: null, conferidaPor: null },
      coordenacao: { notificadoEm: null, lembretes: 0, decisao: null, decididoEm: null, decididoPor: null, canal: null, motivo: null },
      efetivacao: null,
      ava: { recebidoEm: null, concluidoEm: null, por: null },
      disciplinas: disciplinasPara(input.curso, input.serie),
      eventos: [],
      envios: [],
      cancelamento: null,
   };

   const origemTexto =
      input.origem === "PORTAL_ALUNO" || input.origem === "APP_ALUNO"
         ? "Aluno escolheu “Desejo seguir com minha rematrícula fora de prazo” no popup de vínculo encerrado."
         : `Processo iniciado ao finalizar a matrícula após o prazo (${meta.label.toLowerCase()}).`;

   p = evento(p, "ABERTURA", ctx, "Processo de matrícula fora de prazo aberto", origemTexto);
   if (input.tipo === "REMATRICULA") {
      p = envio(p, "ALUNO_SOLICITACAO_RECEBIDA", ["EMAIL"], p.aluno.email, ctx.at);
   }
   const envioCtx = { at: addMinutes(ctx.at, 1), ator: SISTEMA };
   p = evento(
      p,
      "DECLARACAO_ENVIADA",
      envioCtx,
      "Declaração enviada ao aluno para assinatura",
      "E-mail e push com o link de assinatura digital.",
   );
   p = envio(p, "ALUNO_DECLARACAO_ASSINATURA", ["EMAIL", "PUSH"], p.aluno.email, envioCtx.at);
   return p;
}

/* ------------------------------------------------------------------ */
/* Declaração                                                          */
/* ------------------------------------------------------------------ */

export function reenviarDeclaracao(p: Processo, ctx: Ctx): Processo {
   let next = evento(p, "DECLARACAO_REENVIADA", ctx, "Declaração reenviada ao aluno", "Lembrete por e-mail e push.");
   next = envio(next, "ALUNO_LEMBRETE_ASSINATURA", ["EMAIL", "PUSH"], p.aluno.email, ctx.at);
   return { ...next, declaracao: { ...next.declaracao, reenvios: next.declaracao.reenvios + 1 } };
}

export function assinar(p: Processo, ctx: Ctx, modo: "DIGITAL" | "PRESENCIAL", ip?: string): Processo {
   const ator = modo === "DIGITAL" ? { nome: p.aluno.nome, setor: "Aluno" } : ctx.ator;
   let next: Processo = {
      ...p,
      status: "AGUARDANDO_COORDENACAO",
      declaracao: { ...p.declaracao, assinadaEm: ctx.at, assinatura: modo, ip: modo === "DIGITAL" ? (ip ?? "189.112.47.20") : null },
   };
   next = evento(
      next,
      "DECLARACAO_ASSINADA",
      { at: ctx.at, ator },
      modo === "DIGITAL" ? "Declaração assinada digitalmente pelo aluno" : "Assinatura presencial registrada",
      modo === "DIGITAL" ? `Aceite eletrônico · IP ${next.declaracao.ip}` : `Registrada por ${ctx.ator.nome} na Secretaria Acadêmica.`,
   );
   const notifica = { at: addMinutes(ctx.at, 1), ator: SISTEMA };
   next = envio(next, "SECRETARIA_DECLARACAO_ASSINADA", ["EMAIL"], "secretaria.academica@anchieta.br", notifica.at);
   next = evento(
      next,
      "COORDENACAO_NOTIFICADA",
      notifica,
      "E-mail urgente enviado à coordenação",
      `Assunto: ${p.aluno.ra} - MATRÍCULA FORA DE PRAZO · para ${p.coordenador.email}`,
   );
   next = envio(next, "COORD_SOLICITACAO", ["EMAIL"], p.coordenador.email, notifica.at);
   return { ...next, coordenacao: { ...next.coordenacao, notificadoEm: notifica.at } };
}

export function conferirDocumento(p: Processo, ctx: Ctx): Processo {
   const next = evento(p, "DOCUMENTO_CONFERIDO", ctx, "Declaração conferida e arquivada na pasta do aluno");
   return { ...next, declaracao: { ...next.declaracao, conferidaEm: ctx.at, conferidaPor: ctx.ator.nome } };
}

/* ------------------------------------------------------------------ */
/* Coordenação                                                         */
/* ------------------------------------------------------------------ */

export function lembrarCoordenacao(p: Processo, ctx: Ctx): Processo {
   let next = evento(p, "COORDENACAO_LEMBRETE", ctx, "Lembrete enviado à coordenação", `Para ${p.coordenador.email}`);
   next = envio(next, "COORD_LEMBRETE", ["EMAIL"], p.coordenador.email, ctx.at);
   return { ...next, coordenacao: { ...next.coordenacao, lembretes: next.coordenacao.lembretes + 1 } };
}

export function decidir(p: Processo, ctx: Ctx, decisao: "APROVADO" | "NEGADO", canal: "EMAIL" | "SISTEMA", motivo?: string): Processo {
   const aprovado = decisao === "APROVADO";
   let next: Processo = {
      ...p,
      status: aprovado ? "AGUARDANDO_EFETIVACAO" : "NEGADO",
      coordenacao: {
         ...p.coordenacao,
         decisao,
         decididoEm: ctx.at,
         decididoPor: ctx.ator.nome,
         canal,
         motivo: motivo?.trim() ? motivo.trim() : null,
      },
   };
   next = evento(
      next,
      aprovado ? "APROVADO" : "NEGADO",
      ctx,
      aprovado ? "Matrícula fora de prazo aprovada pela coordenação" : "Matrícula fora de prazo negada pela coordenação",
      [canal === "EMAIL" ? "Decisão pelo botão do e-mail." : "Decisão pelo sistema.", motivo?.trim()].filter(Boolean).join(" "),
   );
   const notifica = { at: addMinutes(ctx.at, 1), ator: SISTEMA };
   next = evento(
      next,
      "RESPONSAVEL_NOTIFICADO",
      notifica,
      `Responsável notificado: ${p.responsavel.nome}`,
      aprovado ? `Seguir com a efetivação em ${TIPO_META[p.tipo].sistemaEfetivacao}.` : "Processo encerrado.",
   );
   next = envio(next, aprovado ? "RESP_APROVADO" : "RESP_NEGADO", ["EMAIL"], p.responsavel.email, notifica.at);
   next = evento(next, "ALUNO_NOTIFICADO", notifica, aprovado ? "Aluno avisado da aprovação" : "Aluno avisado da negativa");
   next = envio(next, aprovado ? "ALUNO_APROVADO" : "ALUNO_NEGADO", ["EMAIL", "PUSH"], p.aluno.email, notifica.at);
   return next;
}

/* ------------------------------------------------------------------ */
/* Efetivação e AVA                                                    */
/* ------------------------------------------------------------------ */

export function efetivar(p: Processo, ctx: Ctx): Processo {
   let next: Processo = { ...p, status: "AGUARDANDO_AVA", efetivacao: { em: ctx.at, por: ctx.ator.nome } };
   next = evento(next, "EFETIVADO", ctx, "Matrícula efetivada", `Em ${TIPO_META[p.tipo].sistemaEfetivacao}.`);
   const notifica = { at: addMinutes(ctx.at, 1), ator: SISTEMA };
   next = evento(next, "AVA_RECEBIDO", notifica, "Enviado para a fila de Integração AVA", `${EQUIPE.AVA.nome} notificada.`);
   next = envio(next, "AVA_NOVA_INTEGRACAO", ["EMAIL"], EQUIPE.AVA.email, notifica.at);
   return { ...next, ava: { ...next.ava, recebidoEm: notifica.at } };
}

export function marcarDisciplina(p: Processo, ctx: Ctx, codigo: string, integrada: boolean): Processo {
   const disciplinas = p.disciplinas.map(d => (d.codigo === codigo ? { ...d, integrada, integradaEm: integrada ? ctx.at : null } : d));
   const disc = p.disciplinas.find(d => d.codigo === codigo);
   const next = { ...p, disciplinas };
   if (!integrada || !disc) return { ...next, atualizadoEm: ctx.at };
   return evento(next, "AVA_DISCIPLINA", ctx, `Disciplina integrada no AVA`, `${disc.codigo} · ${disc.nome}`);
}

export function concluirAva(p: Processo, ctx: Ctx): Processo {
   const disciplinas = p.disciplinas.map(d => (d.integrada ? d : { ...d, integrada: true, integradaEm: ctx.at }));
   let next: Processo = { ...p, disciplinas, status: "CONCLUIDO", ava: { ...p.ava, concluidoEm: ctx.at, por: ctx.ator.nome } };
   next = evento(
      next,
      "AVA_CONCLUIDO",
      ctx,
      "Aceite da Integração AVA · acesso liberado",
      `${disciplinas.length} disciplinas disponíveis no AVA.`,
   );
   const notifica = { at: addMinutes(ctx.at, 1), ator: SISTEMA };
   next = evento(next, "ALUNO_NOTIFICADO", notifica, "Aluno avisado: acesso às disciplinas liberado", "E-mail e push com o link do AVA.");
   return envio(next, "ALUNO_ACESSO_LIBERADO", ["EMAIL", "PUSH"], p.aluno.email, notifica.at);
}

export function cancelar(p: Processo, ctx: Ctx, motivo: string): Processo {
   const next: Processo = { ...p, status: "CANCELADO", cancelamento: { em: ctx.at, por: ctx.ator.nome, motivo } };
   return evento(next, "CANCELADO", ctx, "Processo cancelado", motivo);
}
