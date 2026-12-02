import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { site } from "@/lib/config";
import "./globals.css";

const sans = Inter({
  variable: "--font-sans-face",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "900"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: site.seo.title, template: `%s · ${site.brand.name}` },
  description: site.brand.description,
  keywords: site.seo.keywords,
  openGraph: { title: site.seo.title, description: site.brand.description, siteName: site.brand.name, type: "website" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const vars = {
    "--ink": site.theme.ink,
    "--paper": site.theme.paper,
    "--muted": site.theme.muted,
    "--accent": site.theme.accent,
    "--accent-ink": site.theme.accentInk,
    "--stone": site.theme.stone,
    "--ink-deep": site.theme.inkDeep,
    "--card-cream": site.theme.card,
    "--line": site.theme.line,
    "--sage": site.theme.sage,
  } as CSSProperties;
  return (
    <html lang="en" className={`${sans.variable} h-full antialiased`} style={vars}>
      <body className="flex min-h-full flex-col font-sans">
        {children}
        <Toaster position="bottom-center" toastOptions={{ style: { borderRadius: 2, background: "#1E3B2F", color: "#F4ECD8", border: "none" } }} />
      </body>
    </html>
  );
}
