const prefix = "customers";

export const tags = {
  options: (userId: string) => `${prefix}-options-${userId}`,
};
