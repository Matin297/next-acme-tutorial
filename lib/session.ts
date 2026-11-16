import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "@/auth";
import type { UserRole } from "@/lib/prisma/utility-types";

export const verifySession = cache(async () => {
  const session = await auth();
  if (!session?.user.id) {
    redirect("/login");
  }
  return {
    userId: session.user.id,
    role: session.user.role as UserRole,
  };
});

export type TVerifiedSession = Awaited<ReturnType<typeof verifySession>>;

export const isAdmin = (role: UserRole) => role === "admin";
