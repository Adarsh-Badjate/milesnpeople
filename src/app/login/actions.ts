"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, expectedToken, tokenFor } from "@/lib/auth";

export async function login(_: string | null, form: FormData): Promise<string | null> {
  const expected = await expectedToken();
  if (!expected) return "APP_PASSCODE is not configured.";
  const token = await tokenFor(String(form.get("passcode") ?? ""));
  if (token !== expected) return "Wrong passcode. Discipline starts here.";
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 180,
  });
  redirect("/");
}
