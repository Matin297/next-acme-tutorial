import "server-only";

import { del } from "@vercel/blob";
import { cacheTag } from "next/cache";
import { db } from "@/lib/prisma/db";
import { verifySession } from "@/lib/session";
import { tags } from "./tags";
import type { TEditProfile } from "./types";

export class ProfileDal {
  private constructor(readonly userId: string) {}

  static async verify() {
    const { userId } = await verifySession();
    return new ProfileDal(userId);
  }

  getProfile() {
    return fetchProfile(this.userId);
  }

  async editProfile(
    data: TEditProfile,
  ): Promise<{ success: true } | { success: false; error: string }> {
    try {
      const profile = await this.getProfile();

      const result = await db.orm.public.User.where({ id: this.userId }).update(
        {
          ...data,
          avatar: data.avatar ?? "",
        },
      );

      if (!result) {
        return {
          success: false,
          error: "The Profile does not exist.",
        };
      }

      if (
        profile?.avatar &&
        data.avatar !== undefined &&
        profile.avatar !== data.avatar
      ) {
        del(profile.avatar).catch();
      }
    } catch (error) {
      console.error(error);
      return {
        success: false,
        error: "Failed to update the profile. Try again please.",
      };
    }

    return {
      success: true,
    };
  }
}

async function fetchProfile(userId: string) {
  "use cache";

  cacheTag(tags.profile(userId));

  try {
    const data = await db.orm.public.User.where({ id: userId })
      .select("id", "name", "email", "avatar")
      .first();
    return data;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch profile data.");
  }
}
