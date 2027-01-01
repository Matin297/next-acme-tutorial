import {
  type InfiniteData,
  useInfiniteQuery,
  useIsMutating,
  useMutation,
  useQuery,
} from "@tanstack/react-query";
import { markAllAsRead, markAsRead } from "./actions";
import { notificationsKeys } from "./query-keys";
import type {
  Notification,
  NotificationStatus,
  NotificationsPage,
  TCursor,
  TFetchNotificationsParams,
} from "./types";

type ListQueryData = Omit<NotificationsPage, "data"> & {
  data: Notification[];
};

export function useInfiniteNotificationsQuery(
  filters: Omit<TFetchNotificationsParams, "cursor">,
  enabled: boolean = true,
) {
  return useInfiniteQuery<
    ListQueryData,
    Error,
    InfiniteData<ListQueryData>,
    ReturnType<typeof notificationsKeys.list>,
    TCursor | null
  >({
    enabled,
    staleTime: 0,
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
    queryFn: async ({ pageParam, queryKey }): Promise<ListQueryData> => {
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

type CountQueryData = {
  count: number;
};

export function useNotificationsCount(
  initialCount: number,
  status: NotificationStatus,
) {
  return useQuery<
    CountQueryData,
    Error,
    CountQueryData,
    ReturnType<typeof notificationsKeys.count>
  >({
    refetchInterval: 15 * 60 * 1000, // 15 minutes
    refetchIntervalInBackground: false,
    initialData: { count: initialCount },
    queryKey: notificationsKeys.count(status),
    queryFn: async ({ queryKey }) => {
      const [, , keyParams] = queryKey;
      const searchParams = new URLSearchParams();

      if (keyParams.status) {
        searchParams.append("status", keyParams.status);
      }

      const response = await fetch(`/api/notifications/count?${searchParams}`);

      if (!response.ok) {
        const { error } = await response.json();
        throw new Error(error || "Failed to fetch notifications");
      }

      return response.json();
    },
  });
}

export function useMarkNotificationAsRead() {
  return useMutation({
    mutationFn: markAsRead,
    mutationKey: notificationsKeys.markAsRead(),
    onMutate: async (notificationId, context) => {
      await Promise.all([
        context.client.cancelQueries({
          queryKey: notificationsKeys.lists(),
        }),
        context.client.cancelQueries({
          queryKey: notificationsKeys.count("unread"),
        }),
      ]);

      context.client.setQueryData<CountQueryData>(
        notificationsKeys.count("unread"),
        (prevData) => {
          if (!prevData) {
            return prevData;
          }

          return {
            count: Math.max(prevData.count - 1, 0),
          };
        },
      );

      context.client.setQueriesData<InfiniteData<ListQueryData>>(
        { queryKey: notificationsKeys.lists() },
        (prevData) => {
          if (!prevData) {
            return prevData;
          }

          return {
            ...prevData,
            pages: prevData.pages.map((page) => ({
              ...page,
              data: page.data.map((notification) => {
                if (notification.id === notificationId) {
                  return {
                    ...notification,
                    status: "read",
                  };
                }
                return notification;
              }),
            })),
          };
        },
      );
    },
    onError: (_error, notificationId, _onMutateResult, context) => {
      context.client.setQueryData<CountQueryData>(
        notificationsKeys.count("unread"),
        (prevData) => {
          if (!prevData) {
            return prevData;
          }

          return {
            count: prevData.count + 1,
          };
        },
      );

      context.client.setQueriesData<InfiniteData<ListQueryData>>(
        { queryKey: notificationsKeys.lists() },
        (prevData) => {
          if (!prevData) {
            return prevData;
          }

          return {
            ...prevData,
            pages: prevData.pages.map((page) => ({
              ...page,
              data: page.data.map((notification) => {
                if (notification.id === notificationId) {
                  return {
                    ...notification,
                    status: "unread",
                  };
                }
                return notification;
              }),
            })),
          };
        },
      );
    },
    onSettled: (_data, _error, _variables, _onMutateResult, context) => {
      if (
        context.client.isMutating({
          mutationKey: notificationsKeys.markAsRead(),
        }) === 1
      ) {
        return Promise.all([
          context.client.invalidateQueries({
            queryKey: notificationsKeys.lists(),
          }),
          context.client.invalidateQueries({
            queryKey: notificationsKeys.counts(),
          }),
        ]);
      }
    },
  });
}

export function useMarkAllNotificationsAsRead() {
  return useMutation({
    mutationKey: notificationsKeys.markAsRead(),
    mutationFn: markAllAsRead,
    onMutate: async (_variables, context) => {
      await Promise.all([
        context.client.cancelQueries({
          queryKey: notificationsKeys.lists(),
        }),
        context.client.cancelQueries({
          queryKey: notificationsKeys.count("unread"),
        }),
      ]);

      context.client.setQueryData<CountQueryData>(
        notificationsKeys.count("unread"),
        (prevData) => {
          if (!prevData) {
            return prevData;
          }

          return {
            count: 0,
          };
        },
      );

      context.client.setQueriesData<InfiniteData<ListQueryData>>(
        { queryKey: notificationsKeys.lists() },
        (prevData) => {
          if (!prevData) {
            return prevData;
          }

          return {
            ...prevData,
            pages: prevData.pages.map((page) => ({
              ...page,
              data: page.data.map((notification) => {
                if (notification.status === "unread") {
                  return {
                    ...notification,
                    status: "read",
                  };
                }

                return notification;
              }),
            })),
          };
        },
      );
    },
    onSettled: (_data, _error, _variables, _onMutateResult, context) => {
      if (
        context.client.isMutating({
          mutationKey: notificationsKeys.markAsRead(),
        }) === 1
      ) {
        return Promise.all([
          context.client.invalidateQueries({
            queryKey: notificationsKeys.lists(),
          }),
          context.client.invalidateQueries({
            queryKey: notificationsKeys.counts(),
          }),
        ]);
      }
    },
  });
}

export const useIsMarkAsReadPending = () =>
  useIsMutating({ mutationKey: notificationsKeys.markAsRead() }) > 0;
