import { NextResponse, type NextRequest } from "next/server";

/**
 * Vérification optimiste : sans cookie de session admin, on renvoie vers /admin/login.
 * La vraie vérification (signature + rôle) est faite par chaque route API.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();
  if (!request.cookies.get("tgr_admin")) {
    const url = new URL("/admin/login", request.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
