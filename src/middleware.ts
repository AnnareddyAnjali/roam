import { NextResponse, type NextRequest } from "next/server";
import { neon } from "@neondatabase/serverless";
import { verifySessionToken, COOKIE_NAME } from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // 1. Check 301/302 Redirects in Neon PostgreSQL for public paths
  if (
    process.env.DATABASE_URL &&
    !pathname.startsWith("/admin") &&
    !pathname.startsWith("/vendor") &&
    !pathname.startsWith("/seo") &&
    !pathname.startsWith("/blogs-studio")
  ) {
    try {
      const sql = neon(process.env.DATABASE_URL);
      const rows = await sql(
        "SELECT id, destination_path, status_code FROM redirects WHERE source_path = $1 AND is_active = TRUE LIMIT 1",
        [pathname]
      );
      if (rows.length > 0) {
        const redirectRow = rows[0] as {
          id: number;
          destination_path: string;
          status_code: number;
        };
        const target = redirectRow.destination_path.startsWith("http")
          ? redirectRow.destination_path
          : new URL(redirectRow.destination_path, request.url).toString();
        return NextResponse.redirect(target, {
          status: redirectRow.status_code === 302 ? 302 : 301,
        });
      }
    } catch {
      // Fail open
    }
  }

  // 2. Protect /admin routes
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const token = request.cookies.get(COOKIE_NAME)?.value;
    if (!token) return NextResponse.redirect(new URL("/admin/login", request.url));
    const session = await verifySessionToken(token);
    if (!session || (session.role !== "admin" && session.role !== "seo_editor")) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  // 3. Protect /seo routes (Dedicated SEO Portal)
  if (pathname.startsWith("/seo") && pathname !== "/seo/login") {
    const token = request.cookies.get(COOKIE_NAME)?.value;
    if (!token) return NextResponse.redirect(new URL("/seo/login", request.url));
    const session = await verifySessionToken(token);
    if (!session || (session.role !== "admin" && session.role !== "seo_editor")) {
      return NextResponse.redirect(new URL("/seo/login", request.url));
    }
  }

  // 4. Protect /blogs-studio routes (Dedicated Blogs CMS Portal)
  if (pathname.startsWith("/blogs-studio")) {
    const token = request.cookies.get(COOKIE_NAME)?.value;
    if (!token) return NextResponse.redirect(new URL("/seo/login", request.url));
    const session = await verifySessionToken(token);
    if (!session || (session.role !== "admin" && session.role !== "seo_editor")) {
      return NextResponse.redirect(new URL("/seo/login", request.url));
    }
  }

  // 5. Protect /vendor routes (Vendor / Front Desk Portal)
  if (pathname.startsWith("/vendor") && pathname !== "/vendor/login") {
    const token = request.cookies.get(COOKIE_NAME)?.value;
    if (!token) return NextResponse.redirect(new URL("/vendor/login", request.url));
    const session = await verifySessionToken(token);
    if (
      !session ||
      !["hotel_admin", "receptionist", "desk", "admin"].includes(session.role)
    ) {
      return NextResponse.redirect(new URL("/vendor/login", request.url));
    }
  }

  // 6. Protect Customer Portal routes
  if (
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/profile") ||
    pathname.startsWith("/support")
  ) {
    const token = request.cookies.get(COOKIE_NAME)?.value;
    if (!token) return NextResponse.redirect(new URL("/login", request.url));
    const session = await verifySessionToken(token);
    if (!session) return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)"],
};
