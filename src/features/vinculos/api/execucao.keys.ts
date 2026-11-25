export const execucaoKeys = {
   all: ["execucoes"] as const,
   list: () => [...execucaoKeys.all, "list"] as const,
};
