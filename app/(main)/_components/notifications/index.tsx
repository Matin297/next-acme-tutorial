import { NotificationsDAL } from "@/features/notifications/dal";
import NotificationList from "./notification-list";

export default async function Notifications() {
  const dal = await NotificationsDAL.verify();
  const count = await dal.countByStatus("unread");

  return <NotificationList unreadCountInitial={count} />;
}
