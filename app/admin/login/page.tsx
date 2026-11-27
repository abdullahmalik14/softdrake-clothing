import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { site } from "@/lib/config";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <div className="admin grid min-h-screen bg-[#fafaf9] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <Image src={site.brand.editorialImage} alt="" fill sizes="50vw" className="object-cover opacity-80" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute bottom-10 left-10 right-10 text-paper">
          <p className="font-serif text-5xl leading-none">{site.brand.tagline}</p>
          <p className="mt-4 text-sm text-paper/70">Orders, products and customers — one place.</p>
        </div>
      </div>
      <div className="flex items-center justify-center px-5 py-16">
        <div className="w-full max-w-sm">
          <div className="text-sm font-semibold tracking-[0.3em]">{site.brand.logoText}</div>
          <h1 className="mt-8 text-2xl font-semibold tracking-tight">Sign in to admin</h1>
          <p className="mt-1 text-sm text-muted">Use the admin email and password from your environment settings.</p>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
