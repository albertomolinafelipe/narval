"use client";

import { Rocket } from "lucide-react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { useBoostAction } from "./use-boost-action";
import { Button } from "@/components/ui/button";
import type { Startup } from "@/lib/startup/profile";

interface BoostButtonProps {
  startup: Pick<Startup, "id" | "has_boosted" | "boost_count">;
  showCount?: boolean;
  size?: "default" | "large";
}

export function BoostButton({
  startup,
  showCount = false,
  size = "default",
}: BoostButtonProps) {
  const { boosted, count, isPending, isAnimating, boost } =
    useBoostAction(startup);

  const tooltipContent = boosted
    ? "You've boosted this startup"
    : "Boost this startup to give it visibility for 7 days";

  const isLarge = size === "large";
  const iconSize = isLarge ? 18 : 16;
  const variant = boosted ? "soft" : isLarge ? "default" : "ghost";

  return (
    <Tooltip.Provider delayDuration={300}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <Button
            variant={variant}
            size={isLarge ? "default" : "sm"}
            onClick={boost}
            aria-label={tooltipContent}
            disabled={isPending}
            className={`relative overflow-visible ${
              isAnimating ? "boost-animate" : ""
            } ${isPending ? "cursor-wait opacity-70" : ""}`}
          >
            {/* Leaves the button on press; purely decorative. */}
            {isAnimating && (
              <span
                aria-hidden
                className="boost-ring pointer-events-none absolute inset-0 rounded-[inherit] border-2 border-brand"
              />
            )}
            <Rocket
              size={iconSize}
              fill={boosted ? "currentColor" : "none"}
              className={`${isAnimating ? "boost-pop" : ""} ${
                isPending ? "animate-pulse" : ""
              }`}
            />
            {showCount && count > 0 && (
              // Keyed by the value so a new total replays its arrival.
              <span key={count} className="boost-count tabular-nums">
                {count}
              </span>
            )}
          </Button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            className="rounded-lg border border-border bg-bg-raised px-3 py-2 text-xs text-text shadow-md"
            sideOffset={5}
          >
            {tooltipContent}
            <Tooltip.Arrow className="fill-border" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
