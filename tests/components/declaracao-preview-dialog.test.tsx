import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { seedProcessos } from "@/features/processos/api/processo.seed";
import { DeclaracaoPreviewDialog } from "@/features/processos/components/declaracao-preview-dialog";

const assinado = seedProcessos().find(processo => processo.declaracao.assinadaEm)!;

function FilaComDeclaracao() {
   const [aberta, setAberta] = useState(false);
   return (
      <>
         <button onClick={() => setAberta(true)}>Ler declaração</button>
         <DeclaracaoPreviewDialog processo={aberta ? assinado : null} onClose={() => setAberta(false)} />
      </>
   );
}

describe("prévia da declaração", () => {
   it("foca o título ao abrir e devolve o foco à fila ao fechar com Escape", async () => {
      render(<FilaComDeclaracao />);
      const acionador = screen.getByRole("button", { name: "Ler declaração" });
      acionador.focus();
      fireEvent.click(acionador);
      const dialogo = screen.getByRole("dialog", { name: "Declaração de ciência" });
      expect(screen.getByRole("heading", { name: "Declaração de ciência" })).toHaveFocus();
      fireEvent.keyDown(dialogo, { key: "Escape" });
      await waitFor(() => expect(acionador).toHaveFocus());
      expect(screen.queryByRole("dialog")).toBeNull();
   });
});
