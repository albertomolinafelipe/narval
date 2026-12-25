"use client";

import { ArrowRight, Handshake, Mail } from "lucide-react";
import type { Startup } from "@/lib/startup/profile";
import { Button } from "@/components/ui/button";
import { ProfileCard } from "./ui";

/**
 * The one card that asks the reader to act. Everything above it describes the
 * startup; this says what to do about it.
 *
 * The sentence is assembled from what the startup actually published, so it
 * never invites someone to invest in a company that is not raising.
 */
export function CollaborateCard({
  startup,
  onSeeOpportunities,
}: {
  startup: Startup;
  onSeeOpportunities?: () => void;
}) {
  const wants: string[] = [];
  if (startup.is_hiring) wants.push("talent");
  if (startup.is_raising) wants.push("funding");

  const email = startup.contact_general;
  const canOpenOpportunities = wants.length > 0 && !!onSeeOpportunities;

  // Nothing to ask for and no way to reach them: the card would be furniture.
  if (wants.length === 0 && !email) return null;

  return (
    <ProfileCard
      title="Get involved"
      icon={<Handshake size={17} />}
      tone="brand"
    >
      <p className="text-sm leading-relaxed text-text-muted">
        {wants.length > 0 ? (
          <>
            {startup.name} is looking for {joinWords(wants)}.
          </>
        ) : (
          <>Reach out to {startup.name} directly.</>
        )}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {canOpenOpportunities && (
          <Button size="sm" onClick={onSeeOpportunities}>
            See opportunities
            <ArrowRight size={15} />
          </Button>
        )}
        {email && (
          <Button
            asChild
            size="sm"
            variant={canOpenOpportunities ? "outline" : "default"}
          >
            <a href={`mailto:${email}`}>
              <Mail size={15} />
              Contact
            </a>
          </Button>
        )}
      </div>
    </ProfileCard>
  );
}

/** "talent", or "talent and funding" — never a bare comma-joined list of two. */
function joinWords(words: string[]): string {
  if (words.length <= 1) return words[0] ?? "";
  return `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
}
