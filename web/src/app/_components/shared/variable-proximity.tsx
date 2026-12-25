"use client";

import { useEffect, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Text whose letters respond to the pointer: each one interpolates between two
 * `font-variation-settings` values by how close the cursor is.
 *
 * Vendored from reactbits.dev (VariableProximity) and adapted to house style:
 * typed props, a named export, Tailwind classes instead of the upstream
 * stylesheet, and four changes worth knowing about.
 *
 *  - No `motion/react`. Upstream wraps every letter in a `motion.span` that
 *    animates nothing, which would have pulled in a dependency for no effect.
 *  - No permanent `requestAnimationFrame` loop. Upstream runs one for the life
 *    of the page, measuring every letter on every frame whether or not the
 *    pointer moved. This reacts to pointer moves instead, so it costs nothing
 *    while the cursor is still.
 *  - Letter positions are measured once and reused, rather than read back from
 *    layout per letter per frame.
 *  - No `containerRef`. Upstream converts pointer and letters into container
 *    space; the distance between them is the same in viewport space, so the
 *    container was only ever cancelling itself out.
 *
 * Needs a variable font to do anything — Geist, the app font, carries `wght`.
 * Falls back to plain text on touch screens and under reduced motion.
 */

type Falloff = "linear" | "exponential" | "gaussian";

export interface VariableProximityProps {
  /** The text to render. Also what a screen reader is given, unsplit. */
  label: string;
  /** Resting `font-variation-settings`, e.g. `"'wght' 700"`. */
  fromFontVariationSettings: string;
  /** The settings a letter reaches when the pointer is right on it. */
  toFontVariationSettings: string;
  /** Distance in pixels over which the pointer has any effect. */
  radius?: number;
  /** Shape of the falloff from the cursor outwards. */
  falloff?: Falloff;
  className?: string;
}

type Axis = { axis: string; fromValue: number; toValue: number };

function parseSettings(settings: string): Map<string, number> {
  return new Map(
    settings.split(",").map((part) => {
      const [name, value] = part.trim().split(" ");
      return [name.replace(/['"]/g, ""), parseFloat(value)];
    }),
  );
}

function falloffAt(distance: number, radius: number, falloff: Falloff): number {
  const norm = Math.min(Math.max(1 - distance / radius, 0), 1);
  switch (falloff) {
    case "exponential":
      return norm ** 2;
    case "gaussian":
      return Math.exp(-((distance / (radius / 2)) ** 2) / 2);
    default:
      return norm;
  }
}

export function VariableProximity({
  label,
  fromFontVariationSettings,
  toFontVariationSettings,
  radius = 50,
  falloff = "linear",
  className,
}: VariableProximityProps) {
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const axes = useMemo<Axis[]>(() => {
    const from = parseSettings(fromFontVariationSettings);
    const to = parseSettings(toFontVariationSettings);
    return Array.from(from.entries()).map(([axis, fromValue]) => ({
      axis,
      fromValue,
      toValue: to.get(axis) ?? fromValue,
    }));
  }, [fromFontVariationSettings, toFontVariationSettings]);

  useEffect(() => {
    // A touch screen has no cursor to be near, and reduced motion asks for no
    // movement at all. Both keep the resting weight and cost nothing.
    const hasPointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!hasPointer.matches || reduced.matches) return;

    const letters = letterRefs.current;

    // Letter centres only move when the page does, so they are measured once
    // instead of being read back from layout for every letter on every frame.
    let centres: { x: number; y: number }[] = [];
    const measure = () => {
      centres = letters.map((el) => {
        if (!el) return { x: -Infinity, y: -Infinity };
        const rect = el.getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      });
    };
    measure();

    const apply = (x: number, y: number) => {
      letters.forEach((el, i) => {
        if (!el) return;
        const centre = centres[i];
        const distance = Math.hypot(x - centre.x, y - centre.y);
        if (distance >= radius) {
          el.style.fontVariationSettings = fromFontVariationSettings;
          return;
        }
        const weight = falloffAt(distance, radius, falloff);
        el.style.fontVariationSettings = axes
          .map(
            ({ axis, fromValue, toValue }) =>
              `'${axis}' ${fromValue + (toValue - fromValue) * weight}`,
          )
          .join(", ");
      });
    };

    // One frame per pointer move at most, and none at all while it is still.
    let frame = 0;
    let pointer = { x: -Infinity, y: -Infinity };
    const schedule = () => {
      if (frame !== 0) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        apply(pointer.x, pointer.y);
      });
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      schedule();
    };
    const onLeave = () => {
      pointer = { x: -Infinity, y: -Infinity };
      schedule();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, { passive: true });

    return () => {
      if (frame !== 0) cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
    };
  }, [axes, falloff, fromFontVariationSettings, radius]);

  let letterIndex = 0;

  return (
    <span className={cn("inline", className)}>
      {label.split(" ").map((word, wordIndex, words) => (
        <span key={wordIndex} className="inline-block whitespace-nowrap">
          {word.split("").map((letter) => {
            const index = letterIndex++;
            return (
              <span
                key={index}
                ref={(el) => {
                  letterRefs.current[index] = el;
                }}
                aria-hidden
                className="inline-block"
                style={{ fontVariationSettings: fromFontVariationSettings }}
              >
                {letter}
              </span>
            );
          })}
          {wordIndex < words.length - 1 && (
            <span className="inline-block">&nbsp;</span>
          )}
        </span>
      ))}
      {/* The split letters are hidden from assistive tech; this is the word. */}
      <span className="sr-only">{label}</span>
    </span>
  );
}
