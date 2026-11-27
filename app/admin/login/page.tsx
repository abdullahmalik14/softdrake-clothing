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
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-5 text-paper grain">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_40%_at_50%_20%,rgba(176,141,87,0.3),transparent_70%)]" />
      <div className="relative w-full max-w-sm">
        <div className="text-center">
          <div className="text-2xl font-extrabold tracking-[0.34em]">{site.brand.logoText}</div>
          <div className="text-[10px] font-semibold tracking-[0.6em] text-[color:var(--color-accent)]">ADMIN</div>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
