import { Sparkles, X } from "lucide-react";
import type { Constraint } from "@/lib/startup/constraints";

interface Props {
  constraints: Constraint[];
  onRemove: (id: string) => void;
  /** Startups added in the last week — the row's only content when no filters. */
  newArrivals: number;
  /** Startups added since this reader was last here; null on a first visit. */
  newForYou: number | null;
}

/**
 * Removable chips for the active search constraints, shown in a wrap-row under
 * the toolbar. Clicking a chip removes that constraint. The same row carries the
 * new-arrivals note, so an untouched list still shows the site is moving.
 */
export function ConstraintChips({
  constraints,
  onRemove,
  newArrivals,
  newForYou,
}: Props) {
  // "Since you were here" beats "this week" when we know when that was: it's
  // the same fact told against the reader's own visit.
  const note =
    newForYou && newForYou > 0
      ? `${newForYou} new since your last visit`
      : newArrivals > 0
        ? `${newArrivals} new startup${newArrivals > 1 ? "s" : ""} this week`
        : null;

  if (constraints.length === 0 && !note) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 pb-3">
      {note && (
        <span className="inline-flex items-center gap-1.5 text-xs text-text-muted">
          <Sparkles size={13} className="shrink-0 text-brand" />
          {note}
        </span>
      )}
      {constraints.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => onRemove(c.id)}
          aria-label={`Remove filter ${c.label}`}
          className="inline-flex items-center gap-1 rounded-full border border-brand/40 bg-brand-subtle px-2.5 py-1 text-xs font-medium text-brand-text transition-colors hover:bg-brand/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        >
          {c.label}
          <X size={12} className="shrink-0" />
        </button>
      ))}
    </div>
  );
}
