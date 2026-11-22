import { ProfileDal } from "@/features/profile/dal";
import AvatarMenu from "./avatar-menu";

export default async function AvatarWrapper() {
  const profileDal = await ProfileDal.verify();
  const profile = await profileDal.getProfile();

  return <AvatarMenu profile={profile} />;
}
