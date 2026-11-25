import { z } from "zod";

export const MOTIVO_MIN = 10;

export const MotivoNegativaSchema = z.object({
   motivo: z
      .string()
      .trim()
      .min(MOTIVO_MIN, `Descreva o motivo com pelo menos ${MOTIVO_MIN} caracteres.`)
      .max(600, "Use no máximo 600 caracteres."),
});

export type MotivoNegativa = z.infer<typeof MotivoNegativaSchema>;
