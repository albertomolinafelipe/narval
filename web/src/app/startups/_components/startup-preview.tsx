import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Mail } from "lucide-react";
import { MdLocationOn, MdGroups } from "react-icons/md";
import type { Startup } from "@/lib/startup/profile";
import { Avatar, Pill } from "@/app/_components/shared/list-panel";
import { Button } from "@/components/ui/button";
import { BoostCounter } from "@/app/_components/shared/boost-counter";
import { getTechIcon, parseTechStack } from "@/lib/tech-icons";
import { startupPath } from "@/lib/startup-url";
import { getStartupSocials, getStartupProductLinks } from "@/lib/startup/links";
import { Section, SocialLink } from "../_profile/ui";
import { StartupLinks } from "../_profile/startup-links";

// The directory already has the full public profile. Don't mount the editor
// or issue a second detail request when opening a preview.
export function StartupPreview({
  startup,
  closing = false,
  animateOpen = false,
  onClose,
}: {
  startup: Startup;
  closing?: boolean;
  animateOpen?: boolean;
  onClose: () => void;
}) {
  const socialLinks = getStartupSocials(startup);
  const productLinkItems = getStartupProductLinks(startup);

  const techTags = parseTechStack(startup.tech_stack);

  const openRoleTags = startup.open_roles
    ? startup.open_roles
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="flex flex-col">
      {/* Header — mirrors a collapsed list row (accent gradient background).
            Clicking the row collapses it; the button opens the full profile.
            While collapsing it reverts to a plain row (no gradient, no button)
            so it eases back into the normal list. */}
      <div
        className={`flex w-full items-center gap-3 border-b border-border px-4 py-3 ${
          closing ? "" : "bg-gradient-to-r from-brand/30 to-transparent"
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <div className="shrink-0">
            <BoostCounter startup={startup} />
          </div>
          <Avatar entity={startup} size={12} />

          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1 text-sm font-medium text-text">
              <span className="truncate">{startup.name}</span>
              {startup.verified && (
                <BadgeCheck size={13} className="shrink-0 text-brand" />
              )}
            </p>
            {startup.verified
              ? startup.website && (
                  <p className="truncate text-xs text-text-muted">
                    {startup.website}
                  </p>
                )
              : startup.contact_general && (
                  <p className="truncate text-xs text-text-muted">
                    {startup.contact_general}
                  </p>
                )}
            {(startup.tagline || startup.description) && (
              <p className="mt-1 line-clamp-2 text-xs text-text-subtle max-md:hidden">
                {startup.tagline ?? startup.description}
              </p>
            )}
          </div>
        </button>

        {!closing && (
          <Button asChild variant="outline" size="lg" className="shrink-0">
            <Link
              href={startupPath(startup)}
              aria-label={`View profile for ${startup.name}`}
            >
              <span className="hidden xl:inline">View profile</span>
              <ArrowUpRight size={16} />
            </Link>
          </Button>
        )}
      </div>

      {/* Body — drops open from under the header so the list below eases
            down instead of snapping to full height; reverses on collapse. */}
      <div
        className={
          closing ? "drop-close" : animateOpen ? "drop-open" : "drop-static"
        }
      >
        <div className="min-h-0 overflow-hidden">
          <div className="flex flex-col gap-6 px-6 py-5">
            {/* Tagline + metadata pills */}
            <div className="flex flex-col gap-3">
              {startup.tagline && (
                <p className="text-sm text-text-muted">{startup.tagline}</p>
              )}
              <div className="flex flex-wrap gap-2">
                {startup.stage && <Pill label={startup.stage} />}
                {startup.industry && <Pill label={startup.industry} />}
                {startup.location && (
                  <Pill
                    icon={<MdLocationOn size={14} />}
                    label={startup.location}
                  />
                )}
                {startup.team_size != null && startup.team_size > 0 && (
                  <Pill
                    icon={<MdGroups size={14} />}
                    label={`${startup.team_size} people`}
                  />
                )}
              </div>
            </div>

            {/* About */}
            {(startup.description || socialLinks.length > 0) && (
              <Section title="About">
                {startup.description && (
                  <p className="text-sm leading-relaxed text-text-muted">
                    {startup.description}
                  </p>
                )}
                <StartupLinks
                  links={socialLinks}
                  className={startup.description ? "mt-4" : undefined}
                />
              </Section>
            )}

            {/* Tech stack */}
            {techTags.length > 0 && (
              <Section title="Tech stack">
                <div className="flex flex-wrap gap-2">
                  {techTags.map((tag) => (
                    <Pill
                      key={tag}
                      icon={getTechIcon(tag)}
                      label={tag}
                      variant="code"
                    />
                  ))}
                </div>
              </Section>
            )}

            {/* Funding */}
            {startup.is_raising && (
              <Section title="Funding">
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap gap-2">
                    {startup.current_round && (
                      <Pill label={startup.current_round} variant="accent" />
                    )}
                    {startup.funding_ask && (
                      <Pill label={startup.funding_ask} />
                    )}
                  </div>
                  {startup.funding_use && (
                    <p className="text-sm leading-relaxed text-text-muted">
                      {startup.funding_use}
                    </p>
                  )}
                  {startup.contact_funding && (
                    <div className="flex flex-wrap gap-3 pt-1">
                      <SocialLink
                        href={`mailto:${startup.contact_funding}`}
                        label={startup.contact_funding}
                      >
                        <Mail size={14} />
                      </SocialLink>
                    </div>
                  )}
                </div>
              </Section>
            )}

            {/* Talent / open roles */}
            {startup.is_hiring && openRoleTags.length > 0 && (
              <Section title="We're hiring">
                <div className="flex flex-wrap gap-2">
                  {openRoleTags.map((role) => (
                    <Pill key={role} label={role} variant="accent" />
                  ))}
                </div>
                {startup.contact_talent && (
                  <div className="mt-3 flex flex-wrap gap-3">
                    <SocialLink
                      href={`mailto:${startup.contact_talent}`}
                      label={startup.contact_talent}
                    >
                      <Mail size={14} />
                    </SocialLink>
                  </div>
                )}
              </Section>
            )}

            {/* Product links */}
            {productLinkItems.length > 0 && (
              <Section title="Product">
                <StartupLinks links={productLinkItems} />
              </Section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
