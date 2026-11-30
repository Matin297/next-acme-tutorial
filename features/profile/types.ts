import * as z from "zod";
import { ALLOWED_IMAGE_TYPES, MAX_AVATAR_SIZE } from "@/lib/utils";
import type { ProfileDal } from "./dal";

export type TProfile = Awaited<ReturnType<ProfileDal["getProfile"]>>;

export const editProfileBaseSchema = z.object({
  name: z.string().trim().min(2, "Must be at least 2 characters"),
  email: z.email().trim().toLowerCase(),
});

export const editProfileSchema = editProfileBaseSchema.extend({
  avatar: z.url().nullable().optional(),
});
export type TEditProfile = z.infer<typeof editProfileSchema>;
export type TMutationResult = {
  success: boolean;
  error?: string;
  errors?: Partial<Record<keyof TEditProfile, string[] | undefined>>;
};

export const editProfileFormSchema = editProfileBaseSchema.extend({
  avatar: z
    .file()
    .max(MAX_AVATAR_SIZE, "Image must be 4 MB or smaller.")
    .mime(ALLOWED_IMAGE_TYPES, "Please choose a JPEG, PNG or WebP image.")
    .nullable()
    .optional(),
});
export type TEditProfileForm = z.infer<typeof editProfileFormSchema>;
