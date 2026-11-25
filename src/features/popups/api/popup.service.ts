import { seedPopups } from "@/features/popups/api/popup.seed";
import { PopupFormSchema, PopupListSchema, PopupSchema, type Popup, type PopupForm } from "@/features/popups/types/popup.schema";
import { createLocalCollection, latency } from "@/services/local-db/local-db";

const popups = createLocalCollection<Popup>("popups", seedPopups);

export const popupService = {
   /** Endpoint: GET /popups */
   async list(): Promise<Popup[]> {
      await latency();
      return PopupListSchema.parse(popups.all());
   },

   /** Endpoint: PUT /popups/:id */
   async save(input: PopupForm, autor: string): Promise<Popup> {
      await latency(400, 700);
      const form = PopupFormSchema.parse(input);
      const atual = popups.get(p => p.id === form.id);
      if (!atual) throw new Error("Popup não encontrado.");
      const popup: Popup = { ...atual, ...form, atualizadoPor: autor, atualizadoEm: new Date().toISOString() };
      return PopupSchema.parse(popups.upsert(popup, p => p.id));
   },
};
