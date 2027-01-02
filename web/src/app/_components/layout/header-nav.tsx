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
        activeIndex={activeIndex}
        theme={theme}
        color={PILL[theme]}
        activeTextColor="#ffffff" // --brand-fg, in both themes
        size="md"
        frame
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
