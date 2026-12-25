import Image from "next/image";
import Link from "next/link";
import { Hammer } from "lucide-react";
import { cn } from "@/lib/utils";
import { StartupListWindow } from "@/app/startup-list-window";
import { WeeklyPickCard } from "@/app/weekly-pick-card";
import { HomeCardGlow } from "@/app/home-card-glow";

/**
 * Decorative floating cards in the side gutters of the home hero. Left: the top-
 * startups list (→ /startups) above this week's pick, centered vertically. Right: the
 * map (→ the map view) above a "coming soon" card. Each bobs independently. They
 * sit behind the centered hero content (z-0, under the z-10 main, which is
 * pointer-events-none so these stay clickable). Desktop only.
 */
export function HomeWindows() {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 hidden justify-between px-[clamp(2rem,calc(25vw-16rem),13%)] lg:flex">
      {/* Left — list window above "our pick", centered vertically */}
      <div className="flex flex-col justify-center gap-8 [@media(max-height:650px)]:scale-85">
        <Link
          href="/startups"
          aria-label="Browse startups"
          className="pointer-events-auto transition hover:opacity-90"
          style={{ animation: "window-float-1 7s ease-in-out infinite" }}
        >
          <StartupListWindow className="w-[min(23vw,24rem)]" />
        </Link>
        <WeeklyPickCard
          className="w-[min(23vw,24rem)]"
          style={{ animation: "window-float-2 11s ease-in-out infinite" }}
        />
      </div>

      {/* Right — map above coming soon */}
      <div className="flex flex-col items-end justify-center gap-8">
        <Link
          href="/map"
          aria-label="Open the startups map"
          className="pointer-events-auto mr-4 transition hover:opacity-90"
          style={{ animation: "window-float-1 9s ease-in-out infinite" }}
        >
          <MapCard className="size-[min(21vw,35vh,20rem)]" />
        </Link>
        <div
          aria-hidden
          className="pointer-events-auto mr-8"
          style={{ animation: "window-float-2 10s ease-in-out infinite" }}
        >
          <ComingSoonCard className="size-[min(19vw,32vh,18rem)]" />
        </div>
      </div>
    </div>
  );
}

/** "Coming soon" placeholder card. */
function ComingSoonCard({ className }: { className?: string }) {
  return (
    <HomeCardGlow className={className}>
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-bg-subtle text-text-muted">
          <Hammer size={30} />
        </div>
        <div>
          <p className="text-base font-semibold text-text">Coming soon</p>
          <p className="mt-1 text-sm text-text-muted">
            We are still working on everything
          </p>
        </div>
      </div>
    </HomeCardGlow>
  );
}

/** Static screenshot of the startups map — refreshed manually now and then. */
function MapCard({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col", className)}>
      <p className="mb-1.5 px-1 text-xs font-semibold uppercase tracking-wider text-text-muted">
        Startups Map
      </p>
      <HomeCardGlow className="flex-1">
        <div className="relative flex-1">
          <Image
            src="/map.png"
            alt="Map of startups"
            fill
            className="object-cover"
          />
        </div>
      </HomeCardGlow>
    </div>
  );
}
