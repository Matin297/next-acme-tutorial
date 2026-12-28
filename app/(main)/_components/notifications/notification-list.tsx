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
import { useInfiniteNotificationsQuery } from "@/features/notifications/queries";
import NotificationItem from "./notification-item";

export default function NotificationList({
  unreadCount,
}: {
  unreadCount: number;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [sentinel, setSentinel] = useState<HTMLDivElement | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  const { data, isPending, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useInfiniteNotificationsQuery({
      pageSize: 3,
    });
  const notifications = data?.pages.flatMap((page) => page.data) ?? [];

  useEffect(() => {
    if (isPending || !isOpen || !sentinel) {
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
    isPending,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  ]);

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
        <PopoverHeader>
          <PopoverTitle className="font-bold">Notifications</PopoverTitle>
        </PopoverHeader>

        <section
          ref={containerRef}
          className="max-h-96 overflow-y-auto scrollbar-none -mx-2.5"
        >
          {isPending ? (
            <Spinner />
          ) : notifications.length === 0 ? (
            <p>You're all caught up!</p>
          ) : (
            <ul className="divide-y">
              {notifications.map((notification) => (
                <li key={notification.id} className="hover:bg-muted/50">
                  <NotificationItem {...notification} />
                </li>
              ))}
            </ul>
          )}
          <div ref={setSentinel} className="h-px" aria-hidden="true" />
        </section>
      </PopoverContent>
    </Popover>
  );
}
