"use client";

import { useTheme } from "next-themes";
import { GradientWaves } from "@/app/_components/shared/gradient-waves";

/**
 * The wave horizon behind the home hero.
 *
 * The shader hands its colours to the GPU, which cannot see the design tokens,
 * so the palette is resolved here from the theme and kept in step with the
 * token values it mirrors. Waves for a company named after a whale.
 */

const palettes = {
  light: {
    horizonColor: "#1e3a8a", // --brand
    waveColor: "#2563eb",
    crestColor: "#93c5fd",
    opacity: 0.8,
  },
  dark: {
    horizonColor: "#0f172a", // --bg, so the far water melts into the page
    waveColor: "#1e3a8a", // --brand (light)
    crestColor: "#3b82f6", // --brand (dark)
    opacity: 0.5,
  },
} as const;

export function HomeWaves() {
  const { resolvedTheme } = useTheme();
  const palette = resolvedTheme === "dark" ? palettes.dark : palettes.light;

  return (
    <GradientWaves
      {...palette}
      speed={0.26}
      amplitude={2.8}
      // Fog depth is what makes the water visible at all: alpha is fogDepth
      // over distance, so the shader's own default fades to nothing against a
      // light page. The low tier is half the raymarch cost and, this soft, no
      // one can tell the difference.
      fogDepth={75}
      detail="low"
      grainIntensity={0.03}
      parallaxStrength={0.35}
      // The hero has to stay readable, so the water is faded out well before it
      // reaches the wordmark and the header.
      className="[mask-image:linear-gradient(to_bottom,transparent_24%,black_66%)]"
    />
  );
}
