"use client";

import * as React from "react";
import { ArrowRight, Check } from "lucide-react";
import { subscribe } from "@/app/actions/newsletter";

export function NewsletterForm() {
  const [email, setEmail] = React.useState("");
  const [state, setState] = React.useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = React.useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await subscribe(email);
          setState(r);
          if (r.ok) setEmail("");
        });
      }}
      className="w-full"
      data-testid="newsletter-form"
    >
      <div className="flex items-center border-b border-paper/30 transition-colors focus-within:border-paper">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          aria-label="Email address"
          className="h-14 w-full bg-transparent text-[15px] text-paper placeholder:text-paper/40 focus:outline-none"
        />
        <button type="submit" disabled={pending} aria-label="Subscribe" className="flex h-12 w-12 shrink-0 items-center justify-center transition-transform hover:translate-x-1 disabled:opacity-50">
          {state?.ok ? <Check className="h-5 w-5" /> : <ArrowRight className="h-5 w-5" />}
        </button>
      </div>
      <p className={`mt-3 min-h-5 text-xs ${state && !state.ok ? "text-red-300" : "text-paper/50"}`} aria-live="polite">
        {state?.message ?? "Early access to drops and restocks. No spam."}
      </p>
    </form>
  );
}
