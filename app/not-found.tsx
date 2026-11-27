import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-5 text-center">
      <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[color:var(--color-accent)]">404</p>
      <h1 className="font-serif text-6xl">Not on the rail.</h1>
      <p className="text-muted">The page you are looking for does not exist.</p>
      <Link href="/" className={buttonVariants()}>Back to the store</Link>
    </div>
  );
}
