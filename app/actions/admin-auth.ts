"use server";

import { redirect } from "next/navigation";
import { adminConfigured, checkCredentials, createSession, destroySession } from "@/lib/auth";

export async function login(_prev: { error: string; email?: string }, formData: FormData) {
  if (!adminConfigured()) return { email: "", error: "Admin login is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD and AUTH_SECRET (16+ characters)." };
  const email = String(formData.get("email") ?? "").slice(0, 200);
  const password = String(formData.get("password") ?? "");
  if (!checkCredentials(email, password)) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return { error: "Wrong email or password.", email };
  }
  await createSession(email.trim().toLowerCase());
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}
