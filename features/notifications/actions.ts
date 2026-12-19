"use server";

import { NotificationsDAL } from "./dal";
import type { MutationResult } from "./types";

export async function markAsRead(
  notificationId: string,
): Promise<MutationResult> {
  if (!notificationId) {
    return {
      success: false,
      error: "Notification ID is required.",
    };
  }

  const dal = await NotificationsDAL.verify();
  return dal.markAsRead(notificationId);
}

export async function markAllAsRead(): Promise<MutationResult> {
  const dal = await NotificationsDAL.verify();
  return dal.markAllAsRead();
}
