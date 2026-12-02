import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { site } from "@/lib/config";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <div className="admin grid min-h-screen bg-[color:var(--admin-bg)] lg:grid-cols-[1.1fr_0.9fr]">
      <div className="relative hidden flex-col justify-between bg-[color:var(--admin-deep)] px-14 py-14 text-[#F4ECD8] lg:flex">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#F4ECD8]/55">House back office</p>
        <div>
          <p className="font-sans text-[72px] leading-[0.85] font-medium tracking-tight">softdrake</p>
          <p className="mt-8 max-w-md font-sans text-[32px] leading-tight text-[#F4ECD8]/90">The winter rail, kept in order.</p>
          <p className="mt-5 max-w-sm text-[14px] leading-relaxed text-[#F4ECD8]/65">
            Orders, the rail, and the people who wear the pieces — one desk for the house in Karachi.
          </p>
        </div>
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#F4ECD8]/40">{site.contact.address} · Cash on delivery</p>
      </div>
      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-[380px]">
          <p className="font-sans text-[28px] font-medium lg:hidden">softdrake</p>
          <p className="admin-kicker mt-2 lg:mt-0">Atelier desk</p>
          <h1 className="mt-3 font-sans text-[36px] leading-none tracking-normal">Sign in</h1>
          <p className="mt-3 text-sm text-[color:var(--admin-muted)]">Use the house email and password from your environment settings.</p>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
