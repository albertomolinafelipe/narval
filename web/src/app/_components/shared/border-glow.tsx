"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * A card whose border lights up on the side the cursor is approaching from, with
 * a halo outside it and a wash of the same colours within.
 *
 * Vendored from reactbits.dev (BorderGlow) and adapted to house style: typed
 * props, a named export, and three changes worth knowing about.
 *
 *  - The stylesheet moved into `globals.css`, the app's only one. It cannot be
 *    Tailwind: it is layered pseudo-element masks and `mask-composite`.
 *  - `surface` replaces upstream's luminance guess at the background colour.
 *    The caller knows the theme, and the guess only understood hex — a card
 *    painted from a token or a `color-mix()` was read as dark and styled for a
 *    dark page.
 *  - Pointer moves are coalesced to one frame. Upstream writes two custom
 *    properties on every move, which on a hover-heavy page is a style
 *    recalculation per event rather than per frame.
 *
 * The effect needs a cursor to approach from, so it is inert on touch screens:
 * the CSS holds every layer at zero opacity until `:hover`.
 */

export interface BorderGlowProps {
  /** Content rendered inside the card. */
  children: ReactNode;
  className?: string;
  /** Whether the page behind the card is light or dark. */
  surface?: "light" | "dark";
  /** How close to the edge the pointer must come, 0–100. */
  edgeSensitivity?: number;
  /** Halo colour as HSL components, e.g. `"217 91 60"`. */
  glowColor?: string;
  /** Any CSS colour for the card itself; may be translucent. */
  backgroundColor?: string;
  /** Corner radius in pixels. */
  borderRadius?: number;
  /** How far the halo reaches beyond the card, in pixels. */
  glowRadius?: number;
  /** Multiplier for halo opacity, 0.1–3. */
  glowIntensity?: number;
  /** Width of the lit cone as a percentage, 5–45. */
  coneSpread?: number;
  /** Strength of the coloured wash inside the card. */
  fillOpacity?: number;
  /** Three colours for the mesh-gradient border. */
  colors?: readonly [string, string, string];
}

const GRADIENT_POSITIONS = [
  "80% 55%",
  "69% 34%",
  "8% 6%",
  "41% 38%",
  "86% 85%",
  "82% 18%",
  "51% 4%",
] as const;

const GRADIENT_KEYS = [
  "--gradient-one",
  "--gradient-two",
  "--gradient-three",
  "--gradient-four",
  "--gradient-five",
  "--gradient-six",
  "--gradient-seven",
] as const;

/** Which of the three colours lands at each gradient position. */
const COLOR_MAP = [0, 1, 2, 0, 1, 2, 1] as const;

// Custom properties are not part of CSSProperties, so these build plain maps
// and the style object is cast once where it is applied.
function glowVars(
  glowColor: string,
  intensity: number,
): Record<string, string> {
  const match = glowColor.match(/([\d.]+)\s*([\d.]+)%?\s*([\d.]+)%?/);
  const [h, s, l] = match
    ? [match[1], match[2], match[3]]
    : ["217", "91", "60"];
  const base = `${h}deg ${s}% ${l}%`;
  const steps: [string, number][] = [
    ["", 100],
    ["-60", 60],
    ["-50", 50],
    ["-40", 40],
    ["-30", 30],
    ["-20", 20],
    ["-10", 10],
  ];
  return Object.fromEntries(
    steps.map(([suffix, opacity]) => [
      `--glow-color${suffix}`,
      `hsl(${base} / ${Math.min(opacity * intensity, 100)}%)`,
    ]),
  );
}

function gradientVars(colors: readonly string[]): Record<string, string> {
  const vars = Object.fromEntries(
    GRADIENT_KEYS.map((key, i) => {
      const colour = colors[Math.min(COLOR_MAP[i], colors.length - 1)];
      return [
        key,
        `radial-gradient(at ${GRADIENT_POSITIONS[i]}, ${colour} 0px, transparent 50%)`,
      ];
    }),
  );
  return { ...vars, "--gradient-base": `linear-gradient(${colors[0]} 0 100%)` };
}

export function BorderGlow({
  children,
  className,
  surface = "light",
  edgeSensitivity = 30,
  glowColor = "217 91 60",
  backgroundColor,
  borderRadius = 12,
  glowRadius = 40,
  glowIntensity = 1.0,
  coneSpread = 25,
  fillOpacity = 0.5,
  colors = ["#c084fc", "#f472b6", "#38bdf8"],
}: BorderGlowProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    // Nothing to approach from without a cursor; the CSS already keeps every
    // layer hidden on touch, so this only avoids the listener.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
      return;

    let frame = 0;
    let point = { x: 0, y: 0 };

    const paint = () => {
      frame = 0;
      const { width, height } = card.getBoundingClientRect();
      const cx = width / 2;
      const cy = height / 2;
      const dx = point.x - cx;
      const dy = point.y - cy;

      // How far out to the edge the cursor is, as 0–1 of the way there.
      const kx = dx === 0 ? Infinity : cx / Math.abs(dx);
      const ky = dy === 0 ? Infinity : cy / Math.abs(dy);
      const edge = Math.min(Math.max(1 / Math.min(kx, ky), 0), 1);

      // Which way the lit cone faces, clockwise from the top.
      const angle =
        dx === 0 && dy === 0
          ? 0
          : ((((Math.atan2(dy, dx) * 180) / Math.PI + 90) % 360) + 360) % 360;

      card.style.setProperty("--edge-proximity", (edge * 100).toFixed(2));
      card.style.setProperty("--cursor-angle", `${angle.toFixed(2)}deg`);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      point = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      if (frame === 0) frame = requestAnimationFrame(paint);
    };

    card.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      if (frame !== 0) cancelAnimationFrame(frame);
      card.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <div
      ref={cardRef}
      // Joined by hand rather than through cn(): tailwind-merge reads
      // "border-glow-card" and "border-glow-card--light" as two values of the
      // same border utility and silently drops the first, leaving a card with
      // no styles at all.
      className={[
        "border-glow-card",
        surface === "light" ? "border-glow-card--light" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={
        {
          ...(backgroundColor ? { "--card-bg": backgroundColor } : {}),
          "--edge-sensitivity": edgeSensitivity,
          "--border-radius": `${borderRadius}px`,
          "--glow-padding": `${glowRadius}px`,
          "--cone-spread": coneSpread,
          "--fill-opacity": fillOpacity,
          ...glowVars(glowColor, glowIntensity),
          ...gradientVars(colors),
        } as CSSProperties
      }
    >
      <span className="border-glow-edge" aria-hidden />
      <div className="border-glow-inner">{children}</div>
    </div>
  );
}
