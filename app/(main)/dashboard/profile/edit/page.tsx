import { ProfileDal } from "@/features/profile/dal";
import EditProfileForm from "./_components/form";

export default async function ProfilePage() {
  const profileDal = await ProfileDal.verify();
  const profile = await profileDal.getProfile();

  return <EditProfileForm profile={profile} />;
}
