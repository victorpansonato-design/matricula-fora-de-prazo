export const processoKeys = {
   all: ["processos"] as const,
   list: () => [...processoKeys.all, "list"] as const,
   detail: (id: string) => [...processoKeys.all, "detail", id] as const,
};
