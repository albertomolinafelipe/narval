"use client";

import { useId } from "react";

export interface CurvedLoopProps {
  /** The phrase, repeated around the ring. */
  text: string;
  /** Radius of the ring the text is set on, in px. */
  radius: number;
  /** One full turn, as a CSS duration — e.g. "44s". */
  period: string;
  /** Turn the other way. */
  reverse?: boolean;
  /**
   * Set the text along the ring the other way round, so it reads upright at
   * the BOTTOM of the circle instead of the top. For the underside of a wheel.
   */
  flip?: boolean;
  /** Classes for the text itself; colour comes from `currentColor`. */
  className?: string;
}

/**
 * Text set around a ring, turning forever — vendored from reactbits.dev
 * (CurvedLoop) and rebuilt around the part worth keeping, the SVG textPath.
 *
 * Upstream drives the text by nudging `startOffset` on every animation frame.
 * Here the path is a closed circle and the whole group is turned by the same
 * CSS animation the logo wheel uses, so the two cannot drift apart however
 * long the page is left open — they are the same animation. It also means no
 * JavaScript runs while this is on screen.
 *
 * Upstream's drag-to-spin is left out: this sits in a decorative layer that
 * takes no pointer events, so there is nothing to grab.
 */
export function CurvedLoop({
  text,
  radius,
  period,
  reverse = false,
  flip = false,
  className,
}: CurvedLoopProps) {
  // An id in a url() has to be unique, and React's colons are invalid there.
  const pathId = `curved-loop-${useId().replace(/:/g, "")}`;

  const size = radius * 2;
  const c = radius;
  // Two half-arcs, because one arc command cannot close a full circle. The
  // sweep flag decides which way round the glyphs sit: clockwise puts them
  // upright along the top of the ring, anticlockwise along the bottom.
  const sweep = flip ? 0 : 1;
  const d = `M ${c},${c - radius} A ${radius},${radius} 0 1,${sweep} ${c},${c + radius} A ${radius},${radius} 0 1,${sweep} ${c},${c - radius}`;

  // Repeat past the full circumference and let the browser drop what does not
  // fit: text beyond the end of a path is simply not drawn, so overshooting is
  // free, while measuring the glyphs would cost a second render just to find
  // out how many copies to ask for.
  const copies = Math.ceil((2 * Math.PI * radius) / (text.length * 7)) * 2 + 2;

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      aria-hidden
      className="pointer-events-none overflow-visible"
    >
      <defs>
        <path id={pathId} d={d} fill="none" />
      </defs>
      <g
        className={`animate-spin motion-reduce:animate-none ${reverse ? "[animation-direction:reverse]" : ""}`}
        style={{
          animationDuration: period,
          transformOrigin: "center",
          transformBox: "view-box",
        }}
      >
        <text fill="currentColor" className={className}>
          <textPath href={`#${pathId}`} xmlSpace="preserve">
            {text.repeat(copies)}
          </textPath>
        </text>
      </g>
    </svg>
  );
}
