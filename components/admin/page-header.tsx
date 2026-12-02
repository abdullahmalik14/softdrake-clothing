import { Kicker } from "@/components/admin/ui";

export function PageHeader({
  title,
  description,
  eyebrow = "Atelier desk",
  children,
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <Kicker className="mb-2">{eyebrow}</Kicker>
        <h1 className="font-serif text-[34px] leading-none tracking-tight text-[color:var(--admin-ink)] sm:text-[40px]">{title}</h1>
        {description && <p className="mt-2 max-w-xl text-sm text-[color:var(--admin-muted)]">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}
