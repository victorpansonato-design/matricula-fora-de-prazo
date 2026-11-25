import { seedProcessos } from "@/features/processos/api/processo.seed";
import * as T from "@/features/processos/lib/transicoes";
import { ProcessoListSchema, ProcessoSchema, type Processo } from "@/features/processos/types/processo.schema";
import { createLocalCollection, latency } from "@/services/local-db/local-db";

const processos = createLocalCollection<Processo>("processos", seedProcessos);

function nowIso() {
   return new Date().toISOString();
}

function mutate(id: string, apply: (p: Processo) => Processo): Processo {
   const updated = processos.update(p => p.id === id, apply);
   if (!updated) throw new Error(`Processo ${id} não encontrado`);
   return ProcessoSchema.parse(updated);
}

export const processoService = {
   /** Endpoint: GET /processos */
   async list(): Promise<Processo[]> {
      await latency();
      const all = processos.all().sort((a, b) => b.atualizadoEm.localeCompare(a.atualizadoEm));
      return ProcessoListSchema.parse(all);
   },

   /** Endpoint: GET /processos/:id */
   async get(id: string): Promise<Processo> {
      await latency(150, 300);
      const found = processos.get(p => p.id === id);
      if (!found) throw new Error("Processo não encontrado");
      return ProcessoSchema.parse(found);
   },

   /**
    * Endpoint: POST /processos
    * Chamado pelos sistemas de origem (Matrículas, Central acadêmica, Portal/App)
    * quando o usuário confirma "Sim" no aviso de matrícula fora de prazo.
    */
   async abrir(input: T.AbrirInput, ator: T.Ator): Promise<Processo> {
      await latency(450, 800);
      const existente = processos.get(
         p => p.aluno.ra === input.ra && p.entradaId === input.entrada.id && !["NEGADO", "CANCELADO"].includes(p.status),
      );
      if (existente) throw new Error(`Já existe o processo ${existente.id} em andamento para o RA ${input.ra} nesta entrada.`);
      const processo = T.abrir(input, { at: nowIso(), ator });
      return ProcessoSchema.parse(processos.upsert(processo, p => p.id));
   },

   /** Endpoint: POST /processos/:id/declaracao/reenvio */
   async reenviarDeclaracao(id: string, ator: T.Ator) {
      await latency();
      return mutate(id, p => T.reenviarDeclaracao(p, { at: nowIso(), ator }));
   },

   /** Endpoint: POST /processos/:id/declaracao/assinatura  (webhook da assinatura digital ou registro presencial) */
   async assinar(id: string, ator: T.Ator, modo: "DIGITAL" | "PRESENCIAL") {
      await latency(400, 700);
      return mutate(id, p => T.assinar(p, { at: nowIso(), ator }, modo));
   },

   /** Endpoint: POST /processos/:id/declaracao/conferencia */
   async conferir(id: string, ator: T.Ator) {
      await latency();
      return mutate(id, p => T.conferirDocumento(p, { at: nowIso(), ator }));
   },

   /** Endpoint: POST /processos/:id/coordenacao/lembrete */
   async lembrarCoordenacao(id: string, ator: T.Ator) {
      await latency();
      return mutate(id, p => T.lembrarCoordenacao(p, { at: nowIso(), ator }));
   },

   /**
    * Endpoint: POST /processos/:id/decisao
    * Também recebido pelo link assinado dos botões Aprovar/Negar do e-mail.
    */
   async decidir(id: string, ator: T.Ator, decisao: "APROVADO" | "NEGADO", canal: "EMAIL" | "SISTEMA", motivo?: string) {
      await latency(500, 800);
      const atual = processos.get(p => p.id === id);
      if (atual?.status !== "AGUARDANDO_COORDENACAO") throw new Error("Este pedido já foi decidido.");
      // Pelo botão do e-mail quem decide é sempre o coordenador destinatário.
      return mutate(id, p => {
         const quem = canal === "EMAIL" ? { nome: p.coordenador.nome, setor: "Coordenação de curso" } : ator;
         return T.decidir(p, { at: nowIso(), ator: quem }, decisao, canal, motivo);
      });
   },

   /** Endpoint: POST /processos/:id/efetivacao  (sinal do sistema de origem) */
   async efetivar(id: string, ator: T.Ator) {
      await latency(450, 750);
      return mutate(id, p => T.efetivar(p, { at: nowIso(), ator }));
   },

   /** Endpoint: PATCH /processos/:id/disciplinas/:codigo */
   async marcarDisciplina(id: string, ator: T.Ator, codigo: string, integrada: boolean) {
      await latency(120, 260);
      return mutate(id, p => T.marcarDisciplina(p, { at: nowIso(), ator }, codigo, integrada));
   },

   /** Endpoint: POST /processos/:id/ava/aceite  → dispara e-mail + push ao aluno */
   async concluirAva(id: string, ator: T.Ator) {
      await latency(500, 850);
      return mutate(id, p => T.concluirAva(p, { at: nowIso(), ator }));
   },

   /** Endpoint: POST /processos/:id/cancelamento */
   async cancelar(id: string, ator: T.Ator, motivo: string) {
      await latency();
      return mutate(id, p => T.cancelar(p, { at: nowIso(), ator }, motivo));
   },
};
