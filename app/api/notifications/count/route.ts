import { type NextRequest, NextResponse } from "next/server";
import { createLoader, parseAsStringEnum } from "nuqs/server";
import { auth } from "@/auth";
import { NotificationsDAL } from "@/features/notifications/dal";
import type { NotificationStatus } from "@/features/notifications/types";

const paramsLoader = createLoader({
  status: parseAsStringEnum<NotificationStatus>(["archived", "read", "unread"]),
});

export async function GET(request: NextRequest) {
  const session = await auth();

  if (!session?.user.id) {
    return NextResponse.json({ error: "not authenticated" }, { status: 401 });
  }

  const searchParams = request.nextUrl.searchParams;
  let params: Awaited<ReturnType<typeof paramsLoader>>;

  try {
    params = paramsLoader(searchParams, { strict: true });
  } catch {
    return NextResponse.json({ error: "Invalid params" }, { status: 400 });
  }

  try {
    const dal = await NotificationsDAL.verify(session.user.id);
    const count = await dal.countByStatus(params.status);
    return NextResponse.json({ count });
  } catch {
    return NextResponse.json(
      { error: `Failed to count notifications` },
      { status: 500 },
    );
  }
}
