export const REGISTRATION_KEY_COOKIE_NAME = "wordir_registration_key";

export function isSafeDestination(pathname: string | null) {
  if (!pathname) {
    return false;
  }

  return pathname.startsWith("/") && !pathname.startsWith("//");
}
