import { PencilIcon, UserIcon } from "@heroicons/react/24/outline";
import LinkButton from "@/components/link-button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { TProfile } from "@/features/profile/types";
import { getAvatarPreview } from "@/lib/vercel-blob-utils";

export default function ProfileInfo({ profile }: { profile: TProfile }) {
  return (
    <section className="flex flex-col gap-5 mt-4 text-center">
      <Avatar className="size-20 mx-auto">
        <AvatarImage
          src={getAvatarPreview(profile?.avatar)}
          alt={profile?.name}
        />
        <AvatarFallback>
          <UserIcon className="size-10" />
        </AvatarFallback>
      </Avatar>
      <section className="grid grid-cols-2 gap-1">
        <section>
          <p className="font-bold">Name</p>
          <p>{profile?.name}</p>
        </section>
        <section>
          <p className="font-bold">Email</p>
          <p>{profile?.email}</p>
        </section>
      </section>
      <LinkButton
        href="/dashboard/profile/edit"
        variant="default"
        className="w-full max-w-40 mx-auto"
      >
        Edit <PencilIcon className="size-3" />
      </LinkButton>
    </section>
  );
}
