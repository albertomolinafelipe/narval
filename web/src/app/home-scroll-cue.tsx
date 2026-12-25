"use client";

import { ChevronDown } from "lucide-react";

/**
 * The invitation to keep going past the hero.
 *
 * A real anchor, so it still works before the JavaScript loads and the target
 * is a normal link for anything that reads the page; the click handler only
 * upgrades the jump to a glide, and steps aside when the reader has asked for
 * less motion.
 */
export function HomeScrollCue({ targetId }: { targetId: string }) {
  return (
    <a
      href={`#${targetId}`}
      onClick={(e) => {
        const target = document.getElementById(targetId);
        if (!target) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
          return;
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
      }}
      className="group pointer-events-auto flex flex-col items-center gap-1.5 rounded-lg px-3 py-2 text-text-muted transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
    >
      <span className="whitespace-nowrap text-xs font-medium uppercase tracking-wider">
        Discover more about us
      </span>
      <ChevronDown
        size={20}
        aria-hidden
        className="animate-bounce transition-transform group-hover:translate-y-0.5 motion-reduce:animate-none"
      />
    </a>
  );
}
