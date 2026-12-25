import type { Metadata } from "next";
import { BadgeCheck, Lock } from "lucide-react";
import AppHeader from "@/app/_components/layout/app-header";
import { BADGES, LOCKED_COUNT, type Badge } from "./badges";
import { BadgeArt } from "./badge-art";

const description =
  "How startups earn early adopter, domain and Instagram badges on Narval.";

export const metadata: Metadata = {
  title: "Badges",
  description,
  openGraph: { title: "Badges · Narval", description },
};

function BadgeTile({ badge }: { badge: Badge }) {
  return (
    <li
      id={badge.id}
      className="group relative flex flex-col items-center gap-4 overflow-hidden rounded-2xl border border-border bg-bg p-7 text-center transition duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-xl"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-10 h-36 w-36 -translate-x-1/2 rounded-full bg-brand/20 blur-3xl transition duration-300 group-hover:bg-brand/30"
      />
      {badge.preview && (
        <span className="absolute right-3 top-3 rounded-full bg-brand-subtle px-2 py-0.5 text-xs font-medium text-brand-text">
          Preview
        </span>
      )}
      <span className="relative transition duration-300 group-hover:scale-105">
        <BadgeArt art={badge.art} />
      </span>
      <span className="relative flex flex-col gap-1">
        <span className="text-sm font-semibold text-text">{badge.name}</span>
        <span className="text-xs leading-relaxed text-text-muted">
          {badge.blurb}
        </span>
      </span>
    </li>
  );
}

function LockedTile() {
  return (
    <li className="relative flex flex-col items-center gap-4 overflow-hidden rounded-2xl border border-dashed border-border bg-bg-subtle/30 p-7 text-center">
      <span
        aria-hidden
        className="flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-text-subtle/25 to-text-subtle/5 blur-[6px]"
      >
        <BadgeCheck size={56} className="text-text-subtle" strokeWidth={1.5} />
      </span>

      <span className="flex flex-col items-center gap-1">
        <span className="flex items-center gap-1.5 text-sm font-semibold text-text-subtle">
          <Lock size={13} />
          Locked
        </span>
        <span className="text-xs text-text-subtle">???</span>
      </span>
    </li>
  );
}

export default function BadgesPage() {
  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <AppHeader />
      <main className="flex-1 overflow-y-auto px-[var(--page-px)] pb-16">
        <header className="py-10 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">
            Startup badges
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-text-muted">
            Look for these marks next to a startup’s name on Narval.
          </p>
        </header>
        <ul
          role="list"
          className="mx-auto grid max-w-5xl grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-5"
        >
          {BADGES.map((badge) => (
            <BadgeTile key={badge.id} badge={badge} />
          ))}
          {Array.from({ length: LOCKED_COUNT }, (_, i) => (
            <LockedTile key={i} />
          ))}
        </ul>
      </main>
    </div>
  );
}
