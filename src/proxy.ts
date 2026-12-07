import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, expectedToken } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const expected = await expectedToken();
  const got = request.cookies.get(COOKIE)?.value;
  if (expected && got === expected) return NextResponse.next();
  const url = new URL("/login", request.url);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!login|_next/static|_next/image|favicon.ico|icon|apple-icon|manifest).*)"],
};
