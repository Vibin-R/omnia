import { NextResponse } from "next/server";
import { auth } from "@/auth";

// First line of defence: signed-out visitors only ever see the login page.
export const proxy = auth((req) => {
  if (!req.auth) return NextResponse.redirect(new URL("/login", req.nextUrl.origin));
});

export const config = { matcher: ["/((?!api/auth|api/drive|login|_next|favicon.ico|icon.svg|apple-icon|icons/|manifest.webmanifest|sw.js|offline.html).*)"] };
