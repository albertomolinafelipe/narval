/**
 * Placing things on a scene's stage.
 *
 * Shared by every About scene so they all lay out the same way, and so a
 * field comes out identical on the server and in the browser — React throws
 * the markup away and rebuilds it on hydration if they disagree, which is why
 * none of this uses Math.random.
 */

/** Deterministic PRNG (a linear congruential generator) — same seed, same field. */
export function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

// V8 and Firefox can disagree on the last digits of sin, cos and hypot.
// Quantize the SVG geometry before it reaches either renderer.
export function stageUnits(value: number): number {
  return Math.round(value * 100_000) / 100_000;
}

/** Percentages of the stage, measured from its centre. */
export interface Placement {
  x: number;
  y: number;
  depth: number;
}

/**
 * How many times a point may be re-rolled before it is placed anyway. Capped
 * so this always terminates — but high enough that a crowded field finds room
 * instead of giving up and dropping a card on one already placed.
 */
const ATTEMPTS = 30;

/**
 * Scatters points on a ring rather than over the whole stage, which keeps the
 * middle clear for the type without having to special-case anything: the
 * statement at the start and the Narval reveal at the end both land there.
 */
export function scatter(
  count: number,
  seed: number,
  innerRadius: number,
  outerRadius: number,
  /**
   * Keep points apart. A number is a radius, which is right for bare points
   * because they are round. Cards are not: two of them miss each other when
   * they are clear on *either* axis, so they take a box — their own footprint
   * as a share of the stage. A radius cannot express that, and at 45° it lets
   * cards overlap that it was meant to separate.
   */
  minGap: number | { x: number; y: number } = 0,
): Placement[] {
  const rand = seeded(seed);
  const points: Placement[] = [];

  for (let i = 0; i < count; i++) {
    let placed: Placement | null = null;

    // Golden-angle steps keep the ring evenly covered; the jitter stops it
    // from reading as a pattern. Re-rolls when a point lands on top of one
    // already placed — a capped number of tries, so this always terminates
    // and always lands on the same field for the same seed.
    for (let attempt = 0; attempt < ATTEMPTS && !placed; attempt++) {
      const angle = i * 2.399963 + rand() * 0.9;
      const radius = innerRadius + rand() * (outerRadius - innerRadius);
      const candidate = {
        x: stageUnits(Math.cos(angle) * radius * 1.18), // wider than tall
        y: stageUnits(Math.sin(angle) * radius),
        depth: rand(),
      };

      const tooClose = points.some((p) =>
        typeof minGap === "number"
          ? Math.hypot(p.x - candidate.x, p.y - candidate.y) < minGap
          : Math.abs(p.x - candidate.x) < minGap.x &&
            Math.abs(p.y - candidate.y) < minGap.y,
      );
      if (!tooClose || attempt === ATTEMPTS - 1) placed = candidate;
    }

    if (placed) points.push(placed);
  }
  return points;
}

/**
 * Two staggered columns down the stage, for cards on a phone.
 *
 * A scattered ring cannot work there: a card is nearly half the screen wide,
 * so any ring loose enough to use the width drops cards on top of each other,
 * and any ring tight enough to avoid that leaves the screen mostly empty.
 * Alternating columns solve both at once — neighbouring cards are always on
 * opposite sides, clear of each other by construction however the jitter
 * falls, and the pair spans almost the full width.
 *
 * `x` is the column, `top` and `bottom` the first and last row. The jitter is
 * small on purpose: enough that the result does not read as a table, never
 * enough to close the gap between the columns.
 */
export function ladder(
  count: number,
  seed: number,
  { x, top, bottom }: { x: number; top: number; bottom: number },
): Placement[] {
  const rand = seeded(seed);
  const step = count > 1 ? (bottom - top) / (count - 1) : 0;

  return Array.from({ length: count }, (_, i) => ({
    x: (i % 2 === 0 ? x : -x) + (rand() - 0.5) * 1.6,
    y: top + i * step + (rand() - 0.5) * step * 0.3,
    depth: rand(),
  }));
}

/**
 * Specks over the whole stage, corners included.
 *
 * A ring cannot do this: it leaves exactly the places that read as empty. The
 * middle band is thinned rather than cleared, because the headlines sit there
 * and a crowd of specks behind type reads as dirt on the screen — while one
 * or two of the brightest read as depth.
 */
export function dust(count: number, seed: number): Placement[] {
  const rand = seeded(seed);
  const points: Placement[] = [];

  for (let i = 0; i < count; i++) {
    for (let attempt = 0; attempt < 6; attempt++) {
      const p = {
        x: (rand() - 0.5) * 104,
        y: (rand() - 0.5) * 96,
        depth: rand(),
      };
      const behindType = Math.abs(p.x) < 20 && Math.abs(p.y) < 13;

      if (!behindType || p.depth > 0.75 || attempt === 5) {
        points.push(p);
        break;
      }
    }
  }
  return points;
}
