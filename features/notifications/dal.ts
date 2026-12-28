import "server-only";

import { db } from "@/lib/prisma/db";
import { verifySession } from "@/lib/session";
import type { NotificationStatus, TFetchNotificationsParams } from "./types";

export class NotificationsDAL {
  private constructor(readonly userId: string) {}

  static async verify(userId?: string) {
    const finalUserId = userId ?? (await verifySession()).userId;
    return new NotificationsDAL(finalUserId);
  }

  fetchList(params: TFetchNotificationsParams) {
    return fetchNotifications(this.userId, params);
  }

  countByStatus(status: NotificationStatus | null) {
    return fetchCount(this.userId, status);
  }

  async markAsRead(notificationId: string) {
    try {
      await db.orm.public.Notification.where({
        id: notificationId,
        userId: this.userId,
        status: "unread",
      }).update({ status: "read" });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      return {
        success: false,
        error:
          "Failed to mark the notification as read. Please try again later.",
      };
    }

    return {
      success: true,
    };
  }

  async markAllAsRead() {
    try {
      await db.orm.public.Notification.where({
        userId: this.userId,
        status: "unread",
      }).update({ status: "read" });
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
      return {
        success: false,
        error:
          "Failed to mark all notifications as read. Please try again later.",
      };
    }

    return {
      success: true,
    };
  }
}

async function fetchNotifications(
  userId: string,
  params: TFetchNotificationsParams,
) {
  try {
    let query = db.orm.public.Notification.where({
      userId,
      ...(params.status && { status: params.status }),
    }).orderBy([
      (notification) => notification.createdAt.desc(),
      (notification) => notification.id.desc(),
    ]);

    if (params.cursor) {
      query = query.cursor({
        id: params.cursor.id,
        createdAt: Temporal.Instant.from(params.cursor.createdAt),
      });
    }
    const pageSize = Math.min(Math.max(params.pageSize, 1), 50);
    const notifications = await query
      .limit(pageSize + 1)
      .select("id", "createdAt", "meta", "status", "type")
      .all();

    return {
      data: notifications.slice(0, pageSize).map((notification) => ({
        ...notification,
        createdAt: notification.createdAt.toString(),
      })),
      hasNextPage: notifications.length > pageSize,
    };
  } catch (error) {
    console.error("Error fetching notifications:", error);
    throw new Error("Failed to fetch notifications. Please try again later.");
  }
}

async function fetchCount(userId: string, status: NotificationStatus | null) {
  try {
    const notifications = await db.orm.public.Notification.where({
      userId,
      ...(status && { status }),
    }).aggregate((a) => ({ count: a.count() }));
    return notifications.count;
  } catch (error) {
    console.error(`Error counting notifications:`, error);
    throw new Error(`Failed to count notifications. Please try again later.`);
  }
}
