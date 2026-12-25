// Shared presentational helpers for the startup profile (tabs + compact panel).

import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function Section({
  title,
  wip,
  children,
}: {
  title: string;
  wip?: boolean;
  children?: ReactNode;
}) {
  return (
    <section className={wip ? "wip" : ""}>
      <SectionHeading>{title}</SectionHeading>
      {children}
    </section>
  );
}

/**
 * A titled card. The profile is a long page of unrelated facts, and a card is
 * what tells a reader where one subject ends and the next begins — a heading
 * alone leaves them running together down the column.
 *
 * `tone="brand"` is for the one card that asks the reader to do something; more
 * than one of those and none of them stands out.
 */
export function ProfileCard({
  title,
  icon,
  tone = "plain",
  className,
  children,
}: {
  title?: string;
  icon?: ReactNode;
  tone?: "plain" | "brand";
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border p-5",
        tone === "brand"
          ? "border-brand/25 bg-brand-subtle/40"
          : "border-border/70 bg-bg shadow-sm",
        className,
      )}
    >
      {title && (
        <h2 className="mb-4 flex items-center gap-2 text-[0.9375rem] font-semibold tracking-[-0.01em] text-text">
          {icon && (
            <span className="flex shrink-0 items-center text-brand">
              {icon}
            </span>
          )}
          {title}
        </h2>
      )}
      {children}
    </section>
  );
}

export function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-subtle">
      {children}
    </h2>
  );
}

export function SocialLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: ReactNode;
}) {
  const url =
    href.startsWith("http") || href.startsWith("mailto:")
      ? href
      : `https://${href}`;
  return (
    <Badge asChild variant="secondary">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        title={label}
      >
        {children}
        <span>{label}</span>
      </a>
    </Badge>
  );
}

// Placeholder for tab sections that are empty or not yet built.
export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-bg-subtle/30 px-6 py-16 text-center">
      <p className="text-sm font-medium text-text-muted">{title}</p>
      {hint && (
        <p className="mx-auto mt-1 max-w-sm text-xs text-text-subtle">{hint}</p>
      )}
    </div>
  );
}
