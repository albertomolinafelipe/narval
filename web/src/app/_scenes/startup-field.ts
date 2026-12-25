import type { Startup } from "@/lib/startup/profile";
import { INDUSTRIES } from "@/lib/enums";
import { ladder, scatter, stageUnits } from "./field-math";

/** Where Scene 01's ecosystem sits on screen, and what each piece of it says. */

/** One point of light — something being built. */
export interface FieldNode {
  id: string;
  /** Percentages of the stage, from its centre. */
  x: number;
  y: number;
  /** 0 = far away and faint, 1 = near and sharp. */
  depth: number;
  /** Only a few nodes carry a sector label; the rest stay as points. */
  label?: string;
}

/** A fragment of the Narval interface, floating in the field. */
export interface FieldCard {
  id: string;
  x: number;
  y: number;
  depth: number;
  rotate: number;
  /** Absent when there is no real startup to show — then the card is a sector. */
  name?: string;
  logo_url?: string;
  sector?: string;
  city?: string;
  signal?: "hiring" | "raising";
}

/** A thread between two nodes. Deliberately few. */
export interface FieldLink {
  id: string;
  from: FieldNode;
  to: FieldNode;
  length: number;
}

export function buildNodes(count: number, compact = false): FieldNode[] {
  // A phone has no room for the sector words: at this width they collide with
  // each other and with the cards, and a label that overlaps another is worse
  // than no label. The points alone still read as an ecosystem.
  const spread = compact ? 0.78 : 1;

  // Every third node speaks, so the sectors read as a scattered vocabulary
  // instead of a legend. The sector is picked by how many nodes have already
  // spoken, not by the node's own index: stepping through a list of 15 three
  // at a time only ever lands on 5 of them, and the field kept repeating the
  // same handful of words.
  let spoken = 0;

  return scatter(count, 0x4e41, 17 * spread, 41 * spread, 6).map((p, i) => {
    const speaks = !compact && i % 3 === 1;
    return {
      id: `node-${i}`,
      ...p,
      label: speaks ? INDUSTRIES[spoken++ % INDUSTRIES.length] : undefined,
    };
  });
}

/**
 * Real startups when the directory has them, sector-only cards when it does
 * not. Never an invented company: a fabricated name on a real directory is a
 * lie the page tells on the product's behalf.
 */
export function buildCards(
  count: number,
  startups: Startup[],
  compact = false,
): FieldCard[] {
  const usable = startups.filter((s) => s.name);

  // A phone gets columns, not a ring: see `ladder`. The rows stop short of the
  // stage's edges so a card's own height still clears them.
  const points = compact
    ? ladder(count, 0x5241, { x: 22, top: -35, bottom: 35 })
    : scatter(count, 0x5241, 24, 37, { x: 18, y: 18 });

  return points.map((p, i) => {
    const startup = usable[i];
    return {
      id: `card-${i}`,
      ...p,
      rotate: (p.depth - 0.5) * 5,
      name: startup?.name,
      logo_url: startup?.logo_url,
      sector: startup?.industry ?? INDUSTRIES[i % INDUSTRIES.length],
      city: startup?.location?.split(",")[0]?.trim() || undefined,
      signal: startup?.is_hiring
        ? ("hiring" as const)
        : startup?.is_raising
          ? ("raising" as const)
          : undefined,
    };
  });
}

/**
 * Threads only between nodes that are already near each other, so the result
 * reads as an ecosystem finding itself rather than a spider web.
 */
export function buildLinks(nodes: FieldNode[], count: number): FieldLink[] {
  const links: FieldLink[] = [];

  for (let i = 0; i < nodes.length && links.length < count; i++) {
    let nearest: FieldNode | undefined;
    let best = Infinity;

    for (let j = i + 1; j < nodes.length; j++) {
      const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
      if (d < best) {
        best = d;
        nearest = nodes[j];
      }
    }

    // Long threads cross the whole composition and make it look busy.
    if (nearest && best < 26) {
      links.push({
        id: `link-${i}`,
        from: nodes[i],
        to: nearest,
        length: stageUnits(best),
      });
    }
  }
  return links;
}
