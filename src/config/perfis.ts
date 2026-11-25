/**
 * Perfis de acesso do sistema e o que cada um pode fazer.
 *
 * Em produção o perfil vem do SSO (`/funcionarios/me` → `perfis[]`). Quem tem
 * mais de um perfil (ex.: CX) alterna a visão pelo menu do usuário.
 */
export type Perfil = "ADMIN" | "CAPTACAO" | "ANALISES" | "SECRETARIA" | "COORDENACAO" | "AVA" | "SUPORTE";

export type Permissao =
   | "processo.iniciar"
   | "processo.reenviar-declaracao"
   | "processo.registrar-assinatura"
   | "processo.reenviar-coordenacao"
   | "processo.decidir"
   | "processo.efetivar"
   | "processo.cancelar"
   | "documento.conferir"
   | "ava.integrar"
   | "prazos.editar"
   | "popups.editar"
   | "comunicacoes.ver";

export interface Persona {
   perfil: Perfil;
   usuario: string;
   nome: string;
   email: string;
   setor: string;
   /** Rótulo curto do perfil no seletor. */
   rotulo: string;
   descricao: string;
   /** Cursos coordenados (perfil Coordenação). */
   cursos?: string[];
}

export const PERSONAS: Record<Perfil, Persona> = {
   ADMIN: {
      perfil: "ADMIN",
      usuario: "victor.pansonato",
      nome: "Victor Pansonato",
      email: "cx@anchieta.br",
      setor: "CX · Experiência do Aluno",
      rotulo: "CX · Gestão",
      descricao: "Visão completa, prazos, popups e comunicações",
   },
   CAPTACAO: {
      perfil: "CAPTACAO",
      usuario: "juliana.ferreira",
      nome: "Juliana Ferreira",
      email: "juliana.ferreira@anchieta.br",
      setor: "Captação · Matrículas",
      rotulo: "Captação",
      descricao: "Matrículas de calouros fora de prazo",
   },
   ANALISES: {
      perfil: "ANALISES",
      usuario: "patricia.lopes",
      nome: "Patrícia Lopes",
      email: "patricia.lopes@anchieta.br",
      setor: "Análises · Retorno e Portador de Diploma",
      rotulo: "Análises",
      descricao: "Retorno, portador de diploma e transferências",
   },
   SECRETARIA: {
      perfil: "SECRETARIA",
      usuario: "renata.campos",
      nome: "Renata Campos",
      email: "renata.campos@anchieta.br",
      setor: "Secretaria Acadêmica",
      rotulo: "Secretaria Acadêmica",
      descricao: "Declarações, rematrículas e vínculos",
   },
   COORDENACAO: {
      perfil: "COORDENACAO",
      usuario: "marcelo.antunes",
      nome: "Prof. Me. Marcelo Antunes",
      email: "coord.administracao@anchieta.br",
      setor: "Coordenação · Administração e Contábeis",
      rotulo: "Coordenação",
      descricao: "Aprovação dos pedidos do curso",
      cursos: ["BACHARELADO EM ADMINISTRAÇÃO", "BACHARELADO EM CIÊNCIAS CONTÁBEIS"],
   },
   AVA: {
      perfil: "AVA",
      usuario: "ingrid.macan",
      nome: "Ingrid Macan",
      email: "ingrid.macan@anchieta.br",
      setor: "Integração AVA",
      rotulo: "Integração AVA",
      descricao: "Inclusão manual das disciplinas no AVA",
   },
   SUPORTE: {
      perfil: "SUPORTE",
      usuario: "lucas.andrade",
      nome: "Lucas Andrade",
      email: "lucas.andrade@anchieta.br",
      setor: "Suporte ao Aluno",
      rotulo: "Suporte ao Aluno",
      descricao: "Consulta para atendimento",
   },
};

export const PERFIS_ORDEM: Perfil[] = ["ADMIN", "CAPTACAO", "ANALISES", "SECRETARIA", "COORDENACAO", "AVA", "SUPORTE"];

const PERMISSOES: Record<Perfil, Permissao[]> = {
   ADMIN: [
      "processo.iniciar",
      "processo.reenviar-declaracao",
      "processo.registrar-assinatura",
      "processo.reenviar-coordenacao",
      "processo.efetivar",
      "processo.cancelar",
      "documento.conferir",
      "ava.integrar",
      "prazos.editar",
      "popups.editar",
      "comunicacoes.ver",
   ],
   CAPTACAO: [
      "processo.iniciar",
      "processo.reenviar-declaracao",
      "processo.reenviar-coordenacao",
      "processo.efetivar",
      "processo.cancelar",
   ],
   ANALISES: [
      "processo.iniciar",
      "processo.reenviar-declaracao",
      "processo.reenviar-coordenacao",
      "processo.efetivar",
      "processo.cancelar",
   ],
   SECRETARIA: [
      "processo.iniciar",
      "processo.reenviar-declaracao",
      "processo.registrar-assinatura",
      "processo.reenviar-coordenacao",
      "processo.efetivar",
      "processo.cancelar",
      "documento.conferir",
      "prazos.editar",
   ],
   COORDENACAO: ["processo.decidir"],
   AVA: ["ava.integrar"],
   SUPORTE: [],
};

export function can(perfil: Perfil, permissao: Permissao): boolean {
   return PERMISSOES[perfil].includes(permissao);
}
