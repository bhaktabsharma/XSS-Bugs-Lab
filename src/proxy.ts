import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/session-constants";

// Lightweight, dependency-free id generator. Proxy runs in the Node.js
// runtime in Next.js 16, but we still avoid pulling in nanoid/db here to
// keep this file a thin network boundary, per Next's own guidance not to
// lean on shared modules inside Proxy.
function generateId(): string {
  return crypto.randomUUID().replace(/-/g, "");
}

export function proxy(request: NextRequest) {
  const existing = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (existing) return NextResponse.next();

  const response = NextResponse.next();
  response.cookies.set(SESSION_COOKIE_NAME, generateId(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}

export const config = {
  matcher: "/((?!_next/static|_next/image|favicon.ico).*)",
};
