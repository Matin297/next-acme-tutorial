"use client";

import { BellIcon } from "@heroicons/react/24/outline";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";
import {
  useInfiniteNotificationsQuery,
  useIsMarkAsReadPending,
  useMarkAllNotificationsAsRead,
  useMarkNotificationAsRead,
  useNotificationsCount,
} from "@/features/notifications/queries";
import type { Notification } from "@/features/notifications/types";
import NotificationItem from "./notification-item";

export default function NotificationList({
  unreadCountInitial,
}: {
  unreadCountInitial: number;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [sentinel, setSentinel] = useState<HTMLDivElement | null>(null);

  const markAllAsRead = useMarkAllNotificationsAsRead();
  const markAsRead = useMarkNotificationAsRead();
  const isMarkAsReadPending = useIsMarkAsReadPending();

  const {
    data: { count: unreadCount },
  } = useNotificationsCount(unreadCountInitial, "unread");

  const containerRef = useRef<HTMLDivElement>(null);

  const {
    data,
    isPending: isNotificationsPending,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteNotificationsQuery(
    {
      pageSize: 3,
    },
    isOpen,
  );
  const notifications = data?.pages.flatMap((page) => page.data) ?? [];

  useEffect(() => {
    if (isNotificationsPending || !isOpen || !sentinel) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
          }
        });
      },
      {
        threshold: 0,
        root: containerRef.current,
        rootMargin: "0px 0px 100px 0px",
      },
    );

    observer.observe(sentinel);

    return () => {
      observer.disconnect();
    };
  }, [
    isOpen,
    sentinel,
    isNotificationsPending,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  ]);

  function handleMarkAsRead(notification: Notification) {
    if (isMarkAsReadPending) {
      return;
    }

    setIsOpen(false);

    if (notification.status !== "unread") {
      return;
    }

    markAsRead.mutate(notification.id);
  }

  function handleMarkAllAsRead() {
    if (isMarkAsReadPending || unreadCount === 0) {
      return;
    }

    setIsOpen(false);
    markAllAsRead.mutate();
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        render={
          <Button
            size="icon"
            variant="outline"
            className="rounded-full relative"
          />
        }
      >
        <BellIcon className="size-5" />
        {unreadCount > 0 && (
          <Badge className="absolute top-0 translate-y-[-20%] translate-x-[50%] right-0 rounded-full size-5">
            {unreadCount}
          </Badge>
        )}
      </PopoverTrigger>

      <PopoverContent className="w-80">
        <PopoverHeader className="flex flex-row items-center justify-between ">
          <PopoverTitle className="font-bold">Notifications</PopoverTitle>
          <Button
            size="sm"
            variant="ghost"
            disabled={isMarkAsReadPending || unreadCount === 0}
            onClick={handleMarkAllAsRead}
          >
            Mark all as read
          </Button>
        </PopoverHeader>

        <section
          ref={containerRef}
          className="max-h-96 overflow-y-auto scrollbar-none -mx-2.5"
        >
          {isNotificationsPending ? (
            <Spinner />
          ) : notifications.length === 0 ? (
            <p>You're all caught up!</p>
          ) : (
            <ul className="divide-y">
              {notifications.map((notification) => (
                <li key={notification.id} className="hover:bg-muted/50">
                  <NotificationItem
                    {...notification}
                    disabled={isMarkAsReadPending}
                    onClick={() => handleMarkAsRead(notification)}
                  />
                </li>
              ))}
              {isFetchingNextPage && (
                <li className="flex justify-center py-2">
                  <Spinner />
                </li>
              )}
            </ul>
          )}
          <div ref={setSentinel} className="h-px" aria-hidden="true" />
        </section>
      </PopoverContent>
    </Popover>
  );
}
