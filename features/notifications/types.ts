import type { Route } from "next";
import * as z from "zod";
import type { NotificationsDAL } from "@/features/notifications/dal";
import type { FieldOutputTypes } from "@/lib/prisma/contract";

export const cursorSchema = z.object({
  id: z.uuid(),
  createdAt: z.iso.datetime(),
});

export type TCursor = z.infer<typeof cursorSchema>;

export interface TFetchNotificationsParams {
  status?: NotificationStatus;
  pageSize: number;
  cursor?: TCursor;
}

export type MutationResult = {
  success: boolean;
  error?: string;
};

export type NotificationsPage = Awaited<
  ReturnType<NotificationsDAL["fetchList"]>
>;
export type Notifications = NotificationsPage["data"];
export type NotificationBase = Omit<Notifications[number], "type" | "meta">;

export type NotificationStatus =
  FieldOutputTypes["public"]["Notification"]["status"];
export type NotificationType =
  FieldOutputTypes["public"]["Notification"]["type"];
export const NOTIFICATION_LINKS: Record<NotificationType, Route> = {
  invoice_paid: "/dashboard/invoices",
  invoice_overdue: "/dashboard/invoices",
};

const notificationMetaSchema = {
  invoice_paid: z
    .object({
      invoiceId: z.uuid().optional(),
      invoiceAmount: z.number().optional(),
    })
    .optional(),
  invoice_overdue: z
    .object({
      invoiceId: z.uuid().optional(),
      invoiceAmount: z.number().optional(),
      invoiceDueDate: z.string().optional(),
    })
    .optional(),
} satisfies Record<NotificationType, z.ZodType>;

type NotificationMetaMap = {
  [k in NotificationType]: z.infer<(typeof notificationMetaSchema)[k]>;
};

export type Notification = {
  [k in NotificationType]: NotificationBase & {
    type: k;
    meta: NotificationMetaMap[k];
  };
}[NotificationType];
