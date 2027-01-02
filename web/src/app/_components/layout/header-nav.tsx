"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useQueryClient } from "@tanstack/react-query";
import { directoryQuery } from "@/lib/api/use-startups-query";
import { GooeyNav, type GooeyNavItem } from "./gooey-nav";

/**
 * The header's six sections, as a GooeyNav.
 *
 * A shader takes colours as strings and cannot read a CSS variable, so the
 * palette is resolved here from the theme. Each value mirrors the token it is
 * named after, in `globals.css`.
 */
const PILL = {
  light: "#1e3a8a", // --brand
  dark: "#3b82f6", // --brand (dark)
};

/**
 * Each page of the site renders its own header, so moving between sections
 * tears this component down and builds it again — and a nav that is born on
 * the section you just arrived at has nothing to animate. The index survives
 * the rebuild here, outside React, and the new nav starts where the old one
 * was and flies from there.
 */
let cameFrom: number | null = null;

export interface HeaderNavProps {
  items: GooeyNavItem[];
  /** Which item the current route is in, or -1 for a page outside them all. */
  activeIndex: number;
}

/**
 * The bar shows this nav only from `lg` up; below that the menu button takes
 * over. Rendered anyway it would still build a WebGL context on every phone,
 * for something nobody can see, so it is kept out of the tree entirely.
 * Matches the `lg` breakpoint in `app-header.tsx`.
 */
function useWideEnough(): boolean {
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const read = () => setWide(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);

  return wide;
}

export function HeaderNav({ items, activeIndex }: HeaderNavProps) {
  const router = useRouter();
  const { resolvedTheme } = useTheme();
  const cache = useQueryClient();
  const theme = resolvedTheme === "dark" ? "dark" : "light";
  const wide = useWideEnough();
  const [origin, setOrigin] = useState<number | null>(() =>
    cameFrom !== null && cameFrom !== activeIndex ? cameFrom : null,
  );

  useEffect(() => {
    cameFrom = activeIndex;
  }, [activeIndex]);

  // One frame at the section we came from, long enough for the pill to be put
  // there, then hand it the real one and let it make the journey.
  useEffect(() => {
    if (!wide || origin === null) return;
    const frame = requestAnimationFrame(() => setOrigin(null));
    return () => cancelAnimationFrame(frame);
  }, [wide, origin]);

  if (!wide) return null;

  return (
    <div
      // The directory is the heaviest page behind this bar, so approaching the
      // nav at all is enough to start fetching it.
      onPointerEnter={() => void cache.prefetchQuery(directoryQuery)}
      onFocus={() => void cache.prefetchQuery(directoryQuery)}
    >
      <GooeyNav
        items={items}
        activeIndex={origin ?? activeIndex}
        theme={theme}
        color={PILL[theme]}
        activeTextColor="#ffffff" // --brand-fg, in both themes
        size="md"
        frame={false}
        particleCount={15}
        spread={56}
        animationTime={600}
        timeVariance={300}
        gooeyness={0.5}
        wobble={0.5}
        hoverEffect
        onNavigate={(href) => router.push(href)}
      />
    </div>
  );
}
