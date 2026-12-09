import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  DISCIPLESHIP_SESSION_COOKIE,
  verifyAdminToken,
  verifyDiscipleshipToken,
} from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin/login") {
    const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    if (token) {
      const session = await verifyAdminToken(token);
      if (session) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin")) {
    const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    if (!token) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    const session = await verifyAdminToken(token);
    if (!session) {
      const res = NextResponse.redirect(new URL("/admin/login", request.url));
      res.cookies.delete(ADMIN_SESSION_COOKIE);
      return res;
    }
  }

  if (pathname === "/discipleship/login" || pathname === "/discipleship/signup") {
    const token = request.cookies.get(DISCIPLESHIP_SESSION_COOKIE)?.value;
    if (token) {
      const session = await verifyDiscipleshipToken(token);
      if (session) {
        return NextResponse.redirect(new URL("/discipleship/qr", request.url));
      }
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/discipleship")) {
    const token = request.cookies.get(DISCIPLESHIP_SESSION_COOKIE)?.value;
    if (!token) {
      return NextResponse.redirect(new URL("/discipleship/login", request.url));
    }
    const session = await verifyDiscipleshipToken(token);
    if (!session) {
      const res = NextResponse.redirect(new URL("/discipleship/login", request.url));
      res.cookies.delete(DISCIPLESHIP_SESSION_COOKIE);
      return res;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/discipleship/:path*"],
};
