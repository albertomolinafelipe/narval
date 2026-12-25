"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, Flag, Rocket, Trophy } from "lucide-react";
import type { Startup } from "@/lib/startup/profile";
import { useStartupsQuery } from "@/lib/api/use-startups-query";
import { standing } from "@/lib/startup/leaders";
import { parseMilestones } from "@/lib/startup/structured";

function Stat({
  icon,
  value,
  label,
  hint,
}: {
  icon: ReactNode;
  value: string;
  label: string;
  hint?: string;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-border p-4">
      <span className="flex items-start gap-1.5 text-xs font-medium uppercase tracking-wide text-text-subtle [&>svg]:mt-0.5 [&>svg]:shrink-0">
        {icon}
        {label}
      </span>
      <span className="break-words text-2xl font-semibold tracking-tight text-text">
        {value}
      </span>
      {hint && <span className="text-xs text-text-muted">{hint}</span>}
    </div>
  );
}

export function MetricsTab({ startup }: { startup: Startup }) {
  const { data: startups = [] } = useStartupsQuery({});

  const boosts = startup.boost_count ?? 0;
  const overall = standing(startup, startups);
  const sector = standing(startup, startups, "sector");
  const milestones = parseMilestones(startup.milestones);

  const joined = new Date(startup.created_at);
  const joinedLabel = Number.isNaN(joined.getTime())
    ? null
    : new Intl.DateTimeFormat("en", {
        month: "short",
        year: "numeric",
      }).format(joined);

  return (
    <div className="flex flex-col gap-6">
      {/* A grid, not a wrapping flex row: with `flex-1 min-w-0` the tiles have
          no width floor to wrap against, so on a phone all five squeezed onto
          one line at 56px each and the labels spilled out of their boxes. */}
      <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(9rem,1fr))]">
        <Stat
          icon={<Rocket size={13} />}
          value={String(boosts)}
          label="Boosts"
          hint={
            boosts > 0
              ? "Active right now — each lasts 7 days"
              : "Nobody has backed this one yet"
          }
        />

        {overall && (
          <Stat
            icon={<Trophy size={13} />}
            value={`#${overall.rank}`}
            label="On Narval"
            hint={`of ${overall.outOf} startups with boosts`}
          />
        )}

        {sector && startup.industry && (
          <Stat
            icon={<Trophy size={13} />}
            value={`#${sector.rank}`}
            label={startup.industry}
            hint={`of ${sector.outOf} in the sector`}
          />
        )}

        {milestones.items.length > 0 && (
          <Stat
            icon={<Flag size={13} />}
            value={String(milestones.achieved)}
            label="Milestones"
            hint="Marked as reached"
          />
        )}

        {joinedLabel && (
          <Stat
            icon={<CalendarDays size={13} />}
            value={joinedLabel}
            label="On Narval since"
          />
        )}
      </div>

      <p className="text-xs text-text-muted">
        Boosts are how the community backs a startup — they expire after 7 days,
        so this is who&apos;s hot now, not an all-time record.{" "}
        <Link
          href="/awards"
          className="inline-flex items-center gap-1 font-medium text-brand-text hover:underline"
        >
          See the podium
          <ArrowRight size={12} />
        </Link>
      </p>
    </div>
  );
}
