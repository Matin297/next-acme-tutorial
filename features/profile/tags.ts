const prefix = "profile";

export const tags = {
  profile: (userId: string) => `${prefix}-${userId}`,
};
