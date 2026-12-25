"use client";

import { useState, useMemo, type ReactNode } from "react";
import Link from "next/link";
import { ChevronRight, Mail, MapPin, TrendingUp, Users } from "lucide-react";
import { Avatar } from "@/app/_components/shared/list-panel";
import { StartupName } from "@/app/_components/shared/startup-name";
import { useStartupsQuery } from "@/lib/api/use-startups-query";
import { startupPath } from "@/lib/startup-url";
import { roleTags, roleLabel } from "@/lib/startup/roles";
import { formatEuros } from "@/lib/startup/money";
import { formatLocation } from "@/lib/startup/location";
import { ROLE_AREAS } from "@/lib/enums";
import type { RoleArea } from "@/lib/startup/profile";
import {
  listOpportunities,
  countStartups,
  type Opportunity,
} from "@/lib/startup/opportunities";

/** Past this many rows the stagger would out-run the reader's attention. */
const MAX_STAGGERED = 12;

function FilterPill({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
        active
          ? "border-brand bg-brand text-brand-fg"
          : "border-border/60 bg-bg text-text-muted hover:text-text"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

/** Role facts read as metadata beside the startup, not as their own controls. */
function MetaTag({ label }: { label: string }) {
  return (
    <span className="rounded-full bg-bg-subtle px-2 py-0.5 text-[0.65rem] font-medium text-text-muted">
      {label}
    </span>
  );
}

function OpportunityRow({
  item,
  index,
  animate,
}: {
  item: Opportunity;
  index: number;
  /** Only the list's first paint animates — see the caller for why. */
  animate: boolean;
}) {
  const { startup } = item;
  const isRole = item.kind === "role";

  const headline = isRole
    ? (item.role?.title ?? "Open to talent")
    : [startup.current_round, formatEuros(startup.funding_ask)]
        .filter(Boolean)
        .join(" · ") || "Raising a round";

  const tags = isRole && item.role ? roleTags(item.role) : [];
  const contact = isRole ? startup.contact_talent : startup.contact_funding;

  // The after: hairline is inset, the way a grouped list separates its rows.
  return (
    <li
      className={`relative after:pointer-events-none after:absolute after:bottom-0 after:left-4 after:right-4 after:h-px after:bg-border/50 last:after:hidden ${
        animate ? "row-enter" : ""
      }`}
      style={
        animate
          ? { animationDelay: `${Math.min(index, MAX_STAGGERED) * 35}ms` }
          : undefined
      }
    >
      <Link
        href={startupPath(startup)}
        className="group flex items-center gap-3.5 px-4 py-3.5 transition-colors duration-200 hover:bg-bg-subtle/70"
      >
        <div className="shrink-0 transition-transform duration-300 ease-out group-hover:scale-[1.06]">
          <Avatar entity={startup} size={11} />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {/* Wraps rather than truncates: the opening is what the row is for. */}
          <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <span className="truncate text-[0.9375rem] font-semibold tracking-[-0.01em] text-text">
              {headline}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-subtle px-2 py-0.5 text-[0.65rem] font-medium text-brand-text">
              {isRole ? <Users size={11} /> : <TrendingUp size={11} />}
              {isRole ? "Need crew" : "Raising"}
            </span>
          </span>

          <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-text-muted">
            <StartupName startup={startup} size={11} />
            {startup.location && (
              <span className="flex min-w-0 items-center gap-1">
                <MapPin size={11} className="shrink-0" />
                <span className="truncate">
                  {formatLocation(startup.location)}
                </span>
              </span>
            )}
            {startup.industry && (
              <span className="max-md:hidden">{startup.industry}</span>
            )}
            {tags.map((tag) => (
              <MetaTag key={tag} label={tag} />
            ))}
          </span>
        </div>

        {contact && (
          <span
            className="hidden shrink-0 items-center text-text-subtle sm:flex"
            title={contact}
          >
            <Mail size={13} />
          </span>
        )}

        {/* The affordance appears on approach instead of sitting on every row */}
        <ChevronRight
          size={16}
          aria-hidden
          className="shrink-0 text-text-subtle opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100 max-md:hidden"
        />
      </Link>
    </li>
  );
}

export default function OpportunitiesClient() {
  const [roles, setRoles] = useState(true);
  const [rounds, setRounds] = useState(true);
  const [area, setArea] = useState<RoleArea | "">("");
  // The stagger belongs to the list arriving. Once a filter moves, rows are
  // coming and going rather than landing, and replaying it reads as a flicker.
  const [listSettled, setListSettled] = useState(false);

  const {
    data: startups = [],
    isLoading,
    isError,
    refetch,
  } = useStartupsQuery({
    refetchOnMount: "always",
  });

  const items = useMemo(
    () =>
      listOpportunities(startups, { roles, rounds, areas: area ? [area] : [] }),
    [startups, roles, rounds, area],
  );

  const startupCount = countStartups(items);

  return (
    <main className="flex flex-1 flex-col overflow-hidden px-[var(--page-px)]">
      <div className="shrink-0 py-5">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-text">
          Opportunities
        </h1>
        <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-text-muted">
          What the startups here are asking for right now — people to build
          with, and money to build faster.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-border/60 bg-bg-subtle/50 p-2">
          <FilterPill
            active={roles}
            onClick={() => {
              setListSettled(true);
              setRoles((v) => !v);
            }}
            icon={<Users size={13} />}
            label="Need crew"
          />
          <FilterPill
            active={rounds}
            onClick={() => {
              setListSettled(true);
              setRounds((v) => !v);
            }}
            icon={<TrendingUp size={13} />}
            label="Raising"
          />

          {/* Picking an area narrows to roles: rounds don't have one. */}
          <select
            value={area}
            aria-label="Filter by area"
            onChange={(e) => {
              setListSettled(true);
              setArea(e.target.value as RoleArea | "");
            }}
            className="rounded-full border border-border/60 bg-bg px-3 py-1.5 text-xs font-medium text-text-muted outline-none focus:border-brand"
          >
            <option value="">All areas</option>
            {ROLE_AREAS.map((option) => (
              <option key={option} value={option}>
                {roleLabel(option)}
              </option>
            ))}
          </select>

          {!isLoading && items.length > 0 && (
            <span className="ml-auto pr-1 text-xs tabular-nums text-text-muted">
              {items.length} {items.length === 1 ? "opening" : "openings"} at{" "}
              {startupCount} {startupCount === 1 ? "startup" : "startups"}
            </span>
          )}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto pb-6">
        {isError ? (
          <div role="alert" className="text-sm text-text-muted">
            Could not load opportunities.{" "}
            <button
              className="text-brand-text hover:underline"
              onClick={() => void refetch()}
            >
              Try again
            </button>
          </div>
        ) : isLoading ? (
          <p className="text-sm text-text-muted">Loading...</p>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-start gap-2 rounded-2xl border border-dashed border-border px-4 py-8">
            <p className="text-sm font-medium text-text">Nothing open yet</p>
            <p className="max-w-prose text-sm text-text-muted">
              {area
                ? `No openings in ${roleLabel(area).toLowerCase()} right now.`
                : roles || rounds
                  ? "No startup is asking for crew or capital right now."
                  : "Turn a filter back on to see what's open."}{" "}
              <Link
                href="/startups"
                className="font-medium text-brand-text hover:underline"
              >
                Browse every startup
              </Link>
            </p>
          </div>
        ) : (
          <ul
            role="list"
            className="flex flex-col rounded-2xl border border-border/70 bg-bg shadow-sm"
          >
            {items.map((item, i) => (
              <OpportunityRow
                key={item.id}
                item={item}
                index={i}
                animate={!listSettled}
              />
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
