"use client";

import { EARLY_ADOPTER_LIMIT } from "@/lib/startup/profile";
import { Sprout } from "lucide-react";
import { useUser } from "@/lib/user";
import {
  useEarlyAdopterProgress,
  useStartupsQuery,
} from "@/lib/api/use-startups-query";
import { BackgroundBlobs } from "@/app/_components/shared/background-blobs";
import NarvalLogo from "@/app/_components/layout/narval-logo";

/** Shows directory-wide figures even when the list is filtered. */
export function StartupDetailPlaceholder() {
  const { authenticated, loading } = useUser();
  const { data: startups = [] } = useStartupsQuery();
  const signedIn = !loading && authenticated;

  const published = startups.length;
  const hiring = startups.filter((s) => s.is_hiring).length;
  const raising = startups.filter((s) => s.is_raising).length;

  return (
    <div className="relative flex h-full flex-col overflow-hidden">
      {/* Dimmed: at full strength the glow reads as a flat block of colour. */}
      <BackgroundBlobs className="opacity-40" />

      {/* The mark anchors the panel's empty lower half without competing */}
      <NarvalLogo
        aria-hidden
        className="pointer-events-none absolute -bottom-16 -right-16 h-72 w-72 text-brand opacity-[0.07]"
      />

      <div className="relative z-10 flex flex-1 flex-col gap-7 overflow-y-auto px-6 py-8">
        <header className="shrink-0">
          <h2 className="text-3xl font-semibold tracking-[-0.025em] text-text">
            {signedIn ? "You're early" : "Hello"}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-text-muted">
            {signedIn
              ? "Narval is just getting started. This is how far it's come."
              : "We're just starting — thanks for taking a look while we get Narval off the ground."}
          </p>
        </header>

        <Figures published={published} hiring={hiring} raising={raising} />

        <DirectoryProgress />

        <p className="mt-auto shrink-0 border-t border-border/60 pt-4 text-xs text-text-subtle">
          Pick a startup from the list to open it here.
        </p>
      </div>
    </div>
  );
}

/** What the directory currently holds, as three figures on one instrument. */
function Figures({
  published,
  hiring,
  raising,
}: {
  published: number;
  hiring: number;
  raising: number;
}) {
  const figures = [
    { value: published, label: "Startups" },
    { value: hiring, label: "Need crew" },
    { value: raising, label: "Raising" },
  ];

  return (
    <dl className="grid shrink-0 grid-cols-3 divide-x divide-border/50 rounded-2xl border border-border/60 bg-bg/60 py-4">
      {figures.map((f) => (
        <Figure key={f.label} value={f.value} label={f.label} />
      ))}
    </dl>
  );
}

/**
 * The figure animates in with CSS rather than counting up in script: a counter
 * driven by requestAnimationFrame freezes in a background tab, which would
 * leave the panel showing 0 startups when there are nine.
 */
function Figure({ value, label }: { value: number; label: string }) {
  return (
    // col-reverse keeps dt before dd in the markup while showing the value on
    // top, so a label that wraps can't push the figures off each other.
    <div className="flex flex-col-reverse items-center px-2 text-center">
      <dt className="mt-1 text-[0.65rem] uppercase leading-tight tracking-wide text-text-subtle">
        {label}
      </dt>
      <dd className="page-enter text-4xl font-semibold tabular-nums tracking-[-0.03em] text-text">
        {value}
      </dd>
    </div>
  );
}

function DirectoryProgress() {
  const { data: issued } = useEarlyAdopterProgress();
  if (issued === undefined) return null;
  const goal = EARLY_ADOPTER_LIMIT;
  const left = Math.max(0, goal - issued);
  const pct = Math.min(100, (issued / goal) * 100);

  return (
    <section className="shrink-0 rounded-2xl border border-border/60 bg-bg/60 p-4">
      <div className="flex items-center gap-2">
        <Sprout size={17} className="shrink-0 text-brand" />
        <h3 className="text-sm font-semibold text-text">Early adopters</h3>
        {left > 0 && (
          <span className="ml-auto rounded-full bg-brand-subtle px-2 py-0.5 text-[0.65rem] font-medium tabular-nums text-brand-text">
            {left} left
          </span>
        )}
      </div>

      <p className="mt-2 text-xs text-text-muted">
        The first {goal} startups published on Narval earn this badge.
      </p>
      <div className="mt-3.5 flex items-center justify-between text-xs">
        <span className="text-text-muted">
          {left ? "Badges awarded" : "All badges awarded"}
        </span>
        <span className="tabular-nums text-text-subtle">
          {issued} / {goal}
        </span>
      </div>
      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-bg-subtle">
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand to-brand-hover transition-[width] duration-700 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </section>
  );
}
