"use client";

import Link from "next/link";
import { useUser } from "@/lib/user";
import { useEffect } from "react";
import { Mail, Pencil, Eye, ArrowUpRight } from "lucide-react";
import { MdLocationOn, MdGroups } from "react-icons/md";
import type { Startup } from "@/lib/startup/profile";
import { useStartupQuery } from "@/lib/api/use-startups-query";
import { Pill } from "@/app/_components/shared/list-panel";
import { StartupRowContent } from "./_components/startup-list-row";
import { Button } from "@/components/ui/button";
import { getTechIcon, parseTechStack } from "@/lib/tech-icons";
import { trackViewDetail } from "@/lib/analytics";
import { startupPath, startupEditPath } from "@/lib/startup-url";
import { getStartupSocials, getStartupProductLinks } from "@/lib/startup/links";
import { ProfileTabs } from "./_profile/profile-tabs";
import { CompletenessCard } from "./_profile/completeness-card";
import { ProfileEditProvider, useProfileEdit } from "./_profile/edit-context";
import { ProfileHero } from "./_profile/profile-hero";
import { SetupBanner } from "./_profile/setup-banner";
import { UnclaimedBanner } from "./_profile/unclaimed-banner";
import { parseOpenRoles, roleTags } from "@/lib/startup/roles";
import { formatEuros } from "@/lib/startup/money";
import { formatLocation } from "@/lib/startup/location";
import { Section, SocialLink } from "./_profile/ui";
import { StartupLinks } from "./_profile/startup-links";

interface Props {
  startup: Startup;
  compact?: boolean;
  /** Full-page edit mode — renders inline edit affordances for the owner. */
  editable?: boolean;
  /** Compact "tall row": play the collapse animation instead of the drop-in. */
  closing?: boolean;
  /** Compact "tall row": play the drop-in on open (off when restored open). */
  animateOpen?: boolean;
  onClose?: () => void;
}

export default function StartupPageClient(props: Props) {
  // The directory already has the complete public row. No second detail read.
  if (props.compact) return <CompactProfile {...props} />;
  if (props.editable) return <FullProfile startup={props.startup} editable />;
  return <PublicProfile startup={props.startup} />;
}

function PublicProfile({ startup: initialStartup }: { startup: Startup }) {
  const { data: startup = initialStartup } = useStartupQuery(
    initialStartup.id,
    initialStartup,
  );
  useEffect(() => {
    trackViewDetail("startup", startup.id, {
      name: startup.name,
      industry: startup.industry,
      stage: startup.stage,
    });
  }, [startup.id, startup.name, startup.industry, startup.stage]);
  return <FullProfile startup={startup} />;
}

function CompactProfile({
  startup,
  closing = false,
  animateOpen = true,
  onClose,
}: Props) {
  const socialLinks = getStartupSocials(startup);
  const productLinkItems = getStartupProductLinks(startup);

  const techTags = parseTechStack(startup.tech_stack);

  const openRoles = parseOpenRoles(startup.open_roles);

  const fundingAsk = formatEuros(startup.funding_ask);
  return (
    <div className="flex flex-col">
      {/* Header — mirrors a collapsed list row (accent gradient background).
            Clicking the row collapses it; the button opens the full profile.
            The content is the row's own, so when the preview closes the row
            that comes back is pixel-identical and nothing moves. */}
      <div
        className={`group flex w-full items-center gap-3.5 border-b border-border px-4 py-3.5 ${
          closing ? "" : "bg-gradient-to-r from-brand/30 to-transparent"
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
        >
          <StartupRowContent startup={startup} />
        </button>

        {/* Square on a phone: at full width it left the name so little room
              that the status pill wrapped to a second line. It unmounts the
              moment the collapse starts, so the header settles into exactly
              the row it is about to be replaced by — the swap at the end is
              then invisible, which is the whole point. */}
        {!closing && (
          <Button
            asChild
            variant="outline"
            size="lg"
            className="shrink-0 max-md:w-9 max-md:px-0"
          >
            <Link
              href={startupPath(startup)}
              aria-label={`View profile for ${startup.name}`}
            >
              <span className="max-md:hidden">View profile</span>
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
                    label={formatLocation(startup.location)}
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
                    {fundingAsk && <Pill label={fundingAsk} />}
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
            {startup.is_hiring && openRoles.length > 0 && (
              <Section title="We're hiring">
                <div className="flex flex-col gap-2">
                  {openRoles.map((role, index) => (
                    <div
                      key={`${role.title}:${index}`}
                      className="flex flex-wrap items-center gap-1.5"
                    >
                      <Pill label={role.title} variant="accent" />
                      {roleTags(role).map((tag) => (
                        <Pill key={tag} label={tag} />
                      ))}
                    </div>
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

function FullProfile({
  startup,
  editable = false,
}: Pick<Props, "startup" | "editable">) {
  const { user } = useUser();
  const isOwner = !!startup.claimed && user?.id === startup.owner_id;
  const adminEdit =
    editable &&
    !!user?.is_admin &&
    startup.claimed === false &&
    !!startup.profile_setup;
  const canEdit = adminEdit || (isOwner && editable);

  return (
    <ProfileEditProvider
      startupId={startup.id}
      isOwner={canEdit}
      unclaimed={adminEdit}
    >
      <div className="mx-auto max-w-7xl px-[var(--page-px)] py-8 max-md:pt-0">
        {/*  Setup invitation (owner, profile not yet published)  */}
        {canEdit && !startup.profile_setup && <SetupBanner />}

        {/*  Editor controls — above the hero rather than inside it: on the
             banner they would need restyling for a photo, and they are chrome
             for one person, not part of what a visitor comes to read.  */}
        {(isOwner || adminEdit) && (
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {editable ? (
              <>
                <DoneButton startup={startup} />
                {adminEdit && (
                  <span className="text-sm text-text-muted">
                    Editing an unclaimed profile. Saved changes are public.
                  </span>
                )}
              </>
            ) : (
              <Button asChild variant="outline" size="sm">
                <Link href={startupEditPath(startup)}>
                  <Pencil size={16} />
                  Edit
                </Link>
              </Button>
            )}
          </div>
        )}

        <ProfileHero startup={startup} />
        {!adminEdit &&
          startup.claimed === false &&
          user?.id !== startup.owner_id && (
            <UnclaimedBanner startup={startup} />
          )}

        {/* Editor-only: what the profile is still missing */}
        {(isOwner || adminEdit) && startup.profile_setup && (
          <CompletenessCard startup={startup} />
        )}

        {/*  Tabs  */}
        <ProfileTabs startup={startup} />
      </div>
    </ProfileEditProvider>
  );
}

function DoneButton({ startup }: { startup: Startup }) {
  const { isSaving } = useProfileEdit();
  if (isSaving)
    return (
      <Button disabled variant="soft" size="sm">
        Saving…
      </Button>
    );
  return (
    <Button asChild variant="soft" size="sm">
      <Link
        href={
          !startup.claimed
            ? "/admin/instagram-verifications"
            : startup.profile_setup
              ? startupPath(startup)
              : "/startups"
        }
      >
        <Eye size={16} />
        Done
      </Link>
    </Button>
  );
}
