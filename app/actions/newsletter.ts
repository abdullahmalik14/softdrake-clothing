"use server";

import { z } from "zod";
import { fail, supabase } from "@/lib/db";

const schema = z.object({ email: z.email().max(200) });

export async function subscribe(email: string): Promise<{ ok: boolean; message: string }> {
  const parsed = schema.safeParse({ email: email.trim().toLowerCase() });
  if (!parsed.success) return { ok: false, message: "Please enter a valid email address." };
  try {
    const { error } = await supabase().from("subscribers").upsert({ email: parsed.data.email }, { onConflict: "email", ignoreDuplicates: true });
    fail(error);
    return { ok: true, message: "You're on the list. Welcome in." };
  } catch (err) {
    console.error("[newsletter]", err);
    return { ok: false, message: "Something went wrong. Please try again." };
  }
}
