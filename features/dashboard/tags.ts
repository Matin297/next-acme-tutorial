const prefix = "dashboard";

export const tags = {
  revenue: (userId: string) => `${prefix}-revenue-${userId}`,
  latestInvoices: (userId: string) => `${prefix}-latest-invoices-${userId}`,
  stats: (userId: string) => `${prefix}-stats-${userId}`,
};
