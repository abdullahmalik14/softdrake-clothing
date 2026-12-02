import { cn } from "@/lib/utils";

export function AdminCard({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("admin-card p-6", className)} {...props} />;
}

export function Kicker({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("admin-kicker", className)} {...props} />;
}

export function DemoMark({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <p
      className="mb-6 flex flex-wrap items-center gap-3 border border-[color:var(--admin-line)] bg-[color:var(--admin-panel)] px-4 py-2.5 text-[13px] text-[color:var(--admin-sage)]"
      data-testid="admin-demo-banner"
    >
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-[color:var(--admin-rust)]" />
      Atelier demo figures are on, so the desk looks full for a walkthrough. Live orders still appear in the lists. Set{" "}
      <code className="mx-1 text-[12px]">ADMIN_DEMO=0</code> to use the database only.
    </p>
  );
}

export function Kpi({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: string;
  hint?: string;
  accent?: "forest" | "rust" | "sage";
}) {
  const bar = accent === "rust" ? "bg-[color:var(--admin-rust)]" : accent === "sage" ? "bg-[color:var(--admin-moss)]" : "bg-[color:var(--admin-ink)]";
  return (
    <div className="admin-card relative overflow-hidden p-5 sm:p-6" data-testid="admin-kpi">
      <span className={cn("absolute inset-y-0 left-0 w-[3px]", bar)} />
      <p className="admin-kicker">{label}</p>
      <p className="mt-3 whitespace-nowrap font-sans text-[22px] leading-none tracking-tight text-[color:var(--admin-ink)] tabular-nums sm:text-[26px] xl:text-[28px]">{value}</p>
      {hint && <p className="mt-2 text-[12px] text-[color:var(--admin-muted)]">{hint}</p>}
    </div>
  );
}

export function AdminSearch({ defaultValue, placeholder }: { defaultValue?: string; placeholder: string }) {
  return (
    <form className="mb-5">
      <input
        name="q"
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="h-11 w-full max-w-lg rounded-[2px] border border-[color:var(--admin-line)] bg-[color:var(--admin-panel)] px-4 text-sm text-[color:var(--admin-ink)] placeholder:text-[color:var(--admin-muted)] focus:border-[color:var(--admin-ink)] focus:outline-none"
      />
    </form>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="px-6 py-16 text-center">
      <p className="font-sans text-2xl text-[color:var(--admin-ink)]">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-[color:var(--admin-muted)]">{body}</p>
    </div>
  );
}
