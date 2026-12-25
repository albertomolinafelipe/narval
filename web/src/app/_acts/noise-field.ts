import { scatter, seeded } from "@/app/_scenes/field-math";

/**
 * The chatter Act 02 is buried under.
 *
 * The act's point is that there is far too much being said about startups and
 * that none of it helps you decide. Eleven true fragments cannot carry that —
 * eleven of anything is legible, and legible is the opposite of the argument.
 * So the real fragments stay in front, sharp, and this fills everything behind
 * them.
 *
 * Every line here is invented, and that is deliberate on both sides: it has to
 * be invented, because the product has no feed of rumours to read from, and it
 * has to be unattributable, because a made-up claim with a real company's name
 * on it is a lie about that company. So nothing in here names a startup, a
 * person, or a platform. What it names is the *kind* of place a thing was
 * said — a thread, a newsletter, a deck — which is the part the act is really
 * about: the information arrives with no idea of who it belongs to.
 *
 * Several labels repeat with answers that contradict each other. That is the
 * whole scene in one detail: two stage numbers for nobody in particular is not
 * information, it is a reason not to decide.
 */

export type NoiseKind = "fact" | "quote" | "metric" | "headline" | "tags";

export interface NoisePiece {
  id: string;
  kind: NoiseKind;
  /** Percentages of the stage, from its centre. */
  x: number;
  y: number;
  /** 0 = far, soft and dim; 1 = near and almost sharp. */
  depth: number;
  rotate: number;
  /** 0 = here from the first frame, 1 = last to arrive. */
  order: number;
  /** The kind of place it came from. */
  label: string;
  /** What it said. */
  value: string;
  /** Only for metrics: whether the number is a rise. */
  up?: boolean;
  /** Only for tags. */
  tags?: string[];
}

type Entry = Omit<NoisePiece, "id" | "x" | "y" | "depth" | "rotate" | "order">;

/**
 * Pairs and triplets that disagree sit next to each other on purpose: the
 * generator walks this list in order, so they land near one another in time.
 */
const FACTS: Entry[] = [
  { kind: "fact", label: "Team", value: "4 people" },
  { kind: "fact", label: "Team", value: "20+ people" },
  { kind: "fact", label: "Stage", value: "pre-seed" },
  { kind: "fact", label: "Stage", value: "Series A?" },
  { kind: "fact", label: "Raising", value: "€500k" },
  { kind: "fact", label: "Raising", value: "Not raising" },
  { kind: "fact", label: "Founded", value: "2021" },
  { kind: "fact", label: "Founded", value: "2023" },
  { kind: "fact", label: "Status", value: "Hiring" },
  { kind: "fact", label: "Status", value: "Hiring freeze" },
  { kind: "fact", label: "Last update", value: "yesterday" },
  { kind: "fact", label: "Last update", value: "8 months ago" },
  { kind: "fact", label: "Website", value: "404" },
  { kind: "fact", label: "Based in", value: "Remote" },
];

const QUOTES: Entry[] = [
  { kind: "quote", label: "Thread", value: "They're going to be huge." },
  { kind: "quote", label: "Comment", value: "Never heard of them." },
  { kind: "quote", label: "Forum", value: "Anyone actually used this?" },
  { kind: "quote", label: "Newsletter", value: "12 startups to watch" },
  { kind: "quote", label: "Pitch deck", value: "Slide 14 of 32" },
  { kind: "quote", label: "Investor update", value: "Q3 — ahead of plan" },
  { kind: "quote", label: "Demo day", value: "Batch of 60" },
  { kind: "quote", label: "Job post", value: "3 open roles" },
  { kind: "quote", label: "Message", value: "wait, are they still active?" },
  { kind: "quote", label: "Podcast", value: "Ep. 212 — building in public" },
  { kind: "quote", label: "Press release", value: "Strategic partnership" },
  { kind: "quote", label: "Screenshot", value: "sent 3 months ago" },
];

const METRICS: Entry[] = [
  { kind: "metric", label: "MoM", value: "+312%", up: true },
  { kind: "metric", label: "Churn", value: "−18%", up: false },
  { kind: "metric", label: "Followers", value: "8.4k", up: true },
  { kind: "metric", label: "Signups", value: "2,310", up: true },
  { kind: "metric", label: "Revenue", value: "€0", up: false },
  { kind: "metric", label: "Mentions", value: "47", up: true },
];

const HEADLINES: Entry[] = [
  { kind: "headline", label: "", value: "The next big thing in climate" },
  { kind: "headline", label: "", value: "Why nobody is talking about this" },
  { kind: "headline", label: "", value: "Raised. Again." },
  { kind: "headline", label: "", value: "Shutting down after three years" },
];

const TAGS: Entry[] = [
  { kind: "tags", label: "Directory", value: "", tags: ["AI/ML", "SaaS"] },
  { kind: "tags", label: "Ranking", value: "", tags: ["Climate", "Hardware"] },
  { kind: "tags", label: "List", value: "", tags: ["Remote", "Seed", "B2B"] },
];

/**
 * Interleaved rather than grouped, so no kind ever lands as a tidy cluster —
 * the eye has to re-learn what it is looking at on every piece, which is what
 * makes a screenful of this tiring instead of scannable.
 */
const POOL: Entry[] = (() => {
  const lists = [FACTS, QUOTES, METRICS, HEADLINES, TAGS];
  const out: Entry[] = [];
  for (let i = 0; out.length < lists.reduce((n, l) => n + l.length, 0); i++) {
    for (const list of lists) if (list[i]) out.push(list[i]);
  }
  return out;
})();

export function buildNoise(count: number, compact: boolean): NoisePiece[] {
  const rand = seeded(0x4e4f);

  // Overlap is allowed here and nowhere else in the acts. These sit behind the
  // real fragments, dim and soft, and a layer of them that never touches reads
  // as a tidy pattern — the one thing a picture of too much information must
  // not look like. The gap only stops two from landing in exactly one place.
  const ring = compact ? { inner: 6, outer: 46 } : { inner: 10, outer: 56 };
  const gap = compact ? { x: 9, y: 3.5 } : { x: 7, y: 3 };

  return scatter(count, 0x4e4f, ring.inner, ring.outer, gap).map((p, i) => {
    const entry = POOL[i % POOL.length];

    return {
      ...entry,
      id: `noise-${i}`,
      x: p.x,
      y: p.y,
      depth: p.depth,
      rotate: (rand() - 0.5) * 11,
      // A third of them are already there when the act opens: its stage fills
      // the bottom of the screen while Act 01 is still leaving, so a layer
      // that starts empty leaves a bare band across the seam.
      order: Math.max(0, i / Math.max(1, count - 1) - 0.33) / 0.67,
    };
  });
}
