import { type InfiniteData, useInfiniteQuery } from "@tanstack/react-query";
import { notificationsKeys } from "./query-keys";
import type {
  NotificationsPage,
  TCursor,
  TFetchNotificationsParams,
} from "./types";

export function useInfiniteNotificationsQuery(
  filters: Omit<TFetchNotificationsParams, "cursor">,
) {
  return useInfiniteQuery<
    NotificationsPage,
    Error,
    InfiniteData<NotificationsPage>,
    ReturnType<typeof notificationsKeys.list>,
    TCursor | null
  >({
    initialPageParam: null,
    getNextPageParam: (lastPage) => {
      if (!lastPage.hasNextPage) {
        return undefined;
      }

      const lastNotification = lastPage.data.at(-1);

      if (!lastNotification) {
        return undefined;
      }

      return {
        id: lastNotification.id,
        createdAt: lastNotification.createdAt,
      };
    },
    queryKey: notificationsKeys.list(filters),
    queryFn: async ({ pageParam, queryKey }): Promise<NotificationsPage> => {
      const cursor = pageParam;
      const [, , keyParams] = queryKey;

      const searchParams = new URLSearchParams();

      if (keyParams.status) {
        searchParams.append("status", keyParams.status);
      }

      if (typeof keyParams.pageSize === "number") {
        searchParams.append("pageSize", `${keyParams.pageSize}`);
      }

      if (cursor) {
        searchParams.append("cursor", JSON.stringify(cursor));
      }

      const response = await fetch(`/api/notifications?${searchParams}`);

      if (!response.ok) {
        const { error } = await response.json();
        throw new Error(error || "Failed to fetch notifications");
      }

      return response.json();
    },
  });
}
