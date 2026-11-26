import { processoKeys } from "@/features/processos/api/processo.keys";
import { processoService } from "@/features/processos/api/processo.service";
import type { AbrirInput, Ator } from "@/features/processos/lib/transicoes";
import type { Processo } from "@/features/processos/types/processo.schema";
import { handleApiError } from "@/services/api";
import { usePersona } from "@/stores/perfil.store";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

type Action =
   | { type: "reenviar-declaracao" }
   | { type: "assinar-presencial" }
   | { type: "assinar-digital" }
   | { type: "conferir" }
   | { type: "lembrar-coordenacao" }
   | { type: "decidir"; decisao: "APROVADO" | "NEGADO"; canal: "EMAIL" | "SISTEMA"; motivo?: string }
   | { type: "efetivar" }
   | { type: "disciplina"; codigo: string; integrada: boolean }
   | { type: "concluir-ava" }
   | { type: "cancelar"; motivo: string };

function run(id: string, action: Action, ator: Ator): Promise<Processo> {
   switch (action.type) {
      case "reenviar-declaracao":
         return processoService.reenviarDeclaracao(id, ator);
      case "assinar-presencial":
         return processoService.assinar(id, ator, "PRESENCIAL");
      case "assinar-digital":
         return processoService.assinar(id, ator, "DIGITAL");
      case "conferir":
         return processoService.conferir(id, ator);
      case "lembrar-coordenacao":
         return processoService.lembrarCoordenacao(id, ator);
      case "decidir":
         return processoService.decidir(id, ator, action.decisao, action.canal, action.motivo);
      case "efetivar":
         return processoService.efetivar(id, ator);
      case "disciplina":
         return processoService.marcarDisciplina(id, ator, action.codigo, action.integrada);
      case "concluir-ava":
         return processoService.concluirAva(id, ator);
      case "cancelar":
         return processoService.cancelar(id, ator, action.motivo);
   }
}

function successMessage(action: Action, p: Processo): { title: string; description?: string } | null {
   const quem = `${p.aluno.ra} · ${p.aluno.nome}`;
   switch (action.type) {
      case "reenviar-declaracao":
         return { title: "Declaração reenviada", description: `E-mail e push enviados para ${quem}.` };
      case "assinar-presencial":
      case "assinar-digital":
         return { title: "Assinatura registrada", description: `E-mail urgente enviado para ${p.coordenador.email}.` };
      case "conferir":
         return { title: "Declaração conferida", description: "Documento arquivado na pasta do aluno." };
      case "lembrar-coordenacao":
         return { title: "Lembrete enviado à coordenação", description: p.coordenador.email };
      case "decidir":
         return action.decisao === "APROVADO"
            ? { title: "Matrícula fora de prazo aprovada", description: `${p.responsavel.nome} foi notificado(a) para efetivar.` }
            : { title: "Pedido negado", description: "Aluno e responsável foram avisados." };
      case "efetivar":
         return { title: "Matrícula efetivada", description: "Enviado para a fila de Integração AVA." };
      case "disciplina":
         return null;
      case "concluir-ava":
         return { title: "Acesso liberado", description: `E-mail e push enviados para ${quem}.` };
      case "cancelar":
         return { title: "Processo cancelado" };
   }
}

/** Todas as ações sobre um processo passam por aqui: um ponto de invalidação e feedback. */
export function useProcessoAction() {
   const queryClient = useQueryClient();
   const persona = usePersona();
   const ator: Ator = { nome: persona.nome, setor: persona.setor };

   return useMutation({
      mutationFn: ({ id, action }: { id: string; action: Action }) => run(id, action, ator),
      onSuccess: (processo, { action }) => {
         queryClient.setQueryData(processoKeys.detail(processo.id), processo);
         queryClient.setQueryData<Processo[]>(processoKeys.list(), old => old?.map(p => (p.id === processo.id ? processo : p)));
         const msg = successMessage(action, processo);
         if (msg) toast.success(msg.title, { description: msg.description });
      },
      onError: error => handleApiError({ error, title: "Não foi possível concluir a ação" }),
   });
}

export function useAbrirProcesso({ erroInline = false } = {}) {
   const queryClient = useQueryClient();
   const persona = usePersona();
   return useMutation({
      mutationFn: (input: AbrirInput) => processoService.abrir(input, { nome: persona.nome, setor: persona.setor }),
      onSuccess: processo => {
         queryClient.setQueryData<Processo[]>(processoKeys.list(), old => (old ? [processo, ...old] : old));
         queryClient.invalidateQueries({ queryKey: processoKeys.list() });
         toast.success(`Processo ${processo.id} aberto`, { description: "Envio da declaração registrado na simulação." });
      },
      onError: erroInline ? undefined : error => handleApiError({ error, title: "Não foi possível abrir o processo" }),
   });
}

export type ProcessoAction = Action;
