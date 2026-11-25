export const entradaKeys = {
   all: ["entradas"] as const,
   list: () => [...entradaKeys.all, "list"] as const,
};
