"use server";

import { z } from "zod";
import { db } from "@/lib/db";

const schema = z.object({ email: z.email().max(200) });

export async function subscribe(email: string): Promise<{ ok: boolean; message: string }> {
  const parsed = schema.safeParse({ email: email.trim().toLowerCase() });
  if (!parsed.success) return { ok: false, message: "Please enter a valid email address." };
  try {
    await db.subscriber.upsert({ where: { email: parsed.data.email }, create: { email: parsed.data.email }, update: {} });
    return { ok: true, message: "You're on the list. Welcome in." };
  } catch (err) {
    console.error("[newsletter]", err);
    return { ok: false, message: "Something went wrong. Please try again." };
  }
}
