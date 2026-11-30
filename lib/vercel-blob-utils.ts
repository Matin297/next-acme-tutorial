export const AVATAR_UPLOAD_ROUTE = "/api/avatar/upload";

const AVATAR_DISPLAY_ROUTE = "/api/avatar";
export const getAvatarPreview = (pathname?: string | null) =>
  pathname
    ? `${AVATAR_DISPLAY_ROUTE}?pathname=${encodeURIComponent(pathname)}`
    : undefined;

const AVATAR_UPLOAD_PATH = "/avatar";
export const getAvatarPathName = (fileName: string) =>
  `${AVATAR_UPLOAD_PATH}/${fileName}`;
