import type { Startup } from "@/lib/startup/profile";
import { instagramHandle } from "@/lib/startup/social-input";
import { buildPodium, type RaceEntry } from "./signal-reel";

/**
 * What Scene 06 has to show, read off the directory.
 *
 * The scene's claim is that Narval puts real signals around a startup, so
 * every mark in it has to be one a startup really holds. The verification
 * beats are told on an actual verified profile, with the actual domain and
 * handle the backend recorded at verification; the podium carries the real
 * boost counts. Nothing here invents a mark, a holder or a requirement.
 */

export interface TrustCase {
  /** The profile the verification beats are told on. */
  proven: Startup | null;
  /** Its verified domain, as recorded at verification. */
  domain: string | null;
  /** Its verified Instagram handle, bare and without the @. */
  handle: string | null;
  /** Current ranking by active boost count. */
  podium: RaceEntry[];
}

export function buildTrustCase(
  startups: Startup[],
  podiumSize: number,
): TrustCase {
  // The startup holding the most proof: both marks before one, one before
  // none. The rule names nobody — a profile earns the scene by what it
  // verified, which is the argument the scene is making.
  const proven =
    [...startups]
      .map((s) => ({
        s,
        proof: (s.verified ? 1 : 0) + (s.instagram_verified ? 1 : 0),
      }))
      .filter((c) => c.proof > 0)
      .sort((a, b) => b.proof - a.proof)[0]?.s ?? null;

  return {
    proven,
    domain: proven?.verified ? proven.verified_domain?.trim() || null : null,
    handle: proven?.instagram_verified
      ? instagramHandle(proven.instagram)
      : null,
    // The same podium Scene 04 races, read with the same selector so the two
    // scenes can never disagree about who is ahead.
    podium: buildPodium(startups, podiumSize),
  };
}
