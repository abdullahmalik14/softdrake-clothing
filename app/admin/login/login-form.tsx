"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { login } from "@/app/actions/admin-auth";
import { Button } from "@/components/ui/button";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, { error: "", email: "" });
  return (
    <form action={action} className="mt-10 space-y-4 rounded-3xl border border-paper/10 bg-paper/5 p-7 backdrop-blur">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-paper/60">Email</label>
        <input key={state.email} id="email" name="email" type="email" defaultValue={state.email} required autoComplete="username" className="h-11 w-full rounded-xl border border-paper/15 bg-transparent px-4 text-sm focus:border-[color:var(--color-accent)] focus:outline-none" />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-paper/60">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="h-11 w-full rounded-xl border border-paper/15 bg-transparent px-4 text-sm focus:border-[color:var(--color-accent)] focus:outline-none" />
      </div>
      {state.error && <p className="text-sm text-rose-300" role="alert">{state.error}</p>}
      <Button type="submit" variant="accent" className="w-full" disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />} Sign in
      </Button>
    </form>
  );
}
