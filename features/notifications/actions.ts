"use server";

import { NotificationsDAL } from "./dal";

export async function markAsRead(notificationId: string) {
  if (!notificationId) {
    throw new Error("Missing notification id.");
  }

  const dal = await NotificationsDAL.verify();
  return dal.markAsRead(notificationId);
}

export async function markAllAsRead() {
  const dal = await NotificationsDAL.verify();
  return dal.markAllAsRead();
}
