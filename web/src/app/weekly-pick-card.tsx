"use client";

import Link from "next/link";
import { useNarvalPath } from "@/lib/api/use-narval-path";
import { cn } from "@/lib/utils";
import { HomeCardGlow } from "@/app/home-card-glow";
import type { CSSProperties } from "react";

// This Week's Pick — edit these fields to change the featured startup.
const PICK = {
  /** Display name of the startup. */
  name: "Narval",
  /** URL of the startup's profile picture (logo/avatar). */
  pfp: "/logo.jpeg",
  /** A short comment about why it's this week's pick. */
  comment: "Getting things started",
};

/** "This Week's Pick" home-hero card — a single featured startup. */
export function WeeklyPickCard({
  className,
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  const narvalPath = useNarvalPath();
  return (
    <Link
      href={narvalPath}
      aria-label={`View ${PICK.name}`}
      className={cn(
        "pointer-events-auto flex flex-col transition hover:opacity-90",
        className,
      )}
      style={style}
    >
      <p className="mb-1.5 px-1 text-xs font-semibold uppercase tracking-wider text-text-muted">
        This Week&apos;s Pick
      </p>
      <HomeCardGlow>
        <div className="flex items-center gap-3 p-4">
          {/* Plain img: pfp may be a remote URL not whitelisted for next/image. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={PICK.pfp}
            alt={PICK.name}
            className="h-12 w-12 shrink-0 rounded-full object-cover"
          />
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-text">
              {PICK.name}
            </p>
            <p className="truncate text-sm text-text-muted">{PICK.comment}</p>
          </div>
        </div>
      </HomeCardGlow>
    </Link>
  );
}
