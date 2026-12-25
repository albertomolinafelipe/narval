import type { Startup } from "@/lib/startup/profile";

/**
 * The product's one definition of "this startup matches what was typed".
 *
 * Shared with the About story, whose search demonstration runs on real data:
 * if the two drifted apart, the page would show the reader a search that the
 * product does not actually perform.
 */
export function matchesQuery(startup: Startup, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  return (
    startup.name.toLowerCase().includes(q) ||
    (startup.tagline ?? "").toLowerCase().includes(q) ||
    (startup.description ?? "").toLowerCase().includes(q) ||
    (startup.industry ?? "").toLowerCase().includes(q) ||
    (startup.location ?? "").toLowerCase().includes(q)
  );
}
