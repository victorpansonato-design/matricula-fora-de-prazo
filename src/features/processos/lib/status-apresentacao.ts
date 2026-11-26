import type { Status } from "../types/processo.schema";

/** Quem age em seguida, conforme a etapa gravada no processo. */
export const statusApresentacao: Record<Status, string> = {
   AGUARDANDO_ASSINATURA: "Com o aluno · assinar",
   AGUARDANDO_COORDENACAO: "Com a coordenação · decidir",
   AGUARDANDO_EFETIVACAO: "Com o responsável · efetivar",
   AGUARDANDO_AVA: "Com o AVA · liberar",
   CONCLUIDO: "Acesso liberado",
   NEGADO: "Pedido negado",
   CANCELADO: "Pedido cancelado",
};
