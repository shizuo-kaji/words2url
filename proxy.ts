import { NextRequest, NextResponse } from "next/server";

import { ADMIN_COOKIE_NAME, getAdminSessionSecret, isAdminPasswordConfigured } from "./lib/admin-auth";

function isAllowedAdminPath(pathname: string) {
  return pathname === "/admin/login";
}

export function proxy(request: NextRequest) {
  if (!request.nextUrl.pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  if (!isAdminPasswordConfigured() || isAllowedAdminPath(request.nextUrl.pathname)) {
    return NextResponse.next();
  }

  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (token && token === getAdminSessionSecret()) {
    return NextResponse.next();
  }

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/admin/login";
  loginUrl.searchParams.set("next", request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/admin/:path*"]
};
