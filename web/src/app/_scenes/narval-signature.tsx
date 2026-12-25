"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import NarvalLogo from "@/app/_components/layout/narval-logo";
import { StaticStarfield } from "./starfield";

/**
 * How both tellings of the story end: the mark, the name, the real tagline and
 * the one door out of the page.
 *
 * It is ordinary page content rather than part of a pinned stage, which is the
 * whole point — a call to action that scrolls away with its own scene is one
 * nobody can answer. It arrives under the last line of the story and then
 * simply stays.
 */
export function NarvalSignature({
  compact,
  halo = false,
  children,
}: {
  compact: boolean;
  /**
   * A glow behind the mark. The acts are told on a lit background throughout,
   * so without it their last screen is the plainest one on the page; the home
   * story's scenes are not, so it stays off there.
   */
  halo?: boolean;
  /** An optional quiet note under the button. */
  children?: ReactNode;
}) {
  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center px-[var(--page-px)] pb-24 text-center">
      {halo && (
        <div
          aria-hidden
          style={{
            width: compact ? "150vw" : "70vw",
            height: compact ? "55vh" : "70vh",
            background:
              "radial-gradient(closest-side, var(--brand), transparent 72%)",
          }}
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25"
        />
      )}
      <StaticStarfield count={compact ? 30 : 52} seed={0x4956} />

      <div className="relative flex flex-col items-center">
        <NarvalLogo
          aria-hidden
          className="h-24 w-24 text-brand max-md:h-20 max-md:w-20"
        />

        <p className="mt-6 text-[clamp(2rem,6vw,3.5rem)] font-bold leading-none tracking-[-0.04em] text-text">
          Narval
        </p>
        <p className="mt-5 text-[0.7rem] font-medium uppercase tracking-[0.3em] text-text-muted">
          The platform for startup discovery
        </p>

        <Button asChild size="lg" className="group mt-11">
          <Link href="/startups">
            Explore startups
            <ArrowRight
              size={16}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </Button>

        {children}
      </div>
    </section>
  );
}
