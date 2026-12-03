import { ProfileDal } from "@/features/profile/dal";
import Info from "./_components/info";

export default async function ProfilePage() {
  const profileDal = await ProfileDal.verify();
  const profile = await profileDal.getProfile();

  return (
    <section className="max-w-3xl mx-auto">
      <h2>Profile Info</h2>
      <Info profile={profile} />
    </section>
  );
}
