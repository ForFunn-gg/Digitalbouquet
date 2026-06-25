import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";

// A second, edge-safe NextAuth instance built only from the shared config —
// this is what lets middleware run without bundling Prisma or bcrypt.
const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const role = req.auth?.user?.role;
  const isStaff = role === "ADMIN" || role === "STAFF";

  if (!req.auth || !isStaff) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", req.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }
});

export const config = {
  matcher: ["/dashboard/:path*"],
};
