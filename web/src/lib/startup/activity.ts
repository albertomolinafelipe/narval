import type { Startup } from "@/lib/startup/profile";

/** How long a startup counts as "new" after it first appears. */
export const NEW_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

/** Whether a startup was created inside the new-arrival window. */
export function isNewArrival(startup: Startup, now: number = Date.now()) {
  const created = Date.parse(startup.created_at);
  return Number.isFinite(created) && now - created < NEW_WINDOW_MS;
}

export function countNewArrivals(
  startups: Startup[],
  now: number = Date.now(),
) {
  return startups.filter((s) => isNewArrival(s, now)).length;
}

/**
 * The startups that first appeared since the reader was last here. A first
 * visit (since === null) marks nothing: everything would qualify, which tells
 * the reader less than saying nothing at all.
 */
export function newSince(
  startups: Startup[],
  since: number | null,
): Set<string> {
  if (since === null) return new Set();
  return new Set(
    startups
      .filter((s) => {
        const created = Date.parse(s.created_at);
        return Number.isFinite(created) && created > since;
      })
      .map((s) => s.id),
  );
}
