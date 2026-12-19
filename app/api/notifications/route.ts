import { type NextRequest, NextResponse } from "next/server";
import {
  createLoader,
  parseAsInteger,
  parseAsJson,
  parseAsStringEnum,
} from "nuqs/server";
import { auth } from "@/auth";
import { NotificationsDAL } from "@/features/notifications/dal";
import {
  cursorSchema,
  type NotificationStatus,
} from "@/features/notifications/types";

const filtersLoader = createLoader({
  cursor: parseAsJson(cursorSchema),
  pageSize: parseAsInteger.withDefault(10),
  status: parseAsStringEnum<NotificationStatus>(["read", "unread", "archived"]),
});

export async function GET(request: NextRequest) {
  const session = await auth();

  if (!session?.user.id) {
    return NextResponse.json({ error: "not authenticated" }, { status: 401 });
  }

  const searchParams = request.nextUrl.searchParams;

  let filters: Awaited<ReturnType<typeof filtersLoader>>;
  try {
    filters = filtersLoader(searchParams, { strict: true });
  } catch {
    return NextResponse.json(
      { error: "Invalid query parameters" },
      { status: 400 },
    );
  }

  try {
    const dal = await NotificationsDAL.verify(session.user.id);

    const result = await dal.fetchList({
      pageSize: filters.pageSize,
      status: filters.status ?? undefined,
      cursor: filters.cursor ?? undefined,
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch notifications" },
      { status: 500 },
    );
  }
}
