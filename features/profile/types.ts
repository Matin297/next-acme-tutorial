import type { ProfileDal } from "./dal";

export type TProfile = Awaited<ReturnType<ProfileDal["getProfile"]>>;
