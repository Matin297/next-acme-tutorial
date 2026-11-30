import type { SearchParams } from "nuqs/server";

export { cn } from "cn";

export function getNameInitials(name?: string) {
  const [firstName = " ", lastName = " "] = (name ?? "Jane Doe").split(" ");
  return `${firstName[0].toUpperCase()}${lastName[0].toUpperCase()}`;
}

export function formatNumber(value: number) {
  return value.toLocaleString("en-US");
}

export function generateURLSearchParams(params: SearchParams) {
  const urlSearchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) {
      continue;
    }

    if (Array.isArray(value)) {
      value.forEach((v) => {
        urlSearchParams.append(key, v);
      });
    } else {
      urlSearchParams.set(key, value);
    }
  }

  return urlSearchParams;
}

export const matchPathnameVsPatterns = (pathname: string, patterns: RegExp[]) =>
  patterns.some((pattern) => pattern.test(pathname));

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_AVATAR_SIZE = 4 * 1024 * 1024;
