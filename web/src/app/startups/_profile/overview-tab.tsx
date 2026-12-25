"use client";

import { Info, Link2 } from "lucide-react";
import type { Startup } from "@/lib/startup/profile";
import { ProfileCard } from "./ui";
import { EditableMarkdown, MarkdownHelp } from "./markdown";
import { EditableText } from "./editable";
import { SocialsColumn, hasProfileLinks } from "./socials";
import { FoundersSection } from "./founders-section";
import { MilestonesSection } from "./milestones-section";
import { EditableVideo } from "./video-embed";
import { KeyMetricsCard } from "./key-metrics-card";
import { TechStackCard } from "./tech-stack-card";
import { CollaborateCard } from "./collaborate-card";
import { ProductCard } from "./product-card";
import { useProfileEdit } from "./edit-context";
import { CollapsibleBody } from "./collapsible-body";

export function OverviewTab({
  startup,
  onSeeOpportunities,
  onSeeProduct,
}: {
  startup: Startup;
  /** Jumps to the Opportunities tab, which this tab's call to action offers. */
  onSeeOpportunities?: () => void;
  /** Jumps to the Product tab, which the product preview links into. */
  onSeeProduct?: () => void;
}) {
  const { isOwner } = useProfileEdit();

  return (
    <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-6">
      {/* Left — what the startup is, then what it looks like. */}
      <div className="flex min-w-0 flex-1 flex-col gap-6 lg:basis-3/5">
        {(startup.about || startup.description || isOwner) && (
          <ProfileCard
            title={`About ${startup.name}`}
            icon={<Info size={17} />}
          >
            {/* The short summary leads the long one. They used to sit in two
                different places on the page, which read as the same thing said
                twice; together it reads as a lead and the story behind it. */}
            {/* Summary and story are capped together, because what makes the
                card too tall is the two of them stacked, not either alone —
                600 characters of summary is already a third of the cap. */}
            <CollapsibleBody>
              {(startup.description || isOwner) && (
                <EditableText
                  field="description"
                  value={startup.description ?? ""}
                  placeholder="Add a one-paragraph summary"
                  multiline
                  maxLength={600}
                  className="mb-4 block whitespace-pre-wrap break-words border-l-2 border-brand/30 pl-3 text-[0.9375rem] leading-relaxed text-text"
                />
              )}
              {(startup.about || isOwner) && (
                <>
                  <MarkdownHelp />
                  <EditableMarkdown
                    field="about"
                    value={startup.about ?? ""}
                    placeholder="Tell your story — what you're building, why it matters, and where you're headed."
                    maxLength={5000}
                  />
                </>
              )}
            </CollapsibleBody>
          </ProfileCard>
        )}

        <ProductCard startup={startup} onSeeProduct={onSeeProduct} />

        {/* Self-gates: owners get an add slot, visitors see nothing when empty. */}
        <EditableVideo value={startup.video_url ?? ""} />
      </div>

      {/* Right — who they are, where they stand, and what to do about it. */}
      <div className="flex min-w-0 flex-col gap-6 lg:basis-2/5">
        <FoundersSection startup={startup} />
        <KeyMetricsCard startup={startup} />
        <TechStackCard startup={startup} />
        <SocialsCard startup={startup} />
        <MilestonesSection startup={startup} />
        <CollaborateCard
          startup={startup}
          onSeeOpportunities={onSeeOpportunities}
        />
      </div>
    </div>
  );
}

/** Links, as a card. An owner always gets it, so they can add the first one. */
function SocialsCard({ startup }: { startup: Startup }) {
  const { isOwner } = useProfileEdit();
  if (!isOwner && !hasProfileLinks(startup)) return null;
  return (
    <ProfileCard title="Links" icon={<Link2 size={17} />}>
      <SocialsColumn startup={startup} variant="row" />
    </ProfileCard>
  );
}
