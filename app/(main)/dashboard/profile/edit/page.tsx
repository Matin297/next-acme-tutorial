import { ChevronLeftIcon } from "@heroicons/react/24/outline";
import LinkButton from "@/components/link-button";
import { ProfileDal } from "@/features/profile/dal";
import EditProfileForm from "./_components/form";

export default async function ProfilePage() {
  const profileDal = await ProfileDal.verify();
  const profile = await profileDal.getProfile();

  return (
    <section className="max-w-3xl mx-auto">
      <div className="flex items-center">
        <LinkButton href="/dashboard/profile">
          <ChevronLeftIcon />
        </LinkButton>
        <h2>Edit Profile</h2>
      </div>
      <EditProfileForm profile={profile} />
    </section>
  );
}
