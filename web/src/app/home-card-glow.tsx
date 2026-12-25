"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore, type ReactNode } from "react";
import { BorderGlow } from "@/app/_components/shared/border-glow";
import { cn } from "@/lib/utils";

/**
 * The shared surface of the four floating cards on the home hero.
 *
 * `BorderGlow` paints with plain CSS colours rather than tokens, so the palette
 * is resolved here from the theme, each value commented with the token it
 * mirrors. The cards keep the translucent, blurred surface they had — it is
 * what lets the waves show through them.
 */

const palettes = {
  light: {
    glowColor: "217 91 60", // --brand (dark theme's blue: a navy halo reads as a shadow)
    colors: ["#1e3a8a", "#3b82f6", "#93c5fd"], // --brand, brand-mid, --brand light
    // A light page swallows the halo, a dark one amplifies it: the blend mode
    // is additive on dark and plain on light.
    glowIntensity: 1.8,
  },
  dark: {
    glowColor: "213 94 68", // --brand-text
    colors: ["#3b82f6", "#60a5fa", "#1e3a8a"], // --brand, --brand-text, deep navy
    glowIntensity: 1.2,
  },
} as const;

const subscribe = () => () => {};

export function HomeCardGlow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { resolvedTheme } = useTheme();
  // Match the server's light palette until next-themes can apply the saved theme.
  const dark = useSyncExternalStore(
    subscribe,
    () => resolvedTheme === "dark",
    () => false,
  );

  return (
    <BorderGlow
      surface={dark ? "dark" : "light"}
      {...(dark ? palettes.dark : palettes.light)}
      // Matches rounded-xl, the radius these cards have always had.
      borderRadius={12}
      backgroundColor="color-mix(in srgb, var(--bg-raised) 70%, transparent)"
      // Small cards in a busy hero, so the halo stays tighter than the demo's.
      glowRadius={28}
      // No coloured wash inside the card: it muddied the content it sat behind,
      // and the edge reads brighter without it competing.
      fillOpacity={0}
      // A narrower lit arc concentrates the same light into less of the border.
      coneSpread={18}
      className={cn("backdrop-blur-sm", className)}
    >
      {children}
    </BorderGlow>
  );
}
