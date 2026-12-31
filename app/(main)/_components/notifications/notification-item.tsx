import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import {
  NOTIFICATION_LINKS,
  type Notification,
} from "@/features/notifications/types";
import { cn, formatNumber } from "@/lib/utils";

type NotificationItemProps = Notification & {
  onClick: VoidFunction;
};

export default function NotificationItem({
  meta,
  type,
  status,
  createdAt,
  onClick,
}: NotificationItemProps) {
  function getNotificationContent() {
    switch (type) {
      case "invoice_paid":
        return (
          <section>
            <h6>Invoice paid</h6>
            <p className="text-muted-foreground">
              An invoice payment{" "}
              {typeof meta?.invoiceAmount === "number"
                ? `of $${formatNumber(meta.invoiceAmount)}`
                : ""}{" "}
              was received.
            </p>
          </section>
        );
      case "invoice_overdue":
        return (
          <section>
            <h6>Invoice overdue</h6>
            <p className="text-muted-foreground">
              An invoice is overdue. Please review its status.
            </p>
            {meta?.invoiceDueDate && (
              <span className="text-muted-foreground">
                Due date:{" "}
                {formatDistanceToNow(meta.invoiceDueDate, {
                  addSuffix: true,
                })}
              </span>
            )}
          </section>
        );
      default:
        return <p>Unknown notification type</p>;
    }
  }

  return (
    <Link href={NOTIFICATION_LINKS[type]} onClick={onClick}>
      <section className="grid grid-cols-[8px_1fr] gap-x-3 gap-y-1 px-2.5 py-1">
        <div
          className={cn("content-center size-2 rounded-full self-center", {
            "bg-black": status === "unread",
          })}
        />
        {getNotificationContent()}
        <p className="text-[10px] text-muted-foreground col-span-full justify-self-end">
          {formatDistanceToNow(createdAt, { addSuffix: true })}
        </p>
      </section>
    </Link>
  );
}
