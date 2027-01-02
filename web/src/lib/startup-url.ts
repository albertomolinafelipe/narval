/**
 * Single source of truth for building links to a startup profile.
 *
 * Verified startups have a clean public URL at `/startups/<domain>`; everything
 * else lives at the internal canonical `/startups/in/<uuid>`. UUID remains the
 * only internal identity — the domain is purely a public URL alias.
 */
export function startupPath(
  startup: {
    id: string;
    verified?: boolean;
    verified_domain?: string;
  },
  /** Opens the profile at one of its tabs instead of Overview. */
  tab?: "opportunities" | "product" | "metrics" | "contributing",
): string {
  const base =
    startup.verified && startup.verified_domain
      ? `/startups/${startup.verified_domain}`
      : `/startups/in/${startup.id}`;
  return tab ? `${base}#${tab}` : base;
}

/**
 * Owner and admin edit route. Editing is an internal action, always addressed by
 * UUID regardless of whether the startup has a verified public URL.
 */
export function startupEditPath(startup: { id: string }): string {
  return `/startups/in/${startup.id}/edit`;
}
