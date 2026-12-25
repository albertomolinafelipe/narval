import type { Startup } from "@/lib/startup/profile";
import { INDUSTRIES } from "@/lib/enums";
import { scatter, seeded } from "./field-math";

/**
 * Scene 02's fragments: the places a startup's information actually lives.
 *
 * Each one shows a single true fact with no company attached to it. That is
 * the argument the scene is making — the information is out there, but it
 * arrives detached from whoever it belongs to, so none of it adds up to
 * knowing what exists. It also means nothing here can be a claim about a real
 * company, because every fragment is read straight off a field the startup
 * filled in itself.
 */

export interface Fragment {
  id: string;
  /** Where it ends up once the ecosystem has come apart. */
  x: number;
  y: number;
  /** Where it starts, clustered near the middle, before it drifts out. */
  fromX: number;
  fromY: number;
  /** 0 = far and soft, 1 = near and sharp. */
  depth: number;
  rotate: number;
  /** The kind of place this came from. */
  label: string;
  /** The fact itself. */
  value: string;
}

export interface FragmentLink {
  id: string;
  from: Fragment;
  to: Fragment;
}

/** The places information scatters to, and the field each one reads. */
type Source = {
  label: string;
  read: (s?: Startup) => string | undefined;
};

const SOURCES: Source[] = [
  { label: "Website", read: (s) => s?.website ?? undefined },
  { label: "Location", read: (s) => s?.location?.split(",")[0]?.trim() },
  { label: "Sector", read: (s) => s?.industry ?? undefined },
  { label: "Stage", read: (s) => s?.stage ?? undefined },
  {
    label: "Opportunity",
    read: (s) => (s?.is_hiring ? "Hiring" : s?.is_raising ? "Raising" : "—"),
  },
  { label: "Startup", read: (s) => s?.name ?? undefined },
  {
    label: "Team",
    read: (s) => (s?.team_size ? `${s.team_size} people` : "—"),
  },
  { label: "Founded", read: (s) => s?.founded_year?.toString() },
  { label: "Community", read: () => undefined },
  { label: "Directory", read: () => undefined },
  { label: "Job board", read: () => undefined },
  { label: "News", read: () => undefined },
];

export function buildFragments(
  count: number,
  startups: Startup[],
  compact = false,
): Fragment[] {
  const usable = startups.filter((s) => s.name);
  const rand = seeded(0x4672);

  // A phone shows seven fragments, so every one of them has to be readable —
  // three of them half off the screen reads as a bug rather than as overload,
  // and so does one sitting on top of another.
  //
  // The gap is a box rather than a radius because a fragment card is not
  // round: it is about 115px wide, which on a phone is nearly a third of the
  // screen and barely a tenth of its height. A single radius cannot say that,
  // and the one that used to be here let pairs land 30% apart on the diagonal
  // and still overlap — measured, two of the seven did on every phone frame.
  const ring = compact ? { inner: 12, outer: 29 } : { inner: 18, outer: 44 };
  const gap = compact ? { x: 31, y: 6.5 } : { x: 14, y: 6.5 };

  return scatter(count, 0x4672, ring.inner, ring.outer, gap).map((p, i) => {
    const source = SOURCES[i % SOURCES.length];
    const startup = usable[i % Math.max(1, usable.length)];

    return {
      id: `frag-${i}`,
      x: p.x,
      y: p.y,
      // Everything starts gathered in the middle, where Scene 01 left it, and
      // comes apart from there.
      fromX: p.x * 0.14,
      fromY: p.y * 0.14,
      depth: p.depth,
      rotate: (p.depth - 0.5) * 7,
      label: source.label,
      // A source with nothing real behind it falls back to the app's own
      // sector vocabulary rather than to an invented line of copy.
      value:
        source.read(startup) ??
        INDUSTRIES[Math.floor(rand() * INDUSTRIES.length)],
    };
  });
}

/**
 * Threads between fragments that have nothing to do with each other — which is
 * the point. They are drawn between distant pairs, not near ones, so they read
 * as information failing to connect rather than as a tidy network.
 */
export function buildFragmentLinks(
  fragments: Fragment[],
  count: number,
): FragmentLink[] {
  const links: FragmentLink[] = [];

  for (let i = 0; i < fragments.length && links.length < count; i += 2) {
    const partner = fragments[(i + 5) % fragments.length];
    if (partner && partner.id !== fragments[i].id) {
      links.push({ id: `flink-${i}`, from: fragments[i], to: partner });
    }
  }
  return links;
}
