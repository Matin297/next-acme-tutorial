import * as z from "zod";
import type { NotificationsDAL } from "@/features/notifications/dal";
import type { FieldOutputTypes } from "@/lib/prisma/contract";

export type NotificationsPage = Awaited<
  ReturnType<NotificationsDAL["fetchList"]>
>;
export type Notifications = NotificationsPage["data"];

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

export type NotificationStatus =
  FieldOutputTypes["public"]["Notification"]["status"];
export type NotificationType =
  FieldOutputTypes["public"]["Notification"]["type"];
export const NOTIFICATION_TYPES: Record<NotificationType, string> = {
  invoice_paid: "Invoice Paid",
  invoice_overdue: "Invoice Overdue",
};
