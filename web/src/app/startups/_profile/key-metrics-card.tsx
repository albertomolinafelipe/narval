"use client";

import type { ReactNode } from "react";
import { BarChart3 } from "lucide-react";
import { MdGroups, MdCalendarMonth, MdPublic, MdLayers } from "react-icons/md";
import type { Startup } from "@/lib/startup/profile";
import { locationCountry } from "@/lib/startup/location";
import { ProfileCard } from "./ui";

/**
 * The four facts a reader checks before reading anything else: how many people,
 * how long they have been at it, how far along they are, and where.
 *
 * Market is read off the location rather than stored separately — the country
 * is already in there, and a second field would only be another thing for a
 * founder to fill in and for the two to disagree about.
 */
export function KeyMetricsCard({ startup }: { startup: Startup }) {
  const metrics: { icon: ReactNode; value: string | null; label: string }[] = [
    {
      icon: <MdGroups size={17} />,
      value: startup.team_size ? String(startup.team_size) : null,
      label: "People",
    },
    {
      icon: <MdCalendarMonth size={17} />,
      value: startup.founded_year ? String(startup.founded_year) : null,
      label: "Founded",
    },
    {
      icon: <MdLayers size={17} />,
      value: startup.stage || null,
      label: "Stage",
    },
    {
      icon: <MdPublic size={17} />,
      value: locationCountry(startup.location) || null,
      label: "Market",
    },
  ];
  const shown = metrics.filter(
    (m): m is { icon: ReactNode; value: string; label: string } =>
      Boolean(m.value),
  );

  // Nothing filled in is not worth an empty card.
  if (shown.length === 0) return null;

  return (
    <ProfileCard title="Key metrics" icon={<BarChart3 size={17} />}>
      <dl className="grid grid-cols-4 gap-2 max-md:grid-cols-2">
        {shown.map((m) => (
          <div
            key={m.label}
            className="flex min-w-0 flex-col items-center gap-1 text-center"
          >
            <span className="text-text-subtle">{m.icon}</span>
            <dd className="w-full truncate text-sm font-semibold capitalize text-text">
              {m.value}
            </dd>
            <dt className="text-[0.6875rem] uppercase tracking-wide text-text-subtle">
              {m.label}
            </dt>
          </div>
        ))}
      </dl>
    </ProfileCard>
  );
}
