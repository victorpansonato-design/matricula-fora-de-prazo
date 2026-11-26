import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { EmailPreview } from "@/features/comunicacoes/components/email-preview";
import { COMUNICACOES, DECLARACAO_TEXTO } from "@/features/comunicacoes/lib/catalogo";
import { renderTemplate } from "@/features/comunicacoes/lib/render";
import { EXEMPLO_VARS } from "@/features/comunicacoes/lib/variaveis";

describe("comunicações transacionais", () => {
   it("mostra a assinatura antes da íntegra, mesmo com a logo bloqueada", () => {
      render(<EmailPreview id="ALUNO_DECLARACAO_ASSINATURA" vars={EXEMPLO_VARS} />);
      const logo = screen.getByRole("img", { name: "UniAnchieta" });
      fireEvent.error(logo);
      const assinar = screen.getByRole("link", { name: "Ler e assinar declaração" });
      const integra = screen.getByText(renderTemplate(DECLARACAO_TEXTO, EXEMPLO_VARS));
      expect(assinar.compareDocumentPosition(integra) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      fireEvent.click(assinar);
      expect(screen.getByRole("dialog", { name: "Destino do link" })).toHaveTextContent(EXEMPLO_VARS.PROTOCOLO);
   });

   it("aguarda a mutação e permite uma única decisão", async () => {
      let finalizar!: () => void;
      const enviar = vi.fn(
         () =>
            new Promise<void>(resolver => {
               finalizar = resolver;
            }),
      );
      render(<EmailPreview id="COORD_SOLICITACAO" vars={EXEMPLO_VARS} onDecision={enviar} />);
      const aprovar = screen.getByRole("button", { name: "Aprovar" });
      fireEvent.click(aprovar);
      fireEvent.click(aprovar);
      expect(enviar).toHaveBeenCalledTimes(1);
      expect(screen.getByRole("dialog")).toHaveTextContent("Registrando decisão");
      expect(screen.queryByRole("heading", { name: "Matrícula aprovada" })).toBeNull();
      await act(async () => finalizar());
      expect(screen.getByRole("dialog", { name: "Matrícula aprovada" })).toBeVisible();
      fireEvent.click(screen.getByRole("button", { name: "Voltar ao e-mail" }));
      expect(aprovar).toBeDisabled();
   });

   it("conserva o motivo após erro e confirma a negativa após a nova tentativa", async () => {
      const motivo = "Aluno já perdeu as atividades avaliativas.";
      const enviar = vi.fn().mockRejectedValueOnce(new Error("Falha local. Tente novamente.")).mockResolvedValueOnce(undefined);
      render(<EmailPreview id="COORD_LEMBRETE" vars={EXEMPLO_VARS} onDecision={enviar} />);
      fireEvent.click(screen.getByRole("button", { name: "Negar" }));
      const campo = screen.getByRole("textbox", { name: /Motivo da negativa/ });
      fireEvent.change(campo, { target: { value: motivo } });
      const confirmar = screen.getByRole("button", { name: "Confirmar negativa" });
      await waitFor(() => expect(confirmar).toBeEnabled());
      fireEvent.click(confirmar);
      expect(await screen.findByRole("alert")).toHaveTextContent("Falha local");
      expect(campo).toHaveValue(motivo);
      fireEvent.click(confirmar);
      expect(await screen.findByRole("dialog", { name: "Matrícula negada" })).toHaveTextContent(motivo);
      expect(enviar).toHaveBeenCalledTimes(2);
      expect(enviar).toHaveBeenLastCalledWith("NEGADO", motivo);
   });

   it("mantém o histórico somente para consulta e identifica os canais", () => {
      render(<EmailPreview id="COORD_SOLICITACAO" vars={EXEMPLO_VARS} />);
      expect(screen.getByRole("button", { name: "Aprovar" })).toBeDisabled();
      for (const { email, push } of COMUNICACOES) {
         if (email) expect(email.preheader.length).toBeGreaterThan(0);
         if (push) {
            expect(renderTemplate(push.titulo, EXEMPLO_VARS).length).toBeLessThanOrEqual(40);
            expect(renderTemplate(push.corpo, EXEMPLO_VARS).length).toBeLessThanOrEqual(110);
         }
      }
   });
});
