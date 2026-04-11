export const ADMIN_COOKIE_NAME = "wordir_admin";

export function isAdminPasswordConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD);
}

export function getAdminPassword() {
  return process.env.ADMIN_PASSWORD ?? "";
}

export function getAdminSessionSecret() {
  return process.env.ADMIN_SESSION_SECRET ?? process.env.ADMIN_PASSWORD ?? "wordir-dev-session";
}

export function isSafeAdminDestination(pathname: string | null) {
  if (!pathname) {
    return false;
  }

  return pathname.startsWith("/") && !pathname.startsWith("//");
}
