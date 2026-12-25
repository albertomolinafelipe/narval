"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, MonitorSmartphone } from "lucide-react";
import type { Startup } from "@/lib/startup/profile";
import { parseGallery } from "@/lib/startup/structured";
import { ScreenshotFrame } from "./gallery-section";
import { ProfileCard } from "./ui";

/**
 * A look at the product on the Overview tab, so a reader sees what the thing
 * actually is before deciding whether to open the Product tab.
 *
 * It is a preview, not a second copy of that tab: the shots are small, there is
 * no lightbox, and clicking one takes you to the tab that has the full story.
 */
export function ProductCard({
  startup,
  onSeeProduct,
}: {
  startup: Startup;
  onSeeProduct?: () => void;
}) {
  const urls = parseGallery(startup.gallery);
  const trackRef = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [scrollable, setScrollable] = useState(false);

  // Four shots fit side by side on a wide card and overflow on a narrow one, so
  // whether this is a carousel at all is a question about the rendered width,
  // not about how many shots there are. Arrows that scroll nothing are worse
  // than no arrows.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () =>
      setScrollable(track.scrollWidth > track.clientWidth + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, [urls.length]);

  if (urls.length === 0) return null;

  /** Scrolls by one shot. The track is the source of truth for where we are. */
  const go = (delta: number) => {
    const track = trackRef.current;
    if (!track) return;
    const next = Math.max(0, Math.min(urls.length - 1, index + delta));
    const step = track.scrollWidth / urls.length;
    track.scrollTo({ left: step * next, behavior: "smooth" });
    setIndex(next);
  };

  // Dragging and scroll-snap move the track without going through `go`, so the
  // index is read back from the scroll position rather than assumed.
  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const step = track.scrollWidth / urls.length;
    const at = Math.round(track.scrollLeft / step);
    if (at !== index) setIndex(Math.max(0, Math.min(urls.length - 1, at)));
  };

  return (
    <ProfileCard title="Product" icon={<MonitorSmartphone size={17} />}>
      <div className="relative">
        <ul
          ref={trackRef}
          onScroll={onScroll}
          className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto"
        >
          {urls.map((url, i) => (
            <li key={i} className="shrink-0 snap-start">
              <button
                type="button"
                onClick={onSeeProduct}
                aria-label="See the product"
                disabled={!onSeeProduct}
                className="block w-[132px] overflow-hidden rounded-xl border border-border/70 bg-bg-subtle transition hover:border-brand/50 disabled:cursor-default"
                style={{ aspectRatio: "9/16" }}
              >
                <ScreenshotFrame url={url} />
              </button>
            </li>
          ))}
        </ul>

        {scrollable && (
          <>
            <Arrow side="left" disabled={index === 0} onClick={() => go(-1)} />
            <Arrow
              side="right"
              disabled={index === urls.length - 1}
              onClick={() => go(1)}
            />
          </>
        )}
      </div>

      {scrollable && (
        <div className="mt-3 flex justify-center gap-1.5">
          {urls.map((_, i) => (
            <span
              key={i}
              aria-hidden
              className={`h-1.5 rounded-full transition-all ${
                i === index ? "w-4 bg-brand" : "w-1.5 bg-border"
              }`}
            />
          ))}
        </div>
      )}
    </ProfileCard>
  );
}

function Arrow({
  side,
  disabled,
  onClick,
}: {
  side: "left" | "right";
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={side === "left" ? "Previous screenshot" : "Next screenshot"}
      className={`absolute top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-bg text-text shadow-sm transition hover:border-brand/50 disabled:opacity-0 ${
        side === "left" ? "-left-3" : "-right-3"
      }`}
    >
      {side === "left" ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
    </button>
  );
}
