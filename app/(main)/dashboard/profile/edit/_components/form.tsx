"use client";

import {
  ArrowTurnLeftUpIcon,
  TrashIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { zodResolver } from "@hookform/resolvers/zod";
import { upload } from "@vercel/blob/client";
import { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { editProfile } from "@/features/profile/actions";
import {
  editProfileFormSchema,
  type TEditProfileForm,
  type TProfile,
} from "@/features/profile/types";
import { ALLOWED_IMAGE_TYPES } from "@/lib/utils";
import {
  AVATAR_UPLOAD_ROUTE,
  getAvatarPathName,
  getAvatarPreview,
} from "@/lib/vercel-blob-utils";

export default function EditProfileForm({ profile }: { profile: TProfile }) {
  const form = useForm<TEditProfileForm>({
    resolver: zodResolver(editProfileFormSchema),
    defaultValues: {
      avatar: undefined,
      email: profile?.email ?? "",
      name: profile?.name ?? "",
    },
  });

  const avatarInputRef = useRef<HTMLInputElement>(null);

  const getInitialPreview = () => getAvatarPreview(profile?.avatar);

  const [preview, setPreview] = useState(() => getInitialPreview());

  function handleRemoveAvatar() {
    clearAvatarInput();
    setPreview(undefined);
    form.setValue("avatar", null);
  }

  function handleResetAvatar() {
    clearAvatarInput();
    form.resetField("avatar");
    setPreview(getInitialPreview());
  }

  function clearAvatarInput() {
    if (avatarInputRef.current) {
      avatarInputRef.current.value = "";
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    }
  }

  function handleResetForm() {
    form.reset();
    clearAvatarInput();
    setPreview(getInitialPreview());
  }

  async function handleFormSubmit(data: TEditProfileForm) {
    try {
      let avatar: string | null | undefined;

      if (data.avatar instanceof File) {
        const vercelBlob = await upload(
          getAvatarPathName(data.avatar.name),
          data.avatar,
          {
            access: "private",
            handleUploadUrl: AVATAR_UPLOAD_ROUTE,
          },
        );
        avatar = vercelBlob.url;
      } else {
        avatar = data.avatar;
      }

      const { success, error, errors } = await editProfile({
        ...data,
        avatar,
      });

      if (success) {
        handleResetForm();
        toast.success("Profile edited successfully");
        return;
      }

      if (error) {
        toast.error(error);
      }

      if (errors) {
        for (const [field, [message]] of Object.entries(errors)) {
          form.setError(field as keyof TEditProfileForm, {
            type: "server",
            message,
          });
        }
      }
    } catch {
      toast.error("Failed to update the profile information. Please try again");
    }
  }

  const isSubmitting = form.formState.isSubmitting;

  return (
    <form
      onSubmit={form.handleSubmit(handleFormSubmit)}
      className="max-w-3xl mx-auto"
    >
      <FieldSet>
        <FieldGroup>
          <FieldLegend>Edit Profile</FieldLegend>
          <section className="mx-auto flex flex-col items-center gap-2">
            <Avatar className="size-20">
              <AvatarImage src={preview} alt="avatar" />
              <AvatarFallback>
                <UserIcon className="size-10" />
              </AvatarFallback>
            </Avatar>
            <section className="space-x-1">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleRemoveAvatar}
                      size="icon"
                      className="rounded-full"
                      variant="destructive"
                    >
                      <TrashIcon className="size-4" />
                    </Button>
                  }
                />
                <TooltipContent side="bottom">Remove avatar</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleResetAvatar}
                      size="icon"
                      className="rounded-full"
                      variant="outline"
                    >
                      <ArrowTurnLeftUpIcon className="size-4" />
                    </Button>
                  }
                />
                <TooltipContent side="bottom">Reset avatar</TooltipContent>
              </Tooltip>
            </section>
          </section>
          <Controller
            control={form.control}
            name="avatar"
            render={({
              field: { name, onBlur, onChange, disabled },
              fieldState,
            }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="avatar">Avatar</FieldLabel>
                <Input
                  ref={avatarInputRef}
                  disabled={disabled || isSubmitting}
                  name={name}
                  onBlur={onBlur}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const url = URL.createObjectURL(file);
                      setPreview(url);
                    }
                    onChange(file);
                  }}
                  id="avatar"
                  type="file"
                />
                <FieldDescription>
                  Size {"<="} 4MB and Format: {ALLOWED_IMAGE_TYPES.join(", ")}
                </FieldDescription>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="name"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="name">Name</FieldLabel>
                <Input
                  {...field}
                  id="name"
                  type="text"
                  placeholder="Jane Doe"
                  disabled={field.disabled || isSubmitting}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="email"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  {...field}
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </FieldGroup>
      </FieldSet>

      <section className="flex gap-1 mt-4 justify-end">
        <Button type="submit" disabled={isSubmitting}>
          Update
        </Button>
        <Button
          type="reset"
          variant="secondary"
          onClick={handleResetForm}
          disabled={isSubmitting}
        >
          Reset
        </Button>
      </section>
    </form>
  );
}
