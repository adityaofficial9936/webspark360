import type { NextAuthRequest } from "next-auth";
import type { NextRequest, NextFetchEvent } from "next/server";
import { origin, aliasHost } from "@/lib/site";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const ADMIN_ROLES = ["ADMIN", "SALES", "DEVELOPER"];

const protect = auth((req: NextAuthRequest, event: NextFetchEvent) => {
  void event; // Select the Auth.js middleware overload instead of its route handler.
  const { pathname } = req.nextUrl;
  const user = req.auth?.user;

  if (pathname.startsWith("/admin")) {
    if (!user) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    if (!ADMIN_ROLES.includes(user.role)) {
      return NextResponse.redirect(new URL("/portal", req.url));
    }
  }

  if (pathname.startsWith("/portal")) {
    if (!user) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    if (user.role !== "CLIENT") {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
  }

  return NextResponse.next();
});

export default function proxy(request: NextRequest, event: NextFetchEvent) {
  const host = request.headers.get("host") || "";
  if (process.env.NODE_ENV === "production" && aliasHost.test(host)) {
    const url = new URL(origin);
    url.pathname = request.nextUrl.pathname;
    url.search = request.nextUrl.search;
    return NextResponse.redirect(url, 301);
  }
  if (/^\/(admin|portal)(?:\/|$)/.test(request.nextUrl.pathname))
    return protect(request, event);
  return NextResponse.next();
}
export const config = { matcher: "/:path*" };
