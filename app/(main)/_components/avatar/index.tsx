import { ProfileDal } from "@/features/profile/dal";
import AvatarMenu from "./avatar-menu";

export default async function Avatar() {
  const profileDal = await ProfileDal.verify();
  const profile = await profileDal.getProfile();

  return <AvatarMenu profile={profile} />;
}
