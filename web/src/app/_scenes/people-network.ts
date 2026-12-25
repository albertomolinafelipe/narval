import type { RoleArea, Startup } from "@/lib/startup/profile";
import { ROLE_AREAS } from "@/lib/enums";
import { listOpportunities } from "@/lib/startup/opportunities";

/**
 * Scene 05's network: which startups are asking for which kinds of help.
 *
 * The edges are not decoration. They are the rows the Opportunities page
 * lists, built with that page's own selector — so a line between a startup
 * and an area exists only because that startup really posted for it. The
 * areas are Narval's own list, every one of them, lit or not: the ways you
 * can contribute are a fact about the product, and which ones are live right
 * now is a fact about the directory.
 */

export interface SkillNode {
  area: RoleArea;
  /** Somebody is asking for this right now. */
  live: boolean;
}

export interface StartupNode {
  startup: Startup;
  areas: RoleArea[];
  /** Hiring, but hasn't said for what. */
  openEnded: boolean;
}

export interface NetworkLink {
  id: string;
  startup: number;
  skill: number;
}

export interface PeopleNetwork {
  startups: StartupNode[];
  skills: SkillNode[];
  links: NetworkLink[];
}

export function buildPeopleNetwork(
  startups: Startup[],
  maxStartups: number,
  liveOnly: boolean,
): PeopleNetwork {
  const openings = listOpportunities(startups, { roles: true, rounds: false });

  // One entry per hiring startup, carrying the areas it actually named.
  const byStartup = new Map<string, StartupNode>();
  for (const opening of openings) {
    if (opening.kind !== "role") continue;

    const node = byStartup.get(opening.startup.id) ?? {
      startup: opening.startup,
      areas: [],
      openEnded: false,
    };

    const area = opening.role?.area;
    if (area) {
      if (!node.areas.includes(area)) node.areas.push(area);
    } else {
      node.openEnded = true;
    }

    byStartup.set(opening.startup.id, node);
  }

  // Only the ones that named an area: they are the ones that draw a line, and
  // a node sitting in a network with nothing attached to it reads as a bug
  // rather than as a startup that hasn't filled its posting in. If none have,
  // the hiring startups still show — there is simply nothing to join them to.
  const all = [...byStartup.values()].sort(
    (a, b) => b.areas.length - a.areas.length,
  );
  const connected = all.filter((n) => n.areas.length > 0);
  const picked = (connected.length > 0 ? connected : all).slice(0, maxStartups);

  const asked = new Set(picked.flatMap((n) => n.areas));
  const skills = ROLE_AREAS.filter((area) => !liveOnly || asked.has(area)).map(
    (area) => ({ area, live: asked.has(area) }),
  );

  const links: NetworkLink[] = [];
  picked.forEach((node, startup) => {
    for (const area of node.areas) {
      const skill = skills.findIndex((s) => s.area === area);
      if (skill >= 0) {
        links.push({ id: `${node.startup.id}-${area}`, startup, skill });
      }
    }
  });

  return { startups: picked, skills, links };
}
