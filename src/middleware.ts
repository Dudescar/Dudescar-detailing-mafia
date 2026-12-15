import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isAuthorizedAdminEmail } from "@/lib/admin-allowlist";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLoginPage = pathname === "/admin/login";
  const isApiAdmin = pathname.startsWith("/api/admin");

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    if (isApiAdmin) {
      return NextResponse.json(
        { error: "Supabase environment variables are not configured." },
        { status: 503 }
      );
    }
    if (!isLoginPage) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const authorized = Boolean(user && isAuthorizedAdminEmail(user.email));

  if (!authorized) {
    if (isApiAdmin) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: { "X-Robots-Tag": "noindex, nofollow" } }
      );
    }
    if (!isLoginPage) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      if (user && !isAuthorizedAdminEmail(user.email)) {
        loginUrl.searchParams.set("error", "unauthorized");
      }
      const redirectRes = NextResponse.redirect(loginUrl);
      redirectRes.headers.set("X-Robots-Tag", "noindex, nofollow");
      return redirectRes;
    }
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }

  if (isLoginPage && authorized) {
    const adminUrl = request.nextUrl.clone();
    adminUrl.pathname = "/admin";
    const redirectRes = NextResponse.redirect(adminUrl);
    redirectRes.headers.set("X-Robots-Tag", "noindex, nofollow");
    return redirectRes;
  }

  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

// Scoped strictly to admin routes so public visitor traffic incurs zero Edge middleware cost.
export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
