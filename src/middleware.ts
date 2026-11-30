import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

// Server-side protection without touching the database (JWT only, so it can't hang).
export default withAuth(
  (req) => {
    if (req.nextUrl.pathname.startsWith("/admin") && req.nextauth.token?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
  },
  { callbacks: { authorized: ({ token }) => !!token } }
);
export const config = { matcher: ["/dashboard/:path*", "/subscribe", "/admin/:path*"] };
