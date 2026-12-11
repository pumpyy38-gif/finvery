import { NextResponse } from "next/server";
import { ADMIN_COOKIE, ADMIN_MAX_AGE, checkPassword, createSessionToken } from "@/lib/auth";

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const password = String(form?.get("password") ?? "");

  if (!password || !checkPassword(password)) {
    return new NextResponse(null, { status: 303, headers: { Location: "/admin/login?error=1" } });
  }

  const response = new NextResponse(null, { status: 303, headers: { Location: "/admin" } });
  response.cookies.set({
    name: ADMIN_COOKIE,
    value: createSessionToken(),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_MAX_AGE,
  });
  return response;
}
