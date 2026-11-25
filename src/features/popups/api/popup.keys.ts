export const popupKeys = {
   all: ["popups"] as const,
   list: () => [...popupKeys.all, "list"] as const,
};
