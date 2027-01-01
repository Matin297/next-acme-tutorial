import type { NotificationStatus, TFetchNotificationsParams } from "./types";

export const notificationsKeys = {
  all: ["notifications"] as const,
  lists: () => [...notificationsKeys.all, "list"] as const,
  list: (params: Omit<TFetchNotificationsParams, "cursor">) =>
    [...notificationsKeys.lists(), { ...params }] as const,
  counts: () => [...notificationsKeys.all, "count"] as const,
  count: (status: NotificationStatus) =>
    [...notificationsKeys.counts(), { status }] as const,
  markAsRead: () => [...notificationsKeys.all, "mark-as-read"] as const,
};
