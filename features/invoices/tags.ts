const prefix = "invoices";

export const tags = {
  invoice: (userId: string, id: string) => `${prefix}-${userId}-${id}`,
};
