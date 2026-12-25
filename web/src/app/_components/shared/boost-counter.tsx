"use client";

import { Rocket } from "lucide-react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { useBoostAction } from "./use-boost-action";
import type { Startup } from "@/lib/startup/profile";

interface BoostCounterProps {
  startup: Pick<Startup, "id" | "has_boosted" | "boost_count">;
}

export function BoostCounter({ startup }: BoostCounterProps) {
  const { boosted, count, isPending, isAnimating, boost } =
    useBoostAction(startup);

  // Rendered as a div (not a button) because it lives inside the row's
  // clickable <button>; stopPropagation keeps boosting from navigating.
  const handleBoost = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    boost();
  };

  return (
    <Tooltip.Provider delayDuration={300}>
      <div className="relative">
        <Tooltip.Root>
          <Tooltip.Trigger asChild>
            <div
              role="button"
              tabIndex={0}
              aria-label={
                boosted ? "You've boosted this" : "Boost this startup"
              }
              onClick={handleBoost}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleBoost(e);
                }
              }}
              className={`relative flex min-w-[2.5rem] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1.5 text-xs font-medium transition ${
                boosted
                  ? "bg-brand-subtle text-brand-text"
                  : "bg-bg-subtle text-text-subtle hover:bg-bg-raised"
              } ${isAnimating ? "boost-animate" : ""} ${
                isPending ? "cursor-wait opacity-70" : "cursor-pointer"
              }`}
            >
              {/* Leaves the counter on press; purely decorative. */}
              {isAnimating && (
                <span
                  aria-hidden
                  className="boost-ring pointer-events-none absolute inset-0 rounded-lg border-2 border-brand"
                />
              )}
              <Rocket
                size={14}
                fill={boosted ? "currentColor" : "none"}
                className={`shrink-0 ${isAnimating ? "boost-pop" : ""}`}
              />
              {/* Keyed by the value so a new total replays its arrival. */}
              <span key={count} className="boost-count tabular-nums">
                {count}
              </span>
            </div>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content
              className="rounded-lg border border-border bg-bg-raised px-3 py-2 text-xs text-text shadow-md"
              sideOffset={5}
            >
              {boosted
                ? "You've boosted this startup"
                : "Boost this startup to give it visibility for 7 days"}
              <Tooltip.Arrow className="fill-border" />
            </Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>
      </div>
    </Tooltip.Provider>
  );
}
