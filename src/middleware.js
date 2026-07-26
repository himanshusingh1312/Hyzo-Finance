import { NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { SESSION_COOKIE, ROLES } from "@/lib/auth/constants";

const PUBLIC_PATHS = ["/login", "/api/auth/login", "/api/auth/logout", "/api/health"];
const OWNER_ONLY_PREFIXES = ["/users", "/api/users"];

async function readSession(request) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(process.env.SESSION_SECRET));
    return payload;
  } catch {
    return null;
  }
}

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  if (PUBLIC_PATHS.some((path) => pathname === path)) {
    return NextResponse.next();
  }

  const session = await readSession(request);

  if (!session) {
    if (pathname.startsWith("/api")) {
      return NextResponse.json({ error: "Not signed in." }, { status: 401 });
    }
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const ownerOnly = OWNER_ONLY_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  if (ownerOnly && session.role !== ROLES.OWNER) {
    if (pathname.startsWith("/api")) {
      return NextResponse.json({ error: "Only the owner can do this." }, { status: 403 });
    }
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
