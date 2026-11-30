"use server";

import { updateTag } from "next/cache";
import * as z from "zod";
import { ProfileDal } from "./dal";
import { tags } from "./tags";
import {
  editProfileSchema,
  type TEditProfile,
  type TMutationResult,
} from "./types";

export async function editProfile(
  payload: TEditProfile,
): Promise<TMutationResult> {
  const profileDal = await ProfileDal.verify();

  const { success, data, error } = editProfileSchema.safeParse(payload);

  if (!success) {
    return {
      success: false,
      errors: z.flattenError(error).fieldErrors,
    };
  }

  const result = await profileDal.editProfile(data);

  if (result.success) {
    updateTag(tags.profile(profileDal.userId));
  }

  return result;
}
