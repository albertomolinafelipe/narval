import type { Startup } from "@/lib/startup/profile";
import { matchesQuery } from "@/lib/startup/matches-query";

/**
 * What Scene 03's directory shows, worked out from the directory itself.
 *
 * Every word the scene types and every chip it presses is read off the real
 * startups: the search term is a place or a sector that genuinely appears,
 * and which rows survive it is decided by the product's own predicate. So the
 * demonstration cannot show the reader a result the product would not give,
 * and it keeps working as the directory fills up.
 */
export interface DemoRow {
  startup: Startup;
  /** Survives the typed search. */
  query: boolean;
  /** Survives each sector chip, in the order the scene presses them. */
  sectors: boolean[];
}

export interface DirectoryDemo {
  rows: DemoRow[];
  /** What the search field types. Empty when the data cannot support one. */
  query: string;
  /** The sector chips, in the order they light up. */
  sectors: string[];
}

/** Values ordered by how often they appear, ties broken alphabetically. */
function byFrequency(values: Array<string | undefined>): string[] {
  const counts = new Map<string, number>();
  for (const v of values) {
    const value = v?.trim();
    if (value) counts.set(value, (counts.get(value) ?? 0) + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([value]) => value);
}

export function buildDirectoryDemo(
  startups: Startup[],
  rowCount: number,
  sectorCount: number,
): DirectoryDemo {
  const rows = startups.filter((s) => s.name).slice(0, rowCount);

  // The search looks for a city, because that is the kind of thing a reader
  // types into a directory. A city only earns the demonstration if more than
  // one startup is there — a search that leaves a single row reads as an
  // empty result rather than as a narrowing.
  const places = byFrequency(rows.map((s) => s.location?.split(",")[0]));
  const shared = places.find(
    (p) => rows.filter((s) => matchesQuery(s, p)).length > 1,
  );
  const query = shared ?? rows[0]?.name ?? "";

  const sectors = byFrequency(rows.map((s) => s.industry)).slice(
    0,
    sectorCount,
  );

  return {
    query,
    sectors,
    rows: rows.map((startup) => ({
      startup,
      query: matchesQuery(startup, query),
      sectors: sectors.map((sector) => startup.industry === sector),
    })),
  };
}
