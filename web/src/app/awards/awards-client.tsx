"use client";

import { useState } from "react";
import Link from "next/link";
import { animated, useSpring } from "@react-spring/web";
import { ChevronLeft, Rocket, Timer, Trophy } from "lucide-react";
import AppHeader from "@/app/_components/layout/app-header";
import { Avatar } from "@/app/_components/shared/list-panel";
import { BoostButton } from "@/app/_components/shared/boost-button";
import PageError from "@/app/_components/shared/page-error";
import { StartupName } from "@/app/_components/shared/startup-name";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useStartupsQuery } from "@/lib/api/use-startups-query";
import { INDUSTRIES } from "@/lib/enums";
import { overallLeader, sectorLeaders } from "@/lib/startup/leaders";
import type { Startup } from "@/lib/startup/profile";
import { startupPath } from "@/lib/startup-url";
import { useMediaQuery } from "@/lib/use-media-query";
import { rankings, type RankGroup } from "./rankings";

function PodiumEntrants({
  startups,
  mobile,
}: {
  startups: Startup[];
  mobile: boolean;
}) {
  const size = mobile ? 9 : 12;
  if (startups.length <= (mobile ? 1 : 2)) {
    return (
      <div className="flex w-full items-start justify-center gap-1.5">
        {startups.map((startup) => (
          <Link
            key={startup.id}
            href={startupPath(startup)}
            className="flex w-16 min-w-0 flex-col items-center gap-1"
          >
            <Avatar entity={startup} size={size} />
            <StartupName
              startup={startup}
              size={11}
              className="max-w-full text-xs font-medium text-text hover:underline"
            />
          </Link>
        ))}
      </div>
    );
  }

  return (
    <Dialog>
      <DialogTrigger className="flex flex-col items-center gap-1 rounded-2xl border border-border bg-bg-subtle p-1 text-xs font-medium text-text-muted transition-colors hover:border-text-muted xl:flex-row xl:gap-2 xl:rounded-full xl:pr-2.5">
        <div className="flex -space-x-3">
          {startups.slice(0, 3).map((startup) => (
            <div key={startup.id} className="rounded-full ring-2 ring-bg">
              <Avatar entity={startup} size={mobile ? 7 : 9} circle />
            </div>
          ))}
        </div>
        {startups.length} tied
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="max-h-[80dvh] w-[90%] overflow-y-auto"
      >
        <DialogTitle>{startups.length} startups tied</DialogTitle>
        <ul className="mt-3">
          {startups.map((startup) => (
            <li key={startup.id}>
              <Link
                href={startupPath(startup)}
                className="flex items-center gap-2 py-1.5"
              >
                <Avatar entity={startup} size={7} />
                <StartupName
                  startup={startup}
                  className="text-sm text-text hover:underline"
                />
              </Link>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}

function PodiumColumn({
  group,
  topBoosts,
  mobile,
}: {
  group: RankGroup;
  topBoosts: number;
  mobile: boolean;
}) {
  const { rank, boosts, startups } = group;
  const first = rank === 1;
  const styles = useSpring({
    from: { height: "0%" },
    to: { height: `${100 * Math.max(0.4, boosts / topBoosts)}%` },
    config: { tension: 180, friction: 24 },
  });

  return (
    // Reserve the same headroom for every column so the crown cannot shrink the tallest bar.
    <div className="flex h-[55%] max-h-[calc(100%-10.5rem)] min-w-0 flex-1 flex-col items-center justify-end self-end">
      <div className="flex w-full shrink-0 flex-col items-center gap-1.5 pb-2">
        {first && (
          <span aria-hidden className="text-3xl leading-none">
            👑
          </span>
        )}
        <span className="text-sm font-bold tracking-tight text-text">
          {["1st", "2nd", "3rd"][rank - 1] ?? `#${rank}`}
        </span>
        <PodiumEntrants startups={startups} mobile={mobile} />
        <span className="text-xs text-text-muted">
          {boosts} {boosts === 1 ? "boost" : "boosts"}
        </span>
      </div>
      <animated.div
        style={styles}
        className={`relative w-full shrink-0 overflow-hidden rounded-t-xl shadow-sm ${first ? "bg-brand/65" : "bg-brand/40"}`}
      >
        {first && (
          <Rocket className="absolute left-1/2 top-1/2 h-1/2 w-auto -translate-x-1/2 -translate-y-1/2 -rotate-45 text-brand-fg opacity-10" />
        )}
      </animated.div>
    </div>
  );
}

const rules = [
  {
    icon: Rocket,
    text: "Sign in to boost the startups you back. You can have one active boost per startup.",
  },
  {
    icon: Timer,
    text: "Each boost lasts 7 days. Once it expires, you can boost that startup again.",
  },
  {
    icon: Trophy,
    text: "Startups with the most active boosts lead the rankings. Equal counts share a rank.",
  },
];

function LeaderLink({
  startup,
  industry,
}: {
  startup: Startup;
  industry?: string;
}) {
  return (
    <Link
      href={startupPath(startup)}
      className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 transition hover:bg-bg-subtle"
    >
      <Avatar entity={startup} size={8} />
      <span className="min-w-0 flex-1">
        <StartupName
          startup={startup}
          className="text-sm font-medium text-text"
        />
        {industry && (
          <span className="block truncate text-xs text-text-subtle">
            {industry}
          </span>
        )}
      </span>
      <span className="flex shrink-0 items-center gap-1 text-xs text-text-muted">
        <Rocket size={12} />
        {startup.boost_count}
      </span>
    </Link>
  );
}

function RulesPanel({
  startups,
  isLoading,
}: {
  startups: Startup[];
  isLoading: boolean;
}) {
  const overall = overallLeader(startups);
  const leaders = sectorLeaders(startups);
  return (
    <>
      <section>
        <h2 className="text-lg font-semibold text-text">How it works</h2>
        <ul className="mt-3 flex flex-col gap-3">
          {rules.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-start gap-2.5">
              <Icon size={16} className="mt-0.5 shrink-0 text-brand" />
              <span className="text-sm text-text-muted">{text}</span>
            </li>
          ))}
        </ul>
      </section>
      {overall && (
        <section className="rounded-xl border border-border bg-bg-subtle/40 px-4 py-3">
          <h2 className="text-xs uppercase tracking-wide text-text-subtle">
            {startups[1]?.boost_count === overall.boost_count
              ? "Tied for first overall"
              : "Leading overall"}
          </h2>
          <LeaderLink startup={overall} />
        </section>
      )}
      <section>
        <h2 className="text-lg font-semibold text-text">Sector leaders</h2>
        {isLoading ? (
          <p className="mt-3 text-sm text-text-muted">Loading...</p>
        ) : leaders.length === 0 ? (
          <p className="mt-3 text-sm text-text-muted">
            No sectors have active boosts.
          </p>
        ) : (
          <>
            <p className="mt-1 text-sm text-text-muted">
              One top startup per sector. For ties, the newest profile is shown.
            </p>
            <ul className="mt-3 flex flex-col">
              {leaders.map(({ industry, startup }) => (
                <li
                  key={industry}
                  className="border-b border-border last:border-0"
                >
                  <LeaderLink startup={startup} industry={industry} />
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </>
  );
}

function RankingList({
  ranked,
  unboosted,
}: {
  ranked: RankGroup[];
  unboosted: Startup[];
}) {
  return (
    <div className="flex min-h-40 flex-1 flex-col gap-5 overflow-y-auto px-[var(--page-px)] py-4">
      {ranked.length > 0 && (
        <ul className="flex flex-col gap-2">
          {ranked.map(({ rank, boosts, startups }) =>
            startups.map((startup) => (
              <li key={startup.id}>
                <Link
                  href={startupPath(startup)}
                  className="flex items-center gap-3"
                >
                  <span className="w-6 shrink-0 text-right text-xs text-text-muted">
                    {rank}
                  </span>
                  <Avatar entity={startup} size={8} />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <StartupName
                      startup={startup}
                      className="text-sm font-medium text-text hover:underline"
                    />
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-subtle">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-bg-subtle to-text-muted transition-all"
                        style={{
                          width: `${(boosts / ranked[0].boosts) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                  <span className="flex shrink-0 items-center gap-1 text-xs text-text-muted">
                    <Rocket size={12} />
                    {boosts}
                  </span>
                </Link>
              </li>
            )),
          )}
        </ul>
      )}
      {unboosted.length > 0 && (
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-text-subtle">
            No active boosts
          </h2>
          <ul className="mt-1 flex flex-col">
            {unboosted.map((startup) => (
              <li
                key={startup.id}
                className="flex items-center gap-3 border-b border-border py-1.5 last:border-b-0"
              >
                <Link
                  href={startupPath(startup)}
                  className="flex min-w-0 flex-1 items-center gap-3"
                >
                  <Avatar entity={startup} size={8} />
                  <StartupName
                    startup={startup}
                    className="text-sm font-medium text-text hover:underline"
                  />
                </Link>
                <BoostButton startup={startup} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="mt-auto pt-2 text-xs text-text-muted">
        Boost the ones you back — each boost lasts 7 days.{" "}
        <Link
          href="/startups"
          className="font-medium text-brand-text hover:underline"
        >
          Browse every startup
        </Link>
      </p>
    </div>
  );
}

export default function AwardsClient() {
  const [selectedSector, setSelectedSector] = useState("All");
  const mobile = useMediaQuery("(max-width: 767px)");
  const {
    data: startups = [],
    isLoading,
    isLoadingError,
    error,
    refetch,
  } = useStartupsQuery({
    sort: "trending",
    refetchOnMount: "always",
  });

  if (isLoadingError) {
    return (
      <div className="flex h-dvh flex-col">
        <AppHeader />
        <PageError error={error} reset={() => void refetch()} />
      </div>
    );
  }

  const active = new Set(
    startups.filter((s) => (s.boost_count ?? 0) > 0).map((s) => s.industry),
  );
  const sectors = ["All", ...INDUSTRIES.filter((sector) => active.has(sector))];
  const sector = sectors.includes(selectedSector) ? selectedSector : "All";
  const { podium, ranked, unboosted } = rankings(
    sector === "All" ? startups : startups.filter((s) => s.industry === sector),
  );
  const panel = <RulesPanel startups={startups} isLoading={isLoading} />;

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <AppHeader />
      <main className="flex flex-1 overflow-hidden">
        <h1 className="sr-only">Awards — active boost rankings</h1>
        <div className="flex w-full flex-col overflow-y-auto border-r border-border md:w-[60%]">
          <div className="flex h-2/3 min-h-[23rem] flex-col border-b border-border">
            <div className="flex max-h-28 shrink-0 flex-wrap gap-2 overflow-y-auto border-b border-border px-[var(--page-px)] py-3">
              {sectors.map((label) => (
                <button
                  key={label}
                  aria-pressed={sector === label}
                  onClick={() => setSelectedSector(label)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    sector === label
                      ? "border-text bg-text text-bg"
                      : "border-border text-text-muted hover:border-text-muted hover:text-text"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex min-h-0 flex-1 gap-3 px-[var(--page-px)] pb-6">
              {isLoading ? (
                <p className="self-end text-sm text-text-muted">Loading...</p>
              ) : podium.length === 0 ? (
                <p className="self-end text-sm text-text-muted">
                  No active boosts right now.
                </p>
              ) : (
                [podium[1], podium[0], podium[2]].map(
                  (group) =>
                    group && (
                      <PodiumColumn
                        key={group.rank}
                        group={group}
                        topBoosts={podium[0].boosts}
                        mobile={mobile}
                      />
                    ),
                )
              )}
            </div>
          </div>
          {!isLoading && <RankingList ranked={ranked} unboosted={unboosted} />}
        </div>
        {mobile ? (
          <Dialog>
            <DialogTrigger
              aria-label="How it works"
              className="fixed right-0 top-1/2 z-40 flex h-14 w-7 -translate-y-1/2 items-center justify-center rounded-l-lg border border-r-0 border-border bg-bg text-text-muted shadow-md"
            >
              <ChevronLeft size={18} />
            </DialogTrigger>
            <DialogContent
              aria-describedby={undefined}
              className="left-auto right-0 top-0 flex h-dvh w-[85%] translate-x-0 translate-y-0 flex-col gap-8 overflow-y-auto rounded-none border-0 border-l px-[var(--page-px)] transition-transform duration-300 starting:translate-x-full motion-reduce:transition-none"
            >
              <DialogTitle className="sr-only">Awards guide</DialogTitle>
              {panel}
            </DialogContent>
          </Dialog>
        ) : (
          <aside className="hidden w-[40%] flex-col gap-8 overflow-y-auto px-[var(--page-px)] py-6 md:flex">
            {panel}
          </aside>
        )}
      </main>
    </div>
  );
}
