import "server-only";

import { cacheTag } from "next/cache";
import { db } from "@/lib/prisma/db";
import { verifySession } from "@/lib/session";
import { tags } from "./tags";

export class ProfileDal {
  private constructor(private readonly userId: string) {}

  static async create() {
    const { userId } = await verifySession();
    return new ProfileDal(userId);
  }

  getProfile() {
    return fetchProfile(this.userId);
  }
}

async function fetchProfile(userId: string) {
  "use cache";

  cacheTag(tags.profile(userId));

  try {
    const data = await db.orm.public.User.where({ id: userId })
      .select("id", "name", "email", "role")
      .first();
    return data;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch profile data.");
  }
}
